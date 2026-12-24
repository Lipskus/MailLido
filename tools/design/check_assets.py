"""Validate P0 files and write an inventory; not an application UI test."""
from pathlib import Path
import json, re, hashlib
import xml.etree.ElementTree as ET
from PIL import Image

root = Path(__file__).resolve().parents[2]
inventory = []
for p in sorted((root / 'docs/design/mockups').glob('*.png')):
    with Image.open(p) as im:
        size = im.size
        im.verify()
    assert min(size) >= 800, (p, size)
    inventory.append({'file': str(p.relative_to(root)), 'width': size[0], 'height': size[1], 'bytes': p.stat().st_size, 'sha256': hashlib.sha256(p.read_bytes()).hexdigest()})
assert len(inventory) == 34, len(inventory)
svg_count = 0
for p in (root / 'assets/brand').glob('*.svg'):
    node = ET.parse(p).getroot()
    assert 'viewBox' in node.attrib
    for el in node.iter():
        assert el.tag.split('}')[-1] not in ('image', 'script', 'foreignObject', 'text')
        assert not any(k.split('}')[-1] == 'href' for k in el.attrib)
    svg_count += 1
for p in (root / 'assets/brand').glob('*.png'):
    with Image.open(p) as im:
        im.verify()
    if p.name.startswith('maillido-logo-'):
        with Image.open(p) as im:
            assert im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] == 0
with Image.open(root / 'assets/brand/favicon.ico') as im:
    assert {(16,16),(32,32),(48,48)} <= im.ico.sizes()
missing = []
for p in root.rglob('*.md'):
    if any(part in {'node_modules', '.venv', 'test-results', 'dist', '.git'} for part in p.relative_to(root).parts):
        continue
    for link in re.findall(r'\]\(([^)]+)\)', p.read_text()):
        if '://' in link or link.startswith(('#', 'mailto:')):
            continue
        target = link.split('#')[0]
        if target and not (p.parent / target).exists():
            if target == 'LICENSE' and p == root / 'README.md':
                continue  # LICENSE preserved from remote base tree.
            missing.append((str(p.relative_to(root)), target))
assert not missing, missing
(root / 'docs/design/manifest.json').write_text(json.dumps({'mockup_count': len(inventory), 'svg_count': svg_count, 'mockups': inventory}, indent=2) + '\n')
print(json.dumps({'mockups_decoded': len(inventory), 'svg_validated': svg_count, 'broken_local_links': len(missing), 'transparency_and_ico': 'pass'}))
