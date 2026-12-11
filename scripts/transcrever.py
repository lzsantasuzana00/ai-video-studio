"""Transcreve áudio com tempo de cada palavra (faster-whisper) e separa as falas por silêncio.
Uso: python ferramentas/transcrever.py falas/ep01/*.wav         (ou um vídeo de referência .mp4)
Saída: imprime as falas com início/fim e salva <arquivo>.tempos.json ao lado."""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent)); import _amb  # ffmpeg + acentos
import sys, json, glob, pathlib, subprocess, numpy as np
if len(sys.argv) < 2: sys.exit(__doc__)
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
arqs = [f for a in sys.argv[1:] for f in glob.glob(a)]
for f in arqs:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32)
    segs, _ = m.transcribe(a, language='pt', word_timestamps=True)
    palavras = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
    # agrupa em falas: quebra quando o silêncio entre palavras passa de 0,55 s
    falas = []; cur = None
    for p in palavras:
        if cur and p[0] - cur['fim'] < .55: cur['fim'] = p[1]; cur['texto'] += ' ' + p[2]
        else:
            if cur: falas.append(cur)
            cur = {'inicio': p[0], 'fim': p[1], 'texto': p[2]}
    if cur: falas.append(cur)
    print(f'\n== {f}  ({len(a) / 16000:.1f}s)')
    for x in falas: print(f"  {x['inicio']:6.2f} – {x['fim']:6.2f}  {x['texto']}")
    pathlib.Path(f + '.tempos.json').write_text(json.dumps({'palavras': palavras, 'falas': falas}, ensure_ascii=False, indent=1), encoding='utf-8')
