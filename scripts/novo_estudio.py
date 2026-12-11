"""Cria um estúdio novo (pasta de trabalho do usuário) a partir da skill.
Uso: python <pasta da skill>/scripts/novo_estudio.py "CAMINHO/MeuEstudio" --perfil "@meuperfil" --serie "Nome da Série"
Cria: motor/ (render 3D com cara de desenho), ferramentas/ (scripts), roteiros/ falas/ audio/ videos/ capas/ pesquisa/ referencias/,
      estudio.json (configuração), AGENTS.md e CLAUDE.md (contexto do projeto para Codex e Claude Code).
Não sobrescreve nada que já exista."""
import sys, json, shutil, pathlib
SKILL = pathlib.Path(__file__).resolve().parent.parent
a = sys.argv[1:]
if not a: sys.exit(__doc__)
def opt(n, d=''):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
perfil, serie = opt('--perfil'), opt('--serie')
R = pathlib.Path(a[0]).expanduser().resolve(); R.mkdir(parents=True, exist_ok=True)
for d in ['roteiros', 'falas', 'audio', 'videos', 'capas', 'pesquisa', 'referencias']: (R / d).mkdir(exist_ok=True)
if not (R / 'motor').exists(): shutil.copytree(SKILL / 'assets' / 'motor', R / 'motor')
F = R / 'ferramentas'; F.mkdir(exist_ok=True)
for s in (SKILL / 'scripts').glob('*.py'):
    if s.name not in ('setup.py', 'novo_estudio.py'): shutil.copy(s, F / s.name)
cfg = R / 'estudio.json'
if not cfg.exists():
    cfg.write_text(json.dumps({'perfil': perfil, 'serie': serie, 'nicho': '', 'estilo': '', 'referencias': [],
        'vozes': {}, 'estilos_voz': {}, 'cores_legenda': {}, 'horarios': ['12:00', '19:00'], 'episodios': {}}, ensure_ascii=False, indent=1), encoding='utf-8')
licoes = (SKILL / 'references' / 'licoes.md').read_text(encoding='utf-8')
ctx = f"""# Estúdio de vídeos curtos {perfil}
Projeto criado pela skill **estudio-de-videos**. Antes de qualquer tarefa de vídeo, carregue a skill (Claude Code: /estudio-de-videos · Codex: $estudio-de-videos).
- Configuração viva: `estudio.json` (perfil, série, vozes fixas por personagem, episódios).
- Pesquisa e decisões de estilo: `pesquisa/` (relatório, referência, estilo.md). Leia antes de criar episódio.
- Produção: SEMPRE pelos montadores `ferramentas/pov.py` e `ferramentas/ee.py` (a IA escreve só a ficha JSON). Rodar sem argumentos mostra o formato.
- Regras do dono (anote aqui o que ele cobrar, para não repetir erro):
  - 

---
{licoes}
"""
for n in ('AGENTS.md', 'CLAUDE.md'):
    if not (R / n).exists(): (R / n).write_text(ctx, encoding='utf-8')
print('estúdio pronto em', R)
