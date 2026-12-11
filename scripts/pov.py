"""MONTADOR DO POV — transforma a FICHA do episódio num vídeo pronto pra renderizar. A IA só escreve a ficha.
Uso:
  python ferramentas/pov.py roteiros/ep01.json --vozes     # 1) gera o roteiro de vozes e chama o gerar_vozes.py (Gemini)
  python ferramentas/pov.py roteiros/ep01.json             # 2) monta cena + mix (usa os WAVs de falas/ep01/)
  depois: conferir.py ep01 ...  -> render.py ep01  -> qa.py

FICHA (roteiros/ep01.json):
{ "ep":"ep01", "serie":"Nome da Série", "parte":1, "cenario":"cozinha",          # cozinha | quarto | sala
  "contato":"Pai",                                                                 # nome no WhatsApp
  "elenco":{ "voce":{"voz":"Fenrir","cor":"#ffffff"},
             "vo":{"tipo":"idosa","voz":"Gacrux","cor":"#f8d84a","estilo":"avó do interior, firme"},
             "pai":{"tipo":"pai","voz":"Algenib","cor":"#ffb260","fora":true} },  # fora = está do lado de fora (só voz atrás da porta)
  "inicio":{"voce":"mesa_sentado","vo":"fogao"},                                   # marcas do cenário (veja MARCAS abaixo)
  "roteiro":[
     {"quem":"pai","acao":"bate_na_porta"},                                         # GANCHO nos 2 primeiros segundos!
     {"quem":"voce","acao":"le_mensagem","msg":"Não abre a porta. Não sou eu.","fala":"Pai?! Não sou eu?","estilo":"sussurrando"},
     {"quem":"vo","fala":"Fecha essa janela, menino.","olha":"voce"},
     {"quem":"voce","acao":"fecha_janela"},                                         # quem a fala manda agir é quem age
     {"quem":"vo","acao":"anda_ate","alvo":"porta"}, {"quem":"vo","acao":"tranca_porta"},
     {"pausa":1.5} ],
  "final":{"a":["🚪","ABRIR","A PORTA"],"b":["🏃","FUGIR PELA","JANELA"]} }
AÇÕES (quem = personagem ou "voce"):
  andar: anda_ate, corre_ate (alvo=marca) · entra (de fora até alvo) · sai · senta (alvo opcional) · levanta · aparece · some
  corpo: olha, aponta (alvo=marca|personagem|voce) · assusta · treme · maos_na_cabeca · acena
  casa: fecha_janela, abre_janela (precisa estar na marca "janela"; o você usa as mãos) · abre_porta, fecha_porta, tranca_porta,
        destranca_porta, segura_porta (na marca "porta") · bate_na_porta (de fora: a porta treme) · pancada · apaga_luz, acende_luz, luz_pisca
  celular (só voce): pega_celular · le_mensagem (msg="texto") · digita (mostra "digitando...")
  câmera: zoom (dur, f=640)
"""
import sys, json, pathlib, re, subprocess
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import _amb  # noqa
RAIZ = pathlib.Path(__file__).resolve().parent.parent
MARCAS = {'cozinha': ['voce', 'mesa_sentado', 'cadeira_esq', 'cadeira_dir', 'fogao', 'janela', 'porta', 'fora', 'centro', 'pia'],
          'quarto': ['voce', 'cama_sentado', 'janela', 'porta', 'fora', 'centro', 'guarda_roupa'],
          'sala': ['voce', 'sofa_sentado', 'porta', 'fora', 'janela', 'centro', 'tv']}
TIPOS = ['idosa', 'idoso', 'mae', 'pai', 'jovem_m', 'jovem_f', 'menino', 'menina', 'bicho']
DUR = {'anda_ate': 2.6, 'corre_ate': 1.6, 'entra': 3.0, 'sai': 2.6, 'senta': 1.2, 'levanta': 1.0, 'olha': 1.0, 'aponta': 1.6, 'assusta': 1.0, 'treme': 2.0,
       'maos_na_cabeca': 1.8, 'acena': 1.5, 'fecha_janela': 2.2, 'abre_janela': 2.2, 'abre_porta': 1.8, 'fecha_porta': 1.6, 'tranca_porta': 1.6, 'destranca_porta': 1.6,
       'segura_porta': 3.0, 'bate_na_porta': 1.8, 'pancada': .6, 'apaga_luz': .4, 'acende_luz': .4, 'luz_pisca': 1.6, 'pega_celular': 1.0, 'le_mensagem': 3.0,
       'digita': 2.0, 'zoom': 2.0, 'aparece': .1, 'some': .1}
ALVO_OBRIGATORIO = {'anda_ate', 'corre_ate', 'entra', 'olha', 'aponta'}
erros, avisos = [], []
a = sys.argv[1:]
if not a: sys.exit(__doc__)
fp = RAIZ / a[0]; FI = json.loads(fp.read_text(encoding='utf-8')); ep = FI['ep']; cen = FI.get('cenario', 'cozinha')
if cen not in MARCAS: erros.append(f'cenário "{cen}" não existe. Use: {", ".join(MARCAS)}')
el = FI.get('elenco', {}); el.setdefault('voce', {'voz': 'Fenrir', 'cor': '#ffffff'})
for k, v in el.items():
    if k != 'voce' and v.get('tipo') not in TIPOS: erros.append(f'personagem "{k}": tipo "{v.get("tipo")}" não existe. Use: {", ".join(TIPOS)}')
mk = set(MARCAS.get(cen, []))
for k, m in FI.get('inicio', {}).items():
    if m not in mk: erros.append(f'inicio de "{k}" = "{m}" não é marca do cenário {cen}: {", ".join(sorted(mk))}')
alvos_validos = mk | set(el)
for i, s in enumerate(FI['roteiro']):
    if 'pausa' in s: continue
    q = s.get('quem')
    if q not in el: erros.append(f'passo {i + 1}: quem="{q}" não está no elenco')
    ac = s.get('acao')
    if ac and ac not in DUR: erros.append(f'passo {i + 1}: ação "{ac}" não existe')
    if ac in ALVO_OBRIGATORIO and s.get('alvo') not in alvos_validos: erros.append(f'passo {i + 1}: "{ac}" precisa de alvo válido ({", ".join(sorted(alvos_validos))})')
    if ac in ('fecha_janela', 'abre_janela', 'le_mensagem', 'pega_celular', 'digita') and q != 'voce' and ac.startswith(('le_', 'pega', 'digita')): erros.append(f'passo {i + 1}: "{ac}" é só do voce')
if erros: print('FICHA COM ERRO — corrija e rode de novo:\n - ' + '\n - '.join(erros)); sys.exit(1)
falas = [s for s in FI['roteiro'] if s.get('fala')]
pasta = RAIZ / 'falas' / ep
# ---- 1) roteiro de vozes ----
if '--vozes' in a:
    vz = {'ep': ep, 'estilos': {k: v.get('estilo', '') for k, v in el.items()}, 'falas': [{'quem': s['quem'], 'texto': s['fala'], **({'estilo': s['estilo']} if s.get('estilo') else {})} for s in falas]}
    out = RAIZ / 'roteiros' / f'{ep}_vozes.json'; out.write_text(json.dumps(vz, ensure_ascii=False, indent=1), encoding='utf-8')
    cfg = RAIZ / 'estudio.json'; c = json.loads(cfg.read_text(encoding='utf-8')) if cfg.exists() else {}
    c.setdefault('vozes', {}).update({k: v['voz'] for k, v in el.items() if v.get('voz')}); cfg.write_text(json.dumps(c, ensure_ascii=False, indent=1), encoding='utf-8')
    print('roteiro de vozes:', out); subprocess.run([sys.executable, str(RAIZ / 'ferramentas' / 'gerar_vozes.py'), str(out.relative_to(RAIZ))]); sys.exit(0)
# ---- 2) tempos a partir dos WAVs reais ----
import soundfile as sf
def dur_fala(n, s):
    f = pasta / f'{n:02d}_{s["quem"]}.wav'
    if f.exists(): x, sr = sf.read(f); return len(x) / sr, f.name
    avisos.append(f'sem áudio {f.name} — usando duração estimada (prévia)'); return max(1.2, len(s['fala']) / 13), None
t = .25; ev = []; caps = []; mix_falas = []; n = 0; ultima_fala_fim = 0
for i, s in enumerate(FI['roteiro']):
    if 'pausa' in s: t += float(s['pausa']); continue
    q = s['quem']; ac = s.get('acao'); t0 = t; d_ac = s.get('dur', DUR.get(ac, 0)) if ac else 0; d_fala = 0
    if s.get('fala'):
        n += 1; d_fala, arq = dur_fala(n, s); fala_t0 = t0 + (.6 if ac in ('le_mensagem', 'pega_celular') else 0)
        ev.append({'t0': round(fala_t0, 2), 't1': round(fala_t0 + d_fala, 2), 'quem': q, 'tipo': 'fala', 'olha': s.get('olha'), 'idx': n})
        caps.append([q, round(fala_t0, 2), round(fala_t0 + d_fala, 2), s['fala']])
        if arq: mix_falas.append({'arquivo': arq, 'inicio': round(fala_t0, 2), **({'filtro': 'porta'} if el.get(q, {}).get('fora') else {})})
        d_fala += fala_t0 - t0
    if ac:
        e = {'t0': round(t0, 2), 't1': round(t0 + max(d_ac, d_fala if ac in ('le_mensagem', 'treme', 'segura_porta', 'aponta', 'maos_na_cabeca') else d_ac), 2), 'quem': q, 'tipo': ac}
        for k in ('alvo', 'msg', 'f'):
            if k in s: e[k] = s[k]
        ev.append(e)
    t = t0 + max(d_fala, d_ac) + s.get('depois', .45)
# ---- 3) passar de 60 s: pausas dramáticas onde cabe (depois de pergunta, reticências e sustos) ----
FIM_CARD = 6.5; minimo = 61.0 - FIM_CARD
if t < minimo:
    falta = minimo - t; pontos = [i for i, e in enumerate(ev) if (e['tipo'] == 'fala' and re.search(r'[?.…]$', next(c[3] for c in caps if c[1] == e['t0']))) or e['tipo'] in ('bate_na_porta', 'assusta', 'pancada')]
    pontos = pontos or list(range(len(ev)))
    extra = min(2.2, falta / max(1, len(pontos)))
    desloc = 0; marcos = sorted(set(ev[i]['t1'] for i in pontos))
    for e in ev:
        add = sum(extra for m in marcos if e['t0'] >= m - 1e-6)
        e['t0'] = round(e['t0'] + add, 2); e['t1'] = round(e['t1'] + add, 2)
    for c in caps:
        add = sum(extra for m in marcos if c[1] >= m - 1e-6); c[1] = round(c[1] + add, 2); c[2] = round(c[2] + add, 2)
    for f in mix_falas:
        add = sum(extra for m in marcos if f['inicio'] >= m - 1e-6); f['inicio'] = round(f['inicio'] + add, 2)
    t = max(e['t1'] for e in ev) + .6
    if t < minimo: t = minimo; avisos.append('história curta: o final ganhou tensão extra (coração/ambiente). Melhor: mais 1–2 falas.')
if not any(e['t0'] < 1.6 for e in ev): avisos.append('GANCHO FRACO: nada acontece nos 2 primeiros segundos. Comece com batida/susto/mensagem.')
fim = round(t + .3, 2); T = round(fim + FIM_CARD, 2)
final = FI.get('final')
ficha = {'cenario': cen, 'contato': FI.get('contato', 'Contato'), 'parte': FI.get('parte'), 'titulo': FI.get('serie', ''), 'elenco': {k: v for k, v in el.items() if k != 'voce'},
         'inicio': FI.get('inicio', {}), 'eventos': sorted(ev, key=lambda e: e['t0']), 'caps': caps, 'cores': {k: v.get('cor', '#ffffff') for k, v in el.items()},
         'final': {'t': fim, 'pergunta': final.get('pergunta', 'O QUE VOCÊ<br>FARIA?'), 'a': final['a'], 'b': final['b']} if final else None,
         'janela_inicio': FI.get('janela_inicio', 'aberta'), 'luz_inicio': FI.get('luz_inicio', 'acesa')}
M = RAIZ / 'motor'
js = f'window.VISUAL={json.dumps(FI.get("visual","desenho_contorno"))};window.POV_T={T};window.POV_CONTATO={json.dumps(ficha["contato"], ensure_ascii=False)};window.FICHA={json.dumps(ficha, ensure_ascii=False)};\n'
js += (M / 'motor.js').read_text(encoding='utf-8') + '\n' + (M / 'pov_cenarios.js').read_text(encoding='utf-8') + '\n' + (M / 'pov_runtime.js').read_text(encoding='utf-8')
(M / f'{ep}.js').write_text(js, encoding='utf-8')
# ---- 4) mix: falas + efeitos ligados às ações + ambiente ----
fx = []
for e in ev:
    tp = e['tipo']
    if tp in ('anda_ate', 'entra', 'sai'): fx.append({'tipo': 'passos', 'de': e['t0'], 'ate': e['t1'], 'intervalo': .45})
    if tp == 'corre_ate': fx.append({'tipo': 'passos', 'de': e['t0'], 'ate': e['t1'], 'intervalo': .25, 'vol': .3})
    if tp == 'bate_na_porta': fx.append({'tipo': 'batida', 't': [round(e['t0'] + k * .5, 2) for k in range(int((e['t1'] - e['t0']) / .5) + 1)]})
    if tp == 'pancada': fx.append({'tipo': 'batida', 't': [e['t0']], 'vol': 1.0})
    if tp in ('abre_porta', 'entra', 'sai'): fx.append({'tipo': 'rangido', 't': [e['t0'] + .2], 'dur': 1.6})
    if tp in ('tranca_porta', 'destranca_porta', 'fecha_porta'): fx.append({'tipo': 'pancada', 't': [e['t1'] - .3], 'vol': .5})
    if tp in ('fecha_janela', 'abre_janela'): fx.append({'tipo': 'raspar', 't': [e['t0'] + .4], 'dur': .6}); fx.append({'tipo': 'pancada', 't': [e['t1'] - .3], 'vol': .35})
    if tp == 'le_mensagem': fx.append({'tipo': 'vibra', 't': [e['t0']]})
    if tp in ('assusta',): fx.append({'tipo': 'boom', 't': [e['t0']], 'vol': .35})
    if tp == 'luz_pisca': fx.append({'tipo': 'pisca', 't': [e['t0'] + k * .4 for k in range(4)]})
fx.append({'tipo': 'coracao', 'de': round(fim * .45, 2), 'ate': fim, 'bpm': 84})
fx.append({'tipo': 'boom', 't': [fim], 'vol': .5})
amb = {'cozinha': {'grilos': [0, fim], 'zumbido': .03}, 'quarto': {'vento': .04, 'zumbido': .03}, 'sala': {'grilos': [0, fim], 'vento': .03}}.get(cen, {})
mix = {'ep': ep, 'duracao': T, 'pasta_falas': f'falas/{ep}', 'falas': mix_falas, 'efeitos': fx, 'ambiente': amb}
mj = RAIZ / 'roteiros' / f'{ep}_mix.json'; mj.write_text(json.dumps(mix, ensure_ascii=False, indent=1), encoding='utf-8')
cfg = RAIZ / 'estudio.json'; c = json.loads(cfg.read_text(encoding='utf-8')) if cfg.exists() else {}
c.setdefault('episodios', {})[ep] = {'duracao': T, 'formato': 'pov', 'contato': ficha['contato']}; cfg.write_text(json.dumps(c, ensure_ascii=False, indent=1), encoding='utf-8')
if mix_falas: subprocess.run([sys.executable, str(RAIZ / 'ferramentas' / 'mixar.py'), str(mj.relative_to(RAIZ))])
print(f'\nmontado: motor/{ep}.js  ({T:.1f}s, {len(falas)} falas, {len(ev)} eventos)')
for x in avisos: print('AVISO:', x)
print('próximo: python ferramentas/conferir.py', ep, '--auto   (folha de quadros + checagem)')
