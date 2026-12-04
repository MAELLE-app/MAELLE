"""Testes da Comunidade e do painel, com um servidor simulado."""
import json,re,uuid,pathlib,threading,functools,http.server,urllib.parse as U
from playwright.sync_api import sync_playwright
D=pathlib.Path(__file__).resolve().parent.parent/'docs'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(Q,directory=str(D)));threading.Thread(target=srv.serve_forever,daemon=True).start()
ME=str(uuid.uuid4());OTHER=str(uuid.uuid4());NOW='2026-11-26T07:00:00+00:00'
db={k:[] for k in 'announcements movies movie_comments orders seller_config seller_terms app_images tasks events goals habits wishlist journal habit_logs posts comments post_likes groups group_members questions answers reports blocks books shelves listings favorites brands brand_follows book_rooms room_messages invites app_config follows messages message_settings'.split()}
db['posts'].append({'id':str(uuid.uuid4()),'author_id':OTHER,'group_id':None,'body':'<img src=x onerror=alert(1)> olá','status':'visible','created_at':NOW})
names={ME:'Admin',OTHER:'Bia'};calls=[]
def A(i):return {'username':names[i]}
def match(x,qs):
    for k,v in qs.items():
        if k in('select','order','limit','on_conflict','or'):continue
        s=str(x.get(k)).lower() if x.get(k) is not None else 'null'
        if v.startswith('eq.') and s!=v[3:].lower():return False
        if v=='is.null' and x.get(k) is not None:return False
        if v.startswith('in.') and s not in v[4:-1].lower().split(','):return False
    return True
def shape(t,x):
    x=dict(x)
    if 'author_id' in x:x['author']=A(x['author_id'])
    if t=='posts':
        x['comments']=[shape('comments',c) for c in db['comments'] if c['post_id']==x['id']];x['post_likes']=[l for l in db['post_likes'] if l['post_id']==x['id']]
    if t=='movies':
        x['author']=A(x['user_id']);x['movie_comments']=[shape('movie_comments',c) for c in db['movie_comments'] if c['movie_id']==x['id']]
    if t=='questions':x['answers']=[shape('answers',c) for c in db['answers'] if c['question_id']==x['id']]
    if t=='groups':x['group_members']=[m for m in db['group_members'] if m['group_id']==x['id']]
    if t=='listings':x['seller']=A(x['seller_id'])
    if t=='reports':x['reporter']=A(x['reporter_id'])
    if t=='messages':x['sender']=A(x['sender_id']);x['recipient']=A(x['recipient_id']);x['author']=x['sender'];x['author_id']=x['sender_id']
    if t=='follows':x['follower']=A(x['follower_id']);x['followed']=A(x['followed_id'])
    if t=='blocks':x['who']=A(x['blocked_id'])
    return x
def route(r):
    q=r.request;u=U.urlparse(q.url);p=u.path;m=q.method;qs=dict(U.parse_qsl(u.query));t=p.split('/')[-1];calls.append((m,p))
    def ok(b=None,s=200):r.fulfill(status=s,content_type='application/json',body='' if b is None else json.dumps(b),headers={'access-control-allow-origin':'*'})
    if p.startswith('/auth/'):return ok({'access_token':'a','refresh_token':'r','expires_in':3600,'user':{'id':ME,'email':'a@b.pt','user_metadata':{}}})
    if t=='profiles':
        if m=='GET' and 'id' in qs:return ok([{'username':'Admin','bio':None,'avatar_url':None,'interests':['moda'],'role':'admin'}])
        return ok([{'id':ME},{'id':OTHER}]) if m=='GET' else ok(None,204)
    if p.startswith('/storage/'):return ok({})
    if t=='admin_list_banned':return ok([])
    if t=='admin_set_banned':return ok(None,204)
    d=db[t]
    if m=='GET':return ok([shape(t,x) for x in d if match(x,qs)])
    if m=='POST':
        body=q.post_data_json
        if 'palavraproibida' in json.dumps(body):return ok({'code':'P0001','message':'conteudo_bloqueado'},400)
        for x in body if isinstance(body,list) else [body]:
            x.setdefault('id',str(uuid.uuid4()));x.setdefault('created_at',NOW)
            if t in('posts','groups'):x.setdefault('status','visible' if t=='posts' else 'active')
            if t=='reports':x['status']='open'
            if t=='movies':x['status']='visible'
            d.append(x)
            if t=='groups':db['group_members'].append({'group_id':x['id'],'user_id':x['owner_id'],'role':'admin'})
        return ok(None,201)
    hit=[x for x in d if match(x,qs)]
    if m=='PATCH':
        for x in hit:x.update(q.post_data_json)
    if m=='DELETE':
        for x in hit:d.remove(x)
    return ok(hit)
with sync_playwright() as pw:
    b=pw.chromium.launch();pg=b.new_page(viewport={'width':390,'height':800});errs=[];dialogs=[]
    pg.set_default_timeout(6000);pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:(dialogs.append(1),d.dismiss()))
    pg.route(re.compile(r'https://fonts\..*'),lambda r:r.abort());pg.route(re.compile(r'https://(commons\.wikimedia|openlibrary|covers\.openlibrary)\.org/.*'),lambda r:r.abort());pg.route(re.compile(r'https://bgfnsnxaugvsscdctwse\.supabase\.co/.*'),route)
    W=lambda:pg.wait_for_timeout(700)
    tab=lambda:pg.click('#tabs >> text=Comunidade')
    pg.goto('http://127.0.0.1:8766/');pg.click('text=Já tenho conta');pg.fill('#li-email','a@b.pt');pg.fill('#li-pw','segredo123');pg.click('button:has-text("Entrar")');pg.wait_for_selector('text=Bem-vinda ao teu universo')
    tab();pg.click('text=O teu feed');pg.wait_for_selector('text=olá')
    pg.fill('#po-t','Primeira publicação');pg.click('button:has-text("Publicar")');pg.wait_for_selector('article >> text=Primeira publicação')
    mine=pg.locator('article',has_text='Primeira publicação')
    mine.locator('.like[data-act=srvlike]').click();W();assert len(db['post_likes'])==1
    mine.locator('.like[data-act=srvlike]').click();W();assert len(db['post_likes'])==0
    assert mine.locator('.cm').count()==0 and mine.locator('input').count()==0 and mine.locator('[aria-label=Comentários]').inner_text().strip()=='0'
    mine.locator('[aria-label=Comentários]').click();pg.wait_for_selector('text=Ainda não há comentários');pg.fill('.cmform input','Um comentário');pg.press('.cmform input','Enter');pg.wait_for_selector('.cm >> text=Um comentário');W();pg.click('[aria-label="Voltar"]');pg.wait_for_selector('[aria-label=Comentários] >> text=1')
    other=pg.locator('article',has_text='olá');other.locator('text=Denunciar').click();pg.click('text=Enviar denúncia');W();assert len(db['reports'])==1
    for sel in ('#po-t',):
        n=len(db['posts']);pg.fill(sel,'palavraproibida');pg.click('button:has-text("Publicar")');pg.wait_for_selector('text=palavras que não são permitidas');assert len(db['posts'])==n
    tab();pg.click('text=Grupos');pg.click('text=Criar o meu grupo');pg.fill('#ng-n','Leituras');pg.check('#ng-ok');pg.click('button:has-text("Criar grupo")');pg.wait_for_selector('#gp-t')
    pg.fill('#gp-t','No grupo');pg.click('button:has-text("Publicar")');pg.wait_for_selector('article >> text=No grupo');assert db['posts'][-1]['group_id']==db['groups'][0]['id']
    tab();pg.click('text=Perguntas & Respostas');pg.fill('#qa-q','Que livro?');pg.press('#qa-q','Enter');pg.wait_for_selector('h3 >> text=Que livro?');W()
    pg.fill('.cmform input','Este');pg.press('.cmform input','Enter');pg.wait_for_selector('.cm >> text=Este');W()
    pg.click('#tabs >> text=Club');pg.click('text=Clube de Livros');pg.click('text=Indicar um livro');pg.fill('#sg-t','Novo Livro');pg.click('#sheet button[type=submit]');pg.wait_for_selector('text=A aguardar aprovação')
    tab();pg.click('text=Painel de administração');pg.wait_for_selector('text=Novo Livro');pg.screenshot(path='/tmp/t/admin.png',full_page=True)
    pg.click('[data-act=admbook]');W();assert db['books'][0]['approved']
    pg.click('[data-act=admhide]');W();assert db['posts'][0]['status']=='hidden' and db['reports'][0]['status']=='actioned'
    pg.click('[data-act=admshow]');W();assert db['posts'][0]['status']=='visible'
    # administração muda uma capa e repõe
    tab();pg.click('text=Painel de administração');pg.click('text=Imagens da app');pg.wait_for_selector('.imgrow');assert pg.locator('.imgrow').count()==3
    png=pg.screenshot();pg.set_input_files('input[data-slot="s-welcome"]',files=[{'name':'capa.png','mimeType':'image/png','buffer':png}]);pg.wait_for_selector('text=Escolhida por ti')
    r=db['app_images'][-1];assert r['slot']=='s-welcome' and '/media/app/s-welcome-' in r['url'],r;assert any(m=='POST' and '/object/media/app/' in p for m,p in calls)
    assert pg.evaluate('slotSrc("s-welcome")')==r['url'] and pg.evaluate('document.documentElement.scrollWidth<=390')
    pg.click('[data-act=imgg][data-k=temas]');pg.wait_for_selector('input[data-slot="t-moda"]',state='attached');assert pg.locator('.imgrow').count()==8;pg.screenshot(path='/tmp/t/imagens.png',full_page=True)
    pg.click('[data-act=imgg][data-k=entrada]');pg.click('[data-act=appimgreset]');pg.wait_for_selector('text=Imagem reposta');W();assert not db['app_images'] and pg.evaluate('slotSrc("s-welcome")')=='img/boasvindas.jpg'
    assert any(m=='DELETE' and p.endswith('/object/media') for m,p in calls)
    tab();pg.click('text=O teu feed');pg.locator('article',has_text='olá').locator('text=Bloquear').click();pg.click('#sheet >> text=Bloquear >> nth=-1');W();assert db['blocks'][0]['blocked_id']==OTHER
    pg.click('#tabs >> text=Perfil');pg.click('[aria-label="Definições"]');pg.click('text=Desbloquear');W();assert not db['blocks']
    pg.click('text=Terminar sessão');pg.click('text=Explorar sem conta');pg.check('#age-ok');pg.click('#sheet button[type=submit]');tab();pg.click('text=Publicações');pg.wait_for_selector('text=moodboard de verão')
    # indicações de filmes e conversa
    pg.evaluate('localStorage.clear()');pg.goto('http://127.0.0.1:8766/');pg.click('text=Já tenho conta');pg.fill('#li-email','a@b.pt');pg.fill('#li-pw','segredo123');pg.click('button:has-text("Entrar")');pg.wait_for_selector('text=Bem-vinda ao teu universo')
    nr=len(db['reports'])
    pg.click('#tabs >> text=Club');pg.click('text=Filmes');pg.wait_for_selector('text=Ainda não há filmes');assert pg.locator('#breath').count()==0
    pg.click('text=Indicar um filme');pg.click('#sheet button[type=submit]');pg.wait_for_selector('text=Escreve o nome do filme.')
    pg.fill('#fi-t','Mulherzinhas');pg.click('#sheet button[type=submit]');pg.wait_for_selector('text=Escreve onde se pode ver.')
    pg.fill('#fi-p','Netflix');pg.click('#sheet button[type=submit]');pg.wait_for_selector('.menu >> text=Mulherzinhas');W()
    m=db['movies'][-1];assert m['platform']=='Netflix' and m['user_id']==ME and set(m)<={'id','user_id','title','platform','status','created_at'},m
    db['movies'].append({'id':str(uuid.uuid4()),'user_id':OTHER,'title':'Filme da Bia','platform':'Cinema','status':'visible','created_at':NOW})
    pg.evaluate('C.at={};load("movies",true)');W();pg.screenshot(path='/tmp/t/filmes.png')
    pg.click('.menu >> text=Filme da Bia');pg.wait_for_selector('text=Ainda ninguém escreveu aqui');assert pg.locator('[data-s=rmmovie]').count()==1
    fb=pg.evaluate("(()=>{const r=document.querySelector('.cmform').getBoundingClientRect();return [r.bottom,innerHeight,document.querySelector('#tabs').getBoundingClientRect().top]})()");assert fb[0]>fb[1]-130 and fb[0]<=fb[2]+2,fb
    pg.focus('#fm-t');pg.wait_for_timeout(200);assert pg.evaluate("document.body.classList.contains('typing')&&getComputedStyle(document.querySelector('#tabs')).display==='none'&&parseFloat(getComputedStyle(document.querySelector('#fm-t')).fontSize)>=16")
    gp=pg.evaluate("(()=>{const f=document.querySelector('.cmform').getBoundingClientRect(),v=document.querySelector('#view').getBoundingClientRect(),m=document.querySelector('.msgs').getBoundingClientRect();return [v.bottom-f.bottom,m.top-document.querySelector('.card').getBoundingClientRect().bottom]})()");assert gp[0]<=1,gp
    pg.fill('#fm-t','Adorei o final');pg.press('#fm-t','Enter');pg.wait_for_selector('.m >> text=Adorei o final');W();assert db['movie_comments'][-1]['movie_id']==db['movies'][-1]['id'] and pg.input_value('#fm-t')==''
    db['movie_comments'].append({'id':str(uuid.uuid4()),'movie_id':db['movies'][-1]['id'],'author_id':OTHER,'body':'Eu também','created_at':'2026-11-27T07:00:00+00:00'})
    pg.evaluate('C.at={};load("movies",true)');pg.wait_for_selector('.m >> text=Eu também');pg.screenshot(path='/tmp/t/filme.png')
    pg.locator('.m',has_text='Eu também').locator('text=Denunciar').click();pg.click('text=Enviar denúncia');W();assert len(db['reports'])==nr+1 and db['reports'][-1]['target_type']=='movie_comment'
    pg.locator('.m',has_text='Adorei o final').locator('text=Apagar').click();W();assert [c['body'] for c in db['movie_comments']]==['Eu também']
    pg.click('[aria-label="Voltar"]');pg.click('.menu >> text=Mulherzinhas');pg.click('[data-s=rmmovie]');pg.click('#sheet [data-act=rmmovie]');pg.wait_for_selector('text=Indicar um filme');W();assert [x['title'] for x in db['movies']]==['Filme da Bia']
    assert not errs,errs;assert not dialogs;print('COMUNIDADE OK',len(calls));b.close()
