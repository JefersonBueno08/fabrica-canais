# ENGENHARIA REVERSA DAS NOVAS REFERÊNCIAS (07/12/2026) — vale mais que os manuais anteriores

Fonte: `radar/refs.md` e `radar/refs.json` (canais Miko, The If Lab, One Small If, Nero + 2 vídeos avulsos), lidos pela API do YouTube. Só a estrutura; nunca copiar tema, texto, personagem nem imagem.

## O que se repete nos que crescem rápido
1. **Quase tudo é vídeo LONGO de 8 a 15 minutos** ("What If You…"), Shorts são minoria (11% a 34%). Um dos mais rápidos tem 892 s (≈15 min); média dos longos: 8,6 a 24 min.
2. **Título = "E se você [cenário absurdo específico]?"**, sempre em 2ª pessoa e com um **detalhe concreto**: número ("1.000 libras por 10 anos", "dobrar de tamanho a cada hora"), prazo ("por 1 ano"), ou um **gancho de série em molde** ("Preso num loop até vencer [atleta famoso]" repetido com outros nomes). Molde que funciona em série: trocar só a variável.
3. **Premissas que mais viralizaram:** poderes/habilidades ("ver quanto tempo alguém gosta de você", "ver a contagem de mentiras de todos", "ler mentes", "respirar só debaixo d'água"), **escalada exponencial** (dobrar de tamanho/peso/força a cada hora/dia), treino/transformação por 1 ano, e desafios ("preso num loop até vencer X").
4. **O resultado é por "pegada de acerto"**: a maioria dos vídeos tem poucas views e 1 ou 2 explodem (centenas de milhares a milhões). Quem cresce **posta muito**: 18 a 25 vídeos em 30 dias (quase 1 por dia) e tem "Parte 2" só quando o 1 explode.
5. **Capa:** ilustração rica e colorida (cenário detalhado, personagem de cabeça redonda e olhos expressivos), **ação no meio** (algo quebrando, perseguição, comparação), **0 a 3 palavras** gigantes com contorno (ex.: "NOT DROWNING.", balão "easy win") ou nenhuma palavra; um objeto que conta a ideia (peso de "1000 LB", relógio em loop).
6. **Voz natural, ritmo rápido, narrador em 2ª pessoa ("você")**, cada minuto traz uma nova consequência.

## Como aplicamos (valem desde já)
- **Longos "E se você…?" de 10 a 12 minutos são o carro-chefe**, 1 por dia por canal. Shorts viram chamada pro longo (minoria).
- **Título dos longos:** "E se você [ação/poder específico com número ou prazo]?" Ex. Nico: "E se você ganhasse R$ 1 que dobra a cada hora?". Ex. Lendas: "E se todo mundo visse quanto tempo falta pra você mentir?".
- **Séries em molde:** quando um tema funcionar (relatório de sexta), repetir o molde trocando só a variável (outro valor, outra pessoa, outro prazo).
- **Escalada exponencial e poderes** são prioridade de premissa; sempre com números concretos no título e na capa.
- **Capa:** `roteiro.json` ganha `thumb.arte` = descrição em inglês da ilustração (cenário, ação, personagem, objeto-chave, sem texto) e `thumb.curta` (0 a 3 palavras). A ilustração é gerada à parte e a frase entra por cima.
- Cada vídeo tem ritmo de 1 consequência nova por minuto e fecha com uma pergunta pro comentário.

## SHORTS QUE ATRAEM (decisão do dono, 07/12/2026): Shorts também precisam ser MUITO bons
- **1º segundo:** o absurdo ou o número mais forte já aparece, com texto gigante (campo `gancho`) e a cena em ação. Nada de apresentação.
- **Ritmo:** cena nova a cada ~3 s, legenda grande de 2 a 3 palavras com destaque, efeito sonoro na virada.
- **História completa de 30 a 45 s** (começo, meio, fim) com UMA virada surpreendente no final e uma pergunta pro comentário. Termina de um jeito que dá vontade de rever (final que conecta com o começo).
- **Um único assunto por Short**, entendível por quem nunca viu o canal. Sem "Parte N".
- **Título:** gancho nas primeiras palavras, número ou detalhe concreto, 1 emoji, `#shorts`. Descrição com pergunta pro comentário e 3 a 5 hashtags.
- Cada Short puxa pro longo do mesmo tema só no comentário fixado/descrição, não com "continua".

## CAPAS 100% AUTOMÁTICAS (07/12/2026, sem IA de imagem, sem custo)
O robô desenha a capa em código: personagem grande, texto gigante com contorno (`thumb.curta` / `thumb.linhas`) e **objetos desenhados** escolhidos pelo roteiro em `thumb.objetos` (lista de 1 a 3 nomes). Nomes válidos: moedas, notas, relogio, raio, lupa, bomba, coracao, interrogacao, seta, cadeado. Escolha os que contam a ideia do vídeo (dinheiro: notas, moedas; tempo: relogio; poder: raio; mistério: lupa, interrogacao; perigo: bomba; segredo: cadeado). Ex.: `"thumb": {"curta":"R$ 1 DOBRA", "linhas":["R$ 1","DOBRANDO","TODA HORA"], "selo":"GRANA COM NICO", "objetos":["notas","relogio"]}`.

## CAPA ILUSTRADA (07/12/2026): AUTOMÁTICA, usa a biblioteca de cenas em capas-banco/
Em todo longo: `"thumb": {"ilustracao": "<cena>", "curta": "TEXTO GIGANTE (até 22 caracteres)"}`. A cena vira o fundo (ilustração de IA já pronta) e o robô põe a frase gigante com contorno por cima. Escolha a cena que combina com o tema:
- **Nico** (capas-banco/nico): dinheiro-chuva, tornado-dinheiro, divida-montanha, relogio-moedas, mercado-caro, cofre-aberto, cartao-monstro, arvore-moedas, salario-cai.
- **Lendas** (capas-banco/lendas): superpoder, sombra-lua, palavra-do-dia, casa-misteriosa, cao-falante, voo-cidade, espelho-coroa, loop-tempo.
Varie a cena de um vídeo pro outro. Se nenhuma servir, deixe sem `ilustracao` (cai na capa desenhada em código).
