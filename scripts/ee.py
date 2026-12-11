"""MONTADOR "ENSINAR ERRANDO / CLOSE NAS MÃOS" — ficha → vídeo pronto pra renderizar. A IA só escreve a ficha.
Uso:
  python ferramentas/ee.py roteiros/ee01.json --vozes   # 1) gera a narração (um WAV por passo) pelo Gemini
  python ferramentas/ee.py roteiros/ee01.json           # 2) monta cena + mix (sem WAV = prévia com tempo estimado)
  depois: conferir.py ee01 ... -> render.py ee01 -> qa.py

FICHA:
{ "ep":"ee01", "visual":"lowpoly_claro", "manga":"#2aa198",
  "pov":"POV: o chuveiro só sai gelado",
  "narrador":{"voz":"Puck","estilo":"jovem, didático, irônico nos erros"},
  "agua_inicio":true,
  "passos":[
    {"cena":"banheiro","foco":"corpo","plano":"medio","fala":"Você quer *banho quente*. Mas só sai *gelado*.",
     "hud":{"termometro":19},"reacao":"BRRR!","acoes":[{"tipo":"mao_na_agua"}]},
    {"cena":"banheiro","foco":"tampa","plano":"close","fala":"Então você abre o chuveiro...","acoes":[{"tipo":"desrosquear","parte":"tampa"}]},
    {"fala":"...mas esqueceu o disjuntor ligado.","desgraca":"choque","bordao":"E lá se vai a sua vida."},
    ...
  ],
  "final":{"texto":"COMENTA QUAL<br>CONSERTO É O<br><b>PRÓXIMO!</b>"} }
- *palavra* = palavra destacada em laranja na legenda.
- "cena": banheiro | quadro | loja | bancada   (o passo herda a cena/foco do anterior se não disser)
- "plano": geral | medio | close     "foco": nome de uma PEÇA (veja abaixo) — a câmera enquadra sozinha
- AÇÕES: mao_na_agua · apontar · segurar · desrosquear · rosquear · tirar · encaixar · ligar · desligar · abrir_agua · fechar_agua
         esconder · mostrar · trocar (muda a cor da peça: cor="#hex")   — todas com "parte" (menos as de água) e opcional "em" (0..1) e "dur"
- DESGRAÇAS: choque · queimou (close)  ·  catapulta · buraco · esmagado · escorrega (arena, "vitima":"boneco")   (+ "bordao": "E lá se vai a sua conta.")
- NARRATIVA CORRENTE COM BONECOS (câmera longe): "cena":"arena", "bonecos":{"voce":{"cor":"#e2b088","camisa":"#4d6b3a","pos":[0,-2]}}, "foco":"voce",
  ações de boneco: {"tipo":"feliz|aponta|assusta|anda","boneco":"voce","para":[x,z]} · "plano": geral|medio|close
- HUD: termometro:N · cronometro:segundos · lista:["ok item","x item errado"] + titulo · aviso:"texto" · etiqueta:"R$ 30"
PEÇAS PRONTAS: chuveiro (cano, corpo, topo, seletor, marca, camara, resistencia, terminal, tampa, espalhador, fio_fase, fio_neutro)
               disjuntores (quadro, disj1, disj2, disj_chuveiro, alavanca, etq)   loja (caixa_res, mola_nova, atendente)
OBJETO NOVO pra outro tema: "objetos":[{"cena":"bancada","pos":[0,1.0,-.45],"pecas":[{"id":"tomada","forma":"caixa","tam":[.08,.12,.03],"cor":"#fff"},...]}]
  formas: caixa[l,a,p] cilindro[r_topo,r_base,altura] cone[r,a] esfera[r] toro[r,espessura] mola[r,fio,comprimento] tubo[espessura]+pontos placa/rotulo[l,a]+texto
"""
import sys, json, pathlib, re, subprocess
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import _amb  # noqa
RAIZ = pathlib.Path(__file__).resolve().parent.parent
CENAS = {'banheiro', 'quadro', 'loja', 'bancada', 'arena'}
PECAS = {'cano', 'corpo', 'topo', 'seletor', 'marca', 'camara', 'resistencia', 'terminal', 'tampa', 'espalhador', 'fio_fase', 'fio_neutro',
         'quadro', 'fundo_q', 'disj1', 'alav1', 'disj2', 'alav2', 'disj_chuveiro', 'alavanca', 'etq', 'etq_q', 'caixa_res', 'caixa_txt', 'caixa_txt2', 'mola_nova'}
ACOES = {'feliz', 'aponta', 'assusta', 'anda', 'mao_na_agua', 'apontar', 'segurar', 'desrosquear', 'rosquear', 'tirar', 'encaixar', 'ligar', 'desligar', 'abrir_agua', 'fechar_agua', 'esconder', 'mostrar', 'trocar'}
ADUR = {'desrosquear': 1.6, 'rosquear': 1.6, 'tirar': 1.2, 'encaixar': 1.2, 'ligar': .6, 'desligar': .6, 'apontar': 1.2, 'segurar': 1.5, 'mao_na_agua': 2.0}
a = sys.argv[1:]
if not a: sys.exit(__doc__)
FI = json.loads((RAIZ / a[0]).read_text(encoding='utf-8')); ep = FI['ep']
for b in FI.get('bonecos', {}): PECAS.add(b)
for o in FI.get('objetos', []):
    for p in o.get('pecas', []): PECAS.add(p['id'])
    CENAS.add(o.get('cena', 'bancada'))
erros, avisos = [], []
cena = foco = None
for i, p in enumerate(FI['passos']):
    p.setdefault('cena', cena); p.setdefault('foco', foco if p['cena'] == cena else None); cena, foco = p['cena'], p.get('foco')
    if p['cena'] not in CENAS: erros.append(f'passo {i + 1}: cena "{p["cena"]}" não existe ({", ".join(sorted(CENAS))})')
    if p.get('foco') and p['foco'] not in PECAS: erros.append(f'passo {i + 1}: foco "{p["foco"]}" não é peça conhecida')
    for ac in p.get('acoes', []):
        if ac['tipo'] not in ACOES: erros.append(f'passo {i + 1}: ação "{ac["tipo"]}" não existe ({", ".join(sorted(ACOES))})')
        if ac['tipo'] not in ('mao_na_agua', 'abrir_agua', 'fechar_agua', 'feliz', 'aponta', 'assusta', 'anda') and ac.get('parte') not in PECAS: erros.append(f'passo {i + 1}: ação "{ac["tipo"]}" precisa de "parte" válida')
    if not p.get('fala'): erros.append(f'passo {i + 1}: todo passo precisa de "fala" (é narrado)')
if erros: print('FICHA COM ERRO:\n - ' + '\n - '.join(erros)); sys.exit(1)
nar = FI.get('narrador', {'voz': 'Puck'})
linhas = []
for p in FI['passos']:
    linhas.append(re.sub(r'\*', '', p['fala']))
    if p.get('bordao'): linhas.append(p['bordao'])
if '--vozes' in a:
    vz = {'ep': ep, 'estilos': {'narrador': nar.get('estilo', '')}, 'falas': [{'quem': 'narrador', 'texto': l} for l in linhas]}
    out = RAIZ / 'roteiros' / f'{ep}_vozes.json'; out.write_text(json.dumps(vz, ensure_ascii=False, indent=1), encoding='utf-8')
    cfg = RAIZ / 'estudio.json'; c = json.loads(cfg.read_text(encoding='utf-8')) if cfg.exists() else {}
    c.setdefault('vozes', {})['narrador'] = nar.get('voz', 'Puck'); cfg.write_text(json.dumps(c, ensure_ascii=False, indent=1), encoding='utf-8')
    subprocess.run([sys.executable, str(RAIZ / 'ferramentas' / 'gerar_vozes.py'), str(out.relative_to(RAIZ))]); sys.exit(0)
import soundfile as sf, copy
pasta = RAIZ / 'falas' / ep
PASSOS0 = copy.deepcopy(FI['passos'])
def montar(respiro):
    global n
    n = 0; PS = copy.deepcopy(PASSOS0); t = .15; palavras = []; mixf = []; fx = []; agua = []; agua_t = 0 if FI.get('agua_inicio') else None
    def dur(txt):
        global n
        n += 1; f = pasta / f'{n:02d}_narrador.wav'
        if f.exists(): x, sr = sf.read(f); return len(x) / sr, f.name
        if respiro == 0: avisos.append(f'sem áudio {f.name} (prévia com tempo estimado)')
        return max(1.0, len(txt) / 14.5), None
    def falar(txt, t0, gid):
        d, arq = dur(re.sub(r'\*', '', txt))
        if arq: mixf.append({'arquivo': arq, 'inicio': round(t0, 2)})
        toks = re.findall(r'\*[^*]+\*|\S+', txt); ws = []
        for tok in toks:
            hl = tok.startswith('*')
            for w in tok.strip('*').split(): ws.append((w, hl))
        tot = sum(len(w) + 2 for w, _ in ws); c = 0
        for w, hl in ws:
            w0 = t0 + d * c / tot; c += len(w) + 2; palavras.append([round(w0, 2), round(t0 + d * c / tot, 2), w, hl, gid])
        return d
    for i, p in enumerate(PS):
        p['t0'] = round(t, 2); d = falar(p['fala'], t + .1, i); fim = t + .1 + d
        if i: fx.append({'tipo': 'whoosh', 't': [p['t0']]})
        k = 0
        for ac in p.get('acoes', []):
            ad = ac.get('dur', ADUR.get(ac['tipo'], 1.0)); a0 = p['t0'] + .2 + (ac['em'] * d if 'em' in ac else k); ac['t0'] = round(a0, 2); ac['t1'] = round(a0 + ad, 2); k += ad * .8; fim = max(fim, ac['t1'] + .1)
            if ac['tipo'] in ('desrosquear', 'rosquear'): fx.append({'tipo': 'rosca', 't': [a0], 'dur': ad})
            if ac['tipo'] in ('ligar', 'desligar'): fx.append({'tipo': 'clique', 't': [a0 + ad * .5], 'vol': .5})
            if ac['tipo'] in ('tirar', 'encaixar'): fx.append({'tipo': 'pop', 't': [a0 + ad * .8]})
            if ac['tipo'] == 'abrir_agua' and agua_t is None: agua_t = a0
            if ac['tipo'] == 'fechar_agua' and agua_t is not None: agua.append([agua_t, a0]); agua_t = None
        if p.get('hud'): fx.append({'tipo': 'ding', 't': [p['t0'] + .1]})
        if p.get('reacao'): p['reacao_t'] = round(p['t0'] + .5, 2); fx.append({'tipo': 'boing', 't': [p['reacao_t']]})
        if p.get('desgraca'):
            dt = round(p['t0'] + .1 + d * .75, 2); p['desgraca'] = {'tipo': p['desgraca'], 't': dt, 'dur': 2.4, **({'boneco': p['vitima']} if p.get('vitima') else {})}
            if p['desgraca']['tipo'] == 'choque': fx += [{'tipo': 'zap', 't': [dt], 'dur': 1.6}, {'tipo': 'boom', 't': [dt], 'vol': .45}]
            if p['desgraca']['tipo'] == 'catapulta': fx += [{'tipo': 'boing', 't': [dt]}, {'tipo': 'apito', 't': [dt + .3]}, {'tipo': 'pancada', 't': [dt + 1.4], 'vol': .7}]
            if p['desgraca']['tipo'] == 'buraco': fx += [{'tipo': 'pop', 't': [dt]}, {'tipo': 'apito', 't': [dt + .5]}, {'tipo': 'pancada', 't': [dt + 1.6], 'vol': .5}]
            if p['desgraca']['tipo'] == 'esmagado': fx += [{'tipo': 'apito', 't': [dt]}, {'tipo': 'batida', 't': [dt + .62], 'vol': 1.0}]
            if p['desgraca']['tipo'] == 'escorrega': fx += [{'tipo': 'whoosh', 't': [dt]}, {'tipo': 'pancada', 't': [dt + .5], 'vol': .6}]
            if p['desgraca']['tipo'] == 'queimou': fx += [{'tipo': 'chiado', 't': [dt], 'dur': 2.2}, {'tipo': 'pancada', 't': [dt], 'vol': .6}]
            fim = max(fim, dt + 1.0)
            if p.get('bordao'):
                b0 = fim + .2; bd = falar(p['bordao'], b0, i); fx.append({'tipo': 'wah', 't': [b0 + bd + .1]}); fim = b0 + bd + 2.0
        fim += respiro; p['t1'] = round(fim, 2); t = fim + .35
    if agua_t is not None: agua.append([agua_t, t + 10])
    return PS, t, palavras, mixf, fx, agua
FIM = 4.5
PS, t, palavras, mixf, fx, agua = montar(0)
if t < 61.0 - FIM:
    extra = (61.0 - FIM - t) / len(PS) + .05; avisos.append(f'curto: +{extra:.1f}s de respiro por passo (melhor: mais passos/erros)')
    PS, t, palavras, mixf, fx, agua = montar(extra)
FI['passos'] = PS
fim_t = round(t + .2, 2); T = round(fim_t + FIM, 2)
if not FI['passos'][0].get('reacao') and not FI['passos'][0].get('desgraca') and not FI['passos'][0].get('acoes'): avisos.append('GANCHO: o 1º passo não tem ação/reação nos 2 primeiros segundos')
ee = {'bonecos': FI.get('bonecos', {}), 'pov': FI.get('pov'), 'agua_inicio': FI.get('agua_inicio', False), 'passos': FI['passos'], 'palavras': palavras, 'objetos': FI.get('objetos', []),
      'final': {'t': fim_t, 'texto': FI.get('final', {}).get('texto')}}
M = RAIZ / 'motor'
vis = FI.get('visual', 'lowpoly_claro'); vobj = json.dumps(vis if isinstance(vis, dict) else vis)
pre = f'window.VISUAL={vobj};window.POV_T={T};window.EE={json.dumps(ee, ensure_ascii=False)};\n'
if FI.get('manga'): pre += f'window.VISUAL=Object.assign({{}},typeof window.VISUAL==="string"?{{}}:window.VISUAL);\n'
js = pre + (M / 'motor.js').read_text(encoding='utf-8').replace("const VIS=Object.assign({},VISUAIS.desenho_contorno,", f"const VIS=Object.assign({{}},VISUAIS.desenho_contorno,VISUAIS[{json.dumps(vis if isinstance(vis, str) else 'lowpoly_claro')}]||{{}},{{manga:{json.dumps(FI.get('manga', '#2aa198'))}}},") + '\n' + (M / 'ee_runtime.js').read_text(encoding='utf-8')
(M / f'{ep}.js').write_text(js, encoding='utf-8')
fx.append({'tipo': 'boom', 't': [fim_t], 'vol': .35}); fx.append({'tipo': 'ding', 't': [fim_t + .3]})
mix = {'ep': ep, 'duracao': T, 'pasta_falas': f'falas/{ep}', 'falas': mixf, 'efeitos': fx, 'ambiente': {'agua': agua, 'zumbido': .015}, 'pausa': 0}
mj = RAIZ / 'roteiros' / f'{ep}_mix.json'; mj.write_text(json.dumps(mix, ensure_ascii=False, indent=1), encoding='utf-8')
cfg = RAIZ / 'estudio.json'; c = json.loads(cfg.read_text(encoding='utf-8')) if cfg.exists() else {}
c.setdefault('episodios', {})[ep] = {'duracao': T, 'formato': 'ensinar_errando'}; cfg.write_text(json.dumps(c, ensure_ascii=False, indent=1), encoding='utf-8')
if mixf: subprocess.run([sys.executable, str(RAIZ / 'ferramentas' / 'mixar.py'), str(mj.relative_to(RAIZ))])
print(f'montado: motor/{ep}.js ({T:.1f}s, {len(FI["passos"])} passos, {len(palavras)} palavras)')
for x in avisos: print('AVISO:', x)
