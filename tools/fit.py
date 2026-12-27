# Fits the position judge. python fit.py OUT.json HIDDEN EPOCHS DATA.bin...   CPU only, idle priority.
import sys, json, os, time, numpy as np, torch
if os.name == 'nt':
    import ctypes; ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x40)
torch.set_num_threads(4); torch.manual_seed(1); out, H, ep, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
D = np.concatenate([np.fromfile(f, np.float32).reshape(-1, 35) for f in files]); X, y = torch.tensor(D[:, :34]), torch.tensor(D[:, 34]); n = len(X); cut = int(n * .92)
tr, va = torch.arange(cut), torch.arange(cut, n); sw = torch.cat([torch.arange(17, 34), torch.arange(17)])
g = torch.nn.Sequential(torch.nn.Linear(34, H), torch.nn.ReLU(), torch.nn.Linear(H, 1)); f = lambda x: torch.tanh((g(x) - g(x[:, sw]))[:, 0])
opt = torch.optim.AdamW(g.parameters(), 3e-3, weight_decay=1e-4); B = 1024; steps = ep * cut // B; sch = torch.optim.lr_scheduler.OneCycleLR(opt, 6e-3, total_steps=steps + 1); t = time.time()
for s in range(steps):
    i = torch.randint(0, cut, (B,)); p = f(X[i]); loss = ((p - y[i]) ** 2).mean(); opt.zero_grad(); loss.backward(); opt.step(); sch.step()
    if time.time() - t > 50: break
with torch.no_grad():
    p = f(X[va]); base = ((y[va] - 0) ** 2).mean(); print('positions', n, 'held-out error', round(float(((p - y[va]) ** 2).mean()), 4), 'of', round(float(base), 4), 'right side', round(float((torch.sign(p) == torch.sign(y[va])).float().mean()), 4), 'secs', round(time.time() - t))
r = lambda a: [round(float(v), 4) for v in a.flatten()]
json.dump(dict(h=H, w1=r(g[0].weight.detach()), b1=r(g[0].bias.detach()), w2=r(g[2].weight.detach()), b2=0), open(out, 'w'))
