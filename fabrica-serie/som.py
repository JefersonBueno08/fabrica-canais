# Voz e mixagem dos episodios da serie.
#   python som.py voz <pasta>   le roteiro.json -> voz.wav + tempos.json (tempo de cada fala e palavra)
#   python som.py mix <pasta>   voz.wav + cues.json -> audio.wav (a voz manda: musica e efeitos ficam bem embaixo)
import asyncio, base64, json, os, pathlib, re, subprocess, sys, urllib.error, urllib.request
import numpy as np, soundfile as sf
AQUI = pathlib.Path(__file__).resolve().parent; RAIZ = AQUI.parent; SR = 44100; PASTA = pathlib.Path(sys.argv[2])
EL = {'narrador': '7lu3ze7orhWaNeSPowWx', 'teo': 'BOYge8jiiI3FDxFbbxQr', 'cida': 'FrCDCQwye0euHmliGxP9', 'lurdes': 'fs3nd19KF2GO2hLTzkBm', 'saci': 'IGmfzACCDHYu8YfQJuVi', 'lobisomem': 'oQL5kq26ctJzupM0mJot'}
ANT, FRA, THA = 'pt-BR-AntonioNeural', 'pt-BR-FranciscaNeural', 'pt-BR-ThalitaMultilingualNeural'
AND, BRI, AVA, EMM, WIL, HYU = [x + 'MultilingualNeural' for x in ('en-US-Andrew', 'en-US-Brian', 'en-US-Ava', 'en-US-Emma', 'en-AU-William', 'ko-KR-Hyunsu')]   # falam portugues certo (conferido por transcricao, 27/12/2026)
# tom quase natural: puxar muito a voz (+30Hz, +46Hz) e o que deixava ela feia e robotica
GRATIS = {'narrador': (ANT, '+8%', '-4Hz'), 'teo': (ANT, '+12%', '+6Hz'), 'cida': (FRA, '-6%', '-14Hz'), 'lurdes': (FRA, '+2%', '-6Hz'), 'saci': (HYU, '+14%', '+14Hz'), 'iara': (THA, '+4%', '+4Hz'), 'lobisomem': (WIL, '-4%', '-12Hz'),
          'chefe': (WIL, '+4%', '-4Hz'), 'cliente': (BRI, '+8%', '+0Hz'), 'freguesa': (EMM, '+8%', '+0Hz'), 'menino': (HYU, '+10%', '+20Hz'), 'menina': (AVA, '+10%', '+18Hz'), 'gerente': (AND, '+6%', '+0Hz'), 'velha': (FRA, '-12%', '-20Hz'), 'leo': (ANT, '+8%', '+10Hz'), 'clara': (THA, '+4%', '+6Hz'), 'lia': (THA, '+8%', '+0Hz'), 'bia': (AVA, '+8%', '+12Hz'),
          'neide': (FRA, '-10%', '-16Hz'), 'tonho': (WIL, '-6%', '-8Hz'), 'rafa': (BRI, '+8%', '+12Hz'), 'marina': (EMM, '+6%', '+2Hz'), 'davi': (AND, '+8%', '+4Hz'), 'bruna': (AVA, '+6%', '+2Hz'), 'joca': (BRI, '+4%', '-4Hz'), 'nina': (AVA, '+12%', '+22Hz'), 'sonia': (EMM, '-2%', '-8Hz'), 'caio': (HYU, '+6%', '+18Hz')}
ELF = {'velha': 'lurdes', 'lia': 'lurdes', 'bia': 'lurdes', 'iara': 'lurdes', 'freguesa': 'lurdes', 'menina': 'lurdes', 'clara': 'lurdes', 'neide': 'cida', 'tonho': 'lobisomem', 'marina': 'lurdes', 'bruna': 'lurdes', 'nina': 'lurdes', 'sonia': 'cida', 'joca': 'lobisomem'}; ELM = 'saci'   # figurantes pagos pegam emprestada uma voz do elenco
# listas revezam, pra o mesmo som nunca repetir em seguida
SFX = {'pop': ['Diversos/Bolhas/Bubble 01.wav', 'Diversos/Pop.wav', 'Diversos/Bolhas/Bubble 02.wav', 'Diversos/Bolhas/Bubble 03.wav'], 'whoosh': ['Wooshes/Fast Swoosh 3.wav', 'Wooshes/Best Whoosh.wav', 'Wooshes/Fast Swoosh 7.wav'], 'impacto': ['Hits - impacts/Impact 01.mp3', 'Hits - impacts/Impact 02.mp3'], 'moeda': ['Diversos/Coins/Coins_1.mp3', 'Diversos/Coins/Coins_3.mp3'], 'caixa': 'Diversos/Cash.wav', 'papel': 'Diversos/Paper Page Flip.wav', 'brilho': 'Ui/Magic Shine.wav', 'relogio': 'Diversos/LG_Sound - Clock Ticking (Wav).wav', 'erro': 'SFX Memes/windows error.mp3', 'ronco': 'Cinematics/Deep Growl.wav', 'plim': 'Bells/Little Shine 04.wav', 'queda': 'SFX Memes/bonk.mp3', 'arremesso': 'SFX Memes/Throw cartoon .mp3', 'passo': None, 'toc': None, 'coracao': None, 'ranger': None, 'pingo': None, 'sopro': None, 'interfone': None, 'chiado': None, 'elevador': None, 'ding': None}
SFXDB = {'pop': -17, 'whoosh': -20, 'impacto': -13, 'caixa': -16, 'moeda': -17, 'papel': -18, 'brilho': -19, 'plim': -18, 'passo': -23, 'toc': -10, 'coracao': -13, 'ranger': -20, 'pingo': -20, 'sopro': -22, 'relogio': -18, 'interfone': -14, 'chiado': -23, 'elevador': -20, 'ding': -17}   # dB em relacao a voz; padrao -16. Dono, 27/12/2026: sem musica e nada estourado
AMBDB = {'rua': -33, 'noite': -33, 'sala': -37, 'chuva': -27}

def ler(arq, dur=None):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(arq)] + (['-t', str(dur)] if dur else []) + ['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
    if r.returncode: raise SystemExit(f'nao li {arq}: {r.stderr.decode()[-200:]}')
    return np.frombuffer(r.stdout, np.float32).copy()
def rms(x): m = np.abs(x) > .02 * max(np.abs(x).max(), 1e-6); return float(np.sqrt((x[m] ** 2).mean()))
def pico(x, n=4410): return max(float(np.sqrt((x[i:i + n] ** 2).mean())) for i in range(0, max(1, len(x) - n + 1), n // 2))   # trecho de 100 ms mais forte
def apara(x, ws):
    f = 441; e = np.array([np.abs(x[i:i + f]).max() for i in range(0, len(x), f)]); on = np.where(e > .02 * e.max())[0]
    a = max(0, on[0] * f - 1500); b = min(len(x), (on[-1] + 1) * f + 3000); d = a / SR
    return x[a:b], [(w, max(0, s - d), max(.02, t - d)) for w, s, t in ws]
limpa = lambda s: re.sub(r'\[[^\]]*\]\s*', '', s).strip()

def eleven(fala, voz, arq):
    chave = os.environ['ELEVENLABS_API_KEY']
    q = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voz}/with-timestamps?output_format=mp3_44100_128', json.dumps({'text': fala, 'model_id': 'eleven_v4', 'language_code': 'pt', 'voice_settings': {'stability': .5}}).encode(), {'xi-api-key': chave, 'content-type': 'application/json'})
    j = json.loads(urllib.request.urlopen(q, timeout=120).read()); al = j['alignment']; arq.write_bytes(base64.b64decode(j['audio_base64']))
    ws = []; w = ''; a = b = 0; tag = False
    for c, s, e in zip(al['characters'] + [' '], al['character_start_times_seconds'] + [0], al['character_end_times_seconds'] + [0]):
        if c == '[': tag = True
        if not tag and not c.isspace(): a = s if not w else a; w += c; b = e
        elif w: ws.append((w, a, b)); w = ''
        if c == ']': tag = False
    if [x[0] for x in ws] != limpa(fala).split(): raise RuntimeError('palavras da ElevenLabs nao batem com a fala')
    return ws
def saldo():
    try: j = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/user/subscription', headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY']}), timeout=30).read()); return j['character_limit'] - j['character_count']
    except Exception: return 0
async def edge(fala, voz, rate, pitch, arq):
    import edge_tts
    for tent in range(12):   # a voz gratis falha ~40% das vezes em dia ruim
        try:
            au = bytearray(); ws = []
            async for c in edge_tts.Communicate(fala, voz, rate=rate, pitch=pitch, boundary='WordBoundary').stream():
                if c['type'] == 'audio': au += c['data']
                elif c['type'] == 'WordBoundary': s = c['offset'] / 1e7; ws.append((c['text'], s, s + c['duration'] / 1e7))
            if not au: raise RuntimeError('sem audio')
            break
        except Exception as e:
            if tent == 11: raise
            if tent == 5 and not voz.startswith('pt-BR'): voz = ANT if voz in (AND, BRI, WIL, HYU) else THA   # voz de fora caiu: fala com a brasileira
            await asyncio.sleep(min(2 + 2 * tent, 12))
    arq.write_bytes(au); toks = fala.split()
    if len(toks) == len(ws): return [(t, s, e) for t, (_, s, e) in zip(toks, ws)]
    ini, fim = ws[0][1], ws[-1][2]; n = np.cumsum([0] + [len(t) + 1 for t in toks]) / sum(len(t) + 1 for t in toks)   # numero lido em varias palavras: reparte pelo tamanho
    return [(t, ini + n[i] * (fim - ini), ini + n[i + 1] * (fim - ini)) for i, t in enumerate(toks)]

async def voz():
    R = json.loads((PASTA / 'roteiro.json').read_text('utf8')); cenas = R['cenas']
    for c in cenas:
        c.setdefault('quem', 'narrador')
        if c['quem'] not in GRATIS: raise SystemExit(f"personagem sem voz: {c['quem']}. Use: {', '.join(GRATIS)}")
    if R.get('votacao') and not R.get('_pronto'):
        v = R['votacao']; cenas += [{'quem': 'narrador', 'fala': f"Letra A: {v['A']['fala']}", 'destaque': ['A']}, {'quem': 'narrador', 'fala': f"Letra B: {v['B']['fala']}", 'destaque': ['B']}, {'quem': 'narrador', 'fala': 'Comenta A ou B!', 'destaque': ['A', 'B']}]; R['_pronto'] = True
    total = sum(len(c['fala']) for c in cenas); usa = bool(os.environ.get('ELEVENLABS_API_KEY')) and saldo() >= total + 50
    V = PASTA / 'falas'; V.mkdir(exist_ok=True)
    async def todas(pago):   # o episodio inteiro sai com vozes do mesmo tipo: nunca mistura no meio
        t = .3; tr = []; tempos = []; fila = asyncio.Semaphore(4)
        async def uma(i, c):
            async with fila: return await edge(limpa(c['fala']), *GRATIS[c['quem']], V / f'{i:02d}.mp3')
        prontas = None if pago else await asyncio.gather(*[uma(i, c) for i, c in enumerate(cenas)])
        for i, c in enumerate(cenas):
            arq = V / f'{i:02d}.mp3'; q = c['quem']
            ws = eleven(c['fala'], EL.get(q) or EL[ELF.get(q, ELM)], arq) if pago else prontas[i]
            x, ws = apara(ler(arq), ws)
            if c.get('radio'): x = filtra(x, 420, 2900); x = np.tanh(3 * x / max(np.abs(x).max(), 1e-6)) + filtra(np.random.default_rng(i).normal(size=len(x)), 700, 3000) * .03   # voz saindo do interfone
            x = np.clip(x * (.11 / rms(x)), -.95, .95); t += c.get('pausa', .25) if i else 0; tr.append((t, x))
            tempos.append({'ini': round(t, 3), 'fim': round(t + len(x) / SR, 3), 'w': [{'w': w, 'start': round(t + s, 3), 'end': round(t + e, 3)} for w, s, e in ws]}); t += len(x) / SR
        return t, tr, tempos
    try: t, tr, tempos = await todas(usa); tipo = 'ElevenLabs' if usa else 'gratis'
    except Exception as e:
        if not usa: raise
        print('ElevenLabs falhou, episodio inteiro na voz gratis:', str(e)[:200]); t, tr, tempos = await todas(False); tipo = 'gratis'
    D = round((t + 1.2) * 30) / 30; tot = np.zeros(int(D * SR), np.float32)
    for s, x in tr: i = int(s * SR); x = x[:len(tot) - i]; tot[i:i + len(x)] += x
    sf.write(PASTA / 'voz.wav', tot, SR); (PASTA / 'tempos.json').write_text(json.dumps({'D': D, 'T': tempos}, ensure_ascii=False), 'utf8')
    for c in cenas: c['fala'] = limpa(c['fala'])
    (PASTA / 'roteiro-pronto.json').write_text(json.dumps(R, ensure_ascii=False), 'utf8'); print(f'voz {tipo}: {D:.1f}s, {len(cenas)} falas, {total} letras')

def filtra(x, baixo, alto):   # deixa passar so de `baixo` a `alto` Hz, com borda suave
    S = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(S / np.sqrt((1 + (baixo / np.maximum(f, 1)) ** 4) * (1 + (f / alto) ** 4)), len(x)).astype(np.float32)
macio = lambda x: filtra(x, 60, 6500)   # tira o grave que faz caixinha estourar e o agudo que arde
def batida(k, u):   # passo no chao e batida na porta, feitos aqui
    r = np.random.default_rng(u); t = np.arange(int(SR * .12)) / SR; um = np.sin(2 * np.pi * (95 if k == 'passo' else 190) * (1 + r.uniform(-.06, .06)) * t) * np.exp(-t * 45) + filtra(r.normal(size=len(t)), 200, 1400) * np.exp(-t * 70) * .5
    if k == 'passo': return um.astype(np.float32)
    if k == 'coracao': t = np.arange(int(SR * 1.3)) / SR; return sum(v * np.sin(2 * np.pi * 58 * np.maximum(0, t - a)) * np.exp(-np.maximum(0, t - a) * 16) * (t > a) for a, v in ((0, 1), (.2, .7), (.8, 1), (1, .7))).astype(np.float32)
    if k == 'ranger': t = np.arange(int(SR * .9)) / SR; f = 210 + 120 * np.sin(2 * np.pi * .8 * t) + 30 * np.sin(2 * np.pi * 13 * t); return filtra((2 * ((np.cumsum(f) / SR) % 1) - 1) * (.6 + .4 * np.sin(2 * np.pi * 21 * t)) * np.sin(np.pi * t / .9), 300, 1800)
    if k == 'pingo': t = np.arange(int(SR * .5)) / SR; return (np.sin(2 * np.pi * np.cumsum(900 + 900 * t) / SR) * np.exp(-t * 22)).astype(np.float32)
    if k == 'sopro': n = int(SR * 1.3); return filtra(r.normal(size=n) * np.sin(np.pi * np.arange(n) / n) ** 2, 250, 1100)
    if k == 'interfone': t = np.arange(int(SR * 1.2)) / SR; return filtra(np.sign(np.sin(2 * np.pi * 420 * t)) * (np.sin(2 * np.pi * 24 * t) > 0) * ((t < .45) | (t > .65)), 300, 2200)
    if k == 'chiado': n = int(SR * .5); return filtra(r.normal(size=n) * np.linspace(1, .1, n), 900, 4200)
    if k == 'elevador': t = np.arange(int(SR * 1.4)) / SR; return ((np.sin(2 * np.pi * 88 * t) + .5 * np.sin(2 * np.pi * 176 * t)) * np.sin(np.pi * t / 1.4)).astype(np.float32)
    if k == 'ding': t = np.arange(int(SR * 1.2)) / SR; return ((np.sin(2 * np.pi * 880 * t) + .4 * np.sin(2 * np.pi * 1760 * t)) * np.exp(-t * 5)).astype(np.float32)
    x = np.zeros(int(SR * .75), np.float32)
    for a in (0, .22, .44): i = int(a * SR); x[i:i + len(um)] += um
    return x
def ambiente(a, n):
    r = np.random.default_rng(7); ruido = r.normal(size=n)
    if a == 'chuva': return filtra(ruido, 500, 5000)
    if a == 'sala': return filtra(ruido, 60, 260)
    y = filtra(ruido, 90, 700); y /= np.sqrt((y ** 2).mean()); t = np.arange(n) / SR
    if a == 'noite': return y * .5 + np.sin(2 * np.pi * 4100 * t) * (np.sin(2 * np.pi * 27 * t) > 0) * np.clip(np.sin(2 * np.pi * .8 * t) * 3, 0, 1) * .5   # grilo
    for s in np.arange(1, n / SR - 1, 2.7):   # passarinho longe
        for z in range(r.integers(2, 5)):
            i = int((s + r.uniform(0, .4) + z * .16) * SR); m = int(.09 * SR); u = np.arange(m) / m
            if i + m < n: y[i:i + m] += np.sin(2 * np.pi * np.cumsum(2600 + 900 * np.sin(u * 5 + z)) / SR) * np.sin(np.pi * u) * 1.1
    return y
def mix():
    R = json.loads((PASTA / 'roteiro-pronto.json').read_text('utf8')); v, _ = sf.read(PASTA / 'voz.wav', dtype='float32'); n = len(v); ref = rms(v); g = lambda db: ref * 10 ** (db / 20)
    cues = json.loads((PASTA / 'cues.json').read_text('utf8')); fx = np.zeros(n, np.float32); vez = {}
    for c in cues:
        if 'amb' in c: continue
        k = c['k']
        if k not in SFX: raise SystemExit(f"som desconhecido: {k}. Use: {', '.join(SFX)}")
        vez[k] = u = vez.get(k, -1) + 1; arq = SFX[k][u % len(SFX[k])] if isinstance(SFX[k], list) else SFX[k]
        x = macio(ler(RAIZ / 'sons/efeitos/biblioteca-sfx' / arq, 6)) if arq else batida(k, u); on = np.where(np.abs(x) > .05 * np.abs(x).max())[0][0]; x = x[max(0, on - 200):][:int(1.4 * SR)]
        x *= g(SFXDB.get(k, -16)) / pico(x); q = min(len(x), SR // 4 if arq else len(x) // 3); x[-q:] *= np.linspace(1, 0, q); i = int(c['t'] * SR); x = x[:n - i]; fx[i:i + len(x)] += x
    for a in AMBDB:   # som do lugar, sempre baixinho, entrando e saindo devagar
        env = np.zeros(n, np.float32)
        for c in cues:
            if c.get('amb') == a: env[int(c['t'] * SR):int(c['ate'] * SR)] = 1
        if env.any(): f = SR // 3; ac = np.concatenate([[0], np.cumsum(env, dtype=np.float64)]); j = np.arange(n); y = ambiente(a, n); fx += (y * g(AMBDB[a]) / np.sqrt((y ** 2).mean()) * (ac[np.minimum(j + f // 2, n)] - ac[np.maximum(j - f // 2, 0)]) / f).astype(np.float32)
    k = int(SR * .5); fx[-k:] *= np.linspace(1, 0, k)
    fala = np.abs(v) > .02; d = 20 * np.log10(np.sqrt((v[fala] ** 2).mean()) / np.sqrt((fx[fala] ** 2).mean())); y = v + fx; topo = float(np.abs(y).max())
    sf.write(PASTA / 'audio.wav', y * min(1, .89 / topo), SR); print(f'voz {d:.1f} dB acima do fundo, pico {topo:.2f}, sem musica')   # so abaixa, nunca achata: achatar e o que soa estourado
    if d < 18: raise SystemExit('fundo alto demais em relacao a voz')
if __name__ == '__main__': asyncio.run(voz()) if sys.argv[1] == 'voz' else mix()
