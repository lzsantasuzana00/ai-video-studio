"""Story 1080x1920 (JPEG) no estilo da série: fundo = quadro limpo do vídeo, faixas de texto com contorno.
Uso: python ferramentas/story.py FUNDO.png SAIDA.jpg "LINHA GRANDE 1|LINHA GRANDE 2" "linha pequena 1|linha pequena 2" [cor_destaque] ["NOME DA SÉRIE"]
Ex.: python ferramentas/story.py capas/fundo.png capas/story.jpg "A OPÇÃO A|VENCEU" "Parte 2 sai HOJE 🔥|Segue pra não perder 🔔"
(emoji só nas linhas pequenas; nas grandes a fonte não tem emoji)"""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent)); import _amb  # ffmpeg + acentos
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
bg, out, big, small = sys.argv[1], sys.argv[2], sys.argv[3].split('|'), sys.argv[4].split('|')
cor = sys.argv[5] if len(sys.argv) > 5 else '#f8d84a'
im = Image.open(bg).convert('RGB').resize((1080, 1920)).filter(ImageFilter.GaussianBlur(2))
dark = Image.new('RGB', im.size, (0, 0, 0)); im = Image.blend(im, dark, .45)
import pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import _fontes
def font(sz, cond=True): return _fontes.titulo(sz, 'Bold Condensed' if cond else 'Bold')
emo = _fontes.emoji(64)
g = ImageDraw.Draw(im)
def center(y, txt, f, fill, stroke=10):
    w = g.textlength(txt, font=f); g.text(((1080 - w) / 2, y), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill=(10, 10, 10))
y = 560
for i, l in enumerate(big):
    center(y, l, font(170), cor if i == len(big) - 1 else '#ffffff', 12); y += 190
y += 40
for l in small:
    txt = ''.join(ch for ch in l if ord(ch) < 0x2000).strip(); em = ''.join(ch for ch in l if ord(ch) >= 0x2000)
    f = font(72, False); w = g.textlength(txt, font=f) + (80 if em else 0); x = (1080 - w) / 2
    g.text((x, y), txt, font=f, fill='#ffffff', stroke_width=8, stroke_fill=(10, 10, 10))
    if em and emo: g.text((x + g.textlength(txt, font=f) + 14, y - 4), em, font=emo, embedded_color=True)
    y += 100
# selo da série
SERIE = (sys.argv[6] if len(sys.argv) > 6 else '').upper()
if SERIE:
    wS = g.textlength(SERIE, font=font(58)) + 70; g.rounded_rectangle([(1080 - wS) / 2, 300, (1080 + wS) / 2, 380], 40, fill='#2f61e6', outline='#0a0a0a', width=6); center(308, SERIE, font(58), '#ffffff', 0)
im.save(out, quality=92); print('story:', out)
