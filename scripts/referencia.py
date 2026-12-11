"""Analisa um VÍDEO de referência (baixado/gravado pelo próprio usuário, só para estudo) e gera material para a pesquisa:
 - folhas de quadros (1 a cada 2 s) para ver cenário, personagens, cores, enquadramento, legendas, tela final
 - tira de movimento dos 3 primeiros segundos (o gancho)
 - número de cortes de cena, duração, volume (LUFS) e — opcional — transcrição com tempos
Uso: python ferramentas/referencia.py referencias/video.mp4 [--transcrever]
Saída: pesquisa/ref_<nome>_*.jpg e pesquisa/ref_<nome>.md (dados para o relatório de estilo)."""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent)); import _amb  # ffmpeg + acentos
import sys, subprocess, pathlib, re, json
RAIZ = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) < 2: sys.exit(__doc__)
v = pathlib.Path(sys.argv[1]); v = v if v.is_absolute() else RAIZ / v
nome = re.sub(r'[^a-z0-9]+', '_', v.stem.lower())[:30]; P = RAIZ / 'pesquisa'; P.mkdir(exist_ok=True)
def ff(*a): return subprocess.run(['ffmpeg', '-hide_banner', *a], capture_output=True, text=True, encoding='utf-8', errors='ignore')
info = ff('-i', str(v)).stderr
dur = re.search(r'Duration: (\d+):(\d+):([\d.]+)', info); dur = int(dur[1]) * 3600 + int(dur[2]) * 60 + float(dur[3])
res = re.search(r'Video:.*?(\d{3,4})x(\d{3,4})', info)
ff('-v', 'error', '-i', str(v), '-vf', 'fps=1/2,scale=240:-1,tile=8x3', '-y', str(P / f'ref_{nome}_folha%d.jpg'))
ff('-v', 'error', '-ss', '0', '-t', '3', '-i', str(v), '-vf', 'fps=5,scale=180:-1,tile=15x1', '-frames:v', '1', '-y', str(P / f'ref_{nome}_gancho.jpg'))
cortes = ff('-i', str(v), '-vf', "select='gt(scene,0.35)',showinfo", '-f', 'null', '-').stderr.count('pts_time')
lufs = re.findall(r'I:\s+(-?[\d.]+) LUFS', ff('-i', str(v), '-af', 'ebur128', '-f', 'null', '-').stderr)
md = [f'# Referência: {v.name}', f'- Duração: {dur:.1f}s  | Resolução: {res[1]}x{res[2]}' if res else f'- Duração: {dur:.1f}s',
      f'- Cortes de cena: {cortes} (≈ 1 corte a cada {dur / max(1, cortes):.1f}s)', f"- Volume: {lufs[-1] if lufs else '?'} LUFS",
      f'- Folhas de quadros: pesquisa/ref_{nome}_folha*.jpg  | Gancho (0–3 s): pesquisa/ref_{nome}_gancho.jpg',
      '', '## Para preencher olhando as folhas (o agente descreve):', '- Estilo visual (traço, cores, lente, 2D/3D):', '- Câmera (POV? fixa? anda?):',
      '- Personagens (quantos, como são, como se mexem):', '- Legendas (posição, fonte, cores por personagem):', '- Elementos fixos (balão de mensagem, celular, tela final, botões):',
      '- Gancho dos 3 primeiros segundos:', '- Estrutura (atos, viradas, final/cliffhanger):']
if '--transcrever' in sys.argv:
    subprocess.run([sys.executable, str(pathlib.Path(__file__).parent / 'transcrever.py'), str(v)])
    md.append(f'- Transcrição: {v.name}.tempos.json')
(P / f'ref_{nome}.md').write_text('\n'.join(md), encoding='utf-8'); print('\n'.join(md))
