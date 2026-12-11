"""Logo/foto de perfil 1080x1080: recorte circular do personagem + anel colorido + contorno preto.
Uso: python ferramentas/logo.py FUNDO.png SAIDA.png [cor_anel] [cx 0-1] [cy 0-1] [zoom]
Ex.: python ferramentas/logo.py capas/logo_fundo.png capas/logo.png "#f8d84a" 0.5 0.35 0.9"""
import sys
from PIL import Image, ImageDraw
if len(sys.argv) < 3: sys.exit(__doc__)
src, out = sys.argv[1], sys.argv[2]; cor = sys.argv[3] if len(sys.argv) > 3 else '#f8d84a'
cx, cy, z = (float(x) for x in (sys.argv[4:7] + ['0.5', '0.35', '0.9'][len(sys.argv[4:7]):]))
im = Image.open(src).convert('RGB'); W, H = im.size; lado = int(min(W, H) * z)
x0 = int(min(max(cx * W - lado / 2, 0), W - lado)); y0 = int(min(max(cy * H - lado / 2, 0), H - lado))
rosto = im.crop((x0, y0, x0 + lado, y0 + lado)).resize((900, 900), Image.LANCZOS)
S = 1080; base = Image.new('RGB', (S, S), cor); m = Image.new('L', (900, 900), 0); ImageDraw.Draw(m).ellipse((0, 0, 899, 899), fill=255)
base.paste(rosto, (90, 90), m); d = ImageDraw.Draw(base)
d.ellipse((84, 84, 996, 996), outline='#0a0a0a', width=14); d.ellipse((6, 6, S - 7, S - 7), outline='#0a0a0a', width=12)
base.save(out); print('logo:', out)
