# Estúdio de Vídeos

Uma skill para Claude Code e Codex que organiza o fluxo de criação de vídeos curtos: pesquisa, roteiro em ficha JSON, montagem visual parametrizada, revisão, voz, edição, capa e publicação manualmente autorizada.

> A skill orienta o agente e inclui ferramentas locais de montagem. Ela não é um modelo de IA e não publica conteúdo sozinha. Contas externas e ações de publicação exigem configuração e aprovação de quem usa.

## O que inclui

- Instruções de trabalho para Claude Code e Codex em `SKILL.md`.
- Ferramentas Python em `scripts/` para criar um estúdio, gerar/inspecionar cenas, montar vídeos, voz, capas e QA.
- Motor visual local em `assets/motor/` e fichas de exemplo em `assets/exemplos/`.
- Guias de pesquisa, formato, segurança, licenças e publicação em `references/`.
- Arquivo de exemplo configurável em [`estudio.example.json`](estudio.example.json).

## Requisitos

- Python 3.9 ou superior.
- Claude Code ou Codex.
- Espaço em disco para dependências, Chromium do Playwright e arquivos de vídeo.
- Chave Google Gemini somente se você for usar geração de voz. Veja [INSTALAR.md](INSTALAR.md).

## Instalação

Clone este repositório diretamente para o diretório de skills do assistente.

**Claude Code (Windows PowerShell):**

```powershell
git clone https://github.com/lzsantasuzana00/ai-video-studio.git "$env:USERPROFILE\.claude\skills\estudio-de-videos"
python "$env:USERPROFILE\.claude\skills\estudio-de-videos\scripts\setup.py"
```

**Codex (Windows PowerShell):**

```powershell
git clone https://github.com/lzsantasuzana00/ai-video-studio.git "$env:USERPROFILE\.codex\skills\estudio-de-videos"
python "$env:USERPROFILE\.codex\skills\estudio-de-videos\scripts\setup.py"
```

No macOS ou Linux, use `~/.claude/skills/estudio-de-videos` ou `~/.codex/skills/estudio-de-videos` como destino. Se sua instalação do Codex usa `~/.agents/skills`, clone ali. Consulte [INSTALAR.md](INSTALAR.md) para detalhes e configuração de voz.

## Criar um estúdio de trabalho

Depois de instalar as dependências, crie uma pasta de projeto fora do repositório da skill:

```bash
python scripts/novo_estudio.py "~/meu-estudio" --perfil "@meuperfil" --serie "Minha série"
```

O comando cria `estudio.json`, `roteiros/`, `videos/`, `capas/`, `pesquisa/` e outras pastas de trabalho, além de copiar as ferramentas necessárias. Ele não substitui arquivos existentes. Edite `estudio.json` para definir perfil, série, vozes, cores de legenda e horários. Veja o modelo em `estudio.example.json`.

No diretório do estúdio, use a skill pelo Claude Code (`/estudio-de-videos`) ou pelo Codex (`$estudio-de-videos`). A skill explica o fluxo e os argumentos de cada ferramenta.

## Configuração e credenciais

- Não coloque chaves no repositório. O `.gitignore` exclui `.env`, vídeos, áudios e saídas locais.
- Configure `GEMINI_API_KEY` localmente apenas quando usar geração de voz. Nunca compartilhe a chave.
- A integração de publicação é opcional e requer que a própria pessoa configure suas contas e autorize cada publicação.
- Fichas em `assets/exemplos/` são exemplos de estrutura; crie temas e histórias originais.

## Compatibilidade e limites

A skill é um conjunto de instruções e ferramentas experimentais, com dependências externas que podem mudar. O resultado depende do ambiente, das configurações e dos serviços conectados. Revise áudio e vídeo antes de publicar. Confira os avisos de licença em [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Contribuir

Leia [CONTRIBUTING.md](CONTRIBUTING.md) antes de abrir issue ou pull request. Não envie chaves, arquivos pessoais, referências de terceiros ou vídeos gerados sem autorização.

## Licença

O código e os materiais originais deste projeto são oferecidos sob a licença MIT. Componentes de terceiros mantêm seus próprios termos; veja [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).