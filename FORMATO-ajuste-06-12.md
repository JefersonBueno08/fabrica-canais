# AJUSTE DE ALCANCE (decisão do dono, 06/12/2026): vale mais que qualquer manual anterior

## Problema
Os vídeos estão com 0 a 12 views (deitados do Nico com 0 a 3; TikTok mal passa de 100). Capa/título fracos, "Parte 5/6" sem história completa e tudo no mesmo tom (terror) não prendem quem chega do zero. Meta: **viralizar**, não só publicar. Canal novo começa com poucas views: o que dá pra controlar é capa, título, primeiros segundos, retenção e variedade; a análise semanal mede o que funcionou.

## 1) HISTÓRIA COMPLETA EM CADA VÍDEO (nada de "Parte N")
- Cada Short é uma história com começo, meio e fim em 45 a 60 s, entendida por quem nunca viu nada do canal. **Proibido** "Parte 2", "Parte 5", "continua" no título ou na fala.
- Personagens recorrentes (a família do narrador) podem voltar, mas cada episódio se explica sozinho. O gancho do final é uma PERGUNTA pro comentário ("qual poder você escolheria?"), não "continua".
- Os longos "E se…?" também são completos.

## 2) GÊNEROS VARIADOS (Lendas do Brasil, "Na minha cidade…")
Alterne todo dia o gênero e nunca repita o gênero do vídeo anterior: **comédia, ação, aventura, emocionante (tristeza que vira felicidade), fofura/família, esporte, fantasia/magia, ficção científica, mistério leve**. Terror: no máximo 1 em cada 6. Exemplos do dono: super-poder diferente a cada dia; a primeira palavra do dia vira o que você é ("falei mineiro, virei minerador"); apelido vira profissão. Grave o gênero em `variante.genero`.

## 3) PACOTE DE TÍTULO, DESCRIÇÃO E HASHTAGS (em todo `roteiro.json` → `textos`)
**Título (até ~55 caracteres, o gancho vem nas primeiras palavras):**
- Shorts: "Na minha cidade, [regra absurda]" ou direto no número/gancho ("R$ 50 viram R$ 26 BILHÕES 😱"). Uma palavra em MAIÚSCULA, 1 emoji, termina com `#shorts`.
- Longos: "E se você [premissa que escala]?" com UMA palavra em MAIÚSCULA ("E se seu dinheiro DOBRASSE todo dia?").
- Evite títulos genéricos ("Dicas de dinheiro", "História de terror").
**Descrição:** linha 1 = o gancho em uma frase; linha 2 = pergunta pro comentário; depois 3 a 5 hashtags. Hashtags: sempre `#shorts` nos curtos; Nico: `#dinheiro #investimento #educacaofinanceira #juroscompostos`; Lendas: `#historia #animacao` + o gênero do dia (`#superpoder #comedia #fantasia`). No TikTok: legenda curta com gancho + `#fyp #historia #animacao` + 2 do tema.
**Tags (campo `tags`):** 8 a 12 palavras de busca relacionadas.

## 4) CAPA DOS LONGOS E 1º SEGUNDO DOS CURTOS
- Capa: frase de 1 a 3 palavras gigante, personagem grande, uma ideia só (campos `thumb.curta`, `thumb.linhas`, `gancho`).
- Primeiro segundo: a parte mais absurda ou o número mais forte já aparece, sem apresentação.

## 5) REFERÊNCIAS
Padrão dos canais de referência e do E Se? em `radar/` (`eseo.md`, `eseo-top-geral.md`, `refs.md`). Só a estrutura, nunca copiar tema, texto nem personagem.
