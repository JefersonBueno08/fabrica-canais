# DECISÕES DO DONO (02/12/2026): leia junto com FORMATO.md

1. **Os vídeos antigos (estilo Minas) ficam. Nada será apagado.**
2. **Só os formatos novos daqui pra frente:** Shorts/TikTok "Na minha cidade / Nessa cidade" e longos "E se…?". **Tom mais DIVERTIDO e criativo**, como os exemplos do dono: um trabalho que é um jogo e cada missão vale dinheiro real; o tempo de cada pessoa no pulso. **Nada de focar em Minas.** Humor leve, situações absurdas, reviravolta engraçada (no Lendas o mistério pode ter um toque de humor).
3. **TESTAR VARIAÇÕES de propósito.** Em cada formato (Short, TikTok quando ligar, longo) alterne o tipo de gancho, de premissa e de CTA. Grave no `roteiro.json` o campo **`"variante"`**, por exemplo:

```json
"variante": { "gancho": "imagina-se", "premissa": "jogo", "cta": "pergunta", "tom": "engracado" }
```

Valores possíveis: gancho = imagina-se | na-minha-cidade | e-se; premissa = dinheiro | tempo | jogo | sono | mentira | sombra | outra; cta = pergunta | parte-2 | comenta | segue; tom = engracado | misterio. Não repita a mesma combinação duas vezes seguidas no mesmo canal.

4. **Análise semanal (toda sexta, no GitHub):** o robô cruza os números do YouTube de cada vídeo (views, retenção, inscritos ganhos) com a `variante` e grava `relatorio-semanal.json` em `fabrica-terror/` e `fabrica-nico/` (resumo em `radar/relatorio-semanal.md`). **Antes de escrever, leia esses arquivos e REPITA MAIS o que venceu**, mantendo 1 variante nova por dia pra continuar testando.
