"""Audit mapped centreline vertices and direction against the original OSM roads file."""
from pathlib import Path
import json
import sys

data = json.loads(Path('vancouver.json').read_text())
raw = json.loads((Path(sys.argv[1]) / 'vancouver-roads.json').read_text())
source = {int(r['id'][1:]):r for r in raw['roads']}
names = {'Lions Gate Bridge', 'Stanley Park Causeway', 'West Georgia Street',
         'Burrard Street', 'Canada Place', 'Howe Street', 'Water Street',
         'West Cordova Street', 'Richards Street', 'West Hastings Street', 'Cambie Street'}
expected = set()
actual = set()
for way, r in source.items():
    if r.get('name') not in names or r.get('walkway') or r['kind'] not in ('primary','secondary','tertiary','residential','unclassified'):
        continue
    p = r['pts']
    for x,z in zip(p[::2],p[1::2]):
        if -2950<=x<=1750 and -4510<=z<=1440 and (z>=-3184 or r['name']=='Lions Gate Bridge'):
            expected.add((way,x,z))
for name,w,p,one,lanes,way,forward in data['roads']:
    if name not in names:
        continue
    assert one == int(source[way]['oneway'])
    for x,z in zip(p[::2],p[1::2]):
        actual.add((way,x,z))
print(len(expected), 'source points across',len(names),'streets,',len(expected-actual),'missing')
assert not expected-actual, list(expected-actual)[:12]
