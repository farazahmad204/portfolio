"""Build the deployable site into dist/.

Copies src/ to dist/ and fills in {{SITE_URL}} and {{BUILD_DATE}}.

    python build.py https://www.example.com
"""
import datetime
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).parent
SRC, DIST = ROOT / 'src', ROOT / 'dist'
TEXT = {'.html', '.xml', '.txt', '.css', '.js', '.svg'}


def main():
    if len(sys.argv) != 2 or not sys.argv[1].startswith('https://'):
        sys.exit('usage: python build.py https://your-domain')
    site_url = sys.argv[1].rstrip('/')
    today = datetime.date.today().isoformat()

    # Empty dist/ rather than deleting it, so a preview server running inside it doesn't block the build.
    DIST.mkdir(exist_ok=True)
    for child in DIST.iterdir():
        shutil.rmtree(child) if child.is_dir() else child.unlink()
    shutil.copytree(SRC, DIST, dirs_exist_ok=True)

    for path in DIST.rglob('*'):
        if path.suffix in TEXT:
            text = path.read_text(encoding='utf-8')
            new = text.replace('{{SITE_URL}}', site_url).replace('{{BUILD_DATE}}', today)
            if new != text:
                path.write_text(new, encoding='utf-8')

    leftover = [str(p) for p in DIST.rglob('*') if p.suffix in TEXT and '{{' in p.read_text(encoding='utf-8')]
    if leftover:
        sys.exit(f'unfilled placeholders in: {leftover}')
    print(f'built {DIST} for {site_url}')


if __name__ == '__main__':
    main()
