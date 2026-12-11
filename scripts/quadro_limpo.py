"""Quadro do episódio SEM legendas/balões (fundo para capa e stories).
Uso: python ferramentas/quadro_limpo.py ep01 12.5 capas/fundo_ep01.png"""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent)); import _amb  # ffmpeg + acentos
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from _servidor import pagina, RAIZ
if len(sys.argv) < 4: sys.exit(__doc__)
ep, t, out = sys.argv[1], float(sys.argv[2]), RAIZ / sys.argv[3]; out.parent.mkdir(exist_ok=True)
with pagina(ep) as pg:
    pg.evaluate(f'seek({t})'); pg.evaluate("document.querySelectorAll('#ovl').forEach(e=>e.style.display='none')"); pg.screenshot(path=str(out))
print('ok', out)
