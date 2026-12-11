# Fase 3 — Criar o perfil (nome, @, bio, logo)

## Nome e @
- Proponha 5 opções:
  - curtas (até 20 caracteres);
  - fáceis de falar;
  - com a promessa do conteúdo ("O Que Você Faria?", "Deu Erro!").
- Para cada uma, sugira um @ (sem acento; use ponto ou "oficial" se o simples estiver tomado).
- Peça ao usuário para conferir no app se o @ está livre: o agente não cria conta (criar conta é do usuário).

## Bio (até 150 caracteres no Instagram)
Estrutura:
1. o que é;
2. frequência ou promessa;
3. chamada.

Exemplo de molde:
```
🎬 Histórias em POV onde VOCÊ decide
🗳️ Vote nos comentários: A ou B
🔔 Episódio novo todo dia
```
Dê 3 versões. Se o perfil usa IA em personagem realista, a plataforma pode exigir rótulo (ver `monetizacao.md`).

## Logo (foto de perfil 1080x1080, legível em 110 px)
1. Gere um quadro do personagem principal, sem legenda, olhando para a câmera:
   `python ferramentas/quadro_limpo.py ep01 2.0 capas/logo_fundo.png`
2. Monte a logo:
   `python ferramentas/logo.py capas/logo_fundo.png capas/logo.png "#f8d84a" 0.5 0.35 0.9`
   Os argumentos são cor do anel, centro x/y do rosto (0–1) e zoom.
3. Regras:
   - rosto grande e central;
   - fundo de cor chapada;
   - **sem texto** (some no tamanho pequeno);
   - mesma paleta da série.

## Primeiros passos no app (o usuário faz)
- Conta profissional, tipo **Criador de conteúdo**.
- Categoria coerente com o nicho.
- Ligar Facebook/Meta se for usar publicação via Windsor.
- Os 3 primeiros posts juntos (ep 1, 2 e 3 da série) para o perfil não parecer vazio.
- Destaques: "COMECE AQUI" com o ep 1.
