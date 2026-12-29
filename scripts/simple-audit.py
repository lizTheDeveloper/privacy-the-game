"""Count Simple mode screens using Chromium. Run from the checkout with
python scripts/simple-audit.py --baseline e4e9c38 --out /tmp/simple
Requires pip install playwright and either system Chromium or playwright install chromium.
No app server, deployed site, network requests, user state, or voice service required.
"""
import argparse
import csv
import io
from pathlib import Path
from shutil import which
from statistics import median
import subprocess
from urllib.parse import urlparse
import zipfile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MODULE = Path(__file__).with_suffix('.mjs')
HTML = '''<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/fonts/fonts.css"><link rel="stylesheet" href="/src/style.css">
<style>* {animation:none!important;transition:none!important}</style><div id="app"></div>'''


def audit(browser, revision):
    archive = None
    if revision:
        data = subprocess.check_output(['git', 'archive', '--format=zip', revision, 'src'], cwd=ROOT)
        archive = zipfile.ZipFile(io.BytesIO(data))

    def serve(route):
        url = urlparse(route.request.url)
        path = url.path.lstrip('/')
        if url.netloc != 'localhost' or '..' in path:
            return route.abort()
        if not path:
            return route.fulfill(body=HTML, content_type='text/html')
        if path == 'audit.mjs':
            return route.fulfill(path=MODULE, content_type='text/javascript')
        if path.startswith('src/') and path.endswith(('.js', '.css', '.woff2')):
            mime = {'.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2'}
            data = archive.read(path) if archive else (ROOT / path).read_bytes()
            return route.fulfill(body=data, content_type=mime[Path(path).suffix])
        route.abort()

    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    page.route('**/*', serve)
    page.goto('http://localhost/')
    count = page.evaluate("async () => {window.audit = await import('/audit.mjs'); return audit.count}")
    result = []
    for index in range(0, count, 20):
        if index % 100 == 0:
            print(index, 'of', count, flush=True)
        result.extend(page.evaluate('i => audit.batch(i, 20)', index))
    page.close()
    return result


def write(path, rows):
    with path.open('w', newline='', encoding='utf-8') as file:
        writer = csv.DictWriter(file, fieldnames=list(dict.fromkeys(key for row in rows for key in row)))
        writer.writeheader()
        writer.writerows(rows)


def summarize(rows):
    """Use the same calculations for the project, screen families and individual missions."""
    counts = sorted(int(r['words']) for r in rows)
    return dict(samples=len(rows), median_words=median(counts), p95_words=counts[(95*len(counts)-1)//100],
                max_words=max(counts), max_instruction_words=max(int(r['instruction_words']) for r in rows),
                multiple_questions=sum(int(r['visible_questions']) > 1 for r in rows),
                review_signals=sum(max(int(r['action_signals']), int(r['floating_signals'])) > 2 for r in rows))


def compare(out, versions):
    summaries = []
    missions = {}
    for version, rows in versions.items():
        for screen in ['all', *sorted({r['screen'] for r in rows})]:
            group = [r for r in rows if screen == 'all' or r['screen'] == screen]
            summaries.append(dict(version=version, screen=screen, **summarize(group)))
        groups = {}
        for row in rows:
            groups.setdefault(row['mission'], []).append(row)
        for mission, group in groups.items():
            entry = missions.setdefault(mission, dict(mission=mission))
            entry.update({version + '_' + key: value for key, value in summarize(group).items()})
    write(out / 'summary.csv', summaries)
    write(out / 'missions.csv', list(missions.values()))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--baseline', help='optional Git revision for comparison')
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    versions = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        for version, revision in [('before', args.baseline), ('after', None)]:
            if version == 'before' and not revision:
                continue
            rows = audit(browser, revision)
            versions[version] = rows
            print(version, len({row['mission'] for row in rows}), 'missions,', len(rows), 'samples', flush=True)
            write(args.out / (version + '.csv'), rows)
        browser.close()
    compare(args.out, versions)
    current = summarize(versions['after'])
    if current['multiple_questions'] or current['review_signals'] or current['max_instruction_words'] > 20:
        raise SystemExit('Review Simple prompts in after.csv for multiple questions, actions or long instructions.')


if __name__ == '__main__':
    main()
