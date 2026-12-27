# tools/patch.py FILE: applies "old ===> new" pairs separated by lines of ----
import sys
def sub(p,L):
    s=open(p,encoding='utf8').read()
    for a,b in L:
        assert a in s,(p,a[:70].encode('ascii','replace')); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
