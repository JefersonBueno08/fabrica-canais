# Voz e mixagem dos episodios da serie.
#   python som.py voz <pasta>   le roteiro.json -> voz.wav + tempos.json (tempo de cada fala e palavra)
#   python som.py mix <pasta>   voz.wav + cues.json -> audio.wav (a voz manda: musica e efeitos ficam bem embaixo)
import asyncio, base64, json, os, pathlib, re, subprocess, sys, urllib.error, urllib.request
import numpy as np, soundfile as sf
AQUI = pathlib.Path(__file__).resolve().parent; RAIZ = AQUI.parent; SR = 44100; PASTA = pathlib.Path(sys.argv[2])
EL = {'narrador': '7lu3ze7orhWaNeSPowWx', 'teo': 'BOYge8jiiI3FDxFbbxQr', 'cida': 'FrCDCQwye0euHmliGxP9', 'lurdes': 'fs3nd19KF2GO2hLTzkBm', 'saci': 'IGmfzACCDHYu8YfQJuVi', 'lobisomem': 'oQL5kq26ctJzupM0mJot'}
ANT, FRA, THA = 'pt-BR-AntonioNeural', 'pt-BR-FranciscaNeural', 'pt-BR-ThalitaMultilingualNeural'
GRATIS = {'narrador': (ANT, '+14%', '+0Hz'), 'teo': (ANT, '+14%', '+24Hz'), 'cida': (FRA, '-4%', '-22Hz'), 'lurdes': (FRA, '+4%', '-10Hz'), 'saci': (ANT, '+18%', '+38Hz'), 'iara': (THA, '+6%', '+6Hz'), 'lobisomem': (ANT, '-4%', '-22Hz'),
          'chefe': (ANT, '+4%', '-30Hz'), 'cliente': (ANT, '+10%', '+10Hz'), 'freguesa': (THA, '+10%', '+0Hz'), 'menino': (FRA, '+16%', '+46Hz'), 'menina': (THA, '+14%', '+40Hz'), 'gerente': (ANT, '+6%', '-14Hz'), 'velha': (FRA, '-10%', '-34Hz'), 'leo': (ANT, '+8%', '+16Hz'), 'clara': (THA, '+4%', '+14Hz'), 'lia': (FRA, '+6%', '+8Hz'), 'bia': (THA, '+10%', '+34Hz')}
ELF = {'velha': 'lurdes', 'lia': 'lurdes', 'bia': 'lurdes', 'iara': 'lurdes', 'freguesa': 'lurdes', 'menina': 'lurdes', 'clara': 'lurdes'}; ELM = 'saci'   # figurantes pagos pegam emprestada uma voz do elenco
SFX = {'pop': 'Diversos/Pop.wav', 'whoosh': 'Wooshes/Fast Swoosh 3.wav', 'impacto': 'Hits - impacts/Impact 01.mp3', 'moeda': 'Diversos/Coins/Coins_1.mp3', 'caixa': 'Diversos/Cash.wav', 'papel': 'Diversos/Paper Page Flip.wav', 'brilho': 'Ui/Magic Shine.wav', 'relogio': 'Diversos/LG_Sound - Clock Ticking (Wav).wav', 'erro': 'SFX Memes/windows error.mp3', 'ronco': 'Cinematics/Deep Growl.wav', 'plim': 'Bells/Little Shine 04.wav'}
SFXDB = {'pop': -15, 'whoosh': -17, 'impacto': -11, 'caixa': -12, 'moeda': -14}   # dB em relacao a voz; padrao -14
MUSICA = {'alegre': 'videogame-alegre.mp3', 'calma': 'bossa-lofi.mp3', 'animada': 'funk-pop-animado.mp3', 'suspense': 'suspense-grave.mp3'}; MUSDB = -17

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
        t = .3; tr = []; tempos = []
        for i, c in enumerate(cenas):
            arq = V / f'{i:02d}.mp3'; q = c['quem']
            ws = eleven(c['fala'], EL.get(q) or EL[ELF.get(q, ELM)], arq) if pago else await edge(limpa(c['fala']), *GRATIS[q], arq)
            x, ws = apara(ler(arq), ws); x = np.clip(x * (.11 / rms(x)), -.95, .95); t += c.get('pausa', .25) if i else 0; tr.append((t, x))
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

def mix():
    R = json.loads((PASTA / 'roteiro-pronto.json').read_text('utf8')); v, _ = sf.read(PASTA / 'voz.wav', dtype='float32'); n = len(v); ref = rms(v); g = lambda db: ref * 10 ** (db / 20)
    nome = R.get('musica', 'alegre')
    if nome not in MUSICA: raise SystemExit(f"musica desconhecida: {nome}. Use: {', '.join(MUSICA)}")
    m = ler(RAIZ / 'sons/trilhas' / MUSICA[nome]); m = np.tile(m, n // len(m) + 1)[:n]; m *= g(MUSDB) / rms(m)
    f = SR // 2; ac = np.concatenate([[0], np.cumsum(np.abs(v) > .01)]); j = np.arange(n); env = (ac[np.minimum(j + f // 2, n)] - ac[np.maximum(j - f // 2, 0)]) / f; m *= 1.25 - .45 * np.clip(env * 2, 0, 1)   # respira um pouco so nas pausas
    k = int(SR * .8); m[-k:] *= np.linspace(1, 0, k); fx = np.zeros(n, np.float32)
    for c in json.loads((PASTA / 'cues.json').read_text('utf8')):
        if c['k'] not in SFX: raise SystemExit(f"som desconhecido: {c['k']}. Use: {', '.join(SFX)}")
        x = ler(RAIZ / 'sons/efeitos/biblioteca-sfx' / SFX[c['k']], 6); on = np.where(np.abs(x) > .05 * np.abs(x).max())[0][0]; x = x[max(0, on - 200):][:int(1.4 * SR)]
        x *= g(SFXDB.get(c['k'], -14)) / pico(x); q = min(len(x), SR // 4); x[-q:] *= np.linspace(1, 0, q); i = int(c['t'] * SR); x = x[:n - i]; fx[i:i + len(x)] += x
    fala = np.abs(v) > .02; b = m + fx; d = 20 * np.log10(np.sqrt((v[fala] ** 2).mean()) / np.sqrt((b[fala] ** 2).mean()))
    sf.write(PASTA / 'audio.wav', np.tanh((v + b) * 1.0), SR); print(f'voz {d:.1f} dB acima do fundo')
    if d < 12: raise SystemExit('fundo alto demais em relacao a voz')
if __name__ == '__main__': asyncio.run(voz()) if sys.argv[1] == 'voz' else mix()
