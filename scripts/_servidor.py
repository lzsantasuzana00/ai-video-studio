"""Utilitário interno: sobe um servidor local na pasta motor/ e abre o Chromium (playwright) já com o episódio carregado."""
import threading, functools, http.server, pathlib, contextlib
RAIZ = pathlib.Path(__file__).resolve().parent.parent          # pasta do estúdio
MOTOR = RAIZ / 'motor'

class _Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

@contextlib.contextmanager
def pagina(ep, escala=1.5, gpu=True):
    """with pagina('ep01') as pg: pg.evaluate('seek(3)')"""
    from playwright.sync_api import sync_playwright
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(_Q, directory=str(MOTOR)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    args = ['--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-gpu'] if gpu else []
    with sync_playwright() as p:
        b = p.chromium.launch(args=args)
        pg = b.new_page(viewport={'width': 720, 'height': 1280}, device_scale_factor=escala)
        erros = []
        pg.on('pageerror', lambda e: erros.append(str(e)))
        pg.on('console', lambda m: erros.append(m.text) if m.type == 'error' else None)
        pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html?v={ep}')
        try:
            pg.wait_for_function('window.ready', timeout=120000)
        except Exception:
            raise SystemExit('A cena não carregou. Erros do navegador:\n' + '\n'.join(erros[:10]))
        yield pg
        b.close()
    srv.shutdown()
