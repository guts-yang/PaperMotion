"""Check a paper figure inventory against actual V2 narration before review."""
import re


ARCHIVE = frozenset('muse unlearning openunlearning jensun uds npo simnpo altpo'.split())


def check_duration(frames):
    if not 120*60 <= frames <= 300*60:
        raise ValueError(f'含片头 {frames/60:.2f} 秒，目标 120–300 秒。保持语速，调整讲稿后重新审阅。')


def check_diagram(plan, script, *, new=False):
    def required(obj, key):
        val = obj.get(key)
        if not isinstance(val, str) or not val.strip():
            raise ValueError(f'缺少 {key}，请检查 {obj.get("id", "图解计划")}')
        return val.strip()

    def formulas(parts):
        if not new and 'formulas' not in plan:
            return ''
        items = plan.get('formulas')
        if not isinstance(items, list):
            raise ValueError('请登记核心公式 formulas，无适用公式时填空数组并说明原因')
        if not items:
            return ' 无适用公式：' + required(plan, 'formulaReason')
        # Only spoken Chinese counts, never the English line or action notes.
        if re.search(r'^\*\*(Reporter|Narrator)\*\*', script, re.M):
            from v2.bilingual import read_script
            zh = '\n'.join(z for scene in read_script(script) for _, _, z in scene)
        else:
            zh = '\n'.join(re.findall(r'^\*\*(?:记者|旁白)\*\*[ \t　]+(.+)$', script, re.M))
        for eq in items:
            target = required(eq, 'module')
            if parts and target not in parts:
                raise ValueError(f'公式对应模块未登记 {target}')
            for key in ('source', 'expression', 'action'):
                required(eq, key)
            for key in ('variables', 'terms'):
                entries = eq.get(key)
                if not isinstance(entries, dict) or not entries:
                    raise ValueError(f'请逐项填写 {key}')
                for symbol in entries:
                    phrase = required(entries, symbol)
                    if not symbol.strip() or phrase not in zh:
                        raise ValueError(f'{symbol} 的解释未在中文口播中找到：{phrase}')
            if required(eq, 'example') not in zh:
                raise ValueError('请在中文口播举例说明公式的作用')
        return f' 已定位 {len(items)} 个公式的中文讲解，需人工核对符号、各项与原式。'

    mode = required(plan, 'mode')
    if mode == 'case':
        if plan.get('figures') or plan.get('walk'):
            raise ValueError('案例模式与已登记的主图冲突')
        return '案例讲解，' + required(plan, 'reason') + formulas({})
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
    return f'图解顺序通过，覆盖 {len(seen)} 项，图外补充 {len(extras)} 项。仍需对照原图复核。' + formulas(elements)
