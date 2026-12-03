# DECISÕES DO DONO (02/12/2026): leia junto com FORMATO.md

1. **Os vídeos antigos (estilo Minas) ficam. Nada será apagado.**
2. **Só os formatos novos daqui pra frente:** Shorts/TikTok "Na minha cidade / Nessa cidade" e longos "E se…?". **Tom mais DIVERTIDO e criativo**, como os exemplos do dono: um trabalho que é um jogo e cada missão vale dinheiro real; o tempo de cada pessoa no pulso. **Nada de focar em Minas.** Humor leve, situações absurdas, reviravolta engraçada (no Lendas o mistério pode ter um toque de humor).
3. **TESTAR VARIAÇÕES de propósito.** Em cada formato (Short, TikTok quando ligar, longo) alterne o tipo de gancho, de premissa e de CTA. Grave no `roteiro.json` o campo **`"variante"`**, por exemplo:

```json
"variante": { "gancho": "imagina-se", "premissa": "jogo", "cta": "pergunta", "tom": "engracado" }
```

Valores possíveis: gancho = imagina-se | na-minha-cidade | e-se; premissa = dinheiro | tempo | jogo | sono | mentira | sombra | outra; cta = pergunta | parte-2 | comenta | segue; tom = engracado | misterio. Não repita a mesma combinação duas vezes seguidas no mesmo canal.

4. **Análise semanal (toda sexta, no GitHub):** o robô cruza os números do YouTube de cada vídeo (views, retenção, inscritos ganhos) com a `variante` e grava `relatorio-semanal.json` em `fabrica-terror/` e `fabrica-nico/` (resumo em `radar/relatorio-semanal.md`). **Antes de escrever, leia esses arquivos e REPITA MAIS o que venceu**, mantendo 1 variante nova por dia pra continuar testando.

## CAPAS E GANCHO VISUAL (decisão do dono, 03/12/2026)
O dono quer capas bonitas que atraiam quem chega no canal do zero (Grana com Nico é um canal novo). Todo roteiro.json traz:
- **"gancho"**: frase de 2 a 4 palavras EM MAIÚSCULAS que aparece gigante nos 2,5 primeiros segundos do vídeo (vira o quadro que o YouTube mostra na página de vídeos). Exemplos: "SEU TEMPO NO PULSO", "R$ 370 MIL EM 20 DIAS", "DORMIU SOZINHO?".
- **"thumb"** (vídeo deitado): { "curta": "R$ 370 MIL?", "linhas": [...], "selo": "...", "estilo": "ese" (opcional) } com a frase curta (até 22 caracteres) que vai gigante na capa.
- O 1º segundo do vídeo tem que ser interessante: abra já com a parte mais absurda ou o número mais forte, não com apresentação.
