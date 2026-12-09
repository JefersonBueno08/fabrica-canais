> **ATENÇÃO (09/12, ordem do dono): NÃO use cenas com imagem (`cena.imagem`) nem o personagem preto de cabeça redonda. Está DESLIGADO e o vídeo nem é produzido. Use o VISUAL ORIGINAL dos canais: Nico (palco com os personagens desenhados: nico, vo, mae, pai, tia, lucas, placas, pote...) e Lendas (Tião, vô e cenas `tipo/o`), copiando `fabrica-nico/series/historia-01-braco.mjs` e `fabrica-terror/series/historia-01-prato.mjs`. Todo o resto deste manual (história com diálogo, gancho nos 3 s, música por clima, efeitos de som, molde Miko) continua valendo. As seções CENAS ILUSTRADAS e ANIMAÇÃO POR CÓDIGO abaixo NÃO se aplicam.**

# FORMATO — foco no Grana com Nico, Shorts que atraem gente (08/12/2026) — PRIORIDADE MÁXIMA

Decisão do dono: os longos não estão trazendo inscritos. Por uma semana o foco é **Shorts do Nico** (YouTube + TikTok) pra atrair público. Lendas segue em ritmo menor. Depois da semana a análise compara.

## Volume por dia
- **Nico: 4 Shorts + 1 longo.** Lendas: 2 Shorts + 1 longo. Só 1 Short por canal por dia leva `voz_paga: true` (o melhor gancho); o resto, voz grátis.
- Shorts de **25 a 35 s** (fala de 350 a 450 caracteres). Nada de enrolação.

## Os 3 primeiros segundos decidem tudo
1. **Primeira frase = a pergunta/ameaça já no ar**, sem "olá", sem apresentação. Ex.: "Você acorda e tem 5 centavos. Amanhã, o dobro."
2. **Visual no 1º quadro**: o `gancho` (2 a 4 palavras gigantes) + um elemento que se mexe (contador, relógio, pilha de dinheiro, saldo caindo). Nada de tela parada.
3. **Som no 1º segundo**: efeito de impacto da biblioteca (Hits - impacts / Risers) em `sons` com `em: 0`.
4. Cortar cena a cada 2 a 3 s; sempre algo novo na tela (número mudando, contador, palavra destacada).
5. O final fecha o ciclo e faz querer rever (volta à frase do início) ou promete o próximo ("amanhã o dobro de novo").

## Premissas estilo filme (a pessoa fica pra ver o que acontece)
Usar o molde de filmes de premissa forte, sempre ORIGINAL (nunca citar o filme nem copiar nome/cena): **um relógio/contador que manda na vida da pessoa**, e a regra escala por dias.
Bancos de ideias (misture, nunca repita as de fila/):
- Seu saldo vira o tempo que você tem de vida: sem dinheiro, o relógio zera.
- Todo dia você acorda com o dobro/metade do dinheiro de ontem (R$ 0,05 que dobra; R$ 1 milhão que perde 10% por dia).
- Todo gasto aparece como um contador na testa pra todo mundo ver.
- Você só pode gastar o que ganhou nas últimas 24 h.
- Cada R$ 1 que você guarda vira 1 dia a mais de vida.
- O preço de tudo muda a cada hora; o salário cai a cada gasto desnecessário.
- Um desconhecido paga suas contas, mas cobra um favor cada vez maior.
Estrutura: regra (3 s) → dia 1 (ok) → dia 3 (complica) → dia 7 (vira) → virada/lição curta de dinheiro de verdade → loop.
Lição financeira real em UMA frase no fim (juros compostos, reserva, dívida), sem sermão.

## Som (a pessoa ouve música, efeito e voz)
- Trilha de música de verdade (as 3 músicas próprias em `sons/trilhas/`, sorteadas e em loop) já está ligada no Nico, num volume que dá pra ouvir a melodia, sem cobrir a voz.
- Efeitos de som em TODA virada: contador subindo, moeda, "cash", whoosh na troca de cena, impacto no dia que complica. Mínimo 6 efeitos por Short, vários `sons` por trecho.
- Voz sempre mais alta que a música.

## Legenda
Palavra por palavra, grande, a palavra falada acende (já existe). Variar `legenda_estilo` (pop, caixa, quadrinho) pra testar; no Nico prefira `pop` e `caixa` (leitura rápida).

## Pendências do dono (precisa dele)
- As animações de referência que ele mandou antes: reenviar (print/vídeo) — a produção só tem texto + contador + efeitos por enquanto.

## CENAS ILUSTRADAS (09/12) — USE SEMPRE no lugar de placa/palco
O visual dos virais (Miko/Zyzoq) é personagem ilustrado em cena rica. Agora há imagens prontas em `cenas/<canal>/<nome>.jpg`. Em cada trecho do roteiro.json use:
`"cena": { "imagem": "nico/rua-dinheiro", "fundo": "rua", "palco": [] }`
O montador põe a imagem em tela cheia com câmera (zoom, deslize e flash de entrada). Varie as imagens (não repita a mesma em dois trechos seguidos); 1 imagem por trecho, trechos de 3 a 6 s.
**Nico** (personagem de cabeça preta redonda, moletom verde): `quarto-saldo` (choque com saldo), `banco-zero` (banco, saldo R$ 0, relógio), `rua-dinheiro` (correndo com dinheiro voando), `cofre-ouro` (cofre aberto cheio), `relogio-vermelho` (relógio gigante, tensão), `mercado-precos` (preços subindo), `divida-monstro` (cartão monstro e contas), `grafico-festa` (comemorando gráfico verde), `mentor-cofrinho` (mentor de óculos com cofrinho), `carteira-vazia` (carteira vazia, alarme), `arvore-celular` (árvore de moedas e gráfico), `mae-pote` (mãe e pote de moedas).
**Lendas** (Tião, cabeça preta, poncho marrom e chapéu): `lendas/floresta-lua`, `lendas/superpoder-mao`, `lendas/cao-falante`, `lendas/voo-cidade`, `lendas/espirito-abraco`, `lendas/sombra-lua` (a sombra do Tião se levanta sozinha).
Se faltar uma imagem que a história pede, use a mais próxima e o texto da legenda conta o resto.

## REMODELAR IGUAL AO MIKO (09/12, correção do dono: o último Short ficou ruim) — LEIA
O que o dono viu de errado: música alta e sem sentido (lofi num vídeo de tensão), e o vídeo parecia aula de dinheiro, não a história do Miko. O Miko é uma HISTÓRIA com personagem, rival e diálogo, não uma explicação.
1. **Conte uma história, não dê aula.** Protagonista com nome e um segredo, um rival/antagonista, uma pessoa que importa, um prazo. A lição de dinheiro entra no fim em UMA frase, como consequência da história.
2. **Diálogo.** Pelo menos 2 falas de personagens entre aspas dentro da narração ("Ele me olhou e disse: ..."). O Miko alterna narração e conversa.
3. **Cada cena tem uma ação diferente** (descobrir, correr, encarar, errar, vencer). Nada de 2 cenas seguidas só com o personagem parado olhando.
4. **Música no clima da cena**: `variante.tom` ou o campo `"musica"` decide: tenso/suspense → pulsos de tensão bem baixos; alegre/comédia → videogame-alegre; emocionante → bossa-lofi suave; `"musica":"nenhuma"` → só voz e efeitos. NUNCA lofi em história de tensão. A música fica sempre abaixo da voz.
5. **Efeitos de som marcam ação** (impacto na revelação, relógio na contagem, whoosh na corrida), não decoração.
6. **Abertura no clímax** nos 3 primeiros segundos, depois volta no tempo ("Três dias antes").
7. **Final com recompensa e pergunta** pro comentário.

## ANIMAÇÃO POR CÓDIGO (09/12) — já ligada, use
Toda cena ilustrada agora tem: "soco" de zoom na entrada, câmera em movimento, e efeitos automáticos conforme a imagem (moedas e notas caindo, brilhos, pulso vermelho de tensão, tremida nas cenas de impacto). Para controlar, dentro de `cena`:
- `"efeito": "moedas" | "notas" | "brilho" | "tensao" | "nenhum"` (ou lista). Ex.: `["moedas","brilho"]`.
- `"tremer": true` (tremida de impacto) ou `false`.
- `"balao": { "texto": "Para de correr!", "lado": "dir" }`: balão de fala branco que aparece com pop, de 3 a 6 palavras, no momento da fala de um personagem. **Use balão em toda fala entre aspas da narração** (diálogo estilo Miko).
Exemplo de cena: `{ "imagem": "nico/mentor-cofrinho", "efeito": ["brilho"], "balao": { "texto": "Guarda um pouco por dia", "lado": "dir" } }`
Vídeo gerado por IA (movimento de verdade) custa de 1.400 a 9.000 créditos por clipe de 5 s: não usar enquanto os créditos estiverem baixos.
