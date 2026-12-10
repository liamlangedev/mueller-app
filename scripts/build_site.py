"""Validate and assemble the files needed by the static GitHub Pages app."""

import argparse
import json
from html.parser import HTMLParser
from pathlib import Path
import shutil
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ENTRIES = ('index.html', 'evaluate.html', 'train.html')
STATIC = ('ui', 'vendor', 'models', 'data/test')
PREVIEW = 'docs/social-preview.png'


class Assets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        self.links.extend(value for key, value in attrs if value and key in {'href', 'src'})


def require_file(base, relative):
    path = (base / relative).resolve()
    if not path.is_relative_to(base.resolve()) or not path.is_file():
        raise ValueError(f'Missing or out-of-scope asset: {relative}')
    return path


def validate(site):
    for name in ENTRIES:
        parser = Assets()
        parser.feed(require_file(site, name).read_text(encoding='utf-8'))
        for link in parser.links:
            split = urlsplit(link)
            if split.scheme or split.netloc or not split.path:
                continue
            if split.path.startswith('/'):
                raise ValueError(f'{name} uses a root-relative URL: {link}')
            require_file(site, split.path)

    models = ('models/a/model.json', 'models/a/metadata.json', 'models/b/model.onnx')
    for model in models:
        require_file(site, model)
    weights = json.loads(require_file(site, models[0]).read_text(encoding='utf-8'))['weightsManifest']
    for group in weights:
        for file in group['paths']:
            require_file(site, f'models/a/{file}')
    for runtime in ('ort-wasm.wasm', 'ort-wasm-simd.wasm'):
        require_file(site, f'vendor/{runtime}')

    examples = json.loads(require_file(site, 'data/test/index.json').read_text(encoding='utf-8'))
    if not examples or len(examples) != len(set(examples)):
        raise ValueError('Example index is empty or contains duplicates.')
    for file in examples:
        require_file(site / 'data/test', file)
    require_file(site, 'sw.js')
    require_file(site, 'manifest.webmanifest')
    require_file(site, PREVIEW)
    print(f'Validated {len(ENTRIES)} pages, both models and {len(examples)} test photos.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path, help='A new directory for the static site')
    destination = parser.parse_args().destination.resolve()
    destination.mkdir(parents=True, exist_ok=False)
    for file in (*ENTRIES, 'sw.js', 'manifest.webmanifest', 'LICENSE', 'THIRD_PARTY.md', PREVIEW):
        target = destination / file
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / file, target)
    for directory in STATIC:
        shutil.copytree(ROOT / directory, destination / directory)
    validate(destination)


if __name__ == '__main__':
    main()
