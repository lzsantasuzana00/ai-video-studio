"""Capa de série no padrão que viraliza (série com número gigante): título no topo, número do episódio gigante, etiqueta colorida.
Uso: python capa.py (VIDEO.mp4|QUADRO.png) SEGUNDO "TITULO DA SERIE" EP [etiqueta] [saida.png]
  etiqueta: "COMECE AQUI" (ep 1), "EPISÓDIO" (padrão), "EPISÓDIO FINAL"
Texto fica dentro da área segura do grid 4:5 (y 285..1635)."""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent)); import _amb  # ffmpeg + acentos
import sys, subprocess, io
from PIL import Image, ImageDraw, ImageFont, ImageFilter
vid, t, title, ep = sys.argv[1], sys.argv[2], sys.argv[3].upper(), int(sys.argv[4])
tag = (sys.argv[5] if len(sys.argv) > 5 else ('COMECE AQUI' if ep == 1 else 'EPISÓDIO')).upper()
out = sys.argv[6] if len(sys.argv) > 6 else f'capa_ep{ep:02d}.png'
if vid.lower().endswith(('.png', '.jpg', '.jpeg')): im = Image.open(vid).convert('RGB').resize((1080, 1920))  # quadro limpo (motor/quadro_limpo.py)
else:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', vid, '-frames:v', '1', '-vf', 'scale=1080:1920', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    im = Image.open(io.BytesIO(raw)).convert('RGB')
# escurece base e topo pra leitura
ov = Image.new('L', im.size, 0); d = ImageDraw.Draw(ov)
for y in range(1920):
    a = 0
    if y < 520: a = int(200 * (1 - y / 520))
    if y > 1050: a = max(a, int(235 * min(1, (y - 1050) / 450)))
    d.line([(0, y), (1080, y)], fill=a)
im = Image.composite(Image.new('RGB', im.size, (0, 0, 0)), im, ov)
import sys as _s, pathlib as _p; _s.path.insert(0, str(_p.Path(__file__).resolve().parent)); import _fontes
F = lambda s: _fontes.titulo(s, 'Bold')
def font(sz):  # Bahnschrift variável -> Bold Condensed
    f = F(sz)
    try: f.set_variation_by_name('Bold Condensed')
    except Exception: pass
    return f
g = ImageDraw.Draw(im)
def ctext(y, s, f, fill, stroke=8):
    w = g.textlength(s, font=f); g.text(((1080 - w) / 2, y), s, font=f, fill=fill, stroke_width=stroke, stroke_fill=(10, 10, 10))
ctext(320, title, font(110), (255, 255, 255), 10)
g.rectangle([490, 450, 590, 458], fill=(232, 64, 47))
col = {'COMECE AQUI': (47, 97, 230), 'EPISÓDIO FINAL': (90, 200, 90)}.get(tag, None)
ft = font(60)
if col:
    w = g.textlength(tag, font=ft) + 70; x = (1080 - w) / 2
    g.rounded_rectangle([x, 1150, x + w, 1240], 45, fill=col, outline=(10, 10, 10), width=6); ctext(1158, tag, ft, (255, 255, 255), 0)
else:
    ctext(1160, tag, ft, (232, 64, 47), 6)
ctext(1250, f'{ep:02d}', font(330), (255, 255, 255), 12)
im.save(out); print('capa:', out)
