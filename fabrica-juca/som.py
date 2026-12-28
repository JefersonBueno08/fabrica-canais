# Voz e mixagem do video longo. python som.py voz <pasta> | python som.py mix <pasta>
# voz: falas.json -> voz.wav + tempos.json.  mix: voz.wav + cues.json -> audio.wav. Sem musica e nada estourado: ordem do dono, 27/12/2026.
import asyncio, json, pathlib, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt
AQUI = pathlib.Path(__file__).resolve().parent; RAIZ = AQUI.parent; sys.path.insert(0, str(RAIZ / 'fabrica-serie'))
from som import AND, ANT, AVA, BRI, EMM, FRA, HYU, THA, WIL, SR, PASTA, SFX, apara, edge, ler, macio, pico, rms
VOZ = {'narrador': (ANT, 9, 0), 'juca': (HYU, 4, 4), 'jucap': (AVA, 10, 20), 'vo': (FRA, -9, -16), 'caio': (AND, 6, 4), 'nilton': (WIL, 2, -4), 'moca': (THA, 8, 0), 'moco': (BRI, 8, 0), 'senhora': (EMM, -4, -6), 'senhor': (WIL, -5, -10)}
CLIMA = {'triste': -7, 'calma': -2, 'tensao': 2}   # o narrador desacelera quando a historia pesa

async def voz():
    falas = json.loads((PASTA / 'falas.json').read_text('utf8')); V = PASTA / 'falas'; V.mkdir(exist_ok=True); t = 0.; tr = []; T = []; clima = ''; ped = []; fila = asyncio.Semaphore(4)
    for f in falas:
        clima = f.get('mus') or (f.get('cap') or {}).get('musica') or clima
        if not f['quem']: ped.append(None); continue
        v, r, p = VOZ[f['quem']]; dr, dp = f.get('v', [0, 0]); ped.append((v, r + dr + (CLIMA.get(clima, 0) if f['quem'] == 'narrador' else 0), p + dp))
    async def uma(i, f):
        if not ped[i]: return
        v, r, p = ped[i]; arq, marca = V / f'{i:03d}.mp3', V / f'{i:03d}.json'; chave = [f['fala'], v, r, p]
        velho = json.loads(marca.read_text('utf8')) if marca.exists() and arq.exists() else {}   # so regrava a fala que mudou
        if velho.get('chave') != chave:
            async with fila: velho = {'chave': chave, 'ws': await edge(f['fala'], v, f'{r:+d}%', f'{p:+d}Hz', arq)}
            marca.write_text(json.dumps(velho), 'utf8')
        return velho['ws']
    prontas = await asyncio.gather(*[uma(i, f) for i, f in enumerate(falas)])
    for i, f in enumerate(falas):
        t += f.get('p', .22)
        if not f['quem']: T.append({'ini': round(t, 3), 'fim': round(t + f['dur'], 3), 'w': []}); t += f['dur']; continue
        arq = V / f'{i:03d}.mp3'
        x, ws = apara(ler(arq), prontas[i]); x = np.clip(x * (.11 / rms(x)), -.95, .95); tr.append((t, x))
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
def tambor(v=1, f=62): t = tt(.7); return v * (np.sin(2 * np.pi * (f * t + 22 * (1 - np.exp(-t * 18)) / 6)) * np.exp(-t * 6) + .3 * baixa(R.normal(size=len(t)), 900) * np.exp(-t * 30))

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
ARQ = {**{k: a[0] if isinstance(a, list) else a for k, a in SFX.items() if a}, 'whoosh': 'Wooshes/Fast Swoosh 3.wav', 'boom': 'Hits - impacts/Boom 2.mp3', 'explosao': 'Hits - impacts/Explosion Boom.mp3', 'batida': 'Hits - impacts/Impact 02.mp3', 'grave': 'Hits - impacts/Sub Boom.mp3', 'voo': 'Cinematics/Jet_Whoosh.wav', 'lento': 'Cinematics/Downer.wav', 'riser': 'Risers/Breath Riser 1.mp3', 'camera': 'Cameras/Camera Shutter.mp3'}
DB = {'pop': -17, 'whoosh': -20, 'impacto': -13, 'boom': -13, 'explosao': -11, 'quedona': -10, 'queda': -12, 'batida': -13, 'grave': -14, 'torcida': -20, 'torcidona': -17, 'gritos': -21, 'risos': -20, 'alarme': -25, 'motor': -20, 'grilo': -30, 'vento': -20, 'raspa': -19, 'ranger': -21, 'freada': -19, 'riser': -20, 'apito': -22, 'piano': -16, 'batidinha': -14, 'corrida': -18, 'latido': -18, 'relogio': -19}

def mix():
    v, _ = sf.read(PASTA / 'voz.wav', dtype='float32'); n = len(v); ref = rms(v); g = lambda db: ref * 10 ** (db / 20); c = json.loads((PASTA / 'cues.json').read_text('utf8')); fx = np.zeros(n)
    feito = {}
    for s in c['cues']:
        k, i = s['k'], int(s['t'] * SR)
        if k == 'silencio': continue
        if k not in feito:
            y = efeito(k)
            if y is None:
                if k not in ARQ: raise SystemExit(f'som desconhecido: {k}')
                y = ler(RAIZ / 'sons/efeitos/biblioteca-sfx' / ARQ[k], 6).astype(float); on = np.where(np.abs(y) > .05 * np.abs(y).max())[0][0]; y = y[max(0, on - 200):][:int((2.6 if k in ('explosao', 'boom', 'grave', 'riser', 'lento') else 1.5) * SR)]; y[-SR // 4:] *= np.linspace(1, 0, len(y[-SR // 4:]))
            y = macio(y); feito[k] = y / pico(y)
        y = feito[k][:n - i]; fx[i:i + len(y)] += y * g(DB.get(k, -17))
    w = SR // 2; ac = np.concatenate([[0], np.cumsum(np.abs(v) > .01)]); j = np.arange(n); falando = np.clip((ac[np.minimum(j + w // 2, n)] - ac[np.maximum(j - w // 2, 0)]) / w * 2, 0, 1)
    b = fx * (1.25 - .35 * falando); fala = np.abs(v) > .02; d = 20 * np.log10(np.sqrt((v[fala] ** 2).mean()) / np.sqrt((b[fala] ** 2).mean()))
    y = v + b; sf.write(PASTA / 'audio.wav', y * min(1, .89 / np.abs(y).max()), SR); print(f'voz {d:.1f} dB acima do fundo; {len(c["cues"])} sons, sem musica')
    if d < 15: raise SystemExit('fundo alto demais em relacao a voz')
if __name__ == '__main__': asyncio.run(voz()) if sys.argv[1] == 'voz' else mix()
