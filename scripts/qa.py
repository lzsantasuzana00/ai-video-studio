"""Checagem automática antes de postar.
Uso: python ferramentas/qa.py videos/ARQUIVO.mp4
Verifica: duração > 60 s (monetização), 1080x1920, volume (LUFS), gancho com movimento nos 2 primeiros s,
cintilação (pixels que piscam e voltam em 3 quadros seguidos) e quadros pretos."""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent)); import _amb  # ffmpeg + acentos
import sys, subprocess, re, json, numpy as np
F = sys.argv[1]; ok = True
def run(a): return subprocess.run(a, capture_output=True, text=True, encoding='utf-8', errors='ignore')
info = run(['ffmpeg', '-hide_banner', '-i', F]).stderr
dur = re.search(r'Duration: (\d+):(\d+):([\d.]+)', info); dur = int(dur[1]) * 3600 + int(dur[2]) * 60 + float(dur[3])
res = re.search(r'Video:.*?(\d{3,4})x(\d{3,4})', info)
def check(cond, msg):
    global ok; print(('OK   ' if cond else 'FALHA') + ' ' + msg); ok = ok and cond
check(dur > 60.5, f'duração {dur:.1f}s (precisa > 60 s)')
check(res and res[1] == '1080' and res[2] == '1920', f'resolução {res[1]}x{res[2]}' if res else 'resolução ?')
lufs = re.findall(r'I:\s+(-?[\d.]+) LUFS', run(['ffmpeg', '-hide_banner', '-i', F, '-af', 'ebur128', '-f', 'null', '-']).stderr)
L = float(lufs[-1]) if lufs else -99; check(-17 <= L <= -11, f'volume {L:.1f} LUFS (ideal -14)')
def frames(t, n=3):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', F, '-frames:v', str(n), '-vf', 'scale=270:480', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 480, 270, 3).astype(float)
a = frames(0.0, 1)[0]; b = frames(1.5, 1)[0]
mot = np.abs(a - b).mean(); check(mot > 4, f'gancho: movimento nos 2 primeiros s = {mot:.1f} (precisa > 4)')
check(a.mean() > 25, f'primeiro quadro não é preto (brilho {a.mean():.0f})')
worst = 0; wt = 0
for t in np.linspace(1, dur - 2, 14):
    f = frames(t)
    if len(f) < 3: continue
    fl = np.minimum(np.abs(f[1] - f[0]).max(2), np.abs(f[2] - f[1]).max(2)) * (np.abs(f[2] - f[0]).max(2) < 20)
    n = int((fl > 60).sum())
    if n > worst: worst, wt = n, t
check(worst < 1000, f'cintilação: pior trecho {worst} px em {wt:.1f}s ' + ('(ok)' if worst < 150 else '(AVISO: tremida de impacto ou pisca? conferir esse segundo)' if worst < 1000 else '(textura brigando: afastar superfícies)'))
print('\nRESULTADO:', 'PRONTO PRA POSTAR' if ok else 'CORRIGIR ANTES DE POSTAR')
