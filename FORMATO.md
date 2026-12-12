# PARE: o formato mudou em 12/12/2026 (ordem do dono)

**Siga SÓ o `MANUAL-SERIE.md`.** São 2 episódios por dia no total (1 por canal, às 18:00), das séries "A Pensão da Dona Lurdes" (Lendas) e "Padaria da Cida" (Nico). Isto vale mais que qualquer quantidade, formato ou horário pedido em outro lugar, inclusive no texto da própria rotina. Não escreva mais Shorts do Nico/Tião nem vídeos longos. O texto abaixo é só histórico.

---

# LEIA PRIMEIRO: FORMATO-testes-07-12.md (sistema de testes diários: variantes, 80/20, seções novas quando algo estourar).
> **Molde dos vídeos que explodiram (Miko/Zyzoq): `FORMATO-molde-miko-zyzoq-09-12.md`. Leia junto com `FORMATO-foco-nico-08-12.md`.**
> **PRIORIDADE (08/12): leia `FORMATO-foco-nico-08-12.md` primeiro.**

# LEIA PRIMEIRO: FORMATO-referencias-07-12.md (padrão dos canais que crescem rápido: longos 10-12 min, título E se você + número, capas ilustradas).

# LEIA PRIMEIRO: FORMATO-ajuste-06-12.md (histórias completas, gêneros variados, título/descrição/hashtags; vale mais que o resto).

# LEIA PRIMEIRO: FORMATO-redirecionamento-03-12.md (novas premissas do Nico e Lendas em formato de novela; vale mais que o resto).

# LEIA TAMBÉM: FORMATO-decisoes-02-12.md (tom divertido, campo "variante", análise semanal). Os vídeos antigos ficam.

# NOVO FORMATO (decisão do dono, 01/12/2026) — vale pra TODOS os roteiros dos dois canais

O dono NÃO gostou dos vídeos anteriores ("fala muito de Minas, histórias nada a ver"). **Proibido:** lenda regional, Minas, cidade real, folclore, "causo". Só mundos inventados: **"Na minha cidade / Nessa cidade, [regra absurda do mundo]"**.

## Exemplos do jeito de abrir (inventar NOVOS, nunca repetir esses)
- "Imagina que o seu trabalho fosse jogar: cada fase concluída te dá um dinheiro que vale na vida real. Pois é, na minha cidade é assim que funciona."
- "Na minha cidade, o tempo é valioso: cada pessoa tem o seu tempo no pulso."

## Estrutura (engenharia reversa dos perfis de referência: @aprendendocomvitinho1, @stickerando "Histórias do Tito", @.tudoencaixa "Breu Histórias", @brenoensina)
1. **Regra do mundo em 3 segundos** (a 1ª frase já é a regra absurda; gancho no 1º segundo).
2. **2 ou 3 exemplos** mostrando o "preço" dessa regra na moeda inventada (tempo, horas de sono, mentira, olhares…).
3. **O narrador é uma criança e a família** (pai, mãe, irmão): a regra aparece dentro de casa.
4. **Um segredo** (alguém esconde algo por causa da regra).
5. **Crise** (a regra cobra um preço alto).
6. **Virada emocional.**
7. **Solidariedade / sacrifício** (alguém abre mão de algo por outro).
8. **Frase final que fecha a regra** e dá vontade de comentar.

## Ritmo
Narração rápida, frases curtas, **cena nova a cada 3 a 4 segundos**, legenda de 2 a 3 palavras com destaque amarelo, efeitos sonoros nas viradas, música baixa. ~45 s (≈600 caracteres de fala), português do Brasil correto e claro.

## Cada canal
- **Grana com Nico:** o Nico criança narra regras de mundo ligadas a dinheiro, trabalho, tempo e escolhas (ex.: salário pago em horas de sono, trabalhar é um jogo, cada mentira custa R$ 100). A lição de dinheiro fica escondida na história. Aviso "valores ilustrativos".
- **Lendas do Brasil:** regras de mundo com mistério, suspense e sobrenatural, no tom do Breu Histórias (ex.: "Nessa cidade, quem dorme sozinho não acorda"). Narrador: o Tião jovem. **Sem Minas, sem lenda regional.**

## Regras de originalidade
Premissa NOVA e original em todo roteiro. Nunca copiar a premissa nem o texto dos perfis de referência. Antes de escrever, conferir `fila/` e `fabrica-*/series/` pra não repetir.

## Modo aprovação: ENCERRADO (01/12/2026)
O dono mandou publicar o mais rápido possível, sem esperar aprovação. Todo roteiro novo vai com horário em `agendar.json` (sem `revisao`).

## VÍDEOS DEITADOS (16:9, longos) — complemento do dono (01/12/2026)
Seguem a onda do canal **"E Se?"** do YouTube (@ESeocifial). Antes de escrever o primeiro, a rotina faz a engenharia reversa dos vídeos mais vistos dele: título "E se você…?", duração, estrutura, ritmo, thumb (frase gigante + personagem). Só a estrutura, **nunca copiar premissa nem texto**.
- **Premissa "E se…?"** que **escala passo a passo** e prende até o fim.
- **O nosso personagem vive a história:** Nico no Grana com Nico, o Tião no Lendas do Brasil.
- **Mesmo universo dos curtos "Na minha cidade":** o curto mostra a regra da cidade; o longo é "E se você morasse numa cidade onde…?".
- **Título, thumb e descrição no padrão do canal de referência:** título curto "E se você…?", thumb com frase gigante + personagem.
- Premissas e textos 100% originais. Voz: ElevenLabs só quando houver crédito sobrando; senão voz grátis.
- Em modo aprovação, longos só depois do OK do dono nos curtos.

## PLANO E Se? (urgente, 01/12/2026): radar em radar/eseo.md e radar/eseo.json (atualiza de 4 em 4 horas)
O que está bombando no E Se?: títulos **"E se você/sua [atributo] DOBRASSE todo dia?"** (uma palavra em MAIÚSCULA), premissa que **escala dia a dia** (dia 1, dia 2, dia 3… cada dia com uma consequência pior ou mais absurda), duração de 9 a 23 min, e hoje o mais rápido é "E se você TROCASSE de corpo com um bilionário?". Use essas premissas só como TIPO: invente as nossas, nunca o mesmo tema nem texto.
Por canal, cada dia: **1 longo 16:9 + 2 a 3 Shorts do mesmo tema que puxam pro longo.**
- Longo: `"formatos": ["16x9"]`, `"sem_elevenlabs": false`, **MÍNIMO 10 MINUTOS** (decisão do dono; ≈9.500 a 11.000 caracteres de fala, 150 a 200 cenas de 3 a 4 s, escalando dia 1, dia 2, dia 3… com uma virada a cada ~1 minuto), título "E se você …?" com uma palavra em MAIÚSCULA no `textos.youtube_titulo`, descrição curta e tags; `agendar.json` com `{"longo":"AAAA-MM-DDT20:00:00-03:00"}` (noite). Personagem: Nico (Grana com Nico) ou Tião (Lendas), no mesmo universo dos curtos "Na minha cidade".
- Shorts: `"formatos": ["9x16"]`, ~45 s, mesma premissa, terminam puxando "o vídeo completo está no canal"; `agendar.json` com `{"shorts":"..."}` nos próximos horários livres do calendario.json.
- Lendas mantém tom de mistério/suspense do Breu Histórias; Nico mantém dinheiro/escolhas com lição escondida.
- Todo dia a rotina lê radar/eseo.md e os perfis do TikTok de referência; o que estiver bombando vira o próximo vídeo nosso.

## Plano Creator da ElevenLabs (decisão do dono, 01/12/2026)
Os Shorts usam sempre a voz paga (Daniel). Os LONGOS usam a voz grátis por padrão (10 min gastam ~10 mil créditos). Só use `"voz_paga": true` num longo se o dono pedir.
