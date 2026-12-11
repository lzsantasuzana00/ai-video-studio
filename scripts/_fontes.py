"""Fontes portáteis (Windows, Mac, Linux): usa Bahnschrift se existir, senão a Poppins Bold que vem no motor."""
import pathlib
from PIL import ImageFont
RAIZ = pathlib.Path(__file__).resolve().parent.parent
_TITULO = ['C:/Windows/Fonts/bahnschrift.ttf', str(RAIZ / 'motor/fonts/Poppins-Bold.ttf'),
           '/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
_EMOJI = ['C:/Windows/Fonts/seguiemj.ttf', '/System/Library/Fonts/Apple Color Emoji.ttc', '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf']
def titulo(sz, variacao='Bold Condensed'):
    for f in _TITULO:
        try:
            fo = ImageFont.truetype(f, sz)
            try: fo.set_variation_by_name(variacao)
            except Exception: pass
            return fo
        except OSError: continue
    return ImageFont.load_default(sz)
def emoji(sz=64):
    for f in _EMOJI:
        try: return ImageFont.truetype(f, sz if 'seguiemj' in f else 109)
        except OSError: continue
    return None
