# PARE: o formato mudou em 12/12/2026 (ordem do dono)

**Siga SÓ o `MANUAL-SERIE.md`.** São 2 episódios por dia no total (1 por canal, às 18:00), das séries "A Pensão da Dona Lurdes" (Lendas) e "Padaria da Cida" (Nico). Isto vale mais que qualquer quantidade, formato ou horário pedido em outro lugar, inclusive no texto da própria rotina. Não escreva mais Shorts do Nico/Tião nem vídeos longos. O texto abaixo é só histórico.

---

# LEIA PRIMEIRO: FORMATO.md (novo formato obrigatório desde 01/12/2026). Onde este manual falar de lendas regionais ou Minas, vale o FORMATO.md.

# Manual do roteirista (rotina na nuvem do Claude)

Objetivo: todo dia deixar na pasta `fila/` os roteiros prontos do dia seguinte. O GitHub Actions faz o resto sozinho (voz, render, agendamento no YouTube).

## 1. Radar (engenharia reversa, nunca cópia)
Perfis de referência (últimos virais): TikTok ＠aprendendocomvitinho1, ＠stickerando, ＠.tudoencaixa · Instagram ＠felipez4x__ · YouTube ＠nicoinveste-t1v. Mais `node fabrica-comum/radar.mjs nico|lendas` (precisa do segredo do YouTube; se não rodar, use só os perfis).
De cada vídeo viral anote: gancho (1ª frase), regra absurda, estrutura, CTA. Escreva do ZERO: premissa, cidade, personagens e frases novas. Nunca reuse texto nem a premissa de alguém.

## 2. Formato "Nessa cidade / Na minha cidade"
Ordem: **regra absurda** → **exemplos** (2 a 4) → **a família** (o personagem fala da casa dele) → **o segredo** → **a crise** → **a virada** → **frase final** (fecha o loop e vira pergunta pro comentário).
- Curtos: ~1,5 min (≈ 20 a 30 trechos, frases de até 15 palavras). Lendas = terror/folclore brasileiro; Nico = dinheiro (a lição de finanças fica escondida na história: juros, parcelas, reserva…).
- Modelos prontos: `fabrica-terror/series/historia-01-prato.mjs` (Lendas) e `fabrica-nico/series/historia-01-braco.mjs` (Nico). COPIE a estrutura deles, mude premissa e texto. Cenas e elementos que existem estão nesses arquivos e em `fabrica-terror/cenas*.mjs`, `fabrica-terror/personagem.mjs` e `fabrica-nico/nico.mjs` (use só tipos/elementos que já existem; `node -e` não precisa, é só ler).
- Narração ÚNICA por vídeo (ElevenLabs, modelo Multilingual v2 por padrão: tags NÃO funcionam, a emoção vem de pontuação, reticências e frases curtas; as tags só valem com `"modelo_voz": "eleven_v3"` no roteiro). Se usar v3, ponha tags de emoção dentro de `fala`, sempre no começo da frase: `[sussurrando]`, `[nervoso]`, `[pausa]`, `[rindo]`, `[triste]`, `[assustado]`, `[firme]`. Uma tag a cada 2 ou 3 frases, não em todas. Quem lê o texto depois (legenda) não vê as tags.
- Efeitos sonoros nas viradas: campo `sons` do trecho, arquivos de `sons/efeitos/biblioteca-sfx/` (veja `GUIA-DE-USO.md`; use só caminhos que existem). Música: `musicaVol` baixo (Nico 0.14, Lendas 0.5).
- `textos` do roteiro: `youtube_titulo`, `shorts_titulo`, `descricao`, `tags[]`, `tiktok` (legenda). Título curioso, sem clickbait mentiroso. No Nico sempre "valores ilustrativos, não é recomendação".
- Conteúdo original, sem personagens de terceiros nem texto copiado.

## 3. Como entregar
1. Crie `fabrica-terror/series/AAAA-MM-DD-slug.mjs` (ou `fabrica-nico/...`) no molde dos modelos. Rode `node <arquivo>`: ele grava `motions/<pasta>/roteiro.json`.
2. Copie para `fila/<lendas|nico>/<AAAA-MM-DD>-<slug>/roteiro.json` e crie ao lado `agendar.json`:
   `{ "shorts": "2026-12-02T07:30:00-03:00" }`
3. Horários: leia `fabrica-terror/calendario.json` (Lendas: curtos 20:00 e demais slots) e `fabrica-nico/calendario.json` (Nico: 07:30, 10:30, 13:30, 16:30, 19:30; longo 21:00). Meta: **2 vídeos por dia por canal, de ~45 segundos (≈600 caracteres de fala), cada um nos DOIS formatos (`"formatos": ["9x16","16x9"]`: vertical pra Shorts/TikTok e deitado pro YouTube; a mesma narração serve aos dois)** (plano Creator da ElevenLabs: 100 mil créditos/mês; subir pra 3 só se sobrar crédito). Português correto, claro e fácil de entender é prioridade sobre quantidade, cada um com horário diferente do calendário, sempre no futuro (mínimo 1 hora à frente).
4. Longos (16:9, voz grátis): `"formatos": ["16x9"]` no roteiro e `agendar.json` com `"longo"`. Para voz grátis nos longos ponha `"sem_elevenlabs": true` no roteiro.
5. `git add fila && git commit && git push` . O push dispara o workflow "Produzir e agendar vídeos".
Não mexa em `feito.json` / `erro.json` (o robô escreve). Se houver `erro.json`, leia o erro, corrija o roteiro e apague o `erro.json`.

## 4. Regra do dono: NENHUM dia sem publicar (desde 30/11/2026)
- Os DOIS canais publicam TODO dia, sem exceção, e todo vídeo produzido é agendado (nada fica parado só em rascunho).
- Todo dia a rotina confere `fila/` e os `feito.json`: o dia seguinte e os 2 dias depois de cada canal precisam ter os 2 vídeos agendados (e o longo quando houver). Se faltar algum, escreva e agende ainda hoje. Mantenha sempre uns 3 dias de folga na frente.
- Se um `erro.json` travar um vídeo, conserte ou troque por outro roteiro no mesmo horário, pra o dia não ficar vazio.
