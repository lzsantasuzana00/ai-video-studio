# Formatos que funcionam + regras de roteiro

## Regras de todo vídeo
- **Mais de 60 s** (alguns programas de bônus exigem vídeo com mais de 1 min). Se faltar tempo, ponha pausas dramáticas, não enrolação.
- **Gancho em 0–2 s**: começa no perigo, no erro, na explosão ou numa frase forte. Nunca tela parada, editor vazio ou logo.
- Uma pergunta na cabeça de quem assiste até o fim. Uma virada a cada ~10 s.
- Legenda grande no meio-baixo da tela, com cor por personagem. Fica fora da área dos botões do app.
- Final com chamada concreta:
  - votar A/B;
  - "comenta qual eu explico";
  - "manda pra quem...": pedir envio aumenta os envios, que é sinal forte no Instagram.
- **Coerência cena × áudio** (o erro mais cobrado pelos donos):
  - quem recebe a ordem na fala é quem age na tela;
  - quem fala fica virado para quem ouve;
  - toda ação física dita (fechar janela, trancar porta, sentar, levantar, andar) é **animada**;
  - nada de boneco congelado nem atravessando móvel.
  - Planeje a encenação inteira em tabela antes de animar.
- Precisão: assunto técnico ou de fato real só com fonte. Nunca acuse pessoa real. Nada de tutorial de trapaça, golpe ou crime: só explique em alto nível e mostre a consequência.

## Formato A — Série POV com escolha (A/B)
- Câmera em primeira pessoa (mãos do "você" embaixo, celular na mão, mensagens em balão no topo), sem narrador: só diálogo. O "você" também fala.
- Estrutura de 60–100 s:
  - **0–2 s**: estranheza (barulho, mensagem, batida);
  - **2–40 s**: tensão crescendo, com 2–3 viradas;
  - **40–60 s**: clímax e cliffhanger;
  - **final**: "O QUE VOCÊ FARIA?" + 2 botões + "Comenta aqui".
- **O voto decide o próximo episódio.** Se der, faça as duas versões (A e B) e publique a vencedora. Episódio no mesmo dia (frequência > perfeição).
- Capa padronizada: nome da série no topo, número gigante, "COMECE AQUI" no ep 1 (`capa.py`).

## Formato B — Narrado em corrente
"Você quer X. Mas [problema]. Então você [solução]. Esse é o [termo técnico]. Mas... [consequência]." A frase da consequência se repete como bordão (ex.: "E lá se vai a sua conta"). O final é irônico ("Parabéns: ...") + "Comenta qual eu explico no próximo!".
- Humor de desenho: sons cartoon (boing, pop, whoosh, crash) e "desgraça física" a cada bordão.

## Formato C — Ensinar errando (programação, idiomas, matemática...)
Escreve → roda → **erro real** (mensagem verdadeira) → explica → corrige → nome técnico. O gancho é o erro explodindo nos primeiros 2 s. O final recomenda um curso gratuito conhecido (com sinceridade, sem publi falsa).

## Formato D — Golpes e segurança
Situação real com "você" → emoção → pergunta → explicação → mito derrubado → mentira do golpista exposta → solução. Formato genérico ("5 dicas de segurança") não prende.

## Texto de estilo da voz (sempre junto do roteiro)
Para cada personagem, 1–2 frases: idade/jeito, emoção, ritmo e o que enfatizar.
Ex.: "Mulher idosa do interior, voz baixa e firme, com medo contido; fala devagar e sussurra quando ouve barulho."
Gíria que o TTS lê errado: escreva como pronunciar ("pronuncie 'xit' como 'xít'").

## Roteiro de vozes (`roteiros/ep01.json`) → `gerar_vozes.py`
```json
{"ep": "ep01",
 "estilos": {"voce": "jovem, assustado, fala baixo", "ana": "mulher idosa, firme, sussurrando"},
 "falas": [{"quem": "ana", "texto": "Ei... você ouviu isso?"},
           {"quem": "voce", "texto": "Chegou mensagem da mãe...", "estilo": "lendo em voz alta, tenso"}]}
```
As vozes fixas por personagem ficam em `estudio.json` → `"vozes": {"voce": "Fenrir", "ana": "Kore"}`. Escolha na lista oficial de vozes do Gemini TTS e **nunca troque a voz de um personagem no meio da série**.
