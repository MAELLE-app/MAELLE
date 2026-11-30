import os
"""Testes das cinco línguas e das fotografias (sem rede: os pedidos externos são simulados)."""
import re,base64,pathlib,threading,functools,http.server,urllib.parse as U
from playwright.sync_api import sync_playwright
D=pathlib.Path(__file__).resolve().parent.parent/'docs'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8769),functools.partial(Q,directory=str(D)));threading.Thread(target=srv.serve_forever,daemon=True).start()
png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')
VIEWS='home saved boards myplace notices reminders agenda tasks goals habits wishes beauty finder club challenges creative digital bookclub community posts groups qa edit shop brands sell favs me settings profile interests people follows inbox'.split()
SHEETS='age reminder event goal habit board addprod addsvc newgroup invite'.split()
HELLO={'pt':'Um universo criado para ti','en':'A world','fr':'Un univers créé pour toi','es':'Un universo creado para ti','it':'Un universo creato per te'}
with sync_playwright() as pw:
    b=pw.chromium.launch()
    # com as fotografias a carregar e com elas em falha
    for ok in (True,False):
        pg=b.new_page(viewport={'width':390,'height':800});errs=[];photos=set();pg.set_default_timeout(6000);pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route(re.compile(r'https://fonts\..*'),lambda r:r.abort())
        def foto(r):
            photos.add(r.request.url)
            if ok:r.fulfill(status=200,content_type='image/png',body=png)
            else:r.abort()
        pg.route(re.compile(r'https://commons\.wikimedia\.org/.*'),foto)
        pg.route(re.compile(r'https://(covers\.)?openlibrary\.org/.*'),lambda r:r.abort())
        pg.goto('http://127.0.0.1:8769/');pg.wait_for_selector('.arch-hero img')
        pg.wait_for_function('ok=>[...document.querySelectorAll(".arch-hero img")].every(e=>e.complete&&e.naturalWidth>0&&e.getAttribute("src").startsWith("img/boasvindas"))')
        src=pg.eval_on_selector_all('.arch-hero img','l=>l.map(e=>e.getAttribute("src"))')
        assert src==['img/boasvindas.jpg'],(ok,src)
        assert pg.locator('.langs button').count()==5
        if ok:
            for l,t in HELLO.items():
                pg.click(f'.langs [data-l="{l}"]');pg.wait_for_function('l=>document.documentElement.lang.startsWith(l)&&document.querySelector(".langs")',arg=l);pg.wait_for_timeout(300)
                if l!='en':assert t.lower() in pg.inner_text('#view').lower(),(l,pg.inner_text('#view'))
                assert pg.evaluate('document.documentElement.scrollWidth<=390')
                if l=='pt':continue
                keys=pg.evaluate('l=>{const c={fr:1,es:2,it:3}[l];const r=MORE_TEXT.trim().split("\\n").map(x=>x.split("¦"));return {n:r.every(x=>x.length===4&&x.every(Boolean)),en:EN_TEXT.trim().split("\\n").map(x=>x.split("=")[0]),more:r.map(x=>x[0]),pairs:r.map(x=>[x[0],x[c||0]])}}',l)
                assert keys['n'] and keys['en']==keys['more']
                # texto que tem tradução diferente não pode ficar em português
                same={k for k,v in keys['pairs'] if l!='en' and k==v};vals={v for k,v in keys['pairs']} if l!='en' else set()
                ptonly={k for k,v in keys['pairs'] if k!=v}-vals
                def check(where):
                    got=pg.evaluate('()=>{const o=[],w=document.createTreeWalker(document.getElementById("app"),NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(!n.parentElement.closest("[data-nt],textarea,script,style,svg"))o.push(n.nodeValue.trim())}return o}')
                    left=ptonly&set(got);assert not left,(l,where,left)
                check('welcome')
                for v in VIEWS:
                    assert pg.evaluate('v=>!!V[v]',v),v
                    pg.evaluate("v=>{stack=[{v:'home',p:{}},{v:v,p:{edit:1}}];render()}",v);pg.wait_for_timeout(60);check(v)
                    assert pg.evaluate('document.documentElement.scrollWidth<=390'),(l,v)
                for k in ('receitas','decoracao','viagens','beleza','moda','criatividade','organizacao','livros'):
                    pg.evaluate("k=>{stack=[{v:'home',p:{}},{v:'topic',p:{k:k}}];render()}",k);pg.wait_for_timeout(60);check(k)
                    pg.evaluate("k=>{SHEETS.share({k:k})}",k);pg.wait_for_timeout(60);check('share '+k);pg.evaluate('closeSheet()')
                for i in 'r1 r2 r3 r4 d1 d2 d3 d4 v1 v2 v3 v4 b1 b2 b3 b4 m1 m2 m3 m4 c1 c2 c3 c4 o1 o2 o3 o4 l1 l2 l3 l4'.split():
                    pg.evaluate("i=>{stack=[{v:'home',p:{}},{v:'idea',p:{id:i}}];render()}",i);pg.wait_for_timeout(60);check(i)
                    assert pg.evaluate('document.documentElement.scrollWidth<=390'),(l,i)
                pg.evaluate("()=>{FG='m';stack=[{v:'home',p:{}},{v:'finder',p:{}}];render()}");pg.wait_for_timeout(60);check('finder homem');pg.evaluate("FG='w'")
                pg.evaluate("()=>{stack=[{v:'home',p:{}},{v:'topic',p:{k:'moda'}}];render()}");pg.wait_for_timeout(60);check('moda')
                pg.evaluate("()=>{HELP=FAQ.map(f=>({f:f.id,t:null})).concat({f:null,t:'xyz'});stack=[{v:'home',p:{}},{v:'help',p:{}}];render()}");pg.wait_for_timeout(60);check('ajuda')
                for s in SHEETS:
                    pg.evaluate("s=>{if(SHEETS[s])SHEETS[s]({})}",s);pg.wait_for_timeout(60);check(s);pg.evaluate('closeSheet()')
                got=pg.evaluate("()=>{stack=[{v:'myplace',p:{}}];render();return new Promise(r=>setTimeout(()=>r(document.getElementById('view').innerText),100))}")
                assert 'MY PLACE' in got
                pg.evaluate("()=>{stack=[{v:'home',p:{}}];render()}");pg.wait_for_timeout(200);pg.screenshot(path=f'/tmp/t/home-{l}.png')
                pg.evaluate("()=>{stack=[{v:'welcome',p:{}}];render()}");pg.wait_for_selector('.langs');pg.screenshot(path=f'/tmp/t/welcome-{l}.png')
            assert pg.evaluate('Object.keys(PHOTOS).every(k=>PHOTOS[k].startsWith("img/")?photo(k)===PHOTOS[k]:photo(k).startsWith("https://commons.wikimedia.org/wiki/Special:FilePath/")&&!/[\'()]/.test(photo(k)))')
            for p in pg.evaluate('Object.values(PHOTOS).concat(Object.values(SLOTS)).filter(v=>v.startsWith("img/"))'):assert os.path.isfile(os.path.join('docs',p)),p
            # nenhuma fotografia repetida: cada uma está num só sítio
            rep=pg.evaluate('()=>{const v=Object.keys(SLOTS).map(s=>slotSrc(s,500));return v.filter((x,i)=>v.indexOf(x)!==i)}');assert not rep,rep
            assert pg.evaluate('Object.keys(PHOTOS).every(k=>Object.values(SLOTS).includes(k))&&Object.values(SLOTS).every(v=>v.startsWith("img/")||PHOTOS[v])')
            known=pg.evaluate('()=>{const a=imgGroups().flatMap(g=>g[2].map(x=>x[0]));return {dup:a.filter((x,i)=>a.indexOf(x)!==i),miss:Object.keys(SLOTS).filter(s=>!a.includes(s)),bad:a.filter(s=>!/^[a-z0-9-]{1,40}$/.test(s))}}')
            assert known=={'dup':[],'miss':[],'bad':[]},known
            pg_n=pg.evaluate('Object.values(PHOTOS).filter(v=>!v.startsWith("img/")).length');r=pg.goto('http://127.0.0.1:8769/creditos.html');assert r.ok and pg.locator('main li a').count()==pg_n
        else:
            for v in ['edit','saved','groups']:
                pg.evaluate("v=>{stack=[{v:v,p:{}}];render()}",v);pg.wait_for_function('document.querySelector(".banner")&&document.querySelector(".banner").getAttribute("src").startsWith("img/")&&document.querySelector(".banner").naturalWidth>0')
        assert not errs,errs;pg.close()
    print('LÍNGUAS E FOTOGRAFIAS OK');b.close()
