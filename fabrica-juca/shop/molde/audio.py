# Voz (edge, gratis) + efeitos, sem musica (pedido do dono, 20/12/2026). Sai audio.wav e tempos.json. Na fala, "|" separa os pedacos da legenda.
import asyncio, json, pathlib, sys
import numpy as np
REPO = pathlib.Path(__file__).resolve().parents[3]   # rode dentro de fabrica-juca/shop/<data>-<produto>/
sys.argv = ['x', 'x', '.'] + sys.argv[1:]; sys.path.insert(0, str(REPO / 'fabrica-serie'))
import soundfile as sf
from som import edge, ler, rms, apara, SR
AQUI = pathlib.Path.cwd(); FX = REPO / 'sons/efeitos/biblioteca-sfx'
W, POP, HIT, ERRO, OK, CUT, SLAP, SHINE = 'Wooshes/Fast Swoosh 3.wav', 'Diversos/Pop.wav', 'Hits - impacts/Impact 01.mp3', 'SFX Memes/errado.mp3', 'SFX Memes/correto.mp3', 'Diversos/Cut_Slice_138.wav', 'SFX Memes/Slap.mp3', 'Ui/Magic Shine.wav'
PRODUTO = 9   # numero da cena (a primeira e 0) em que o produto aparece pela primeira vez
ESTIMA = '--estima' in sys.argv   # sem internet de voz: so tempos.json aproximado, para conferir as imagens
CENAS = [  # (fala, um efeito por pedaco da legenda; None = sem efeito)
    ('O que acontece se você usar|a mesma faca por um ano inteiro,|sem afiar nenhuma vez?', [HIT, W, ERRO]),
    ('No dia um, ela é uma maravilha.|O tomate vira fatia fininha|sem fazer força.', [W, CUT, CUT]),
    ('No primeiro mês, o fio começa a entortar.|É tão pequeno|que você nem enxerga.', [W, POP, None]),
    ('E se você corta em cima do prato, piora.|A louça é dura|e amassa o fio bem mais rápido.', [ERRO, SLAP, None]),
    ('No terceiro mês, a cebola se vinga.|Faca cega esmaga em vez de cortar,|espirra mais e você chora mais.', [W, SLAP, POP]),
    ('No sexto mês, você vai cortar um tomate|e ele explode.', [W, SLAP]),
    ('E é aqui que fica perigoso.|Você faz força, a faca escorrega|e o alvo vira o seu dedo.', [HIT, W, ERRO]),
    ('Quando fecha um ano,|você põe a culpa na faca,|joga fora e compra outra.', [W, POP, 'Diversos/Paper Crumble.wav']),
    ('Só que a faca nunca estragou.|Foi só o fio que entortou.', [HIT, SHINE]),
    ('E fio torto tem conserto.|Você apoia o afiador na bancada,|segura firme no cabo', [W, POP, POP]),
    ('e puxa a faca três ou quatro vezes,|sempre pro mesmo lado.', [CUT, CUT]),
    ('Só não aperta a faca|e não usa em faca de serrinha.', [ERRO, ERRO]),
    ('E o tomate?|Voltou a virar fatia fininha.', [POP, OK]),
    ('Esse já passou de trinta mil vendidos|e tá no carrinho laranja aqui embaixo.', [SHINE, 'Diversos/Cash.wav']),
    ('Agora fala a verdade:|a sua faca corta o tomate|ou amassa?', [POP, CUT, SLAP]),
]
def pedacos(fala, ws, t, dur):
    ps = fala.split('|'); n = [len(p.split()) for p in ps]; ls = [len(p) for p in ps]; out, a = [], 0
    for i, p in enumerate(ps):   # se a voz devolver outro numero de palavras, divide pelo tamanho do texto
        out.append({'txt': p, 'ini': t + (0 if not i else ws[a][1] if sum(n) == len(ws) else dur * sum(ls[:i]) / sum(ls))}); a += n[i]
    return out
def salva(cenas, D):
    (AQUI / 'tempos.json').write_text(json.dumps({'D': D, 'produto': cenas[PRODUTO]['ini'], 'cenas': cenas}, ensure_ascii=False), 'utf8')
    print(f'{D:.1f}s; produto aparece aos {cenas[PRODUTO]["ini"]:.0f}s ({cenas[PRODUTO]["ini"] / D:.0%})')
async def main():
    partes, cenas, t = [], [], 0.1
    if ESTIMA:
        for fala, es in CENAS:
            assert len(es) == len(fala.split('|')), fala
            d = len(fala) * .062; cenas.append({'ini': t, 'fim': t + d, 'fala': fala, 'p': pedacos(fala, [], t, d), 'w': []}); t += d + .1
        return salva(cenas, t + .9)
    for i, (fala, _) in enumerate(CENAS):
        arq = AQUI / f'f{i}.mp3'; ws = await edge(fala.replace('|', ' '), 'pt-BR-AntonioNeural', '+14%', '+2Hz', arq)
        x, ws = apara(ler(arq), ws); d = len(x) / SR
        cenas.append({'ini': t, 'fim': t + d, 'fala': fala, 'p': pedacos(fala, ws, t, d), 'w': [{'w': w, 'start': t + s, 'end': t + e} for w, s, e in ws]})
        partes.append(x); t += d + 0.1
    D = t + 0.9; n = int(D * SR); voz = np.zeros(n)
    for c, x in zip(cenas, partes): a = int(c['ini'] * SR); voz[a:a + len(x)] += x
    ref = rms(voz); g = lambda db: ref * 10 ** (db / 20)
    fx = np.zeros(n)
    for c, (_, es) in zip(cenas, CENAS):
        assert len(es) == len(c['p']), c['fala']
        for p, e in zip(c['p'], es):
            if not e: continue
            y = ler(FX / e)[:int(1.2 * SR)]; y = y / max(np.abs(y).max(), 1e-6) * g(-9) * 3; a = int(max(0, p['ini'] - .05) * SR); b = min(n, a + len(y)); fx[a:b] += y[:b - a]
    y = voz + fx; y = np.tanh(y / np.abs(y).max() * 1.4) * .9
    sf.write(AQUI / 'audio.wav', y, SR); salva(cenas, D)
asyncio.run(main())
