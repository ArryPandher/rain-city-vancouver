"""Build the offline ODbL street map. Requires Shapely 2 and the local map extracts."""
import json
import math
import sys
from collections import Counter
from pathlib import Path

from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import substring
from shapely.strtree import STRtree

base = Path(sys.argv[1])
def read(name):
    return json.loads((base / (name + '.json')).read_text())

city = read('vancouver')
ways = read('vancouver-roads')['roads']
tags = read('vancouver-building-tags')['buildings']
kx = 111320 * math.cos(math.radians(49.2935))
ox, oz = .044 * kx, .0345 * 110540
bounds = box(-2950, -4510, 1750, 1440)

def project(pts):
    return [(x/2-ox, y/2-oz) for x, y in zip(pts[::2], pts[1::2])]

def flat(coords):
    return [round(v, 1) for p in coords for v in p]

landmarks = {}
for item in read('vancouver-landmarks'):
    lon, lat = item['origin']
    landmarks[item['id']] = [round((lon+123.12)*kx, 1), round((49.283-lat)*110540, 1)]

# Keep source direction and shared nodes even on straight stretches of road.
pieces, walks = [], []
vertices = Counter()
for r in ways:
    n = r.get('name')
    walk = r.get('walkway') and r['kind']=='footway' and not r.get('crossing')
    if not walk and (not n or r['kind'] not in ['primary','secondary','tertiary','residential','unclassified']):
        continue
    pts = r['pts']
    line = LineString(list(zip(pts[::2],pts[1::2]))).intersection(bounds)
    if line.is_empty or line.length < 0.1:
        continue
    if line.centroid.y < -3184 and n!='Lions Gate Bridge':
        continue
    for part in getattr(line, 'geoms', [line]):
        if part.length < .1:
            continue
        if walk:
            if part.length > 19 and part.centroid.y > -1280:
                walks.append(part.simplify(.35))
            continue
        lanes = r.get('lanes') or (4 if r['kind']=='primary' else 2)
        w = 6 if n=='Lions Gate Bridge' else max(3.4,min(11,lanes*1.65+.85))
        coords = list(part.coords)
        vertices.update(set(coords))
        pieces.append((n,round(w,1),coords,int(r.get('oneway',False)),lanes,int(r['id'][1:]),r.get('lanesForward') or 0))

roads, shapes = [], []
for n,w,coords,one,lanes,way,forward in pieces:
    start = 0
    for i in range(1,len(coords)):
        if i==len(coords)-1 or vertices[coords[i]]>1:
            line = LineString(coords[start:i+1])
            start=i
            if line.length>.01:
                roads.append([n,w,flat(line.coords),one,lanes,way,forward])
                shapes.append(line)

buildings = []
special = {'Canada Place','Marine Building','Harbour Centre','Simon Fraser University Harbour Centre',
           'Science World','VPL: Central Library','Fairmont Hotel Vancouver','BC Place','Rogers Arena',
           'Waterfront Station','Former Vancouver Law Courts National Historic Site of Canada'}
for b in city['buildings']:
    poly = Polygon(project(b['pts'])).buffer(0).simplify(.62)
    if b.get('name') in special or (b.get('name')=='Vancouver House' and poly.distance(Point(landmarks['vancouver-house']))<40):
        continue
    meta=tags.get(b['id'],{})
    for shape in getattr(poly,'geoms',[poly]):
        if shape.area<40 or not bounds.intersects(shape) or shape.centroid.y < -3184:
            continue
        h=meta.get('height') or float(meta.get('levels') or b.get('levels') or (6 if shape.area>900 else 3))*3.3
        buildings.append([round(max(4,min(220,h)),1),flat(list(shape.exterior.coords)[:-1])])

# Restrict pedestrian animation to sidewalk runs that stay clear of traffic.
index=STRtree(shapes)
sidewalks=[]
for path in walks:
    start=None
    for k in range(math.ceil(path.length/2)+1):
        pos=min(2*k,path.length)
        p=path.interpolate(pos)
        i=index.nearest(p)
        gap=p.distance(shapes[i])-roads[i][1]
        if .38<gap<6 and pos<path.length:
            if start is None:
                start=pos
        elif start is not None:
            if pos-start>=18:
                sidewalks.append(flat(substring(path,start,pos-1.5).simplify(.25).coords))
            start=None
clock=next(p for p in city['pois'] if p.get('name')=='Gastown Steam Clock')
areas=[]
for a in city['areas']:
    if a['kind'] not in ('park','forest','water','beach') or len(a['pts'])<6:
        continue
    poly=Polygon(project(a['pts'])).buffer(0).simplify(2)
    for part in getattr(poly,'geoms',[poly]):
        if part.area>1500 and bounds.intersects(part):
            areas.append([a['kind'],flat(part.exterior.coords)])
data=dict(areas=areas,source='© OpenStreetMap contributors, ODbL 1.0 | https://www.openstreetmap.org/copyright',
          roads=roads,buildings=buildings,sidewalks=sidewalks,landmarks=landmarks,
          clock=flat(project([clock['x'],clock['y']])),
          trees=flat([p for p in project(city['trees']) if p[1]<1440 and p[0]<1750]),
          water=flat(Polygon(project(city['ocean'][0])).simplify(1.3).exterior.coords))
Path('vancouver.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
print(len(roads),len(buildings),len(sidewalks),landmarks)
