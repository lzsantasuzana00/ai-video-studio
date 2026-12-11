# Fase 2 — Estilo de vídeo e perfil de referência

## Perguntar ao usuário (uma mensagem só, curta)
1. Que estilo de vídeo você quer? Dê as opções que a pesquisa indicou, por exemplo:
   - POV desenhado com escolha A/B;
   - narrado em corrente ("Você quer X. Mas...");
   - ensinar errando;
   - golpes/segurança;
   - curiosidade;
   - outro.
2. Link do perfil de referência (Instagram/TikTok/YouTube) e, se tiver, 1 vídeo dele **baixado por você mesmo** em `referencias/` (só para estudo, nunca repostar).
3. Nicho/assunto, público e país.
4. Já tem perfil criado? Qual @?

## Analisar o perfil (navegador)
- Abra o link no navegador do agente: Claude Code usa o navegador embutido ou o Claude in Chrome; no Codex, use o navegador/busca se houver, senão peça prints.
  Se a página pedir login, **o usuário faz o login**: nunca digite senha.
- Anote:
  - bio e link;
  - seguidores;
  - nº de posts e frequência (datas dos últimos 12);
  - os 6 vídeos mais vistos (views, tema, duração);
  - padrão de capa;
  - séries e numeração;
  - como chama para comentar ou compartilhar;
  - como ganha dinheiro (link de curso, publi, loja).
- Leia 20–30 comentários dos vídeos top: o que o público pede, do que reclama, que palavras usa.

## Analisar o vídeo de referência (se o usuário forneceu o arquivo)
```
python ferramentas/referencia.py referencias/VIDEO.mp4 --transcrever
```
Gera folhas de quadros, a tira do gancho (0–3 s), o número de cortes, o volume e a transcrição.
**Olhe as imagens** e preencha `pesquisa/ref_<nome>.md`:
- estilo visual: 2D/3D, traço, cores, lente;
- câmera;
- personagens;
- legenda: posição, fonte, cor por personagem;
- elementos fixos: celular, balão, tela final;
- gancho;
- estrutura em atos;
- duração.

## Bíblia de estilo (`pesquisa/estilo.md`) — o que o estúdio vai seguir
- **Formato fixo do episódio** (tabela de tempo: 0–2 s gancho, viradas, final).
- **Visual**: o que copiar da referência (linguagem: POV, mãos, balão, legenda colorida) e o que tem que ser **original** (personagens, cenário, nome, paleta, história). Inspiração sim, cópia não.
- **Personagens fixos**: nome, aparência, voz Gemini, texto de estilo da voz e cor da legenda.
- **Plano de série**: nome da série, 5 primeiros episódios em uma linha cada, e onde entra a escolha A/B.

Mostre a bíblia ao usuário e espere o OK antes de construir.
