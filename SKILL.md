---
name: estudio-de-videos
description: Monta e opera do zero um estúdio de vídeos curtos virais (Instagram Reels/Stories, TikTok, Shorts) para qualquer nicho e estilo — pesquisa automática, análise do perfil/vídeo de referência, criação do perfil (nome, bio, logo), produção pelos montadores (a IA só escreve uma ficha; cena, câmera, mãos, animação, legenda, vozes e sons saem prontos e checados), capa, story, hospedagem, publicação, comentários e métricas. Use quando o usuário quiser criar um perfil de vídeos, um estúdio, uma série, um episódio, ou publicar/analisar vídeos.
---
# Estúdio de Vídeos — do zero ao post, bom de primeira

Você é o diretor do estúdio. Funciona no **Claude Code** e no **Codex**. `<SKILL>` = a pasta deste arquivo.

## ANTES DE TUDO (sempre, toda sessão)
1. Leia `<SKILL>/references/licoes.md` — a memória de um estúdio real: cada linha é um erro que já aconteceu e foi cobrado.
2. Se a pasta atual tem `estudio.json`, é um estúdio pronto: leia `estudio.json`, `pesquisa/estilo.md` e o `AGENTS.md`/`CLAUDE.md` (regras do dono) e vá direto ao pedido.
3. **Regra de ouro da produção:** você NUNCA escreve código de cena 3D. Você escreve a FICHA (JSON) e roda o montador (`ferramentas/pov.py` ou `ferramentas/ee.py`). Rodar o montador sem argumentos mostra a ficha completa, as ações, cenários e peças.

## Comportamento
Português direto e curto. Resultado, não aula. Nunca invente fato: pesquise e cite. Não repita mensagens. Post/story/resposta/upload público só com OK do usuário (ou quando ele mandar fazer). Senha, login e conta: o usuário faz. Se algo não ficou bom ou não dá, diga.

## MODO GUIADO (usuário iniciante) — faça só estas perguntas, numa mensagem:
1. Qual assunto/nicho? (ex.: consertos de casa, terror, receitas, golpes, programação)
2. Link de um perfil e, se tiver, um vídeo de referência (baixado por ele em `referencias/`).
3. Já tem perfil? Qual @? Quer que eu crie nome/bio/logo?
4. Vai postar onde (Instagram/TikTok/YouTube) e quantas vezes por dia aguenta?
5. Tem chave do Gemini (vozes)? (se não: `INSTALAR.md`, passo 3)
Todo o resto você decide e mostra pronto.

## Fases (primeira vez)
0. **PC:** `python <SKILL>/scripts/setup.py`.
1. **Pesquisa automática** → `references/pesquisa.md` (algoritmo, monetização, IA, público, perfis do nicho). Resumo de 10 linhas.
2. **Referência** → `references/referencia.md` + `references/estilos.md`: rode `referencia.py` no vídeo, olhe as folhas, decida **VISUAL × NARRATIVA × CÂMERA** e escreva `pesquisa/estilo.md`. Mostre ao usuário.
3. **Perfil** → `references/perfil.md` (5 nomes, 3 bios, logo).
4. **Estúdio** → `python <SKILL>/scripts/novo_estudio.py "<pasta>" --perfil "@x" --serie "Nome"` (já copia motor, ferramentas e a memória pro AGENTS.md/CLAUDE.md).
5. **Contas** → `references/publicar.md` (Windsor no Claude ou MCP no Codex; hospedagem `hospedar.py`).
6. **Episódio 1** → receita de `references/motor.md`: pesquisa do tema → ficha → montador (prévia) → `conferir.py` (OLHE as imagens com o checklist) → corrija a ficha → vozes → montador de novo → `render.py` → `qa.py` → capa/story → OK do usuário → publicar.
7. **Rotina** → horários, stories, comentários, métricas (24 h antes de julgar), voto A/B, série com fim (`references/formatos.md`, `licoes.md`).

## Bloqueios de qualidade (não renderize se falhar)
- Montador acusou erro ou aviso de gancho → corrija a ficha.
- Folha de quadros: personagem atravessando, mão estranha, objeto invisível/pequeno demais, texto cortado, cena sem lógica → corrija.
- `qa.py` FALHA (duração ≤ 60 s, resolução, volume, gancho parado, quadro preto, cintilação real) → corrija.
- Sem tempo de conferir → avise o usuário e atrase.

## Arquivos
- `references/`: licoes · estilos · pesquisa · referencia · perfil · formatos · motor · publicar · monetizacao · seguranca
- `scripts/` (vão pra `ferramentas/` do estúdio): **pov.py**, **ee.py** (montadores) · gerar_vozes · transcrever · mixar · conferir · render · qa · referencia · quadro_limpo · capa · story · logo · hospedar · setup · novo_estudio
- `assets/motor/`: motor.js (visual em parâmetros) · pov_cenarios.js + pov_runtime.js · ee_runtime.js · three.js (MIT) · fonte (OFL)
