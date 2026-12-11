"""Instala tudo que o estúdio precisa (só pacotes oficiais do PyPI + o Chromium oficial do Playwright). Rode UMA vez.
Uso: python <pasta da skill>/scripts/setup.py
Instala: numpy scipy soundfile pillow imageio-ffmpeg playwright faster-whisper  + Chromium  + ffmpeg em ~/bin
Não pede nem grava senha. A chave do Gemini (vozes) é configurada por você — veja INSTALAR.md."""
import subprocess, sys, os, shutil, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
REQ = ROOT / 'requirements.txt'
def run(*a): print('>', ' '.join(a)); return subprocess.run(a).returncode == 0
if sys.version_info < (3, 9): sys.exit('Precisa de Python 3.9 ou mais novo (python.org).')
ok = run(sys.executable, '-m', 'pip', 'install', '--upgrade', '-r', str(REQ))
ok &= run(sys.executable, '-m', 'playwright', 'install', 'chromium')
import imageio_ffmpeg
b = pathlib.Path.home() / 'bin'; b.mkdir(exist_ok=True); dst = b / ('ffmpeg.exe' if os.name == 'nt' else 'ffmpeg')
shutil.copy(imageio_ffmpeg.get_ffmpeg_exe(), dst); dst.chmod(0o755); print('ffmpeg ->', dst)
tem_chave = bool(os.environ.get('GEMINI_API_KEY'))
print('\n=== RESUMO ===')
print('Pacotes + Chromium:', 'OK' if ok else 'FALHOU (veja as mensagens acima)')
print('ffmpeg:', dst)
print('Chave do Gemini (vozes):', 'encontrada' if tem_chave else 'ainda não — crie em https://aistudio.google.com/apikey e veja INSTALAR.md (pode também usar um arquivo .env no estúdio)')
