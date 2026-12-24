"""Compile the game's Wednesday evening traffic layer from two Overpass JSON exports.

First query
[out:json][timeout:30];
(rel["type"="restriction"](49.275,-123.144,49.299,-123.101);
 node["highway"="traffic_signals"](49.275,-123.144,49.299,-123.101););
out body;

Second query (the via-node IDs from the first response)
[out:json];node(id:...);out skel;

Usage: python3 scripts/traffic.py restrictions.json via.json
"""
import json
import math
import re
import sys
from pathlib import Path

def project(node):
    return [round((node['lon']+123.12)*111320*math.cos(math.radians(49.2935)),1),
            round((49.283-node['lat'])*110540,1)]

def evening(condition):
    times=re.findall(r'(\d+):\d+-(\d+):\d+',condition)
    return 'Fr-Su' not in condition and any(int(a)<=17 and (int(b)>17 or int(b)<int(a)) for a,b in times)

source=json.loads(Path(sys.argv[1]).read_text())
via={n['id']:project(n) for n in json.loads(Path(sys.argv[2]).read_text())['elements']}
signals=[]
turns=[]
for item in source['elements']:
    if item['type']=='node':
        signals.append(project(item))
        continue
    members={x['role']:x['ref'] for x in item['members']}
    if members.get('via') not in via or not members.get('from') or not members.get('to'):
        continue
    tags=item['tags']
    kind=tags.get('restriction')
    condition=tags.get('restriction:conditional')
    if not kind and condition and evening(condition):
        kind=condition.split(' @')[0]
    if kind and kind not in ('no_u_turn','no_right_turn_on_red'):
        turns.append([*via[members['via']],members['from'],members['to'],kind])

data=dict(source='OpenStreetMap contributors ODbL 1.0, downtown via-node restrictions and signals from Overpass',
          timestamp=source['osm3s']['timestamp_osm_base'],scenario='Wednesday 17:00 local',
          turns=turns,signals=signals)
Path('traffic.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
