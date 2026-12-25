#!/usr/bin/env python3
"""Dec 23 (Brandon): second and third person endings with i, as in Kewün Newen since its translator's review:
-ymi -> -imi, -ymu -> -imu, -ymün -> -imün, -yngu -> -ingu, -yngün -> -ingün.
Kept on purpose: the pronouns eymi, eymu, eymün; feymu (fey mew); third person singular -y.
  python3 tools/endings_i.py [--write] files...    run it again on text brought in from a game that still writes y (another app)"""
import re,sys,collections
RX=re.compile(r"(?<![A-Za-z0-9+/=_ñüÑÜáéíóú])([A-ZÑÜ]?[a-zñü]*)y(mi|mu|mün|ngu|ngün)(?![A-Za-z0-9+/=_ñüáéíóú])")
KEEP={'eymi','eymu','eymün','feymu'}
def conv(t,C=None):
    def f(m):
        w=m.group(0);s=m.group(1)
        if w.lower() in KEEP:return w
        if C is not None:C[w]+=1
        return s+'i'+m.group(2)
    return RX.sub(f,t)
if __name__=='__main__':
    wr='--write' in sys.argv;C=collections.Counter()
    for p in [a for a in sys.argv[1:] if a!='--write']:
        t=open(p,encoding='utf-8').read();n=conv(t,C)
        if wr and n!=t:open(p,'w',encoding='utf-8').write(n)
    print(sum(C.values()),'changes,',len(C),'forms')
    if not wr:print(' '.join(sorted(C)))
