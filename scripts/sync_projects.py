#!/usr/bin/env python3
"""
Simple script to sync `projects.json` into `index.html`.

Usage:
  python3 scripts/sync_projects.py --json projects.json --html index.html

It replaces the HTML between <!-- PROJECTS_START --> and <!-- PROJECTS_END -->
with a static projects grid generated from the JSON file.
"""
import argparse
import json
import sys
from pathlib import Path


TEMPLATE_START = '<!-- PROJECTS_START -->'
TEMPLATE_END = '<!-- PROJECTS_END -->'


def render_project_card(p):
    img = f'<img src="{p.get("img","")}" alt="{p.get("title","")} screenshot" class="thumb">' if p.get("img") else ''
    link_start = f'<a class="project-link" href="{p.get("link","#")}">' if p.get("link") and p.get("link") != '#' else ''
    link_end = '</a>' if link_start else ''
    view_link = f'<p><a href="{p.get("link","#")}" class="link">View details</a></p>' if p.get("link") and p.get("link") != '#' else ''
    return f"""
        <article class="card">
          {link_start}{img}<h4>{p.get('title')}</h4>{link_end}
          <p>{p.get('desc')}</p>
          {view_link}
        </article>
    """


def build_grid(projects):
    cards = '\n'.join(render_project_card(p) for p in projects)
    return f'<div id="projects-list" class="grid" aria-live="polite">\n{cards}\n</div>'


def sync(json_path: Path, html_path: Path, backup: bool = True):
    if not json_path.exists():
        print('projects.json not found:', json_path)
        return 2
    if not html_path.exists():
        print('index.html not found:', html_path)
        return 2

    projects = json.loads(json_path.read_text(encoding='utf8'))
    grid_html = build_grid(projects)

    text = html_path.read_text(encoding='utf8')
    if TEMPLATE_START not in text or TEMPLATE_END not in text:
        print('Markers not found in', html_path)
        return 3

    before, rest = text.split(TEMPLATE_START, 1)
    _, after = rest.split(TEMPLATE_END, 1)

    new_text = before + TEMPLATE_START + '\n' + grid_html + '\n' + TEMPLATE_END + after

    if backup:
        bak = html_path.with_suffix('.html.bak')
        bak.write_text(text, encoding='utf8')
        print('Backup written to', bak)

    html_path.write_text(new_text, encoding='utf8')
    print('Synced projects into', html_path)
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--json', default='projects.json')
    p.add_argument('--html', default='index.html')
    p.add_argument('--no-backup', action='store_true')
    args = p.parse_args()
    sys.exit(sync(Path(args.json), Path(args.html), backup=not args.no_backup))


if __name__ == '__main__':
    main()
