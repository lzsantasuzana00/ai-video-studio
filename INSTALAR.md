# Como instalar a skill "estudio-de-videos"

Você precisa de:
- **Python 3.9+** (python.org; no Windows marque "Add to PATH");
- **Claude Code** ou **Codex**;
- uma conta Google para a chave de voz;
- uma conta do Instagram profissional (Criador).

## 1. Copiar a pasta da skill
Descompacte o zip. A pasta `estudio-de-videos` (a que tem o `SKILL.md`) vai para:

| Programa | Onde colocar (para todos os projetos) |
|---|---|
| Claude Code | `~/.claude/skills/estudio-de-videos/` (Windows: `C:\Users\SEU_USUARIO\.claude\skills\estudio-de-videos\`) |
| Codex | `~/.codex/skills/estudio-de-videos/` (ou `~/.agents/skills/estudio-de-videos/`) |

Usa os dois? Copie para os dois lugares. Reinicie o programa depois de copiar.

## 2. Instalar as dependências (uma vez)
No terminal:
```
python ~/.claude/skills/estudio-de-videos/scripts/setup.py
```
No Codex, troque o caminho por `~/.codex/skills/...`.
Instala só pacotes oficiais (numpy, scipy, soundfile, pillow, imageio-ffmpeg, playwright, faster-whisper), o Chromium do Playwright e o ffmpeg em `~/bin`.

## 3. Chave de voz (Gemini TTS)
1. Entre em https://aistudio.google.com/apikey e clique em "Criar chave de API".
2. Guarde a chave **sem colar no chat**:
   - Windows (PowerShell): `setx GEMINI_API_KEY "SUA_CHAVE"` e depois feche e abra o terminal;
   - Mac/Linux: `echo 'export GEMINI_API_KEY="SUA_CHAVE"' >> ~/.zshrc` (ou `~/.bashrc`);
   - ou crie um arquivo `.env` na pasta do seu estúdio com `GEMINI_API_KEY=SUA_CHAVE`.
3. A cota grátis tem limite por dia. Se acabar, o script avisa. Para gerar mais, ative o faturamento no AI Studio (decisão sua).

## 4. Conectar o Instagram (publicar, responder, métricas)
- **Claude Code**: instale o plugin **Windsor.ai for Social Media** (menu de plugins/conectores) e faça login quando ele pedir.
- **Codex**: adicione no `~/.codex/config.toml`:
  ```toml
  [mcp_servers.windsor]
  url = "https://mcp.windsor.ai/social_media"
  ```
  Depois rode `codex mcp login windsor` e faça o login.
- Depois, em https://onboard.windsor.ai/connect, conecte sua conta do Instagram (precisa ser profissional e ligada a uma Página do Facebook).
- O Windsor tem teste grátis e planos pagos: confira o preço atual no site.

## 4b. Hospedagem dos vídeos (pra publicar pela API)
Instale o GitHub CLI (cli.github.com) e rode `gh auth login` (você faz o login). O estúdio sobe os vídeos num repositório **público** seu e gera o link que o Instagram aceita.

## 5. Usar
Abra o Claude Code ou o Codex numa pasta vazia e digite:
- Claude Code: `/estudio-de-videos` (ou só "quero criar um perfil de vídeos").
- Codex: `$estudio-de-videos` (ou escolha em `/skills`).

Ele começa a pesquisa sozinho, pergunta o estilo e o perfil de referência, e monta o seu estúdio.

## Problemas comuns
- "python não é reconhecido": reinstale o Python marcando "Add to PATH".
- "A cena não carregou": rode de novo `setup.py` (Chromium) e veja o erro que o script mostra.
- Render lento: normal sem placa de vídeo. Deixe rodando.
- Voz com erro 429: limite por minuto; o script espera sozinho. "Cota diária" = só amanhã ou com faturamento ativo.
