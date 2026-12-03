import csv, sys, io, os
sys.path.insert(0, os.path.dirname(__file__))
from analyze import analyze, enc, nlp, ROOT
src=ROOT + '/src/content/en/words.tsv'
lines=open(src,encoding='utf-8').read().rstrip('\n').split('\n')
H=lines[0].split('\t')
add=[c for c in ('gram','gram2','gram3') if c not in H]
H2=H+add
out=['\t'.join(H2)]
texts=[]; idx=[]
for i,l in enumerate(lines[1:],1):
    r=l.split('\t'); r+=['']*(len(H2)-len(r))
    for k,g in (('example','gram'),('example2','gram2'),('example3','gram3')):
        e=r[H.index(k)] if k in H else ''
        if e: texts.append(e); idx.append((i,g))
    lines[i]=r
res={}
for (i,g),t in zip(idx,texts): res[(i,g)]=enc(analyze(t))
for i in range(1,len(lines)):
    r=lines[i]
    for g in ('gram','gram2','gram3'):
        if (i,g) in res: r[H2.index(g)]=res[(i,g)]
    out.append('\t'.join(r))
open(src,'w',encoding='utf-8').write('\n'.join(out)+'\n')
empty=sum(1 for v in res.values() if not v)
print(len(res),'empty',empty)
