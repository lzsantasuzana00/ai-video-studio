"""Gera as vozes dos episódios pela API oficial do Gemini (Gemini 3.8 Flash TTS) — sem precisar abrir o AI Studio.

Vozes: definidas em estudio.json -> "vozes": {"personagem": "NomeDaVozGemini"} (ex.: Puck, Kore, Charon, Fenrir, Aoede...)
Cada fala vira UM arquivo .wav (24 kHz, mono, 16 bit), na ordem do roteiro: falas/<ep>/01_voce.wav, 02_vo.wav ...
Isso já resolve a sincronia: não precisa mais cortar áudio por silêncio.

Antes de usar (uma vez só):
  1. Crie a chave em https://aistudio.google.com/apikey (com a sua conta Google).
  2. No PowerShell:  setx GEMINI_API_KEY "SUA_CHAVE"   (feche e abra o terminal depois)
     — ou crie o arquivo <pasta do estúdio>/.env com a linha  GEMINI_API_KEY=SUA_CHAVE
     A chave nunca é impressa nem salva por este script.

Uso:
  python ferramentas/gerar_vozes.py roteiros/ep01.json            # gera tudo
  python ferramentas/gerar_vozes.py roteiros/ep01.json --so 3 5   # refaz só as falas 3 e 5
  python ferramentas/gerar_vozes.py roteiros/ep01.json --teste    # mostra o pedido, não chama a API

Formato do roteiro (.json):
  {"ep": "ep01",
   "estilos": {"narrador": "jovem brasileiro, animado, ritmo rápido", "ana": "..."},   # estilo padrão de cada personagem
   "falas": [ {"quem": "narrador", "texto": "Você quer subir de elo rápido."},
              {"quem": "ana", "texto": "Ei... você ouviu isso?", "estilo": "sussurrando, com medo"} ]}   # estilo opcional por fala
"""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent)); import _amb  # ffmpeg + acentos
import sys, os, json, base64, time, struct, urllib.request, urllib.error, pathlib

def _vozes():
    cfg = RAIZ / 'estudio.json'
    if cfg.exists(): return json.loads(cfg.read_text(encoding='utf-8')).get('vozes', {})
    return {}
MODELOS = ['gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview']  # o 2º só se o 1º não existir na sua conta
URL = 'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent'
RAIZ = pathlib.Path(__file__).resolve().parent.parent  # pasta do estúdio (ferramentas/..)

def chave():
    k = os.environ.get('GEMINI_API_KEY')
    env = RAIZ / '.env'
    if not k and env.exists():
        for ln in env.read_text(encoding='utf-8').splitlines():
            if ln.strip().startswith('GEMINI_API_KEY='): k = ln.split('=', 1)[1].strip().strip('"')
    if not k: sys.exit('Falta a chave: crie em https://aistudio.google.com/apikey e rode  setx GEMINI_API_KEY "SUA_CHAVE"')
    return k

def corpo(texto, voz, estilo):
    part = {'text': texto}
    if estilo: part['speech_metadata'] = {'style': estilo}
    return {'contents': [{'role': 'user', 'parts': [part]}],
            'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'voice': voz}}}}

def wav_de_pcm(pcm, sr=24000):
    return b'RIFF' + struct.pack('<I', 36 + len(pcm)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, sr, sr * 2, 2, 16) + b'data' + struct.pack('<I', len(pcm)) + pcm

def gerar(k, texto, voz, estilo):
    dados = json.dumps(corpo(texto, voz, estilo)).encode('utf-8')
    for m in MODELOS:
        if m != MODELOS[0] and estilo:  # o modelo reserva não aceita speech_metadata: estilo vai como instrução no texto
            dados = json.dumps({'contents': [{'role': 'user', 'parts': [{'text': f'Fale em português do Brasil, com este estilo: {estilo}. Diga apenas: {texto}'}]}],
                                'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voz}}}}}).encode('utf-8')
        for tentativa in range(8):
            req = urllib.request.Request(URL.format(m=m), data=dados, method='POST', headers={'Content-Type': 'application/json', 'x-goog-api-key': k})
            try:
                with urllib.request.urlopen(req, timeout=120) as r: resp = json.loads(r.read())
                part = resp['candidates'][0]['content']['parts'][0]['inlineData']
                audio = base64.b64decode(part['data'])
                return audio if audio[:4] == b'RIFF' else wav_de_pcm(audio)
            except urllib.error.HTTPError as e:
                msg = e.read().decode('utf-8', 'ignore')
                if e.code == 404: print(f'  modelo {m} indisponível, tentando o próximo'); break
                if e.code == 429:
                    if 'PerDay' in msg or 'per day' in msg.lower(): sys.exit('Cota DIÁRIA da chave do Gemini acabou. Tente amanhã ou ative o faturamento em aistudio.google.com.')
                    espera = 30 if tentativa < 3 else 65; print(f'  limite por minuto (429), esperando {espera}s'); time.sleep(espera); continue  # não troca de modelo por causa de cota
                if e.code in (500, 503): time.sleep(10); continue
                sys.exit(f'Erro {e.code}: {msg[:300]}')
            except (KeyError, IndexError):
                sys.exit(f'Resposta sem áudio: {json.dumps(resp)[:300]}')
    sys.exit('Nenhum modelo de TTS respondeu.')

def main():
    args = sys.argv[1:]
    if not args: sys.exit(__doc__)
    rot = json.loads(pathlib.Path(args[0]).read_text(encoding='utf-8'))
    teste = '--teste' in args
    so = set(int(x) for x in args[args.index('--so') + 1:] if x.isdigit()) if '--so' in args else None
    pasta = RAIZ / 'falas' / rot['ep']; pasta.mkdir(parents=True, exist_ok=True)
    k = None if teste else chave()
    for i, f in enumerate(rot['falas'], 1):
        if so and i not in so: continue
        quem = f['quem']; VOZES = _vozes(); voz = VOZES.get(quem) or sys.exit(f'Personagem "{quem}" sem voz em estudio.json -> vozes'); estilo = f.get('estilo') or rot.get('estilos', {}).get(quem, '')
        saida = pasta / f'{i:02d}_{quem}.wav'
        print(f'{i:02d} {quem:5s} ({voz}): {f["texto"]}')
        if teste: print('   ', json.dumps(corpo(f['texto'], voz, estilo), ensure_ascii=False)); continue
        saida.write_bytes(gerar(k, f["texto"], voz, estilo)); time.sleep(6)  # a conta tem limite por minuto (429)
    if not teste: print(f'\nPronto: {pasta}')

if __name__ == '__main__': main()
