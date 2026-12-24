"""Sample City of Vancouver 1 m contours on the Inlet world grid. Requires NumPy and Shapely 2.
Download GeoJSON from https://opendata.vancouver.ca/api/explore/v2.1/catalog/datasets/elevation-contour-lines-1-metre-contours/exports/geojson
with the where query parameter
intersects(geom, geom'POLYGON((-123.159 49.269,-123.095 49.269,-123.095 49.314,-123.159 49.314,-123.159 49.269))')
"""
import json,sys
from pathlib import Path
import numpy as np
x0,z0,step=-3000,-3540,12
w,h=401,421
sums=np.zeros((h,w))
counts=np.zeros_like(sums)
features=json.loads(Path(sys.argv[1]).read_text())['features']
for f in features:
    g=f['geometry']
    for line in ([g['coordinates']] if g['type']=='LineString' else g['coordinates']):
        a=np.asarray(line)
        x=np.rint(((a[:,0]+123.12)*111320*np.cos(np.radians(49.2935))-x0)/step).astype(int)
        z=np.rint(((49.283-a[:,1])*110540-z0)/step).astype(int)
        ok=(x>=0)&(x<w)&(z>=0)&(z<h)
        np.add.at(sums,(z[ok],x[ok]),f['properties']['elevation'])
        np.add.at(counts,(z[ok],x[ok]),1)
v=sums/np.maximum(counts,1)
def mean(a):
    b=np.pad(a,1,mode='edge')
    return (b[1:-1,:-2]+b[1:-1,2:]+b[:-2,1:-1]+b[2:,1:-1]+4*a)/8
for _ in range(200):
    v=np.where(counts>0,v,mean(v))
for _ in range(15):
    v=mean(v)
print(len(features),counts.max(),v.max(),flush=True)
for x,z in [(831,-141),(658,-185),(585,-117),(363,-552),(503,-479),(-1590,-3184),(-1300,-1665),(-1201,-1269),(-70,-92)]:
 print(x,z,v[round((z-z0)/step),round((x-x0)/step)])
Path('elevation.json').write_text(json.dumps(dict(x0=x0,z0=z0,w=w,h=h,step=step,decimetres=np.rint(v*10).astype(int).ravel().tolist()),separators=(',',':'))+'\n')
# Mask the gridded terrain at the mapped shoreline so it cannot cover the sea.
from shapely import Polygon, contains_xy
city=json.loads(Path('vancouver.json').read_text())
water=Polygon(np.array(city['water']).reshape(-1,2)).buffer(0)
axis=np.linspace(-5000,5000,651)
mask=contains_xy(water,*np.meshgrid(axis,axis))
import base64
grid=json.loads(Path('elevation.json').read_text())
grid['ocean']=base64.b64encode(np.packbits(mask.ravel())).decode()
Path('elevation.json').write_text(json.dumps(grid,separators=(',',':'))+'\n')
