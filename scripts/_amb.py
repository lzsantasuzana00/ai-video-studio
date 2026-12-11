"""Ambiente: garante que o ffmpeg seja achado (setup.py copia para ~/bin) e que o terminal aceite acentos."""
import os, sys, pathlib, shutil
_bin = pathlib.Path.home() / 'bin'
if _bin.exists(): os.environ['PATH'] = str(_bin) + os.pathsep + os.environ.get('PATH', '')
if not shutil.which('ffmpeg'):
    try:
        import imageio_ffmpeg; _bin.mkdir(exist_ok=True)
        dst = _bin / ('ffmpeg.exe' if os.name == 'nt' else 'ffmpeg'); shutil.copy(imageio_ffmpeg.get_ffmpeg_exe(), dst); dst.chmod(0o755)
    except Exception: pass
for s in (sys.stdout, sys.stderr):
    try: s.reconfigure(encoding='utf-8')
    except Exception: pass
