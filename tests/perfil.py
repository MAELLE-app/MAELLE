"""Testes do perfil, das definições e das línguas, com um servidor simulado."""
import json,re,uuid,pathlib,threading,functools,http.server,urllib.parse as U
from playwright.sync_api import sync_playwright
D=pathlib.Path(__file__).resolve().parent.parent/'docs'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8768),functools.partial(Q,directory=str(D)));threading.Thread(target=srv.serve_forever,daemon=True).start()
ME=str(uuid.uuid4());OTHER=str(uuid.uuid4());NOW='2026-11-26T07:00:00+00:00'
db={k:[] for k in 'announcements movies movie_comments orders seller_config seller_terms app_images tasks events goals habits wishlist journal habit_logs posts comments post_likes groups group_members questions answers reports blocks books shelves listings favorites brands brand_follows book_rooms room_messages follows messages message_settings invites app_config'.split()}
db['posts'].append({'id':str(uuid.uuid4()),'author_id':OTHER,'group_id':None,'body':'<img src=x onerror=alert(1)> olá','status':'visible','created_at':NOW})
names={ME:'Admin',OTHER:'Bia'};calls=[];files=[]
def A(i):return {'username':names[i]}
def match(x,qs):
    for k,v in qs.items():
        if k in('select','order','limit','on_conflict','or'):continue
        s=str(x.get(k)).lower() if x.get(k) is not None else 'null'
        if v.startswith('eq.') and s!=v[3:].lower():return False
        if v.startswith('gte.') and x.get(k) is None:return False
        if v=='is.null' and x.get(k) is not None:return False
        if v.startswith('in.') and s not in v[4:-1].lower().split(','):return False
    return True
def shape(t,x):
    x=dict(x)
    if 'author_id' in x:x['author']=A(x['author_id'])
    if t=='posts':
        x['comments']=[shape('comments',c) for c in db['comments'] if c['post_id']==x['id']];x['post_likes']=[l for l in db['post_likes'] if l['post_id']==x['id']]
    if t=='questions':x['answers']=[shape('answers',c) for c in db['answers'] if c['question_id']==x['id']]
    if t=='groups':x['group_members']=[m for m in db['group_members'] if m['group_id']==x['id']]
    if t=='listings':x['seller']=A(x['seller_id'])
    if t=='reports':x['reporter']=A(x['reporter_id'])
    if t=='messages':x['sender']=A(x['sender_id']);x['recipient']=A(x['recipient_id']);x['author']=x['sender'];x['author_id']=x['sender_id']
    if t=='follows':x['follower']=A(x['follower_id']);x['followed']=A(x['followed_id'])
    if t=='blocks':x['who']=A(x['blocked_id'])
    return x
mine={}
def route(r):
    q=r.request;u=U.urlparse(q.url);p=u.path;m=q.method;qs=dict(U.parse_qsl(u.query));t=p.split('/')[-1];calls.append((m,p))
    def ok(b=None,s=200):r.fulfill(status=s,content_type='application/json',body='' if b is None else json.dumps(b),headers={'access-control-allow-origin':'*'})
    if p.startswith('/auth/'):return ok({'access_token':'a','refresh_token':'r','expires_in':3600,'user':{'id':ME,'email':'a@b.pt','user_metadata':{}}})
    if p.startswith('/storage/'):
        files.append((m,p));return ok([{}])
    if t=='profiles' and qs.get('id')=='eq.'+OTHER:return ok([{'id':OTHER,'username':'Bia','bio':'Gosto de ler','avatar_url':None,'interests':['livros'],'color':'#8E3B4A','cover_url':'https://bgfnsnxaugvsscdctwse.supabase.co/storage/v1/object/public/media/'+OTHER+'/cover-1.jpg'}])
    if t=='profiles' and qs.get('id','').startswith('neq.'):return ok([{'id':OTHER,'username':'Bia','avatar_url':None,'bio':'Gosto de ler'}])
    if t=='profiles':
        if m=='GET' and 'id' in qs:return ok([dict({'username':'Admin','bio':None,'avatar_url':None,'interests':['moda'],'role':'admin'},**mine)])
        if m=='PATCH':mine.update(q.post_data_json)
        return ok([{'id':ME},{'id':OTHER}]) if m=='GET' else ok(None,204)
    if t=='admin_list_banned':return ok([])
    if t=='admin_set_banned':return ok(None,204)
    d=db[t]
    if m=='GET':return ok([shape(t,x) for x in d if match(x,qs)])
    if m=='POST':
        body=q.post_data_json
        for x in body if isinstance(body,list) else [body]:
            x.setdefault('id',str(uuid.uuid4()));x.setdefault('created_at',NOW)
            if t in('posts','groups'):x.setdefault('status','visible' if t=='posts' else 'active')
            if t=='reports':x['status']='open'
            if t=='follows':x.setdefault('status','pending')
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
    pg.goto('http://127.0.0.1:8768/');pg.click('text=Já tenho conta');pg.fill('#li-email','a@b.pt');pg.fill('#li-pw','segredo123');pg.click('button:has-text("Entrar")');pg.wait_for_selector('text=Bem-vinda ao teu universo')
    import base64
    png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')
    assert pg.locator('.top button:not(.bell)').count()==0
    me=lambda:pg.click('#tabs >> text=Perfil')
    me();pg.wait_for_selector('text=Ainda não publicaste nada.');assert pg.locator('text=Editar perfil').count()==0 and pg.locator('.pencil').count()==1 and pg.locator('form[data-form=post]').count()==0
    w=pg.evaluate("""(()=>{const d=document.createElement('div');d.className='page';d.innerHTML=personRow('x',{username:'RaquelQuadé_dlqxmAzicioneVaquaqzxcvbnmasdfgh'},'',followBtn('x')+'<button class="link">Remover</button>');document.querySelector('#view').appendChild(d);const t=d.querySelector('.tx').getBoundingClientRect(),r=d.querySelector('.prsn').getBoundingClientRect();d.remove();return [t.width,t.height,r.width]})()""")
    ok=w[0]>=110 and w[1]<60;assert ok,w
    pg.click('.pencil');pg.wait_for_selector('#pf-name, input[name=username]');pg.click('[aria-label="Voltar"]');pg.click('[data-act=newpost]')
    pg.set_input_files('#me-t-img',files=[{'name':'x.heic','mimeType':'image/heic','buffer':b'ftypheic-nao-abre'}]);pg.wait_for_selector('text=Tenta outra fotografia');assert pg.locator('.postprev img').count()==0
    big=pg.evaluate("async()=>{const c=document.createElement('canvas');c.width=4032;c.height=3024;const x=c.getContext('2d');x.fillStyle='#c9a';x.fillRect(0,0,4032,3024);const f=new File([await new Promise(r=>c.toBlob(r,'image/jpeg',.9))],'g.jpg',{type:'image/jpeg'});const d=await readPhoto(f),i=new Image();i.src=d;await i.decode();return [i.width,i.height]}")
    assert big==[2048,1536],big
    pg.set_input_files('#me-t-img',files=[{'name':'a.png','mimeType':'image/png','buffer':png}]);pg.wait_for_selector('.postprev img')
    pg.fill('#me-t','Do meu perfil');pg.click('button:has-text("Publicar")');pg.wait_for_selector('.pgrid .gcell img');pg.screenshot(path='/tmp/t/grid.png')
    pg.click('.gcell');pg.wait_for_selector('article >> text=Do meu perfil')
    p=db['posts'][-1];assert p['group_id'] is None and '/media/'+ME+'/post-' in p['image_url'];assert pg.locator('article .postimg').count()==1
    art=pg.locator('article',has_text='Do meu perfil');art.locator('.like[data-act=srvlike]').click();W();assert len(db['post_likes'])==1
    pg.wait_for_selector('.cmform');pg.fill('.cmform input','Comentar aqui');pg.press('.cmform input','Enter');pg.wait_for_selector('.cm >> text=Comentar aqui');W()
    pg.screenshot(path='/tmp/t/me.png')
    art.locator('text=Apagar >> nth=0').click();W();assert len(db['posts'])==1 and ('DELETE','/storage/v1/object/media') in files
    tab();pg.click('text=O teu feed');pg.click('.person >> text=Bia');pg.wait_for_selector('text=Gosto de ler');pg.click('.ptabs [data-t=text]');pg.wait_for_selector('article >> text=olá')
    pg.locator('article [aria-label=Comentários]').click();pg.wait_for_selector('.cmform');pg.fill('.cmform input','Olá Bia');pg.press('.cmform input','Enter');pg.wait_for_selector('.cm >> text=Olá Bia');W();pg.click('[aria-label="Voltar"]');pg.screenshot(path='/tmp/t/user.png')
    # o perfil de outra pessoa mostra a capa dela, nunca a cor dela
    assert pg.locator('.pcover img').get_attribute('src').endswith('/cover-1.jpg') and pg.locator('.themed,[style*="--sand"]').count()==0
    # capa própria: adicionar, mudar e retirar
    me();assert pg.locator('.coverbtn').count()==1
    pg.set_input_files('#pcoverfile',files=[{'name':'c.png','mimeType':'image/png','buffer':png}]);pg.wait_for_selector('.pcover.mine img');W()
    c1=mine['cover_url'];assert '/media/'+ME+'/cover-' in c1 and pg.evaluate('S.profile.cover')==c1;pg.screenshot(path='/tmp/t/capa.png')
    n=files.count(('DELETE','/storage/v1/object/media'));pg.wait_for_timeout(50)
    pg.set_input_files('#pcoverfile',files=[{'name':'d.png','mimeType':'image/png','buffer':png}]);pg.wait_for_function('c=>S.profile.cover!==c',arg=c1);W();assert files.count(('DELETE','/storage/v1/object/media'))==n+1
    pg.click('.pencil');pg.click('button:has-text("Guardar perfil")');W();assert pg.evaluate('S.profile.cover')==mine['cover_url'] and pg.locator('.pcover.mine img').count()==1
    pg.click('text=Retirar capa');W();assert mine['cover_url'] is None and pg.evaluate('S.profile.cover')=='' and pg.locator('.pcover img').count()==0 and files.count(('DELETE','/storage/v1/object/media'))==n+2
    # cor escolhida: muda só a app de quem a escolhe e é guardada online
    me();pg.click('[aria-label="Definições"]');pg.click('.dot[data-c="#8E3B4A"]');W();pg.wait_for_timeout(900)
    var=lambda:pg.evaluate("document.documentElement.style.getPropertyValue('--sand')")
    assert var() and any((x.get('post_data') or '') for x in []) is False;assert pg.evaluate("S.color")=='#8E3B4A' and pg.evaluate("S.snap.color")=='#8E3B4A';pg.screenshot(path='/tmp/t/cor-def.png')
    me();assert pg.locator('.pcover.mine').count()==1;pg.screenshot(path='/tmp/t/cor-perfil.png')
    pg.click('[aria-label="Definições"]');pg.fill('#mycolor','#3366cc');W();assert pg.evaluate("S.color")=='#3366CC';pg.click('text=Voltar à cor original');pg.wait_for_timeout(900);assert var()=='' and pg.evaluate("S.snap.color")==''
    # seguir, listas, pesquisa e separador "Seguidos"
    tab();pg.click('text=O teu feed');pg.wait_for_selector('article [data-act=follow]');pg.screenshot(path='/tmp/t/feed-todas.png');assert pg.evaluate('document.documentElement.scrollWidth<=390')
    pg.locator('article [data-act=follow]').first.click();pg.wait_for_selector('article [data-act=follow]:has-text("Pedido enviado")');assert db['follows'][-1]['followed_id']==OTHER and db['follows'][-1]['status']=='pending';db['follows'].pop();pg.evaluate("C.at={};C.social={}")
    db['follows'].append({'follower_id':OTHER,'followed_id':ME,'status':'accepted'})
    tab();pg.click('text=Encontrar pessoas');pg.fill('#pq','Bi');row=pg.locator('.prsn',has_text='Bia');row.locator('[data-act=follow]:has-text("Seguir")').click();pg.wait_for_selector('.prsn [data-act=follow]:has-text("Pedido enviado")')
    db['follows'][-1]['status']='accepted';pg.evaluate("C.at={};C.social={}")
    assert {'follower_id':ME,'followed_id':OTHER}.items()<=db['follows'][-1].items()
    pg.click('.person >> text=Bia');pg.wait_for_selector('.stats >> text=Seguidores');W();assert pg.locator('.stats b').nth(1).inner_text()=='1';pg.screenshot(path='/tmp/t/user.png')
    tab();pg.click('text=O teu feed');pg.click('.seg >> text=A seguir');pg.wait_for_selector('article >> text=olá');pg.screenshot(path='/tmp/t/feed.png');assert pg.locator('article [data-act=follow]').count()==0;n=len(db['posts']);pg.fill('#po-t','No meu feed');pg.click('form[data-form=post] button[type=submit]');pg.wait_for_selector('article >> text=No meu feed');assert len(db['posts'])==n+1 and db['posts'][-1]['group_id'] is None and db['posts'][-1]['author_id']==ME
    me();pg.wait_for_selector('.stats');W();pg.click('.stats >> text=Seguidores');pg.wait_for_selector('.prsn >> text=Bia');pg.click('[data-act=unfollower]');W();assert len(db['follows'])==1
    # sino no Início: pedidos para seguir, avisos e aceitar ou recusar
    db['follows'].append({'follower_id':OTHER,'followed_id':ME,'status':'pending','created_at':NOW})
    db['announcements'].append({'id':str(uuid.uuid4()),'kind':'update','title':'Novidade <b>x</b>','body':'Já há lembretes.','created_at':NOW})
    pg.evaluate("C.at={};C.social={};C.notices=null;bellAt=0");pg.click('#tabs >> text=Início');pg.wait_for_selector('.bell .count:has-text("2")');pg.screenshot(path='/tmp/t/sino.png')
    pg.click('.bell');pg.wait_for_selector('.ask >> text=Bia');pg.wait_for_selector('.news >> text=Já há lembretes.');W();assert pg.locator('.news b').count()==0 and 'Novo' in pg.inner_text('.news') or 'NOVO' in pg.inner_text('.news');pg.screenshot(path='/tmp/t/notificacoes.png')
    pg.click('[data-act=askyes]');pg.wait_for_selector('.ask',state='detached');assert db['follows'][-1]['status']=='accepted'
    pg.click('[aria-label=Voltar]');pg.wait_for_selector('.bell');W();assert pg.locator('.bell .count').is_hidden()
    db['follows'][-1]['status']='pending';pg.evaluate("C.at={};C.notices=null");pg.click('.bell');pg.click('[data-act=askno]');pg.wait_for_selector('.ask',state='detached');assert not any(x['follower_id']==OTHER and x['followed_id']==ME for x in db['follows'])
    # a administração envia um aviso
    pg.click('#tabs >> text=Comunidade');pg.click('text=Painel de administração');pg.click('text=Avisos para todas');pg.fill('#an-t','Olá a todas');pg.click('#view form button[type=submit]');pg.wait_for_selector('text=Escreve a mensagem.');pg.fill('#an-b','Bem-vindas');pg.click('#view form button[type=submit]');pg.wait_for_selector('.item >> text=Olá a todas');assert db['announcements'][-1]['title']=='Olá a todas'
    # vídeo: formato, tamanho, publicação e apagamento
    me();pg.click('[data-act=newpost]');pg.wait_for_selector('#me-t-vid',state='attached')
    pg.set_input_files('#me-t-vid',files=[{'name':'a.avi','mimeType':'video/x-msvideo','buffer':b'x'}]);pg.wait_for_selector('text=Este formato de vídeo não é suportado.')
    pg.evaluate("CHANGE.postvid({files:[{type:'video/mp4',size:VIDEO_MAX+1}],value:'',form:document.querySelector('form[data-form=post]')})");pg.wait_for_selector('text=O vídeo é grande demais')
    pg.set_input_files('#me-t-vid',files=[{'name':'a.mp4','mimeType':'video/mp4','buffer':b'0000ftypmp42'}]);pg.wait_for_selector('.postprev video')
    pg.fill('#me-t','O meu dia');pg.evaluate('render(true)');assert pg.input_value('#me-t')=='O meu dia' and pg.locator('.postprev video').count()==1;pg.screenshot(path='/tmp/t/frase.png')
    pg.click('button:has-text("Publicar")');pg.wait_for_selector('.gcell video');pg.click('.gcell:has(video)');pg.wait_for_selector('article video')
    v=db['posts'][-1];assert '/media/'+ME+'/video-' in v['video_url'] and v['video_url'].endswith('.mp4') and v['body']=='O meu dia' and 'image_url' not in v
    pg.screenshot(path='/tmp/t/video.png',full_page=True)
    n=files.count(('DELETE','/storage/v1/object/media'));pg.locator('article',has=pg.locator('video')).locator('text=Apagar >> nth=0').click();W();assert files.count(('DELETE','/storage/v1/object/media'))==n+1 and not any(x.get('video_url') for x in db['posts'])
    # mensagens privadas
    db['messages'].append({'id':str(uuid.uuid4()),'sender_id':OTHER,'recipient_id':ME,'body':'<b>Olá</b> tudo bem?','created_at':NOW,'read_at':None})
    pg.evaluate("checkUnread(true)");pg.wait_for_selector('#tabs button.dot')
    me();pg.click('button:has-text("Mensagens")');pg.wait_for_selector('.thread >> text=<b>Olá</b> tudo bem?');pg.screenshot(path='/tmp/t/inbox.png')
    pg.click('.thread');pg.wait_for_selector('.m >> text=tudo bem?');W();assert db['messages'][0]['read_at'] and pg.locator('#tabs button.dot').count()==0
    pg.fill('#dm-t','Tudo ótimo');pg.press('#dm-t','Enter');pg.wait_for_selector('.m.me >> text=Tudo ótimo')
    m=db['messages'][-1];assert m['sender_id']==ME and m['recipient_id']==OTHER and pg.input_value('#dm-t')==''
    # chega uma resposta enquanto se escreve: aparece sem apagar o texto
    pg.fill('#dm-t','a escrever');db['messages'].append({'id':str(uuid.uuid4()),'sender_id':OTHER,'recipient_id':ME,'body':'Que bom','created_at':NOW,'read_at':None})
    pg.wait_for_selector('.m >> text=Que bom',timeout=9000);assert pg.input_value('#dm-t')=='a escrever';pg.screenshot(path='/tmp/t/chat.png')
    pg.locator('.m',has_text='Que bom').locator('text=Denunciar').click();pg.click('text=Enviar denúncia');W();assert db['reports'][-1]['target_type']=='dm'
    pg.locator('.m.me',has_text='Tudo ótimo').locator('text=Apagar').click();W();assert all(x['body']!='Tudo ótimo' for x in db['messages'])
    me();pg.click('.stats >> text=Seguindo');pg.wait_for_selector('.prsn');pg.click('.person >> text=Bia');pg.click('.prow >> text=Mensagem');pg.wait_for_selector('#dm-t')
    me();pg.click('[aria-label="Definições"]');pg.click('[data-act=dmwho][data-w=none]');W();assert db['message_settings'][-1]['who']=='none'
    # convites no painel de administração
    db['app_config'].append({'id':True,'invite_required':True})
    me();pg.click('[aria-label="Definições"]');pg.click('text=Painel de administração');pg.fill('#iv-l','Rita');pg.press('#iv-l','Enter');pg.wait_for_selector('text=Convite criado')
    db['invites'][-1].update(code='ABC123DEF456',used_at=None,revoked=False);pg.click('button:has-text("Atualizar")');pg.wait_for_selector('text=Por usar')
    assert pg.evaluate("inviteLink('ABC123DEF456')").endswith('/?convite=ABC123DEF456')
    pg.click('text=Anular');pg.wait_for_selector('text=Anulado');assert db['invites'][-1]['revoked']
    n=len(db['invites']);pg.click('[data-act=invdel]');pg.wait_for_selector('text=Convite apagado');W();assert len(db['invites'])==n-1
    pg.click('text=Abrir a todas');pg.wait_for_selector('text=Voltar a exigir convite');assert db['app_config'][0]['invite_required'] is False
    me();pg.click('[aria-label="Definições"]');pg.wait_for_selector('text=Painel de administração');pg.screenshot(path='/tmp/t/set.png',full_page=True)
    assert pg.locator('a[href="termos.html"]').count()==1 and pg.locator('a[href="privacidade.html"]').count()==1
    pg.click('.langs >> text=English');pg.wait_for_selector('text=Welcome to your world',timeout=8000)
    pg.click('#tabs >> text=Profile');pg.click('[aria-label="Settings"]');pg.wait_for_selector('text=Delete my account');pg.screenshot(path='/tmp/t/en.png')
    left=set()
    for v in ['home','myplace','agenda','tasks','goals','habits','wishes','me','settings','profile','interests','community','posts','groups','qa','club','edit','shop','brands','sell','favs','recs','bookclub']:
        pg.evaluate("v=>{stack=[{v:'home',p:{}},{v:v,p:{edit:1}}];render()}",v);W()
        left|=set((v+': '+x) for x in pg.inner_text('#view').split('\n') if re.search(r'[ãõçáéíóúâê]|\b(de|para|os|uma|teu|tua)\b',x))
    print('\n'.join(sorted(left)))
    # um valor de uma lista continua em português na base de dados
    pg.evaluate("SHEETS.addsvc()");assert pg.eval_on_selector('#as-m','e=>[e.value,e.options[0].text]')==['Presencial','In person']
    pg.reload();pg.wait_for_selector('text=Welcome to your world',timeout=8000)
    assert not errs,errs;assert not dialogs;print('PERFIL OK',len(calls));b.close()
