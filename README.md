# AI Video Studio

A skill for Claude Code and Codex that helps creators plan and produce short videos with AI: research, structured scripts, local assembly, review, narration, covers, and publishing guidance.

> This project provides an agent skill and local tools. It is not a video-generation model, and it does not publish content on its own. External accounts and public posting require setup and user approval.

[Leia em português (Brasil)](README.pt-BR.md)

## Features

- Agent instructions for Claude Code and Codex in `SKILL.md`.
- Python tools in `scripts/` for creating a studio workspace, assembling scenes and videos, narration, covers, and quality checks.
- Local rendering assets in `assets/motor/` and sample scene cards in `assets/exemplos/`.
- Guides for research, formats, safety, licensing, and publishing in `references/`.
- Editable starter settings in [`estudio.example.json`](estudio.example.json).

## Requirements

- Python 3.9 or newer.
- Claude Code or Codex.
- Disk space for dependencies, Playwright Chromium, and video files.
- A Google Gemini API key only if you use voice generation. See [INSTALAR.md](INSTALAR.md) (Portuguese).

## Install

Clone this repository into your assistant's skill directory.

**Claude Code (Windows PowerShell):**

```powershell
git clone https://github.com/lzsantasuzana00/ai-video-studio.git "$env:USERPROFILE\.claude\skills\ai-video-studio"
python "$env:USERPROFILE\.claude\skills\ai-video-studio\scripts\setup.py"
```

**Codex (Windows PowerShell):**

```powershell
git clone https://github.com/lzsantasuzana00/ai-video-studio.git "$env:USERPROFILE\.codex\skills\ai-video-studio"
python "$env:USERPROFILE\.codex\skills\ai-video-studio\scripts\setup.py"
```

On macOS or Linux, use `~/.claude/skills/ai-video-studio` or `~/.codex/skills/ai-video-studio`. If your Codex setup uses `~/.agents/skills`, clone there instead. See [INSTALAR.md](INSTALAR.md) for voice setup and troubleshooting.

## Create a studio workspace

After installing dependencies, create a separate working directory:

```bash
python scripts/novo_estudio.py "~/my-studio" --perfil "@myprofile" --serie "My series"
```

The command creates `estudio.json` and working directories for scripts, videos, covers, research, and references. It does not overwrite existing files. Edit `estudio.json` to configure the profile, series, voices, caption colors, and publishing schedule. Start from [`estudio.example.json`](estudio.example.json).

In your studio directory, invoke the skill with Claude Code (`/estudio-de-videos`) or Codex (`$estudio-de-videos`). The skill describes the workflow and each tool's arguments.

## Configuration and credentials

- Never commit API keys. `.gitignore` excludes `.env`, media, and generated work files.
- Set `GEMINI_API_KEY` locally only if you use voice generation. Keep the key private.
- Social integrations are optional and require the user to configure their own accounts and approve each publication.
- Files in `assets/exemplos/` demonstrate structure only. Create original themes and stories.

## Compatibility and limitations

This is an experimental collection of instructions and tools. Dependencies and external services can change. Results depend on your environment and configuration; review audio and video before publishing. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for bundled component licenses.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Do not submit credentials, private media, third-party references, or videos without permission.

## License

Original project code and materials are available under the MIT License. Third-party components retain their own terms; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
