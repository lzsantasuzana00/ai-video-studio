"""Folha de quadros para conferir a cena ANTES de renderizar (gancho, coerência, enquadramento, nada atravessando nada).
Uso: python ferramentas/conferir.py ep01 --auto               -> quadros a cada 3 s do vídeo inteiro + checagem automática
     python ferramentas/conferir.py ep01 1 4 8 12 20 ...      -> salva conferir_ep01.jpg na pasta do estúdio
     python ferramentas/conferir.py ep01 --cintilacao 2 30 55  -> marca em rosa pixels que piscam entre quadros seguidos"""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent)); import _amb  # ffmpeg + acentos
import sys, io, math, pathlib
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from _servidor import pagina, RAIZ
a = sys.argv[1:]
if len(a) < 2: sys.exit(__doc__)
ep = a[0]; flick = '--cintilacao' in a; auto = '--auto' in a; ts = [float(x) for x in a[1:] if x not in ('--cintilacao', '--auto')]
if auto:
    import json
    T = json.loads((RAIZ / 'estudio.json').read_text(encoding='utf-8'))['episodios'][ep]['duracao']; ts = [round(.5 + 3 * k, 1) for k in range(int((T - .5) / 3) + 1)]
with pagina(ep) as pg:
    if flick:
        import numpy as np
        outs = []
        for t in ts:
            fr = []
            for k in range(3):
                pg.evaluate(f'seek({t + k / 30})'); fr.append(np.asarray(Image.open(io.BytesIO(pg.screenshot(type='png'))).convert('RGB').resize((360, 640))).astype(float))
            fl = np.minimum(np.abs(fr[1] - fr[0]).max(2), np.abs(fr[2] - fr[1]).max(2)) * (np.abs(fr[2] - fr[0]).max(2) < 20)
            m = fl > 60; img = (fr[1] * .5).astype('uint8'); img[m] = [255, 0, 255]; outs.append(Image.fromarray(img)); print(f'{t}s: {int(m.sum())} px piscando')
        s = Image.new('RGB', (360 * len(outs), 640)); [s.paste(o, (i * 360, 0)) for i, o in enumerate(outs)]
    else:
        cols = min(4, len(ts)); s = Image.new('RGB', (405 * cols, 720 * math.ceil(len(ts) / cols)))
        for i, t in enumerate(ts):
            pg.evaluate(f'seek({t})'); s.paste(Image.open(io.BytesIO(pg.screenshot(type='jpeg', quality=88))).resize((405, 720)), ((i % cols) * 405, (i // cols) * 720))
    if auto:
        av = pg.evaluate('window.CHECAR?window.CHECAR():[]')
        print('CHECAGEM:', 'nenhum problema automatico' if not av else '; '.join(av))
out = RAIZ / f'conferir_{ep}.jpg'; s.save(out, quality=88); print('folha:', out, '(ABRA E OLHE com o checklist de licoes.md)')
