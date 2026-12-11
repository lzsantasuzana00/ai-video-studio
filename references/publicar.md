# Fase 5 — Conectar contas, publicar, responder e medir

## Regra de ouro
**Toda publicação, story, comentário, resposta ou ocultação precisa de OK explícito do usuário, ação por ação.**
- Mostre o texto exato antes.
- O agente nunca digita senha, nunca cria conta e nunca aceita termos pelo usuário.

## Conector recomendado: Windsor.ai (Instagram, Facebook, TikTok, YouTube)
Ele lê métricas e comentários, publica Reels/Stories e responde/oculta comentários do Instagram.
- **Claude Code**: instale o plugin **windsor-social-media** (Claude → plugins/conectores) e faça o login quando pedir (o usuário faz).
- **Codex**: adicione em `~/.codex/config.toml`:
  ```toml
  [mcp_servers.windsor]
  url = "https://mcp.windsor.ai/social_media"
  ```
  Depois rode `codex mcp login windsor` no terminal e o usuário entra com a conta dele.
- Ligar a conta do Instagram: em onboard.windsor.ai/connect, o usuário conecta o Instagram (conta profissional ligada a uma Página do Facebook).
- O teste grátis tem limite de histórico (30 dias na época da criação desta skill). Confira o plano.

### Chamadas usadas (nomes das ferramentas MCP do Windsor)
- **Ver contas**: `get_connectors` / `show_connected_accounts`, que dão o id da conta Instagram.
- **Métricas dos posts**: `get_data(connector="instagram", accounts=[id], date_preset="last_30dT", fields=[media_id, media_caption, media_views, media_reach, media_reel_avg_watch_time, media_reel_skip_rate, media_shares, media_saved, media_comments_count])`.
- **Comentários**: `get_data(... fields=[media_id, comment_id, comment_text, comment_username, comment_timestamp])`.
- **Responder**: `execute_action(connector="instagram", account=id, action="reply_to_comment", params={comment_id, message})`. Escreva respostas diferentes entre si: texto repetido vira spam.
- **Ocultar spam/golpe**: `action="hide_comment"` (dá para desfazer). Apagar é permanente: só com pedido explícito.
- **Publicar Reel**: `action="create_video_post", params={video_url, caption, cover_url, share_to_feed:true, is_ai_generated:true}`.
  - Opcional: `trial_params:{graduation_strategy:"SS_PERFORMANCE"}`, um teste mostrado só a quem não segue.
  - Publica na hora (não agenda).
- **Story**: `action="create_story", params={image_url}` ou `video_url`. Enquete, link e música o usuário põe no app.
- **Comentário do perfil** (ex.: "A = abrir / B = ficar"): `action="create_comment"`. A API não fixa: o usuário fixa no app.
- Antes de usar uma ação, liste os parâmetros com `list_actions(connector="instagram")`: a API pode ter mudado.

### O vídeo precisa estar num link público e DIRETO
A API não aceita arquivo local. Hosts grátis (catbox, litterbox, tmpfiles, 0x0) vivem caindo ou não dão link direto.
- **Use:** `python ferramentas/hospedar.py videos/ep01.mp4 --pasta ep01` → sobe no GitHub do próprio usuário (repositório público) e devolve um link jsDelivr. Comprime sozinho pra < 20 MB. Precisa do `gh auth login` (o usuário faz). **Avise que o repositório é público.**
- Imagem de story/capa: mesmo script, ou a ação `upload_image` do Windsor (o usuário escolhe o arquivo numa janelinha; o link dura 30 min).
- Sem nada disso: o usuário posta pelo celular — entregue mp4, capa e legenda prontos.

## Rotina de perfil vivo (movimento)
- **Dia de episódio**:
  1. story "PARTE X SAI HOJE" (com resultado do voto);
  2. Reel no horário de pico do público (veja em Insights; comece com 12h e 19h);
  3. story "PARTE X NO AR";
  4. comentário A/B;
  5. responder os primeiros comentários na 1ª hora.
- **Legenda**: gancho de 1 linha + chamada (A/B, "marca quem...") + 3–5 hashtags do nicho. Marcar IA quando a plataforma pedir.
- O voto decide o próximo episódio. Responda "sai hoje" aos que pedem continuação, e cumpra.

## Medir (toda semana)
Por vídeo:
- views;
- alcance;
- **% que pula nos primeiros segundos** (`media_reel_skip_rate`; abaixo de ~25% acompanha os melhores);
- tempo médio assistido;
- **envios ÷ alcance**;
- salvamentos;
- comentários;
- seguidores ganhos.

Monte a tabela em `pesquisa/metricas.md`, compare episódios e séries, e **dobre a aposta no que segura mais**. Viral não é garantido: o estúdio aumenta a chance e mede.
