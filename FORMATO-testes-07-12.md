# SISTEMA DE TESTES DIÁRIOS (decisão do dono, 07/12/2026): vale mais que os manuais anteriores

Ideia do dono: **todo dia, cada vídeo novo testa uma variação** (legenda, gancho, gênero, duração). Quando uma variação estoura, a gente entende o que dá certo e **abre uma nova seção** dedicada a ela (ex.: uma história de emoção que deu 1 milhão vira uma série/lista só desse tipo).

## Regra 80/20 por dia, em cada canal
- Quando já houver variante **vencedora** no `relatorio-semanal.json` (`placar.vencedoras`): **2 de cada 3 vídeos repetem a vencedora** (com tema novo) e **1 testa algo novo**.
- Enquanto não houver vencedora: os 3 vídeos do dia usam **variações diferentes entre si** nos eixos abaixo, nunca a mesma combinação de ontem.
- Se uma variante passar de **10x a média do canal** em qualquer vídeo: criar uma **seção** nova (série com nome, `"serie": "..."`, lista de reprodução) e fazer 3 a 5 vídeos seguidos desse tipo, cada um completo.

## Eixos que variam (gravar TODOS em `roteiro.json` → `variante`)
- `gancho`: "se-x-nao-y" | "na-minha-cidade" | "e-se" | "imagina-se" | "numero-absurdo"
- `genero`: comedia | acao | aventura | emocionante | fofura | esporte | fantasia | ficcao-cientifica | misterio
- `premissa`: dinheiro | tempo | poder | jogo | palavra | sono | outra
- `duracao`: "25-30s" | "30-40s" | "40-50s" (Shorts) ; "10-12min" (longos)
- `legenda`: padrao | pop | caixa | quadrinho  (e o mesmo valor no campo `"legenda_estilo"` do roteiro, que muda o visual da legenda)
- `cta`: pergunta | enquete | desafio | segue
- `tom`: engracado | emocionante | misterio | epico

## Regras dos Shorts (dados dos nossos canais: os de 25–30 s com gancho "Se X, NÃO Y" tiveram 65–85% de retenção e milhares de views)
- **25 a 35 s por padrão**; 40 a 50 s só como teste de duração.
- Reutilizar o molde **"Se [situação], NÃO [ação]"** em vários gêneros, não só terror (ex.: "Se acordar com um superpoder, NÃO conte pra ninguém").
- 1º segundo com o absurdo/número mais forte (`gancho` visual), história completa, virada no fim, pergunta pro comentário. Sem "Parte N".

## O que o relatório de sexta passa a dizer
`placar.vencedoras` (variantes com 3+ vídeos e média ≥ 1,5x a média do canal) e `placar.para_testar` (variantes com menos de 3 vídeos). A rotina lê isso antes de escrever.
