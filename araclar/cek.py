import sys, base64, time, http.server, threading, functools
from playwright.sync_api import sync_playwright
W, H = map(int, sys.argv[1].split('x')); isler = [a.split(',') for a in sys.argv[2:]]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='dist')); threading.Thread(target=sv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for saat, kam, ad, *ek in isler:
        s = b.new_page(viewport={'width':W,'height':H}); s.on('console', lambda m: m.type in ('error','warning') and 'GPU stall' not in m.text and print('KONSOL', m.text[:300])); s.on('pageerror', lambda e: print('HATA', str(e)[:500]))
        t = time.time(); s.goto(f'http://127.0.0.1:{sv.server_port}/?dur&saat={saat}&kamera={kam}&'+'&'.join(ek)); s.wait_for_function('window.__hazir', timeout=240000, polling=500); t2 = time.time(); s.set_default_timeout(580000)
        r = s.evaluate("()=>{const r=__cek();r.v=document.querySelector('canvas').toDataURL('image/png');return r}"); open(ad,'wb').write(base64.b64decode(r.pop('v').split(',')[1])); print(ad, r, 'yukleme', round(t2-t,1), 'cizim', round(time.time()-t2,1), flush=True); s.close()
