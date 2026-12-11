# Fase 1 — Pesquisa automática (fazer SEMPRE antes de criar o perfil)

Objetivo: decidir **nicho, formato e plataforma** com base em dados de agora, não em achismo.
Saída: `pesquisa/relatorio.md` no estúdio (modelo no fim deste arquivo).

## Regras de pesquisa
- Pesquise na web com a ferramenta do agente (Claude Code: WebSearch/WebFetch ou navegador; Codex: busca web, se estiver ligada).
  Sem acesso à web, avise o usuário e peça que ele cole os links e as prints.
- **Fonte primária primeiro**: central de ajuda da plataforma, blog oficial, post do chefe do produto (ex.: Adam Mosseri, do Instagram), relatório oficial (YouTube Culture & Trends, DataReportal).
- Blog de marketing é só pista. Diga isso quando usar ("segundo blog X, não confirmado pela plataforma").
- Toda afirmação do relatório leva fonte com data. Regra de plataforma muda: se o dado tiver mais de 6 meses, procure de novo.
- Nunca invente número. "Não achei fonte" é uma resposta válida.

## Buscas obrigatórias (troque [nicho]/[país]/[ano])
1. Algoritmo: `Instagram Reels ranking signals [ano] Mosseri`, `TikTok For You recommendation signals [ano]`, `YouTube Shorts algorithm [ano]`.
2. Monetização no país: `Instagram monetização requisitos [país] [ano] site:help.instagram.com`, `TikTok Creator Rewards requirements [país]`, `YouTube Partner Program Shorts requirements`.
3. Regras de IA: `Instagram AI label policy [ano]`, `TikTok AI-generated content label`, `Meta original content policy [ano]`.
4. Público: `DataReportal Digital [ano] [país]` (alcance de anúncio e gênero por plataforma).
5. Nicho: `[nicho] perfil viral Reels [ano]`, `[nicho] series animated shorts`, `perfis de IA que faturam [ano]` (procure matéria de jornal com números: BBC, Forbes, Folha...).
6. Concorrência: 3–5 perfis do nicho. Para cada um: seguidores, frequência, formato, capa, como ganha dinheiro (curso, publi, produto).

## O que já se sabia em dez/2026 (confirme se ainda vale)
- **Instagram**: Mosseri citou tempo assistido, curtidas por alcance e **envios por alcance** (compartilhar por DM) como sinais principais. Os envios pesam mais pra alcançar quem não segue. "Envio vale 3–5x" é número de blog.
- **TikTok**: os primeiros ~3 s e a taxa de conclusão pesam muito. As porcentagens de retenção que circulam são de blogs.
- **Série gera seguidor**: perfis de animação em episódios (capa padronizada, número gigante, "COMECE AQUI") crescem mais que vídeos soltos. Final com escolha A/B transforma comentário em roteiro.
- **YouTube Culture & Trends** (relatório "A nova onda da animação", 2025):
  - séries animadas independentes competem com estúdios grandes;
  - personagem original, série, meme e participação dos fãs funcionam.
- **Dinheiro**: view de vídeo curto paga pouco. Quem fatura usa o personagem e o perfil como funil para curso, publi, licença ou serviço (casos: BBC Brasil "Dona Maria", abr/2026; Forbes Brasil "FlyMedia/Zuka", abr/2026).
- Requisitos de monetização: ver `monetizacao.md`.

## Modelo do relatório (`pesquisa/relatorio.md`)
```
# Pesquisa — [nicho] — [data]
## 1. Como as plataformas distribuem hoje (com fontes)
## 2. Monetização no [país] (requisitos oficiais + o que é só blog)
## 3. Regras de IA e conteúdo original
## 4. Público (quem está em cada plataforma)
## 5. Perfis de referência do nicho (tabela: perfil | seguidores | formato | frequência | como ganha)
## 6. Recomendação: nicho, formato, plataforma principal, frequência, meta de 30 dias
## Fontes (link + data)
```
Mostre ao usuário um resumo de no máximo 10 linhas e siga para a fase 2.
