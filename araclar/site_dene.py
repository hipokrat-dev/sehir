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
        # Hesaba kayit: agir cizim olmadan. A yazar, B (bos tarayici) ayni kaydi bulur; B acilinca A artik yazamaz, eski kayit gecmiste durur
        ck = s.context.cookies(); cik or s.goto('about:blank')
        def ac(model):
            c = b.new_context(storage_state={'cookies': ck, 'origins': []}); q = c.new_page(); q.set_default_timeout(120000); q.route('**/*.glb' if model else '**/assets/*', lambda r: r.abort()); q.goto(f'http://127.0.0.1:{P}/'); q.wait_for_function("window.__uye"); return q
        YAZ = "([kt,bel,v])=>fetch('kayit.php',{method:'POST',body:new URLSearchParams({bel:bel||__uye.bel,kt:kt||__uye.kt,v:JSON.stringify({t:Date.now(),v})})}).then(r=>r.status)"
        A = ac(False); kt = A.evaluate('()=>__uye.kt'); k = [A.evaluate(YAZ, a) for a in (['', '', {'para': '777', 'hayat': '{"en":42,"gun":3}'}], ['', 'yanlis', {}], ['eski', '', {'para': '1'}])]
        B = ac(True); B.wait_for_function("localStorage.getItem('sehir.kayB')!==null"); g = B.evaluate("()=>[localStorage.getItem('sehir.para'),localStorage.getItem('sehir.hayat')]"); B.close()
        C = ac(False); x = [A.evaluate(YAZ, [kt, '', {'para': '5'}]), C.evaluate(YAZ, ['', '', {'para': '900', 'isletme': '{"bufe":{"v":1}}'}])]; C.goto(f'http://127.0.0.1:{P}/gecmis.php'); m = C.inner_text('main'); ilk = C.inner_text('.gk span').split('\n')[-1].split(' ₺')[0].replace('.', ''); x += ['900' in m, 'büfe' in m]; print(k, g, x, ilk)
        if k != [200, 400, 409] or g[0] != '777' or '42' not in (g[1] or '') or x != [409, 200, True, True]: hata.append('KAYIT calismadi')
        # Gecmise donus
        C.click('.gk button'); C.wait_for_function('window.__uye'); d2 = C.evaluate('()=>__uye.kayit.v.para'); print('geri donus', d2); str(d2) == ilk or hata.append('GECMISE donulemedi')
        # Hatirlatma: hazir not yalniz adi tutan kisiye gider, tamam deyince bir daha gelmez
        open(d + '/veri/hatirlat.json', 'w').write('[{"kim":"Deneme","kimden":"K","metin":"not <b>1</b>"},{"kim":"baskasi","metin":"olmaz"}]')
        ht = C.evaluate("async()=>{const g=(is,id)=>fetch('mac.php',{method:'POST',body:new URLSearchParams({bel:__uye.bel,is,id:id||0,sur:'x'})}).then(r=>r.json()),a=(await g('bak')).hat;await g('hatTamam',a.id);await g('hatTamam',a.id+1);return [a.metin,(await g('bak')).hat]}"); print('hatirlatma', ht); ht == ['not <b>1</b>', None] or hata.append('HATIRLATMA calismadi')
        if cik:
            for i, (a, c) in enumerate([(1366, 650), (1024, 768), (768, 1024), (390, 660), (740, 330)]): s.set_viewport_size({'width': a, 'height': c}); s.wait_for_timeout(1500); s.screenshot(path=f'{cik}{i}.png', timeout=120000)
        b.close()
finally: sv.terminate(); shutil.rmtree(d, ignore_errors=True)
print('\n'.join(hata) or 'SITE TAMAM'); sys.exit(1 if hata else 0)
