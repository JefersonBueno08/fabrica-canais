# TikTok Shop do Juca: um vídeo com produto por dia

Roda **neste computador** (a postagem usa o TikTok Studio logado no navegador do app; a nuvem não tem esse login).

## Passo a passo
1. **Produto.** Abra o TikTok Studio → Carregar → Adicionar link → Produtos e leia a vitrine. Escolha o próximo de `radar/tiktok-shop.json` (`uso: "próximo"` ou `"na fila"`).
   - Barato (até uns R$ 70) e muito vendido.
   - **Nunca** suplemento, remédio, nem promessa de resultado no corpo ou na saúde.
   - Nada que não combine com um canal de desenho para todas as idades.
2. **Fotos.** Abra `https://shop.tiktok.com/br/pdp/<id>` e baixe só as fotos do próprio produto. A galeria mistura outros produtos da loja, então confira pela folha de contato. Salve como `fotos/f1.png`…
3. **Roteiro.** Copie `molde/` para `shop/<data>-<produto>/` e reescreva:
   - `CENAS` em `audio.py`: 7 a 8 falas, uns 25 s. Molde: "Nessa cidade…" → Dia 1 (o problema) → Dia 2 (o produto aparece) → o que ele tem (só o que está na descrição) → como usa → Dia 3 (resolvido) → "Tá no carrinho laranja aqui embaixo" → pergunta para comentar.
   - `CENA` em `pagina.html`: uma cena por fala.
   - Não falar preço (ele muda).
4. **Render.** `python audio.py`, depois `node render.mjs 2 6 10 14 18 22` (prévias), olhar as prévias, e então `node render.mjs`. Para subir, gere uma cópia com menos de 10 MB: `ffmpeg -i video.mp4 -crf 23 -c:a copy up.mp4`.
5. **Postar.** TikTok Studio → Carregar:
   - legenda com "História inventada" e 3 hashtags;
   - Adicionar link → Produtos → marcar o produto → nome curto (até 30 letras);
   - **conferir na tela que o nome do produto apareceu em "Adicionar link"**. Sem o produto ligado, não publicar: tentar de novo e, se não der, salvar rascunho e anotar `segurado`;
   - **esperar a "verificação de conteúdo" terminar**.
6. **Só publica se passar.** "Nenhum problema encontrado" → Publicar. Qualquer aviso → **Salvar rascunho**, não publicar, e anotar `status: "segurado"` com o motivo.
7. **Painel.** Acrescente a linha em `radar/tiktok-shop.json` → `videos` com os campos `quando, titulo, produto, produto_id, preco, link_produto, link_video, status`. Depois mude o `uso` do produto e faça commit e push. Views, curtidas e comentários são contados sozinhos uma vez por dia (`radar-redes.mjs`).
