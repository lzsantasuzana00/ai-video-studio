"""Renderiza o episódio em 1080x1920 30fps com o áudio mixado e volume normalizado (-14 LUFS).
Uso: python ferramentas/render.py ep01 [--audio audio/ep01_mix.wav] [--saida "videos/Minha Serie 01.mp4"] [--sem-audio]
A duração vem de estudio.json (gravada pelo montar.py)."""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent)); import _amb  # ffmpeg + acentos
import sys, json, pathlib, subprocess, os, time
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from _servidor import pagina, RAIZ
a = sys.argv[1:]
if not a: sys.exit(__doc__)
def opt(n, d=None):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
ep = a[0]; cfg = json.loads((RAIZ / 'estudio.json').read_text(encoding='utf-8'))
dur = cfg['episodios'][ep]['duracao']
aud = opt('--audio', f'audio/{ep}_mix.wav'); out = opt('--saida', f'videos/{ep}.mp4'); semaudio = '--sem-audio' in a
aud = RAIZ / aud; out = RAIZ / out; out.parent.mkdir(exist_ok=True)
N = int(dur * 30); tmp = str(out) + '.tmp.mp4'
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-']
if not semaudio and aud.exists(): cmd += ['-i', str(aud), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest']
elif not semaudio: print(f'AVISO: áudio {aud} não existe — renderizando sem som')
cmd += ['-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp]
ff = subprocess.Popen(cmd, stdin=subprocess.PIPE); t0 = time.time()
with pagina(ep) as pg:
    for n in range(N):
        pg.evaluate(f'seek({n / 30})'); ff.stdin.write(pg.screenshot(type='jpeg', quality=92))
        if n % 150 == 0: print(f'{ep}: {100 * n // N}%  ({time.time() - t0:.0f}s)', flush=True)
ff.stdin.close(); assert ff.wait() == 0, 'ffmpeg falhou'
os.replace(tmp, out); print('pronto:', out)
