# Voz (edge, gratis) + trilha + efeitos do video do afiador. Sai voz/audio.wav e tempos.json (cenas e palavras).
import asyncio, json, pathlib, sys
import numpy as np, soundfile as sf
REPO = pathlib.Path(__file__).resolve().parents[3]   # molde fica em fabrica-juca/shop/molde; rode copiado em fabrica-juca/shop/<produto>/
sys.argv = ['x', 'x', '.']; sys.path.insert(0, str(REPO / 'fabrica-serie'))
from som import edge, ler, rms, apara, SR
AQUI = pathlib.Path.cwd(); FX = REPO / 'sons/efeitos/biblioteca-sfx'
CENAS = [  # (fala, efeito no inicio da cena, efeito extra (segundos depois do inicio, arquivo))
    ('Nessa cidade, faca cega é proibida.', 'Hits - impacts/Impact 01.mp3', (1.2, 'SFX Memes/errado.mp3')),
    ('Dia um. O Juca tentou cortar um tomate e esmagou tudo.', 'Wooshes/Fast Swoosh 3.wav', (2.2, 'SFX Memes/Slap.mp3')),
    ('Dia dois. A vizinha apareceu com isso aqui.', 'Wooshes/Fast Swoosh 3.wav', (1.4, 'Ui/Magic Shine.wav')),
    ('Um afiador com três fendas, cabo firme e base que não escorrega.', 'Diversos/Pop.wav', (1.0, 'Diversos/Pop.wav')),
    ('Três ou quatro passadas e pronto.', 'Diversos/Cut_Slice_138.wav', (0.8, 'Diversos/Cut_Slice_138.wav')),
    ('Dia três. Tomate em fatia fininha.', 'Wooshes/Fast Swoosh 3.wav', (1.0, 'SFX Memes/correto.mp3')),
    ('Tá no carrinho laranja aqui embaixo.', 'Diversos/Cash.wav', (1.0, 'Bells/Little Shine 04.wav')),
    ('E você, afia a faca ou compra outra? Comenta aí.', 'Diversos/Pop.wav', None),
]
async def main():
    partes, cenas, t = [], [], 0.25
    for i, (fala, *_ ) in enumerate(CENAS):
        arq = AQUI / f'f{i}.mp3'; ws = await edge(fala, 'pt-BR-AntonioNeural', '+16%', '+2Hz', arq)
        x, ws = apara(ler(arq), ws); cenas.append({'ini': t, 'fim': t + len(x) / SR, 'fala': fala, 'w': [{'w': w, 's': t + s, 'e': t + e} for w, s, e in ws]})
        partes.append(x); t += len(x) / SR + 0.12
    D = t + 0.9; n = int(D * SR); voz = np.zeros(n)
    for c, x in zip(cenas, partes): a = int(c['ini'] * SR); voz[a:a + len(x)] += x
    ref = rms(voz); g = lambda db: ref * 10 ** (db / 20)
    m = ler(REPO / 'sons/trilhas/funk-pop-animado.mp3'); m = np.tile(m, n // len(m) + 1)[:n]
    fala = np.convolve((np.abs(voz) > .02 * np.abs(voz).max()).astype(float), np.ones(SR // 5) / (SR // 5), 'same') > .05
    duck = np.convolve(np.where(fala, .7, 1.0), np.ones(SR // 10) / (SR // 10), 'same')   # abaixa so um pouco quando tem voz
    mus = m / rms(m) * g(-6) * duck; mus[-SR:] *= np.linspace(1, 0, SR)
    fx = np.zeros(n)
    def poe(t0, arq, db=-8):
        y = ler(FX / arq)[:int(1.6 * SR)]; y = y / max(np.abs(y).max(), 1e-6) * g(db) * 3; a = int(t0 * SR); b = min(n, a + len(y)); fx[a:b] += y[:b - a]
    for c, (_, e, extra) in zip(cenas, CENAS):
        poe(max(0, c['ini'] - .08), e)
        if extra: poe(c['ini'] + extra[0], extra[1], -10)
    y = voz + mus + fx; y = np.tanh(y / np.abs(y).max() * 1.4) * .9
    sf.write(AQUI / 'audio.wav', y, SR); (AQUI / 'tempos.json').write_text(json.dumps({'D': D, 'cenas': cenas}, ensure_ascii=False), 'utf8')
    print(f'{D:.1f}s; musica {20 * np.log10(rms(mus) / ref):.1f} dB vs voz')
asyncio.run(main())
