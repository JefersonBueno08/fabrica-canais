# Voz e mixagem do video longo. python som.py voz <pasta> | python som.py mix <pasta>
# voz: falas.json -> voz.wav + tempos.json.  mix: voz.wav + cues.json -> audio.wav. Trilhas de tensao, tristeza e vitoria sao compostas aqui (sem direito autoral de terceiros).
import asyncio, json, pathlib, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt
AQUI = pathlib.Path(__file__).resolve().parent; RAIZ = AQUI.parent; sys.path.insert(0, str(RAIZ / 'fabrica-serie'))
from som import ANT, FRA, THA, SR, PASTA, SFX, MUSICA, apara, edge, ler, pico, rms
VOZ = {'narrador': (ANT, 11, 0), 'juca': (ANT, 4, 24), 'jucap': (FRA, 12, 48), 'vo': (FRA, -9, -24), 'caio': (ANT, 6, 30), 'nilton': (ANT, 2, -28), 'moca': (THA, 8, 0), 'moco': (ANT, 9, 12), 'senhora': (THA, -4, -26), 'senhor': (ANT, -3, -20)}
CLIMA = {'triste': -7, 'calma': -2, 'tensao': 2}   # o narrador desacelera quando a historia pesa

async def voz():
    falas = json.loads((PASTA / 'falas.json').read_text('utf8')); V = PASTA / 'falas'; V.mkdir(exist_ok=True); t = 0.; tr = []; T = []; clima = ''
    for i, f in enumerate(falas):
        clima = f.get('mus') or (f.get('cap') or {}).get('musica') or clima
        t += f.get('p', .22)
        if not f['quem']: T.append({'ini': round(t, 3), 'fim': round(t + f['dur'], 3), 'w': []}); t += f['dur']; continue
        v, r, p = VOZ[f['quem']]; dr, dp = f.get('v', [0, 0]); r += dr + (CLIMA.get(clima, 0) if f['quem'] == 'narrador' else 0); p += dp
        arq, marca = V / f'{i:03d}.mp3', V / f'{i:03d}.json'; chave = [f['fala'], v, r, p]
        velho = json.loads(marca.read_text('utf8')) if marca.exists() and arq.exists() else {}   # so regrava a fala que mudou
        if velho.get('chave') != chave:
            velho = {'chave': chave, 'ws': await edge(f['fala'], v, f'{r:+d}%', f'{p:+d}Hz', arq)}; marca.write_text(json.dumps(velho), 'utf8')
        x, ws = apara(ler(arq), velho['ws']); x = np.clip(x * (.11 / rms(x)), -.95, .95); tr.append((t, x))
        T.append({'ini': round(t, 3), 'fim': round(t + len(x) / SR, 3), 'w': [{'w': w, 'start': round(t + a, 3), 'end': round(t + b, 3)} for w, a, b in ws]}); t += len(x) / SR
    D = round((t + .3) * 30) / 30; tot = np.zeros(int(D * SR), np.float32)
    for s, x in tr: i = int(s * SR); x = x[:len(tot) - i]; tot[i:i + len(x)] += x
    sf.write(PASTA / 'voz.wav', tot, SR); (PASTA / 'tempos.json').write_text(json.dumps({'D': D, 'T': T}, ensure_ascii=False), 'utf8'); print(f'voz: {D / 60:.1f} min, {len(falas)} falas')

# ---------- sintese ----------
R = np.random.default_rng(7); tt = lambda d: np.arange(int(d * SR)) / SR; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def faixa(x, a, b): return sosfilt(butter(2, [a, b], 'bandpass', fs=SR, output='sos'), x)
def baixa(x, f): return sosfilt(butter(2, f, 'lowpass', fs=SR, output='sos'), x)
def env(n, at, rel): e = np.ones(n); a = min(int(at * SR), n); r = min(int(rel * SR), n); e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r); return e
def eco(x, d=2.2, mix=.3): n = int(d * SR); h = R.normal(size=n) * np.exp(-np.arange(n) / SR * 4.5); w = fftconvolve(x, h)[:len(x)]; return x + w * mix * np.abs(x).max() / max(np.abs(w).max(), 1e-9)
def piano(m, d, v=1): t = tt(d); f = hz(m); return v * sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) / k ** 1.5 * np.exp(-t * (1.1 + .7 * k)) for k in range(1, 8)) * env(len(t), .004, .05)
def cordas(ms, d, v=1, corte=1800, at=.5): t = tt(d); return v * baixa(sum(sum(2 * ((hz(m) * (1 + c) * t + R.random()) % 1) - 1 for c in (-.004, 0, .005)) for m in ms), corte) * env(len(t), at, min(.6, d / 2)) / (3 * len(ms))
def staca(m, d=.2, v=1): t = tt(d); return v * baixa(sum(2 * ((hz(m) * (1 + c) * t) % 1) - 1 for c in (-.005, .005)), 2600) * np.exp(-t * 13) * env(len(t), .006, .03) / 2
def grave(m, d, v=1): t = tt(d); return v * (np.sin(2 * np.pi * hz(m) * t) + .35 * np.sin(4 * np.pi * hz(m) * t)) * np.exp(-t * 2.2) * env(len(t), .006, .04)
def tambor(v=1, f=62): t = tt(.7); return v * (np.sin(2 * np.pi * (f * t + 22 * (1 - np.exp(-t * 18)) / 6)) * np.exp(-t * 6) + .3 * baixa(R.normal(size=len(t)), 900) * np.exp(-t * 30))
def palma(v=1): t = tt(.2); return v * faixa(R.normal(size=len(t)), 900, 3800) * np.exp(-t * 26)
def monta(bpm, compassos, notas):   # notas = (tempo em batidas, onda); a cauda do fim volta pro comeco, entao repete sem buraco
    n = int(compassos * 4 * 60 / bpm * SR); y = np.zeros(n)
    for b, x in notas:
        i = int(b * 60 / bpm * SR)
        while len(x): k = min(len(x), n - i % n); y[i % n:i % n + k] += x[:k]; x = x[k:]; i += k
    return y
def compor(nome):
    N = []; add = lambda b, x: N.append((b, x))
    if nome == 'tensao':
        for c, (b, ac) in enumerate([(33, (57, 60, 64)), (33, (57, 60, 65)), (29, (57, 60, 65)), (28, (56, 59, 64))] * 2):
            add(c * 4, cordas(ac, 2.6, .5, 1200)); add(c * 4, tambor(.9)); add(c * 4 + 2.5, tambor(.55))
            for k in range(8): add(c * 4 + k / 2, grave(b, .3, .42)); add(c * 4 + k / 2, staca(ac[(k * 2) % 3] + (12 if k % 4 == 3 else 0), .2, .42))
        return eco(monta(104, 8, N))
    if nome == 'triste':
        mel = [76, None, 74, 72, 69, None, 72, None, 76, None, 79, 76, 74, None, None, None, 72, None, 74, 76, 69, None, 67, None, 71, None, 72, 74, 71, None, None, None]
        for c, (b, ac) in enumerate([(45, (57, 64, 69, 72)), (41, (57, 60, 65, 69)), (48, (60, 64, 67, 72)), (43, (59, 62, 67, 71))] * 2):
            add(c * 4, piano(b, 4, .7)); add(c * 4, cordas(ac[:3], 3.9, .3, 1100, 1.2))
            for k in range(8): add(c * 4 + k / 2, piano(ac[[0, 1, 2, 3, 2, 3, 1, 2][k]], 2, .34))
        for k, m in enumerate(mel):
            if m: add(k, piano(m, 3, .62))
        return eco(monta(66, 8, N), 3, .4)
    if nome == 'epica':
        for c, (b, ac) in enumerate([(38, (62, 65, 69)), (34, (58, 62, 65)), (41, (60, 65, 69)), (36, (60, 64, 67))] * 2):
            add(c * 4, cordas(ac, 2.1, .75, 2200, .12)); add(c * 4, cordas((b, b + 12), 2.1, .6, 700, .05))
            for k in range(16): add(c * 4 + k / 4, staca(ac[[0, 1, 2, 1][k % 4]] + (12 if k % 8 > 3 else 0), .16, .4))
            for k, v in [(0, 1), (.75, .5), (1.5, .7), (2, 1), (3, .6), (3.5, .75)]: add(c * 4 + k, tambor(v, 56))
        return eco(monta(118, 8, N))
    for c, (b, ac) in enumerate([(36, (60, 64, 67)), (43, (59, 62, 67)), (45, (60, 64, 69)), (41, (60, 65, 69))] * 2):   # feliz
        for k in range(8): [add(c * 4 + k / 2, piano(m, 1, .3 if k % 2 else .42)) for m in ac]
        for k in (0, 1.5, 2, 3): add(c * 4 + k, grave(b, .5, .6))
        add(c * 4, tambor(.7)); add(c * 4 + 2, tambor(.6)); add(c * 4 + 1, palma(.5)); add(c * 4 + 3, palma(.5)); add(c * 4, cordas([m + 12 for m in ac], 2.1, .25, 2600, .3))
        for k, m in enumerate([76, 79, 84, 79, 81, 79, 76, 74]): add(c * 4 + k / 2, piano(m, .8, .28))
    return eco(monta(116, 8, N), 1.6, .25)

def vozes(d, fs, n, abre): t = tt(d); y = sum(2 * ((np.cumsum(R.uniform(*fs) * (1 + .03 * np.sin(2 * np.pi * R.uniform(3, 7) * t + R.random() * 6))) / SR + R.random()) % 1) - 1 for _ in range(n)); return faixa(y, 500, 1500) + .7 * faixa(y, 1800, 3200) + abre * np.abs(y).mean() * faixa(R.normal(size=len(t)), 700, 4000)
def efeito(k):
    t = lambda d: tt(d); ru = lambda d: R.normal(size=int(d * SR))
    if k == 'torcida': return vozes(3, (170, 460), 34, 1.2) * env(3 * SR, .25, 1.2)
    if k == 'torcidona': return vozes(5, (170, 520), 50, 1.4) * env(5 * SR, .12, 2) * (1 + .25 * np.sin(2 * np.pi * 2.2 * t(5)))
    if k == 'gritos': x = t(1.8); return vozes(1.8, (420, 900), 14, .5) * env(len(x), .06, .7)
    if k == 'risos': x = t(2.2); return vozes(2.2, (200, 480), 16, .4) * np.maximum(0, np.sin(2 * np.pi * 5.2 * x)) ** 1.5 * env(len(x), .05, .9)
    if k == 'alarme': x = t(2.6); f = np.where((x * 3.2) % 1 < .5, 880, 620); return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(len(x), .01, .5)
    if k == 'motor': x = t(2.6); return (baixa(2 * ((np.cumsum(48 + 12 * x) / SR) % 1) - 1, 320) + .6 * baixa(ru(2.6), 260)) * env(len(x), .3, .9)
    if k in ('ranger', 'freada', 'raspa'): d = {'ranger': .9, 'freada': 1.3, 'raspa': 1.9}[k]; x = t(d); g = faixa(ru(d), *((700, 1900) if k == 'ranger' else (250, 2400))); s = np.sin(2 * np.pi * np.cumsum(1500 + 500 * np.sin(2 * np.pi * 9 * x) - 500 * x) / SR); return (g * (1 + .6 * np.sin(2 * np.pi * 23 * x)) + s * (.5 if k == 'freada' else .12)) * env(len(x), .05, .4)
    if k == 'passo': return tambor(1, 46)
    if k == 'queda': x = np.zeros(int(.9 * SR)); y = tambor(1, 44); x[:len(y)] += y; return x + .5 * baixa(ru(.9), 500) * np.exp(-t(.9) * 12)
    if k == 'quedona': x = t(1.6); return np.sin(2 * np.pi * (36 * x + 9 * (1 - np.exp(-x * 14)))) * np.exp(-x * 3) + .8 * baixa(ru(1.6), 700) * np.exp(-x * 6)
    if k == 'quebra': x = t(1); return baixa(ru(1), 2600) * np.exp(-x * 7) * (1 + np.sign(np.sin(2 * np.pi * 17 * x + 3 * np.sin(40 * x)))) + tambor(1, 50)[:SR].tolist().__len__() * 0
    if k == 'vidro': x = t(1.3); return sum(np.sin(2 * np.pi * R.uniform(2200, 7800) * x) * np.exp(-np.maximum(0, x - a) * R.uniform(9, 22)) * (x > a) for a in R.uniform(0, .5, 26)) + 3 * faixa(ru(1.3), 2500, 9000) * np.exp(-x * 14)
    if k == 'apito': x = t(.55); return np.sin(2 * np.pi * np.cumsum(2650 + 160 * np.sign(np.sin(2 * np.pi * 32 * x))) / SR) * env(len(x), .01, .08)
    if k == 'ovo': x = t(.3); return faixa(ru(.3), 400, 2600) * np.exp(-x * 28) + .6 * np.sin(2 * np.pi * np.cumsum(700 - 1600 * x) / SR) * np.exp(-x * 22)
    if k == 'latido': x = t(.6); return faixa(2 * ((np.cumsum(330 + 260 * np.sin(np.pi * np.clip((x % .3) / .14, 0, 1))) / SR) % 1) - 1, 350, 2200) * ((x % .3) < .14)
    if k == 'corrida': x = np.zeros(int(1.6 * SR)); [x.__setitem__(slice(i, i + 4000), x[i:i + 4000] + tambor(.7, 80)[:4000]) for i in range(0, int(1.4 * SR), int(.15 * SR))]; return x
    if k == 'vento': return faixa(ru(2.6), 250, 1300) * env(int(2.6 * SR), .7, 1.2)
    if k == 'areia': return faixa(ru(.8), 600, 4500) * env(int(.8 * SR), .05, .6)
    if k == 'piano': x = np.zeros(4 * SR); [x.__iadd__(piano(m, 4, .6)) for m in (57, 64, 69, 76)]; return eco(x, 2.5, .4)
    if k == 'grilo': x = t(4); return np.sin(2 * np.pi * 4300 * x) * (np.sin(2 * np.pi * 34 * x) > 0) * ((x % .8) < .32) * env(len(x), .5, 1)
    if k == 'gole': x = t(.5); return np.sin(2 * np.pi * np.cumsum(260 + 500 * (x % .25)) / SR) * np.exp(-(x % .25) * 26)
    if k == 'batidinha': x = t(.3); return (np.sin(2 * np.pi * 420 * x) + .6 * np.sin(2 * np.pi * 980 * x)) * np.exp(-(x % .15) * 45)
    if k == 'clique': x = np.zeros(int(.4 * SR)); c = ru(.02) * np.linspace(1, 0, int(.02 * SR)); [x.__setitem__(slice(i, i + len(c)), c * v) for i, v in ((0, .6), (int(.11 * SR), 1))]; return x + .5 * np.sin(2 * np.pi * 190 * t(.4)) * np.exp(-t(.4) * 24)
    return None
ARQ = {**SFX, 'whoosh': 'Wooshes/Fast Swoosh 3.wav', 'boom': 'Hits - impacts/Boom 2.mp3', 'explosao': 'Hits - impacts/Explosion Boom.mp3', 'batida': 'Hits - impacts/Impact 02.mp3', 'grave': 'Hits - impacts/Sub Boom.mp3', 'voo': 'Cinematics/Jet_Whoosh.wav', 'lento': 'Cinematics/Downer.wav', 'riser': 'Risers/Breath Riser 1.mp3', 'camera': 'Cameras/Camera Shutter.mp3'}
DB = {'pop': -14, 'whoosh': -17, 'impacto': -9, 'boom': -9, 'explosao': -6, 'quedona': -5, 'queda': -7, 'batida': -9, 'grave': -10, 'torcida': -17, 'torcidona': -13, 'gritos': -17, 'risos': -17, 'alarme': -22, 'motor': -16, 'grilo': -30, 'vento': -16, 'raspa': -14, 'ranger': -17, 'freada': -13, 'riser': -17, 'apito': -18, 'piano': -13, 'batidinha': -12, 'corrida': -15, 'latido': -14, 'relogio': -17}

def mix():
    v, _ = sf.read(PASTA / 'voz.wav', dtype='float32'); n = len(v); ref = rms(v); g = lambda db: ref * 10 ** (db / 20); c = json.loads((PASTA / 'cues.json').read_text('utf8')); fx = np.zeros(n); mus = np.zeros(n)
    caps = c['musicas'] + [{'musica': None, 't': n / SR}]; banco = {}
    for a, b in zip(caps, caps[1:]):
        k, i, f = a['musica'], int(a['t'] * SR), min(n, int(b['t'] * SR))
        if k == 'nada' or f <= i: continue
        if k not in banco: y = ler(RAIZ / 'sons/trilhas' / MUSICA[k]).astype(float) if k in MUSICA else compor(k); banco[k] = y / rms(y)
        y = np.resize(banco[k], f - i).copy(); y *= env(len(y), .25, .7); mus[i:f] += y * g({'triste': -15, 'epica': -13, 'feliz': -15, 'tensao': -15.5}.get(k, -17))
    feito = {}
    for s in c['cues']:
        k, i = s['k'], int(s['t'] * SR)
        if k == 'silencio':   # a musica some de repente e volta aos poucos
            e = int(1.6 * SR); q = int(.9 * SR); a = min(e, n - i); mus[i:i + a] *= 0; a2 = min(q, max(0, n - i - e)); mus[i + e:i + e + a2] *= np.linspace(0, 1, q)[:a2]; continue
        if k not in feito:
            y = efeito(k)
            if y is None:
                if k not in ARQ: raise SystemExit(f'som desconhecido: {k}')
                y = ler(RAIZ / 'sons/efeitos/biblioteca-sfx' / ARQ[k], 6).astype(float); on = np.where(np.abs(y) > .05 * np.abs(y).max())[0][0]; y = y[max(0, on - 200):][:int((2.6 if k in ('explosao', 'boom', 'grave', 'riser', 'lento') else 1.5) * SR)]; y[-SR // 4:] *= np.linspace(1, 0, len(y[-SR // 4:]))
            feito[k] = y / pico(y)
        y = feito[k][:n - i]; fx[i:i + len(y)] += y * g(DB.get(k, -14))
    w = SR // 2; ac = np.concatenate([[0], np.cumsum(np.abs(v) > .01)]); j = np.arange(n); falando = np.clip((ac[np.minimum(j + w // 2, n)] - ac[np.maximum(j - w // 2, 0)]) / w * 2, 0, 1)
    b = mus * (1.7 - .7 * falando) + fx * (1.25 - .35 * falando); fala = np.abs(v) > .02; d = 20 * np.log10(np.sqrt((v[fala] ** 2).mean()) / np.sqrt((b[fala] ** 2).mean()))
    y = v + b; sf.write(PASTA / 'audio.wav', np.tanh(y * 1.1) / 1.1, SR); print(f'voz {d:.1f} dB acima do fundo; {len(c["cues"])} sons')
    if d < 9: raise SystemExit('fundo alto demais em relacao a voz')
if __name__ == '__main__': asyncio.run(voz()) if sys.argv[1] == 'voz' else mix()
