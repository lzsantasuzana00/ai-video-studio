# Produzir episódios — SEMPRE pelos montadores (a IA não escreve código 3D)

A regra que faz o resultado sair bom de primeira: **você escreve só a FICHA (JSON). O montador gera cena, câmera, mãos, animação, legenda, sons e checagens.** Escrever cena 3D à mão é o que produz mão invertida, boneco parado e lente bugada.

## Criar o estúdio (uma vez)
```
python <SKILL>/scripts/setup.py
python <SKILL>/scripts/novo_estudio.py "CAMINHO/MeuEstudio" --perfil "@meuperfil" --serie "Nome"
```
Depois trabalhe dentro da pasta do estúdio (`python ferramentas/...`). Cada script mostra a ficha completa e as opções se rodar sem argumentos: **leia o `--help`/docstring antes de escrever a ficha.**

## Escolher o montador (ver `estilos.md`)
- Diálogo, personagens na cena, escolha A/B → `ferramentas/pov.py`
- Narrador explicando passos, close nas mãos, erros com consequência, painéis de jogo → `ferramentas/ee.py`
- Visual: campo `"visual"` da ficha (desenho_contorno | lowpoly_claro | chapado_2d | manequim_sol | objeto próprio).

## Receita (mesma pros dois)
1. **Pesquisa do tema** (fonte confiável; segurança; nada inventado) → anote fatos e fontes em `pesquisa/`.
2. **Ficha** em `roteiros/epNN.json` (formato no docstring do montador). Gancho no 1º passo. Coerência: quem a fala manda agir é quem age.
3. **Rodar o montador sem vozes** → ele valida a ficha (marca/peça/ação inexistente = erro claro) e monta uma PRÉVIA com tempo estimado.
4. **Conferir a prévia:** `python ferramentas/conferir.py epNN 0.5 3 6 9 ...` (quadros a cada ~3 s) → **abra a imagem e olhe** com o checklist de `licoes.md`. Corrija a FICHA (não o código) e repita.
5. **Vozes:** `python ferramentas/pov.py roteiros/epNN.json --vozes` (ou `ee.py ... --vozes`) → um WAV por fala pelo Gemini. Sem cota: o usuário gera no AI Studio e você corta por personagem (`transcrever.py` dá os tempos).
6. **Rodar o montador de novo** (agora com os WAVs: tempos reais + mix automático com efeitos e ambiente).
7. `python ferramentas/conferir.py epNN --cintilacao 3 20 40` e `python ferramentas/render.py epNN` → `python ferramentas/qa.py videos/epNN.mp4` (tudo OK).
8. Capa (`quadro_limpo.py` + `capa.py`), story (`story.py`), hospedar (`hospedar.py`), publicar (`publicar.md`).

## Quando o tema pede algo que não existe pronto
- **pov.py:** cenários prontos cozinha, quarto, sala (marcas: porta, janela, fora, centro, cadeiras...). Use a marca mais próxima; se faltar um cenário inteiro, escolha o mais parecido e diga ao usuário.
- **ee.py:** cenas banheiro, quadro, loja, bancada; peças prontas do chuveiro/disjuntor/loja. Objeto novo → `"objetos"` com peças (caixa, cilindro, cone, esfera, toro, mola, tubo, placa/rótulo com texto). Monte grande o bastante pra câmera ver (5–40 cm), com nomes claros, e confira na folha de quadros.
- Precisa de um cenário/objeto que se repetirá na série: crie como prefab no runtime (`motor/ee_runtime.js` → PREFAB / CENAS) seguindo o padrão dos existentes, e teste com uma prévia antes de usar.

## Armadilhas
- Não feche a janela do navegador que o render abre. Se o render cair, rode de novo.
- QA acusou cintilação em trecho de câmera girando rápido? Confira os quadros: se for só movimento, ok.
- Vídeo curto: os montadores esticam sozinhos com pausas; melhor é escrever mais 1–2 passos.
