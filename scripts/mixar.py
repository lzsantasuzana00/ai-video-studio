"""Mixagem do episódio a partir de um JSON: falas (1 WAV por fala) + efeitos sonoros sintetizados + ambiente + ducking.
Uso: python ferramentas/mixar.py roteiros/ep01_mix.json        -> audio/ep01_mix.wav  (e imprime os tempos de cada fala)

Formato (todas as chaves opcionais, menos "ep" e "falas"):
{"ep": "ep01", "duracao": 62, "pasta_falas": "falas/ep01", "pausa": 0.6,
 "falas": [ {"arquivo": "01_ana.wav", "inicio": 0.4},                # sem "inicio" = entra logo após a anterior + pausa
            {"arquivo": "02_pai.wav", "filtro": "porta", "volume": 0.8} ],   # filtros: porta | longe | radio | rosnado
 "efeitos": [ {"tipo": "batida", "t": [12.0, 12.35]}, {"tipo": "passos", "de": 20, "ate": 24, "intervalo": 0.45},
              {"tipo": "coracao", "de": 40, "ate": 62, "bpm": 76}, {"tipo": "rangido", "t": [6.2], "dur": 4},
              {"tipo": "vibra", "t": [13.4]}, {"tipo": "arranhao", "t": [40.2], "dur": 1.2}, {"tipo": "boom", "t": [58]} ],
 "ambiente": {"vento": 0.05, "zumbido": 0.04, "grilos": [2, 30], "chuva": [6, 24], "motor": [5, 62]} }
Tipos de efeito: batida, pancada, passos, coracao, rangido, vibra, arranhao, raspar, porta_carro, pisca, boom, pneu, latido,
                 whoosh, boing, pop, ding, clique, rosca, zap (choque), chiado, wah (trombone triste).  Ambiente: agua=[[ini,fim],...]"""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent)); import _amb  # ffmpeg + acentos
import sys, json, pathlib, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
RAIZ = pathlib.Path(__file__).resolve().parent.parent; R = 48000
if len(sys.argv) < 2: sys.exit(__doc__)
cfg = json.loads((RAIZ / sys.argv[1]).read_text(encoding='utf-8')); ep = cfg['ep']
rng = np.random.default_rng(7)
def load(f):
    a, sr = sf.read(f, dtype='float32'); a = a if a.ndim == 1 else a.mean(1)
    return np.interp(np.arange(int(len(a) * R / sr)) * sr / R, np.arange(len(a)), a)
pasta = RAIZ / cfg.get('pasta_falas', f'falas/{ep}')
falas = []; t = cfg.get('inicio', .3)
for f in cfg['falas']:
    x = load(pasta / f['arquivo']); ini = f.get('inicio', t); falas.append((x, ini, f)); t = ini + len(x) / R + cfg.get('pausa', .6)
T = cfg.get('duracao') or (t + 3); N = int(T * R)
voice = np.zeros(N); fx = np.zeros(N); amb = np.zeros(N)
def tt(d): return np.arange(int(d * R)) / R
def put(b, at, x):
    s = int(at * R); n = min(len(x), N - s)
    if n > 0 and s >= 0: b[s:s + n] += x[:n]
def lp(x, f): b, a = butter(2, f / (R / 2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (R / 2), 'high'); return lfilter(b, a, x)
def noise(d): return rng.uniform(-1, 1, int(d * R))
print('tempos das falas (cole na cena):')
for x, ini, f in falas:
    x = x / (np.max(np.abs(x)) + 1e-6); fil = f.get('filtro')
    if fil == 'porta': x = lp(x, 1500) * 1.4; e = np.zeros(len(x) + int(.09 * R)); e[:len(x)] += x; e[int(.09 * R):] += .35 * x; x = e * .75
    elif fil == 'longe': x = lp(x, 4000) * .7; e = np.zeros(len(x) + int(.25 * R)); e[:len(x)] += x; e[int(.25 * R):] += .35 * x; x = e
    elif fil == 'radio': x = hp(lp(x, 3200), 400) * 1.3
    elif fil == 'rosnado': x = x * .9 + .25 * lp(np.sign(x) * np.abs(x) ** .5, 400)
    x = x * f.get('volume', .85); fade = np.minimum(1, np.minimum(np.arange(len(x)), len(x) - np.arange(len(x))) / (.02 * R)); put(voice, ini, x * fade)
    print(f"  {f['arquivo']}: inicio={ini:.2f}  fim={ini + len(x) / R:.2f}")
def thud(at, v=.6):
    t = tt(.35); x = np.sin(2 * np.pi * (55 * t + 30 * (1 - np.exp(-t * 25)) / 25 * 2)) * np.exp(-11 * t); put(fx, at, v * x); put(fx, at, v * .5 * lp(noise(.12), 900) * np.exp(-30 * tt(.12)))
E = {}
E['pancada'] = lambda at, e: thud(at, e.get('vol', .6))
E['batida'] = lambda at, e: (thud(at, e.get('vol', .8)), put(fx, at, e.get('vol', .8) * .35 * lp(noise(.25), 2500) * np.exp(-18 * tt(.25))))
def creak(at, e):
    d = e.get('dur', 4); t = tt(d); f = 180 + 120 * np.sin(2 * np.pi * .7 * t) + 40 * np.sin(2 * np.pi * 3.1 * t); ph = 2 * np.pi * np.cumsum(f) / R
    x = (np.sign(np.sin(ph)) * .5 + np.sin(ph * 2) * .3) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 9 * t))); put(fx, at, e.get('vol', .22) * hp(lp(x, 1800), 150) * np.sin(np.pi * t / d))
E['rangido'] = creak
def buzz(at, e):
    for k in range(2):
        t = tt(.35); x = np.sign(np.sin(2 * np.pi * 165 * t)) * .5 * np.minimum(1, t * 60) * np.minimum(1, (.35 - t) * 60); put(fx, at + k * .5, .12 * lp(x, 900))
E['vibra'] = buzz
def scratch(at, e):
    d = e.get('dur', 1.2); t = tt(d); x = hp(noise(d), 1800) * (.5 + .5 * np.sin(2 * np.pi * 7 * t)) ** 2 * np.minimum(1, t * 8) * np.minimum(1, (d - t) * 8); put(fx, at, e.get('vol', .25) * x)
E['arranhao'] = scratch
def scrape(at, e):
    d = e.get('dur', .5); t = tt(d); x = hp(noise(d), 900) * (.6 + .4 * np.sin(2 * np.pi * 40 * t)) * np.sin(np.pi * t / d); put(fx, at, e.get('vol', .18) * lp(x, 4000))
E['raspar'] = scrape
E['porta_carro'] = lambda at, e: (thud(at, .8), scrape(at - .05, {'dur': .2, 'vol': .2}))
E['pisca'] = lambda at, e: [put(fx, at + k * .09, .15 * hp(noise(.03), 3000)) for k in range(4)]
E['boom'] = lambda at, e: put(fx, at, e.get('vol', .5) * lp(noise(1.2), 300) * np.exp(-3 * tt(1.2)))
E['pneu'] = lambda at, e: put(fx, at, .25 * hp(lp(noise(1.4), 5000), 1500) * np.sin(np.pi * tt(1.4) / 1.4))
def woof(at, e):
    t = tt(.22); f = 520 - 900 * t; ph = 2 * np.pi * np.cumsum(f) / R
    x = (np.sin(ph) + .5 * np.sign(np.sin(ph * 2))) * np.exp(-9 * t) * np.minimum(1, t * 200); put(fx, at, e.get('vol', .3) * lp(x + .3 * noise(.22) * np.exp(-12 * t), 2200))
E['latido'] = woof
E['whoosh'] = lambda at, e: put(fx, at, .25 * hp(lp(noise(.5), 3000), 300) * np.sin(np.pi * tt(.5) / .5))
E['boing'] = lambda at, e: put(fx, at, .3 * np.sin(2 * np.pi * np.cumsum(220 + 120 * np.sin(2 * np.pi * 9 * tt(.6)) * np.exp(-4 * tt(.6))) / R) * np.exp(-5 * tt(.6)))
E['pop'] = lambda at, e: put(fx, at, .3 * np.sin(2 * np.pi * np.cumsum(900 - 600 * tt(.08) / .08) / R) * np.exp(-40 * tt(.08)))
E['ding'] = lambda at, e: put(fx, at, .25 * (np.sin(2 * np.pi * 1320 * tt(.8)) + .5 * np.sin(2 * np.pi * 2640 * tt(.8))) * np.exp(-5 * tt(.8)))
E['clique'] = lambda at, e: put(fx, at, e.get('vol', .3) * hp(noise(.03), 2500) * np.exp(-60 * tt(.03)))
def rosca(at, e):
    for k in range(int(e.get('dur', 1.2) / .09)): put(fx, at + k * .09, .12 * hp(noise(.02), 3000) * np.exp(-80 * tt(.02)))
E['rosca'] = rosca
def zap(at, e):
    d = e.get('dur', 1.4); t = tt(d); x = np.sign(np.sin(2 * np.pi * (120 + 40 * np.sin(2 * np.pi * 7 * t)) * t)) * (.6 + .4 * hp(noise(d), 2000)) * np.exp(-1.2 * t)
    put(fx, at, e.get('vol', .35) * x)
E['zap'] = zap
def chiado(at, e):
    d = e.get('dur', 2.0); t = tt(d); put(fx, at, e.get('vol', .2) * hp(noise(d), 4000) * np.sin(np.pi * t / d))
E['chiado'] = chiado
def wah(at, e):
    for k, f in enumerate([392, 370, 349, 311]):
        t = tt(.5 if k < 3 else 1.0); x = (np.sign(np.sin(2 * np.pi * f * t)) * .4 + np.sin(2 * np.pi * f * t) * .6) * np.exp(-2 * t) * (1 + .3 * np.sin(2 * np.pi * 6 * t))
        put(fx, at + k * .45, e.get('vol', .18) * lp(x, 1500))
E['wah'] = wah
E['apito'] = lambda at, e: put(fx, at, e.get('vol', .22) * np.sin(2 * np.pi * np.cumsum(1800 - 1300 * tt(1.1) / 1.1) / R) * np.minimum(1, tt(1.1) * 10))
for e in cfg.get('efeitos', []):
    tp = e['tipo']
    if tp == 'passos':
        for at in np.arange(e['de'], e['ate'], e.get('intervalo', .45)): put(fx, at, e.get('vol', .25) * lp(noise(.12), 500) * np.exp(-30 * tt(.12)))
    elif tp == 'coracao':
        at = e['de']
        while at < e['ate']: thud(at, e.get('vol', .3)); thud(at + .22, e.get('vol', .3) * .7); at += 60 / e.get('bpm', 74)
    elif tp in E:
        for at in e.get('t', []): E[tp](at, e)
    else: print('efeito desconhecido:', tp)
A = cfg.get('ambiente', {}); tt_ = np.arange(N) / R
if A.get('vento'): w = lp(noise(T), 450); amb += A['vento'] * w / np.max(np.abs(w))
if A.get('zumbido'): amb += A['zumbido'] * (np.sin(2 * np.pi * 55 * tt_) + .5 * np.sin(2 * np.pi * 82.4 * tt_)) * np.clip(tt_ / 25, .3, 1.2)
if A.get('grilos'):
    t0 = A['grilos'][0]
    while t0 < A['grilos'][1]:
        for k in range(3): put(amb, t0 + k * .06, .025 * np.sin(2 * np.pi * 4300 * tt(.04)) * np.hanning(int(.04 * R)))
        t0 += .5 + rng.random() * .4
if A.get('chuva'):
    a0, a1 = A['chuva']; env = np.clip((tt_ - a0) / 1.5, 0, 1) * np.clip((a1 - tt_) / .3, 0, 1); amb += .09 * (hp(noise(T), 2500) * .5 + lp(noise(T), 800) * .3) * env
if A.get('agua'):
    for a0, a1 in A['agua']:
        env = np.clip((tt_ - a0) / .3, 0, 1) * np.clip((a1 - tt_) / .3, 0, 1); amb += .06 * env * (hp(noise(T), 1500) * .6 + lp(noise(T), 600) * .4)
if A.get('motor'):
    a0, a1 = A['motor']; env = np.clip((tt_ - a0) / .5, 0, 1) * np.clip((a1 - tt_) / .5, 0, 1)
    amb += .07 * env * (np.sin(2 * np.pi * 38 * tt_) * .5 + np.sin(2 * np.pi * 76 * tt_ + .5) * .3 + lp(noise(T), 160) * .8)
envv = np.convolve(np.abs(voice), np.ones(2400) / 2400, 'same'); duck = 1 - .45 * np.clip(envv * 8, 0, 1)
mix = voice + (fx * .9 + amb) * duck; mix /= np.max(np.abs(mix)) * 1.05 + 1e-9
out = RAIZ / 'audio' / f'{ep}_mix.wav'; out.parent.mkdir(exist_ok=True); sf.write(out, mix.astype(np.float32), R)
print(f'ok: {out}  duração {T:.1f}s')
