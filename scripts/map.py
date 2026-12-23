"""Build the offline ODbL map from the two local OSM extracts. Requires shapely."""
import json, math, sys
from pathlib import Path
from shapely.geometry import Polygon, LineString, box
from shapely.ops import linemerge, unary_union
base=Path(sys.argv[1])
city=json.loads((base/'vancouver.json').read_text())
ways=json.loads((base/'vancouver-roads.json').read_text())
ox=.044*111320*math.cos(math.radians(49.2935))
oz=.0345*110540
def project(pts):
    return [(x/2-ox,y/2-oz) for x,y in zip(pts[::2],pts[1::2])]
def flat(coords):
    return [round(v,1) for p in coords for v in p]
bounds=box(-2950,-4510,1370,640)
groups={}
for r in ways['roads']:
    n=r.get('name')
    if not n or r.get('walkway') or r['kind'] not in ['primary','secondary','tertiary','residential','unclassified','living_street','trunk','motorway']:continue
    pts=r['pts']
    line=LineString(list(zip(pts[::2],pts[1::2]))).intersection(bounds)
    if line.is_empty or line.length<.1:continue
    if line.centroid.y < -3184 and n!='Lions Gate Bridge':continue
    w=6 if n=='Lions Gate Bridge' else max(3.4,min(10,(r.get('lanes') or (4 if r['kind']=='primary' else 2))*1.7+.8))
    groups.setdefault((n,w),[]).append(line)
roads=[]
for (n,w),lines in sorted(groups.items()):
    g=linemerge(unary_union(lines)) if len(lines)>1 and unary_union(lines).geom_type=='MultiLineString' else unary_union(lines)
    for line in getattr(g,'geoms',[g]):
        if line.length>1:roads.append([n,round(w,1),flat(line.simplify(.45).coords)])
buildings=[]
for b in city['buildings']:
    p=Polygon(project(b['pts'])).buffer(0).simplify(1.15)
    if b.get('name') in ['Canada Place','Marine Building','Harbour Centre','Simon Fraser University Harbour Centre']:continue
    for shape in getattr(p,'geoms',[p]):
        if shape.area<40 or not bounds.intersects(shape):continue
        h=float(b.get('levels') or (6 if shape.area>900 else 3))*3.3
        buildings.append([round(max(4,min(220,h)),1),flat(list(shape.exterior.coords)[:-1])])
clock=next(p for p in city['pois'] if p.get('name')=='Gastown Steam Clock')
data=dict(source='© OpenStreetMap contributors, ODbL 1.0 | https://www.openstreetmap.org/copyright',roads=roads,buildings=buildings,clock=flat(project([clock['x'],clock['y']])),trees=flat([p for p in project(city['trees']) if p[1]<610 and p[0]<1370]),water=flat(Polygon(project(city['ocean'][0])).simplify(3).exterior.coords))
Path('vancouver.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
print(len(roads),len(buildings),data['clock'],len(data['trees']),ox,oz)
for n,w,p in roads:
    if n in ['Water Street','Canada Place','Lions Gate Bridge','Stanley Park Causeway']:print(n,w,p[:12],p[-4:])
