# Biblioteca de efeitos do dono (padrão desde 24/11/2026)

295 efeitos em `sons/efeitos/biblioteca-sfx/` (zip original em `sons/efeitos/_zips/efeitos-sonoros-sfx.zip`).
Catálogo completo com duração e **pico** de cada som: `CATALOGO.md` / `catalogo.json`.
**Regra:** todo motion novo usa ESTA biblioteca primeiro; a biblioteca pequena do HyperFrames (`sons/efeitos/hyperframes/`) só se faltar algo aqui.

## Como posicionar
O som tem que **bater junto com a imagem**: coloque o clipe em `momento_da_ação − pico_s` (o `pico_s` está no catálogo). Ex.: impacto no logo em 23,20 s com "Trailer Boom" (pico 0,42 s) → `data-start="22.78"`.
Volume de partida: efeito 0,3–0,5 sob a voz; impactos e risers 0,25–0,4. Mix final perto de -14 LUFS.
Revezar 2–3 sons parecidos (nunca o mesmo whoosh em toda troca).

## Kit pra cada ação (comece por aqui)
| Ação na tela | Efeitos sugeridos (pasta / arquivo) |
|---|---|
| Troca de cena rápida | Wooshes/Fast Swoosh 3 · Fast Swoosh 7 · Best Whoosh · Fireball 01 Whoosh |
| Troca grande / câmera voando | Wooshes/Epic Woosh 1·2·3 · Giro whoosh · Whoosh deep impact |
| Subida antes do momento forte | Risers/Riser 1 · Riser 2 · Medium riser · Transition Riser Sweep · Woosh riser |
| Impacto (logo, número, palavra gigante) | Hits - impacts/Trailer Boom · Cinematic Boom · Impact 01·02 · Sub Boom · Cinematics/Trailer Punch 1·2 · Bass Drop |
| Clique de botão / toque | Ui/Click (1)…(5) · Computer/Click Button · 1 Click Mouse · enter |
| Elemento surgindo (card, balão, chip) | Ui/Pop-up (1)…(5) · Pop up · Diversos/Pop.wav · Bolhas/Bubble 01…05 |
| Digitação | Computer/Teclado (cortar um trecho) · Computer/click casual digital (tecla solta) |
| Sucesso / check / pronto | Ui/Correct (1)…(5) · Diversos/Success Notification · Confirmation Tone · Bells/Little Shine 04 |
| Erro / negativo | Ui/Negative (1)…(5) · Ui/Cancel |
| Brilho / mágica / IA aparecendo | Bells/Sparkle Shine · Ui/Magic Shine · Hologram 1·2 · Modern Interface Activate |
| Notificação de celular | Diversos/Iphone · Iphone 2 · Ui/Notification Glitch |
| Dinheiro / venda | Diversos/Cash · Coins/Coins_1…5 |
| Contador / dados | Ui/Counting · Diversos/Data/DigitalDataCounter_01…03_Loop · VIRAL SFX DIGITAL TEXT - DATA |
| Foto / flash / print | Cameras/Camera Shot 1 · Camera shutter 2 · Flash |
| Glitch / falha | Ui/Fast Glitch 1 · Diversos/Glitchs · falha na luz |
| Papel / página | Diversos/Paper Page Flip · Paper Crumble |
| Humor / meme | pasta SFX Memes (48) — só em vídeo de humor |

## Arquivos que não abrem (não usar)
Bells/Bell Ding Reversed.wav · Cinematics/Cinematic Stutter Riser Impact.mp3 · Computer/Mechanical Keyboard.wav · Computer/Mouse click.wav · Diversos/Game Quest Right.wav · Diversos/Paper.wav · Diversos/Radar.mp3 · Risers/Dark Riser 1.mp3 · Risers/Dark Riser 2.mp3 · Wooshes/Gears 1.wav · Diversos/Papel voando/__MACOSX/(lixo do Mac)

## Músicas e imagens grátis
Músicas e mais efeitos: Pixabay (pixabay.com/music), Mixkit (mixkit.co). Fotos/vídeos: Pixabay, Pexels, Unsplash (só as grátis), Coverr, Videvo (filtro Free), Freepik (grátis com crédito). Lista em `referencias/SITES-DE-REFERENCIA.md`.
