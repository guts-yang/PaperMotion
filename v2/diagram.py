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

# New productions declare a `story` block in their plan; earlier productions keep their original contract.


def check_episode(plan, script):
    """Validate observable evidence in the script. Editorial quality still needs review."""
    result = check_diagram(plan, script, new='story' in plan)
    from v2.bilingual import read_script
    scenes = read_script(script)
    story = plan.get('story')
    if story is None:
        return result
    if not isinstance(story, dict):
        raise ValueError('story 应为对象，参照 docs/STORY.md')
    if len(scenes) < 3 or any(role != 'Narrator' for sc in scenes for role, _, _ in sc):
        raise ValueError('需要单人开场、主体和独立总结场')

    def field(obj, key):
        value = obj.get(key)
        if not isinstance(value, str) or not value.strip():
            raise ValueError(f'缺少 {key}')
        return value.strip()

    def sequence(lines, obj, keys):
        text = '\n'.join(lines)
        pos = 0
        for key in keys:
            phrase = field(obj, key)
            start = text.find(phrase, pos)
            if start < 0:
                raise ValueError(f'中文口播缺少或顺序错误 {key} → {phrase}')
            pos = start + len(phrase)
        return pos

    kind = field(story, 'methodSource')
    if kind not in ('figure', 'algorithm', 'case') or (kind == 'case') != (plan['mode'] == 'case'):
        raise ValueError('methodSource 应与图解模式一致')
    if kind != 'figure':
        field(story, 'noFigure')
    if kind == 'case':
        field(story, 'noAlgorithm')
    if 'formulas' not in plan:
        raise ValueError('请登记 formulas，无适用公式时填空数组并说明 formulaReason')
    sequence([z for _,_,z in scenes[0]], story, ('problem','challenge','solution'))
    middle = [z for scene in scenes[1:-1] for _,_,z in scene]
    end = sequence(middle, story, ('mechanism',))
    offset = '\n'.join(middle)
    for eq in plan['formulas']:
        field(eq, 'visual')
        end += sequence([offset[end:]], eq, ('example','effect'))
    field(story, 'source')
    sequence([offset[end:]], story, ('comparison','result','interpretation'))
    keys = ['answer','evidence','limit']
    if 'followup' in story:
        keys.append('followup')
    sequence([z for _,_,z in scenes[-1]], story, keys)
    return result + ' 已核对中文开场、机制、公式示例、结果及独立总结的顺序。'
