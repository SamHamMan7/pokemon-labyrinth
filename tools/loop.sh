# Two rounds: search-against-search battles, then a new fit on them. Low priority, four workers.
cd "$(dirname "$0")/.."; PY=../.tools/openvgc/venv-gpu/Scripts/python.exe
for r in 2 3; do for w in 1 2 3 4; do MS=420000 LA=1 LB=1 node tools/play.mjs self 99999 $((r*1000+w)) runs/s$r$w.bin runs/n$((r-1)).json & done; wait; $PY tools/fit.py runs/n$r.json 32 40 runs/s*.bin; done
for r in 2 3; do for s in 1 2 3 4; do MS=150000 LA=2 LB=2 node tools/play.mjs duel 9999 $((r*77+s)) - runs/n$r.json runs/n1.json & done; wait; done
