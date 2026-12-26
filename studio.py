"""Chinese single-narrator production and local delivery. Run from the project root."""
import argparse
import json
from pathlib import Path

from v2.mandarin_build import produce
from papermotion.public_check import check_public


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('stage', choices=['voices', 'diagram', 'status', 'prepare', 'preview', 'render'])
    parser.add_argument('--paper', help='Paper ID in examples/bilingual')
    parser.add_argument('--frames', action='store_true', help='Export diagnostic frames on demand')
    parser.add_argument('--plan', type=Path, help='Figure inventory and walkthrough JSON')
    parser.add_argument('--script', type=Path, help='Approved bilingual script for diagram check')
    args = parser.parse_args()

    if args.stage == 'voices':
        from v2.reference_voices import references, inspect_audio
        try:
            inspect_audio(references())
        except ValueError as exc:
            parser.error(str(exc))
        return

    if args.stage == 'diagram':
        from v2.diagram import check_episode, check_diagram
        if not args.plan or not args.script:
            parser.error('diagram requires --plan and --script')
        try:
            plan = json.loads(args.plan.read_text('utf-8-sig'))
            script = args.script.read_text('utf-8-sig')
            if args.script.name in ('adu.md',):
                print(check_diagram(plan, script, new=True))
            else:
                print(check_episode(plan, script))
        except (OSError, ValueError, TypeError, AttributeError) as exc:
            parser.error(str(exc))
        return

    if args.plan or args.script:
        parser.error('--plan and --script only apply to diagram')
    if not args.paper:
        parser.error('--paper is required for status, prepare, preview and render')

    import re
    if not re.fullmatch('[a-z0-9_-]+', args.paper):
        parser.error('Invalid paper ID')
    try:
        produce(args.paper, args.stage, frames=args.frames)
    except (ValueError, FileNotFoundError) as exc:
        parser.error(str(exc))


if __name__ == '__main__':
    main()
