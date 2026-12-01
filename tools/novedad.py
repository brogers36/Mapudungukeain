#!/usr/bin/env python3
"""Add a "what's new" entry, so players are told about an update (see novedades.js).
Run it with every update that players should hear about, and commit the changed novedades.json with the update.

  python3 tools/novedad.py juego        "Texto en español." "Text in English." [url]
  python3 tools/novedad.py diccionario  "..." "..."
  python3 tools/novedad.py verbos       "..." "..."
  python3 tools/novedad.py ruka         "..." "..."

Short and for players: what they can now do or see, not how it was built. One sentence each is enough.
The entry id is the current time (UTC); the newest 30 entries are kept."""
import json, os, sys, time

FEEDS = {'juego': 'novedades.json', 'diccionario': 'diccionario/novedades.json',
         'verbos': 'verbos/novedades.json', 'ruka': 'ruka/novedades.json'}
if len(sys.argv) < 4 or sys.argv[1] not in FEEDS:
    sys.exit(__doc__)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
path = os.path.join(root, FEEDS[sys.argv[1]])
data = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {'items': []}
item = {'id': time.strftime('%Y-%m-%dT%H:%M:%S', time.gmtime()), 'es': sys.argv[2].strip(), 'en': sys.argv[3].strip()}
if len(sys.argv) > 4 and sys.argv[4].strip():
    item['url'] = sys.argv[4].strip()
data['items'] = ([item] + [i for i in data.get('items', []) if i.get('id') != item['id']])[:30]
open(path, 'w', encoding='utf-8').write(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
print('added to', FEEDS[sys.argv[1]], item['id'])
