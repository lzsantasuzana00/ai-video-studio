# Estilos = VISUAL × NARRATIVA × CÂMERA (+ tema/nicho, que é livre)

Um vídeo nunca é "um estilo". É a combinação de 3 eixos independentes. O motor é um só; cada eixo é um parâmetro.

## 1. VISUAL (como a imagem parece) — `"visual"` na ficha
| preset | como é | parece com |
|---|---|---|
| `desenho_contorno` | 3D com cara de desenho: cores chapadas, contorno preto grosso, olho de peixe, grão | séries POV de terror/drama desenhadas |
| `lowpoly_claro` | 3D simples e claro, facetado, sem contorno, quase sem lente | "faça você mesmo", curiosidades, jogos casuais |
| `chapado_2d` | sem sombra, só cor + contorno | animação 2D simples |
| `manequim_sol` | bonecos manequim, sol forte, céu quente | explicação em "arena" (bastidores, corrente) |
Dá pra criar um visual novo como objeto: `{"sombra":"toon|facetado|chapado","contorno":0..4,"lente":0..0.5,"grao":0..0.06,"vinheta":0..0.8,"ceu":"#hex","manga":"#hex"}`.

## 2. NARRATIVA (como a história é contada) — qual montador usar
| narrativa | montador | estrutura |
|---|---|---|
| Série POV com escolha | `pov.py` | diálogo em 1ª pessoa → viradas → cliffhanger → "O QUE VOCÊ FARIA?" A/B |
| Ensinar errando / conserto / corrente | `ee.py` | "Você quer X. Mas… Então você… [erro] → desgraça → bordão 'E lá se vai…'" → jeito certo → "Parabéns…" + CTA |
| Outras (top 5, antes/depois, curiosidade, golpe exposto, história real) | use o montador mais próximo: passos narrados = `ee.py`; diálogo/encenação = `pov.py` |

## 3. CÂMERA e LINGUAGEM
- Olho do personagem com as mãos (POV) → `pov.py` (corpo inteiro na cena) ou `ee.py` (close nas mãos mexendo no objeto).
- Close no objeto → `ee.py` com `"plano":"close"` e `"foco":"peça"`.
- Painéis por cima: `ee.py` tem tema "jogo" (POV:, termômetro, lista ✓, aviso, etiqueta, cronômetro, reação gigante, legenda pixelada palavra por palavra). `pov.py` tem balão de WhatsApp, celular e legenda colorida por personagem.

## Como decidir a partir da REFERÊNCIA do comprador
1. `python ferramentas/referencia.py referencias/video.mp4 --transcrever` (folhas de quadros + gancho + cortes + transcrição).
2. Olhe as folhas e responda (escreva em `pesquisa/estilo.md`):
   - Tem contorno preto? Sombra suave ou facetada? Lente curva? → VISUAL
   - Tem narrador ou só diálogo? Tem escolha no final? Tem erros com consequência? → NARRATIVA
   - Câmera é o olho de alguém? Mostra mãos? Fica longe? Close em objeto? → CÂMERA
   - Painéis/legendas: fonte, cor de destaque, posição.
3. Escolha preset + montador. Se nenhum preset bate, crie o objeto de visual e diga ao usuário o que vai ficar diferente.
4. Faça UMA prévia curta (sem voz) e mostre a folha de quadros lado a lado com a referência antes de produzir o resto.

## Tema / nicho: qualquer um
O montador não sabe nada do assunto — quem sabe é a pesquisa. Para objetos de um tema novo, monte com PEÇAS (`ee.py` → "objetos") e confira na folha de quadros. Cenários de diálogo prontos: cozinha, quarto, sala (pov) · banheiro, quadro, loja, bancada (ee).
