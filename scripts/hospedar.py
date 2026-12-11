"""Hospeda vídeo/imagem num link PÚBLICO e DIRETO (o Instagram via API exige isso) usando o GitHub do próprio usuário + jsDelivr.
Uso: python ferramentas/hospedar.py ARQUIVO [--repo midia-publica] [--pasta ep01]
 - Precisa do GitHub CLI logado (gh auth login — o usuário faz o login).
 - Cria o repositório PÚBLICO na 1ª vez (avise o usuário: o que subir fica público).
 - Vídeo maior que 19 MB é comprimido automaticamente (jsDelivr só serve até 20 MB por arquivo).
 - Imprime a URL https://cdn.jsdelivr.net/gh/<usuario>/<repo>@main/<pasta>/<arquivo>"""
import sys, os, json, base64, pathlib, subprocess, tempfile, time, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import _amb  # noqa
a = sys.argv[1:]
if not a: sys.exit(__doc__)
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
repo = opt('--repo', 'midia-publica'); pasta = opt('--pasta', 'arquivos'); arq = pathlib.Path(a[0])
def gh(*x, inp=None): return subprocess.run(['gh', *x], capture_output=True, text=True, input=inp)
u = gh('api', 'user', '-q', '.login').stdout.strip()
if not u: sys.exit('GitHub CLI não está logado. O usuário precisa rodar: gh auth login')
if gh('api', f'repos/{u}/{repo}').returncode != 0:
    print(f'criando repositório público {u}/{repo} ...'); gh('repo', 'create', repo, '--public', '--description', 'Mídia pública para publicação')
    gh('api', '-X', 'PUT', f'repos/{u}/{repo}/contents/README.md', '-f', 'message=init', '-f', 'content=' + base64.b64encode(b'Midia publica.\n').decode())
src = arq
if arq.suffix.lower() in ('.mp4', '.mov') and arq.stat().st_size > 19e6:
    src = pathlib.Path(tempfile.gettempdir()) / (arq.stem + '_web.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(arq), '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-maxrate', '2200k', '-bufsize', '4400k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', str(src)], check=True)
    print(f'comprimido: {src.stat().st_size / 1e6:.1f} MB')
nome = src.name.replace(' ', '_'); caminho = f'{pasta}/{nome}'
body = {'message': f'upload {caminho}', 'content': base64.b64encode(src.read_bytes()).decode()}
ex = gh('api', f'repos/{u}/{repo}/contents/{caminho}', '-q', '.sha')
if ex.returncode == 0 and ex.stdout.strip(): body['sha'] = ex.stdout.strip()
tmp = pathlib.Path(tempfile.gettempdir()) / 'gh_put.json'; tmp.write_text(json.dumps(body))
r = gh('api', '-X', 'PUT', f'repos/{u}/{repo}/contents/{caminho}', '--input', str(tmp))
if r.returncode != 0: sys.exit('falhou ao subir: ' + r.stderr[:300])
url = f'https://cdn.jsdelivr.net/gh/{u}/{repo}@main/{caminho}'
for _ in range(10):
    try:
        req = urllib.request.Request(url, method='HEAD')
        with urllib.request.urlopen(req, timeout=30) as resp:
            if int(resp.headers.get('Content-Length', '0')) > 1000: break
    except Exception: pass
    time.sleep(3)
print(url)
