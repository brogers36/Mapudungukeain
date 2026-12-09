"""Clean-up of augusta1916_entries.json after finish16.py (2026-12-08).
Usage: python3 limpieza16.py augusta1916_entries.json [REPORT.tsv]   (rewrites the file in place)

1. Sub-forms that the alignment filed under a bare ending (chi, pun, pum, nün, tun, lün) go back to their group:
   Augusta prints them as «—chi», «—pun» under fenṯe, pichi, düngu, and the scan lost the root.
2. yen: the common sense (llevar) goes first, so the short meaning is not the rare Panguipulli one.
3. «[forma ilegible en el escaneo]» (finish16.py: a sub-entry whose form could not be read):
   - dropped when the text right after it already gives the form (a word sharing the headword's first three letters
     followed by a comma or a label): the form is there, only the dash before it was unreadable;
   - the whole sub-entry is dropped when nothing is left but the marker and one scanned token (smüna, npuwün): it has
     no definition to keep;
   - otherwise kept, and the entry is listed in the report for a person to read in the scan.
4. Labels printed twice («s.. la red», «adj.. angkün») and «—=» read for «=».
Each change is written to the report (headword, rule, before, after)."""
import json, re, sys
F = sys.argv[1]
E = json.load(open(F, encoding='utf-8'))
REP = []
M = '[forma ilegible en el escaneo]'
LAB = r'(?:s|n|tr|ir|r|a|adj|adv|partíc|interj|rec|ger|num|pron|conj|posp|prep|expr|imper|impers|c|v|ant|t|intr|refl)\.'

def rep(h, rule, a, b): REP.append((h, rule, a, b))

# 1. sub-forms filed under a bare ending: (from, text prefix, to, [split point, second headword])
MOVES = [
    ('chi', 'adj., tantos, tantas.', 'fenṯechi', (')|', 'fenṯedüngun')),
    ('pun', 'n., terminar allá;', 'fenṯepun', None),
    ('pum', 'expr. adv., (fente amulechi pun)', 'fenṯepuṉ', None),
    ('nün', 'n., ser tan grande.', 'fenṯenün', None),
    ('tun', 'n., volverse corto, chico, poco.', 'pichiwün', None),
    ('lün', 'tr., hacer hablar; leer algo;', 'düngulün', None),
]
for src, pre, dst, split in MOVES:
    ts = E.get(src) or []
    hit = [t for t in ts if t.startswith(pre)]
    if not hit: continue
    t = hit[0]; ts.remove(t)
    parts = [(dst, t)]
    if split and split[0] in t:
        a, b = t.split(split[0], 1); parts = [(dst, a.strip()), (split[1], b.strip())]
    for h, x in parts:
        x = re.sub('^' + h + r',\s*', '', x)
        E.setdefault(h, [])
        if x not in E[h]: E[h].append(x)
        rep(src, 'subforma movida a ' + h, t, x)
    if not ts: del E[src]
# pun keeps only its own sub-entry «— npuwün» = pun, n., = puwün
if E.get('pun') == [M + ' npuwün.']:
    E['pun'] = ['n., = puwün.']; rep('pun', 'reparada por contexto', M + ' npuwün.', 'n., = puwün.')

# 2. yen: llevar first
if 'yen' in E:
    k = [t for t in E['yen'] if t.startswith('tr., llevar algo')]
    if k: E['yen'].remove(k[0]); E['yen'].insert(0, k[0]); rep('yen', 'sentido común primero', '', k[0][:60])

# 3. unreadable forms
WORD = r'[a-zñüḻṉṯ]+'
for h in list(E):
    out = []
    for t in E[h]:
        orig = t
        if M in t:
            pref = re.sub(r'[^a-zñüḻṉṯ]', '', h)[:3]
            def fix(m):
                after = t[m.end():].lstrip()
                w = re.match(WORD, after)
                if w and len(pref) == 3 and w.group(0).startswith(pref) and re.match(WORD + r'(?:\s*,|\s+' + LAB + ')', after):
                    return ''
                return m.group(0)
            t = re.sub(re.escape(M) + r'\s*', fix, t).strip()
            if re.fullmatch(re.escape(M) + r'\s*\S{1,25}?[.,|]*', t):
                rep(h, 'subentrada sin definición eliminada', orig, ''); continue
            if t != orig and re.fullmatch(r'\S{1,25}[.,]*', t):
                rep(h, 'subentrada sin definición eliminada', orig, ''); continue
            if t != orig: rep(h, 'forma legible tras la marca', orig, t)
            elif M in t: rep(h, 'forma ilegible: revisar en el escaneo', orig, '')
        # 4. labels printed twice; «—=» for «=»
        u = re.sub(r'^(' + LAB[3:-3] + r')\.\.\s+V\.\s+(' + WORD + r')\.$', r'\1., = \2.', t)
        u = re.sub(r'^(' + LAB[3:-3] + r')\.\.\s+', r'\1., ', u)
        if u != t: u = re.sub(r'^((?:' + LAB[3:-3] + r')\.,)\s+(' + WORD + r')(?:, (?:' + LAB[3:-3] + r')\.)?\.?$', r'\1 = \2.', u)
        u = re.sub(r'(?<=\.)\s*—\s*=\s*', ' = ', u).replace('==', '=')
        if u != t: rep(h, 'etiqueta o signo', t, u); t = u
        out.append(t)
    if out: E[h] = out
    else: del E[h]
json.dump(E, open(F, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
if len(sys.argv) > 2:
    with open(sys.argv[2], 'w', encoding='utf-8') as f:
        f.write('titular\tregla\tantes\tdespués\n')
        for r in REP: f.write('\t'.join(x.replace('\t', ' ') for x in r) + '\n')
from collections import Counter
print(len(E), 'headwords;', dict(Counter(r[1] if not r[1].startswith('subforma') else 'subforma movida' for r in REP)))
