"""Yayin oncesi deneme: siteyi PHP ile yerelde acar, giris yapar, oyunu acar. Yuklenemeyen tek dosya bile varsa hata verir."""
import subprocess, tempfile, os, shutil, sys, secrets, time
from playwright.sync_api import sync_playwright
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); d = tempfile.mkdtemp(); w = d + '/www'; shutil.copytree(K + '/site', w); shutil.copytree(K + '/dist', w + '/oyun')
E = {**os.environ, 'OZLUCE_VERI': d + '/veri', 'OZLUCE_YEREL': '1', 'PHP_CLI_SERVER_WORKERS': '4'}; sf = secrets.token_hex(8); P = 8000 + os.getpid() % 900
subprocess.run(['php', '-r', f"require '{w}/sistem/ortak.php'; uyeEkle('deneme', '{sf}', true, false);"], env=E, check=True); sv = subprocess.Popen(['php', '-S', f'127.0.0.1:{P}', '-t', w, K + '/araclar/site_yonlendir.php'], env=E, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); hata = []; cik = sys.argv[1] if len(sys.argv) > 1 else None
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=shutil.which('google-chrome'), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); s = b.new_page(viewport={'width': 1366, 'height': 650}); s.set_default_timeout(300000)
        s.on('response', lambda r: r.status >= 400 and hata.append(f'{r.status} {r.url}')); s.on('pageerror', lambda e: hata.append('SAYFA ' + str(e)[:300]))
        s.goto(f'http://127.0.0.1:{P}/'); s.fill('[name=ad]', 'deneme'); s.fill('[name=sifre]', sf); s.click('button'); s.wait_for_selector('#grs'); s.wait_for_timeout(5000)
        r = s.evaluate("()=>[...document.querySelectorAll('#grs .krt button')].map(b=>{const q=b.getBoundingClientRect(),i=b.querySelector('img');return [i.src.split('/').pop(),i.naturalWidth,q.width>60&&q.height>40&&q.bottom<=innerHeight+1&&q.top>=0]})"); print(r)
        if len(r) < 9 or not all(a[1] and a[2] for a in r): hata.append('KART eksik ya da ekran disinda')
        # Uygulama olarak yuklenebilirlik
        u = s.evaluate("async()=>{const m=await(await fetch('uygulama.json')).json(),i=[];for(const q of m.icons)i.push((await fetch(q.src)).status);const w=await navigator.serviceWorker.ready;return [m.display,i,w.active?.scriptURL.split('/').pop(),!!document.querySelector('link[rel=manifest]'),!!window.__pwa]}"); y = s.context.new_cdp_session(s).send('Page.getInstallabilityErrors')['installabilityErrors']; print(u, y)
        if u[1] != [200] * 3 or u[2] != 'calis.js' or not u[3] or not u[4] or [q for q in y if q['errorId'] != 'in-incognito']: hata.append('PWA yuklenemiyor')
        # Hesaba kayit: para sunucuya yazilir, bos tarayicida geri gelir
        s.evaluate("()=>{localStorage.setItem('sehir.para','777');localStorage.setItem('sehir.hayat',JSON.stringify({en:42,gun:3}))}")
        k = s.evaluate("""async()=>{const v={};for(const k of ['para','hayat','hosg'])v[k]=localStorage.getItem('sehir.'+k);const g=(kt,bel=__uye.bel,m=v)=>fetch('kayit.php',{method:'POST',body:new URLSearchParams({bel,kt,v:JSON.stringify({t:Date.now(),v:m})})}).then(r=>r.status);return [await g(__uye.kt),await g(__uye.kt,'yanlis',{}),await g('eskisekme',__uye.bel,{para:'1'})]}"""); hata[:] = [h for h in hata if not ('kayit.php' in h and h[:3] in ('400', '409'))]; kt1 = s.evaluate("()=>[__uye.kt,__uye.bel]")
        c2 = b.new_context(storage_state={'cookies': s.context.cookies(), 'origins': []}); s2 = c2.new_page(); s2.set_default_timeout(300000); s2.goto(f'http://127.0.0.1:{P}/'); cik or s.goto('about:blank'); s2.wait_for_selector('#grs'); g = s2.evaluate("()=>[localStorage.getItem('sehir.para'),localStorage.getItem('sehir.hayat')]"); print(k, g)
        s2.on('response', lambda r: None); x = s2.evaluate("""async()=>{const g=(kt,m)=>fetch('kayit.php',{method:'POST',body:new URLSearchParams({bel:__uye.bel,kt,v:JSON.stringify({t:Date.now(),v:m})})}).then(r=>r.status);const a=await g('""" + kt1[0] + """',{para:'5'}),b=await g(__uye.kt,{para:'900',isletme:JSON.stringify({bufe:{v:1}})});const h=await(await fetch('gecmis.php')).text();return [a,b,/777/.test(h),/900/.test(h),/büfe/.test(h)]}"""); print('iki cihaz', x)
        if x != [409, 200, True, True, True]: hata.append('IKI CIHAZ kaydi bozuyor')
        if k != [200, 400, 409] or g[0] != '777' or '42' not in (g[1] or ''): hata.append('KAYIT calismadi')
        if cik:
            for i, (a, c) in enumerate([(1366, 650), (1024, 768), (768, 1024), (390, 660), (740, 330)]): s.set_viewport_size({'width': a, 'height': c}); s.wait_for_timeout(1500); s.screenshot(path=f'{cik}{i}.png', timeout=120000)
        b.close()
finally: sv.terminate(); shutil.rmtree(d, ignore_errors=True)
print('\n'.join(hata) or 'SITE TAMAM'); sys.exit(1 if hata else 0)
