# TikTok Shop do Juca: um vídeo com produto por dia

Roda **neste computador** (a postagem usa o TikTok Studio logado no navegador do app; a nuvem não tem esse login).

## Passo a passo
1. **Produto.** Abra o TikTok Studio → Carregar → Adicionar link → Produtos e leia a vitrine. Escolha o próximo de `radar/tiktok-shop.json` (`uso: "próximo"` ou `"na fila"`).
   - Barato (até uns R$ 70) e muito vendido.
   - **Nunca** suplemento, remédio, nem promessa de resultado no corpo ou na saúde.
   - Nada que não combine com um canal de desenho para todas as idades.
   - **A fila nunca para e nunca espera o dono.** Ele não está aqui todo dia: não peça para aprovar nem adicionar produto. Ordem de escolha:
     1. Produto que apareceu na vitrine do Studio e ainda não está em `radar/tiktok-shop.json`: aplique as regras acima e acrescente com `uso: "na fila"`.
     2. `"próximo"` ou `"na fila"`.
     3. Sem nenhum desses, repita um produto que já saiu, com **história, gancho e cenas novas** (outro problema que ele resolve). Prefira o de mais views, sem repetir nenhum dos 3 últimos.
   - Produto sem estoque ou inativo na vitrine: pule.
2. **Fotos.** Abra `https://shop.tiktok.com/br/pdp/<id>` e baixe só as fotos do próprio produto. A galeria mistura outros produtos da loja, então confira pela folha de contato. Salve como `fotos/f1.png`…
   - **Se a página pedir verificação de segurança (quebra-cabeça), não resolva e não pare.** Pegue a foto principal na janela "Adicionar link → Produtos" do Studio: na linha do id, copie o `src` do `img`, tire tudo depois do `?` e troque `300:300` por `1200:1200`. Baixe com curl (testado em 20/12/2026: vem em 1024 px). Uma foto boa basta: use em recortes e zooms diferentes, e só mostre o que aparece nela.
3. **Roteiro: história primeiro, produto só no fim.** Copie `molde/` para `shop/<data>-<produto>/` e reescreva `CENAS` (audio.py) e `CENA` (pagina.html, uma cena por fala). 60 a 75 s, umas 15 falas. Em ordem:
   1. Pergunta: "O que acontece se você fizer X por tanto tempo?", com a tela dividida (começo e fim).
   2. Dia 1: tudo bem.
   3. O problema começa pequeno, visto por dentro (raio-x).
   4. O erro que quase todo mundo comete (fundo vermelho).
   5. Linha do tempo piorando: mês 3, mês 6, 1 ano. Uma cena nova a cada 2 s e uma barra no topo que vai caindo.
   6. A virada: a culpa não era do que você pensava.
   7. **O produto aparece pela primeira vez só depois de 60% do vídeo**, como solução: onde apoia, onde segura, como usa. Só o que a página ou a foto do produto mostra.
   8. "Papo reto": quando não usar ou o que não fazer.
   9. A cena do começo de novo, agora resolvida.
   10. "Tá no carrinho laranja aqui embaixo", com seta.
   11. Pergunta de duas opções para comentar.
   - O Juca desenhado é o personagem. Quem usa um objeto segura o objeto (`COM` na pagina.html).
   - **Sem música de fundo** (o dono achou feia). Só voz e efeitos.
   - Proibido: foto, nome ou função do produto antes da virada. Não falar preço (ele muda).
4. **Render.** `python audio.py` (diz em que segundo o produto aparece), `node render.mjs folha` (um quadro de cada legenda em `folha.jpg`; olhe todos) e então `node render.mjs`. Para subir, gere uma cópia com menos de 10 MB: `ffmpeg -i video.mp4 -crf 27 -c:a copy up.mp4` (se ainda passar, suba o crf).
5. **Postar.** TikTok Studio → Carregar:
   - legenda com "História inventada" e 3 hashtags;
   - Adicionar link → Produtos → marcar o produto → nome curto (até 30 letras);
   - **conferir na tela que o nome do produto apareceu em "Adicionar link"**. Sem o produto ligado, não publicar: tentar de novo e, se não der, salvar rascunho e anotar `segurado`;
   - **esperar a "verificação de conteúdo" terminar**.
6. **Só publica se passar.** "Nenhum problema encontrado" → **Programar** para o dia vago às 11:00 (o TikTok aceita até 30 dias à frente, com o produto ligado) e clicar em **Agendar**. Qualquer aviso → **Salvar rascunho**, não agendar, e anotar `status: "segurado"` com o motivo.
7. **Painel.** Acrescente a linha em `radar/tiktok-shop.json` → `videos` com os campos `quando, titulo, produto, produto_id, preco, link_produto, link_video, status`. Vídeo agendado: `status: "agendado"`, `quando` = dia e hora em que vai sair, `link_video` vazio e o campo `legenda` com a legenda exata; o link e as views entram sozinhos depois que ele sai. Depois mude o `uso` do produto e faça commit e push. Views, curtidas e comentários são contados sozinhos uma vez por dia (`radar-redes.mjs`).
