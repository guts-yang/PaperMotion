"""Check a paper figure inventory against actual V2 narration before review."""
import re


def check_diagram(plan, script):
    def required(obj, key):
        val = obj.get(key)
        if not isinstance(val, str) or not val.strip():
            raise ValueError(f'缺少 {key}，请检查 {obj.get("id", "图解计划")}')
        return val.strip()

    mode = required(plan, 'mode')
    if mode == 'case':
        if plan.get('figures') or plan.get('walk'):
            raise ValueError('案例模式与已登记的主图冲突')
        return '案例讲解，' + required(plan, 'reason')
    if mode != 'diagram':
        raise ValueError('mode 应为 diagram 或 case')
    figures = plan.get('figures')
    if not isinstance(figures, list) or not figures:
        raise ValueError('请登记主图')
    elements = {}
    for figure in figures:
        required(figure, 'figure')
        required(figure, 'source')
        parts = figure.get('parts')
        if not isinstance(parts, dict) or not parts:
            raise ValueError('请登记图中各模块与关键连接')
        for key in parts:
            if not key.strip() or key in elements:
                raise ValueError(f'图中编号为空或重复 {key}')
            elements[key] = required(parts, key)

    speech = '\n'.join(line.replace('**', '') for line in re.findall(
        r'^\*\*[^*\n]+\*\*[ \t　]+(.+)$', script, re.M))
    cursor = 0

    def locate(item, key):
        nonlocal cursor
        phrase = required(item, key)
        pos = speech.find(phrase)
        if pos < 0:
            raise ValueError(f'口播中找不到「{phrase}」')
        if speech.find(phrase, pos+1) >= 0:
            raise ValueError(f'请选更完整的唯一口播短语「{phrase}」')
        if pos < cursor:
            raise ValueError(f'口播顺序有误「{phrase}」')
        cursor = pos + len(phrase)

    locate(plan, 'overview')
    seen = set()
    for step in plan.get('walk', []):
        refs = step.get('covers')
        if not isinstance(refs, list) or not refs:
            raise ValueError('每步需列出 covers')
        for ref in refs:
            if ref not in elements:
                raise ValueError(f'图中未登记 {ref}')
            seen.add(ref)
        for key in ('input', 'operation', 'output', 'action'):
            required(step, key)
        locate(step, 'quote')
    missing = [f'{key} {name}' for key, name in elements.items() if key not in seen]
    if missing:
        raise ValueError('漏讲：' + '、'.join(missing))
    locate(plan, 'recap')
    extras = plan.get('extras')
    if not isinstance(extras, list):
        raise ValueError('请核对正文创新，图外无补充时填 extras: []')
    for extra in extras:
        required(extra, 'source')
        locate(extra, 'quote')
    return f'图解顺序通过，覆盖 {len(seen)} 项，图外补充 {len(extras)} 项。仍需对照原图复核。'
