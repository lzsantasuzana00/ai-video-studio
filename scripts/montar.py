"""Monta o episódio: junta motor.js + sua(s) cena(s) num arquivo motor/<ep>.js que o navegador carrega.
Uso: python ferramentas/montar.py ep01 cena_ep01.js [outras_libs.js ...] --duracao 62 --contato "Mãe"
 - As cenas/libs ficam em motor/. Ordem: libs reaproveitáveis primeiro (personagens, cenários), a cena do episódio por último.
 - --duracao: duração total do vídeo em segundos (precisa passar de 60 s para os bônus/monetização; ver references/monetizacao.md).
 - --contato: nome que aparece no celular/WhatsApp e no balão de mensagem."""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent)); import _amb  # ffmpeg + acentos
import sys, pathlib, json
RAIZ = pathlib.Path(__file__).resolve().parent.parent; M = RAIZ / 'motor'
a = sys.argv[1:]
if len(a) < 2: sys.exit(__doc__)
def opt(n, d=None):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
dur = float(opt('--duracao', '60')); contato = opt('--contato', 'Contato')
ep, partes = a[0], a[1:]
txt = f'window.POV_T={dur};window.POV_CONTATO={json.dumps(contato, ensure_ascii=False)};\n' + (M / 'motor.js').read_text(encoding='utf-8')
for p in partes:
    f = M / p
    if not f.exists(): sys.exit(f'Não achei motor/{p}')
    txt += '\n' + f.read_text(encoding='utf-8')
(M / f'{ep}.js').write_text(txt, encoding='utf-8')
cfg = RAIZ / 'estudio.json'
if cfg.exists():
    c = json.loads(cfg.read_text(encoding='utf-8')); c.setdefault('episodios', {})[ep] = {'duracao': dur, 'partes': partes, 'contato': contato}
    cfg.write_text(json.dumps(c, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'montado: motor/{ep}.js ({dur}s)')
