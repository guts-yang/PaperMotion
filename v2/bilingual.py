"""Read approved bilingual narration and write Chinese-over-English captions."""
import hashlib
import json
import re
from pathlib import Path

FPS = 60


def read_script(text):
    scenes = []
    for block in re.split(r'^## \d+[^\n]*$', text, flags=re.M)[1:]:
        scene = []
        lines = [s.strip() for s in block.splitlines() if s.strip()]
        if len(lines) % 2 or not lines:
            raise ValueError('Each English cue needs a Chinese translation')
        for i in range(0, len(lines), 2):
            m = re.fullmatch(r'\*\*Narrator\*\*\s+(.+)', lines[i])
            zh = lines[i + 1]
            if not m or not re.search('[a-zA-Z]', m[1]) or re.search('[一-鿿]', m[1]) or not re.search('[一-鿿]', zh):
                raise ValueError(f'Invalid bilingual cue: {lines[i]} / {zh}')
            scene.append(('Narrator', m[1], zh))
        scenes.append(scene)
    if not scenes:
        raise ValueError('Missing numbered scenes')
    return scenes


def stamp(frame):
    ms = round(frame * 1000 / FPS)
    return '%02d:%02d:%02d,%03d' % (ms // 3600000, ms // 60000 % 60, ms // 1000 % 60, ms % 1000)


def captions(rows):
    blocks = []
    for row in rows:
        for j, (start, zh, en) in enumerate(row['subs']):
            end = row['subs'][j + 1][0] if j + 1 < len(row['subs']) else row['n']
            if not 0 <= start < end <= row['n']:
                raise ValueError('Invalid caption timing')
            a, b = stamp(row['start'] + start), stamp(row['start'] + end)
            blocks.append(f'{len(blocks) + 1}\n{a} --> {b}\n{zh}\n{en}\n')
    return '\n'.join(blocks)


def approved(paper):
    base = Path('examples/bilingual')
    text = (base / f'{paper}.md').read_text('utf-8-sig')
    rec = json.loads((base / f'{paper}-approved.json').read_text('utf-8-sig'))
    if hashlib.sha256(text.encode()).hexdigest() != rec['script']:
        raise ValueError('Script changed. Obtain approval before synthesis.')
    if hashlib.sha256(Path(rec['paper']).read_bytes()).hexdigest() != rec['pdf']:
        raise ValueError('Paper changed. Review evidence.')
    return read_script(text)
