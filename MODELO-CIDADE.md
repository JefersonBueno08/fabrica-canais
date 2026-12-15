# MODELO "NA MINHA CIDADE" (modelo próprio do estúdio, 15/12/2026)

História solta completa, em pé, de **50 a 75 segundos**: uma cidade onde uma coisa impossível é verdade, um segredo no meio e um final que fecha.
Usa os personagens dos nossos canais. Exemplo pronto, para copiar a estrutura: `fabrica-serie/exemplos/cidade-divida-bicho.json`.
**A ideia, a regra e as frases são sempre nossas.** Não copie histórias de outros perfis nem de cursos.

## 1. As 5 peças (escreva antes do roteiro)
1. **A regra**, em até 8 palavras, que dá para desenhar: "toda dívida vira um bicho".
2. **O preço:** o que acontece de ruim ("o que você esconde, cresce").
3. **A exceção:** alguém próximo com quem a regra parece não funcionar ("a minha vó nunca teve bicho nenhum").
4. **O segredo:** a resposta está em casa ("o bicho estava no depósito").
5. **O sentido humano:** uma frase curta, sem sermão ("dívida escondida cresce, dívida contada encolhe").

Se faltar uma peça, troque de ideia. Padaria: a regra ensina **uma** ideia de dinheiro. Pensão: a regra nasce do folclore ou de um costume exagerado, sempre engraçada, nunca de susto.

## 2. A ordem das cenas (22 a 26 cenas, 800 a 1.050 letras de fala)
| Quando | O que acontece |
|---|---|
| 0 a 1 s | Rosto do personagem já com a coisa estranha (o pintinho na cabeça). Na palavra "cidade", a câmera abre e mostra a rua |
| 1 a 6 s | A regra dita e mostrada ao mesmo tempo |
| 6 a 14 s | 3 exemplos rápidos, cada um maior. O último é piada |
| 14 a 18 s | O preço da regra |
| 18 a 23 s | "Só a minha vó..." e "Mas, toda noite...": a regra chega em casa |
| 23 a 30 s | 2 ou 3 desculpas ou tentativas que falham, em diálogo curto |
| 55% a 65% | **O segredo**, na maior imagem até ali |
| depois | O motivo, com emoção. Depois, alguém toma coragem |
| 75% a 85% | O clímax, com a rua inteira |
| fim | A frase humana, a piada do começo que volta, e uma pergunta para quem assiste ("E o seu bicho, que tamanho tem?") com o mesmo quadro do começo, para o vídeo recomeçar sem a pessoa perceber |

Regras: quem conta é um personagem (`"quem": "teo"` ou `"saci"`), em primeira pessoa. Frases faladas, até 60 letras. Tudo o que aparece no começo é usado no fim. Nada pode entregar o segredo antes da hora. O desenho nunca contradiz a fala (forno desligado = `cozinha_apagada`).

## 3. O que muda no roteiro.json
Vale tudo da seção 3 do `MANUAL-SERIE.md`, mais:
- No topo: `"modelo": "cidade"`, `"avulso": true`, `"gancho": "na_minha_cidade"`. Sem `votacao` e sem `placar`.
- **Fundos largos** (a câmera passeia): `cidade`, `cidade_noite`, `deposito`, `porta`, `porta_aberta`. Na pensão, os letreiros mudam sozinhos (PENSÃO DA LURDES e RÁDIO). Em `cidade`, a padaria fica em x 10 a 610, casas em -1130 a -50 e 670 a 990, mercadão em 1050 a 1610. Também existe `cozinha_apagada`.
- **Corpo inteiro:** `"lugar": [x, tamanho]` em um personagem. Na cidade, tamanho 0.5 a 0.6. `"anda": 110` faz caminhar para a direita (negativo: esquerda).
- **Objetos no chão:** `"lugar": [x, tamanho]` ou `[x, tamanho, altura do chão]`. Extras: `"fila": 12, "passo": 64`, `"anda"`, `"cresce": [0.3, 1.9]`, `"vira": true` (olha para a esquerda), `"atras": true` (atrás das pessoas), `"mudo": true` (sem som).
- **Objeto grudado no personagem:** `"em": "teo", "lugar": [10, -590, 0.62]` (cabeça) ou `[162, -150, 0.4]` (mão).
- **Bichos:** `pintinho`, `pato`, `elefante`, `bicho` (monstrinho peludo; `cor`, `sombra`, `humor`: `triste`, `bravo`, `dorme`). Todos aceitam `texto` (plaquinha), menos o pato. Para outra regra, use `desenho` com formas simples.
- **`camera`:** `"rosto"`, `"aproxima"`, `"afasta"`, `"tudo"` ou `{ "de": ..., "para": ..., "quando": "palavra" }`. `de`/`para` aceitam `rosto`, `meio`, `tudo` ou `[x, y, zoom]`. Na cidade, y entre 960 e 1130 e zoom entre 0.72 e 1.9 deixam os pés acima da legenda. Com `rosto`, o fundo desfoca sozinho.
- **Efeitos:** `"tranco": { "quando": "palavra" }` (a tela treme), `"onda": { "texto": "RONC!", "lugar": [540, 330], "quando": "palavra", "som": "ronco" }`, `"lanterna": { "de": [x, y], "para": [x, y], "acende": "palavra" }` (na escala da tela), `"lembranca": true` (tom antigo). Sons novos: `ronco`, `plim`.
- `"pausa": 0.5` antes de uma revelação. A troca de cena com borrão sai sozinha; `"corte": "seco"` desliga.

Ritmo: a câmera muda em toda cena, no máximo 4 segundos por quadro, e no máximo 5 `tranco` no vídeo, só em surpresa de verdade.

## 4. Título, descrição e conferência
- `shorts_titulo`: "Na minha cidade, <a regra>" + 1 emoji. Não conte o segredo.
- `descricao`: 1 ou 2 linhas e 5 hashtags. Na padaria, a frase "valores ilustrativos, não é recomendação de investimento".
- Rode `--so-fotos` quando o ambiente deixar e olhe todas as fotos: ninguém cortado, nenhum rosto atrás de legenda ou de "RONC!", nada fora da tela.
- Pergunte: a regra cabe numa frase? O último exemplo é engraçado? O segredo surpreende? A última fala devolve a pessoa para o começo?

## 5. Ideias para começar (invente outras; nunca repita uma já usada)
**Padaria (dinheiro):** todo preço fala em voz alta quanto custou · quem compra por impulso fica com a sacola grudada na mão · o dinheiro guardado no colchão encolhe um pouco por noite (inflação) · toda moeda economizada planta uma luzinha na janela · o troco esquecido volta para casa atrás do dono · quem anota os gastos enxerga no escuro.
**Pensão (folclore e costumes):** toda desculpa esfarrapada vira vento · quem canta desafinado faz chover só na própria cabeça · o último a lavar a louça fica invisível até lavar · toda promessa não cumprida bate na porta à meia-noite, de chinelo · quem mente a idade ganha um bolo do tamanho da verdade · todo mundo espirra quando alguém fala mal dele.
