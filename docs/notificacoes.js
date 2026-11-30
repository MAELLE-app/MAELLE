'use strict';
/* Notificações: pedidos para seguir, avisos e novidades da MAELLE, mensagens e encomendas.
   Quem pode aceitar um pedido ou publicar um aviso é decidido na base de dados. */
const seenAt=()=>(S.seen&&S.seen[S.auth.uid])||'';
const askCols=k=>k+':profiles!follows_'+k+'_id_fkey(username,avatar_url)';
LOAD.notices=async()=>{const me=S.auth.uid,since=new Date(Date.now()-30*864e5).toISOString();
 const [asks,yes,news,sales]=await Promise.all([
  rest('follows?select=follower_id,created_at,'+askCols('follower')+'&followed_id=eq.'+me+'&status=eq.pending&order=created_at.desc&limit=100'),
  rest('follows?select=followed_id,accepted_at,'+askCols('followed')+'&follower_id=eq.'+me+'&status=eq.accepted&accepted_at=gte.'+since+'&order=accepted_at.desc&limit=30'),
  rest('announcements?select=id,kind,title,body,created_at&order=created_at.desc&limit=30'),
  rest('orders?select=id&seller_id=eq.'+me+'&status=eq.pending&limit=100')]);
 return {asks:asks,yes:yes,news:news,sales:sales.length}};
const newer=(t,s)=>!!t&&(!s||Date.parse(t)>Date.parse(s));
/* o que ainda pede atenção: pedidos e encomendas por responder, mensagens por ler e novidades não vistas */
function bellCount(){const n=C.notices;if(!n)return C.unread||0;const s=seenAt();
 return n.asks.length+n.sales+(C.unread||0)+n.news.filter(a=>newer(a.created_at,s)).length+n.yes.filter(f=>newer(f.accepted_at,s)).length}
function bellBtn(){checkOwner();if(!online())return '';const n=bellCount();
 return `<button class="icon-btn bell" data-act="go" data-v="notices" aria-label="Notificações">${ic(P.bell)}<b class="count" data-bell data-nt ${n?'':'hidden'}>${n>99?'99+':n||''}</b></button>`}
{const o=paintBadge;paintBadge=function(){o();const n=online()?bellCount():0;document.querySelectorAll('[data-bell]').forEach(e=>{e.textContent=n>99?'99+':n||'';e.hidden=!n})}}
let bellAt=0;
async function checkBell(force){
 checkOwner();if(!online()||(!force&&Date.now()-bellAt<20000))return;bellAt=Date.now();const mine=C;
 checkUnread(force);
 try{const d=await LOAD.notices();if(mine!==C)return;C.notices=d;paintBadge()}catch(e){console.warn(e.message)}
}
{const o=V.home;V.home={tab:o.tab,html:o.html,after:p=>{if(o.after)o.after(p);if(online())checkBell()}}}
setInterval(()=>{if(!document.hidden&&cur().v==='home')checkBell()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&online())checkBell()});

/* ---------- ecrã ---------- */
const newsKind={notice:'Aviso',update:'Novidade'};
let lastSeen=null; /* para marcar como «Novo» o que ainda não tinha sido visto ao entrar */
const newTag=t=>newer(t,lastSeen)?'<span class="tg rose">Novo</span> ':'';
V.notices={tab:'home',html:()=>{checkOwner();if(!online())return needsLogin('Notificações');
 const n=C.notices;if(!n)return `<div class="page">${head('Notificações','')}${waiting('notices')}</div>`;
 if(lastSeen===null)lastSeen=seenAt();
 const asks=n.asks.filter(a=>!blockedId(a.follower_id)).map(a=>`<div class="card ask">${personRow(a.follower_id,a.follower,'',' ')}<p class="meta">Quer seguir-te</p><div class="orow"><button class="btn small" data-act="askyes" data-id="${esc(a.follower_id)}">Aceitar</button><button class="btn small ghost" data-act="askno" data-id="${esc(a.follower_id)}">Recusar</button></div></div>`).join('');
 const todo=(C.unread?menu('chat','Mensagens',`<span>Por ler:</span> <b data-nt>${C.unread}</b>`,'data-act="go" data-v="inbox"',1):'')+(n.sales?menu('bag','Encomendas',`<b data-nt>${n.sales}</b> <span>por responder</span>`,'data-act="go" data-v="orders"',1):'');
 const yes=n.yes.filter(f=>!blockedId(f.followed_id)).map(f=>`<div class="card">${newTag(f.accepted_at)}${personRow(f.followed_id,f.followed,'',' ')}<p class="meta">Aceitou o teu pedido</p></div>`).join('');
 const news=n.news.map(a=>`<div class="card cream news">${newTag(a.created_at)}<span class="tg">${newsKind[a.kind]}</span><h3 class="h3" data-nt>${esc(a.title)}</h3><p class="p14" data-nt style="white-space:pre-wrap">${esc(a.body)}</p><span class="meta" data-nt>${dayOf(a.created_at)}</span></div>`).join('');
 return `<div class="page">${head('Notificações','')}<button class="btn small ghost" data-act="retry" data-k="notices" style="margin-bottom:6px">Atualizar</button>
 ${asks?`<h2 class="sec s">PEDIDOS PARA TE SEGUIR</h2>${asks}`:''}${todo?`<h2 class="sec s">PARA RESPONDER</h2>${todo}`:''}${yes?`<h2 class="sec s">PESSOAS</h2>${yes}`:''}${news?`<h2 class="sec s">DA MAELLE</h2>${news}`:''}
 ${asks||todo||yes||news?'':'<div class="empty">Ainda não tens notificações.</div>'}</div>`},
 after:()=>{if(!online())return;checkUnread();load('blocks');load('social:'+S.auth.uid);load('notices').then(()=>{
  if(C.notices&&cur().v==='notices'){if(lastSeen===null)lastSeen=seenAt();S.seen=S.seen||{};S.seen[S.auth.uid]=new Date().toISOString();save();paintBadge()}})}};
/* ao sair do ecrã, o «Novo» deixa de se aplicar */
{const o=go;go=function(v,p){if(v==='notices')lastSeen=null;o(v,p)}}
ACT.askyes=d=>act(()=>patch('follows?follower_id=eq.'+d.id+'&followed_id=eq.'+S.auth.uid,{status:'accepted'}),'Pedido aceite',['notices','social:'+S.auth.uid]);
ACT.askno=d=>act(()=>remove('follows?follower_id=eq.'+d.id+'&followed_id=eq.'+S.auth.uid),'Pedido recusado',['notices','social:'+S.auth.uid]);

/* ---------- a administração escreve avisos para todas as pessoas ---------- */
V.announce={tab:'community',html:()=>{checkOwner();if(!iAmAdmin())return `<div class="page">${head('Avisos','')}<div class="empty">Esta área é só para a equipa.</div></div>`;
 const n=C.notices;
 return `<div class="page">${head('Avisos para todas','Aparecem no sino de cada pessoa com conta.')}<form data-form="announce" class="stack" novalidate><select class="field" name="kind" aria-label="Tipo"><option value="notice">Aviso</option><option value="update">Novidade</option></select><input class="field" id="an-t" name="t" maxlength="80" placeholder="Título" aria-label="Título"><textarea class="field" id="an-b" name="b" maxlength="1000" placeholder="Mensagem" aria-label="Mensagem" style="min-height:120px"></textarea><p class="err" role="alert"></p><button class="btn" type="submit">Enviar a todas</button></form>
 <h2 class="sec s">ENVIADOS</h2>${n?(n.news.map(a=>`<div class="item"><span class="tx"><span data-nt>${esc(a.title)}</span><small><span>${newsKind[a.kind]}</span> <span data-nt>· ${dayOf(a.created_at)}</span></small></span><button class="mini" data-act="sheet" data-s="rmnews" data-id="${a.id}">Apagar</button></div>`).join('')||'<div class="empty">Ainda não enviaste avisos.</div>'):waiting('notices')}</div>`},
 after:()=>{if(iAmAdmin())load('notices')}};
FORM.announce=(fd,f)=>{const t=fd.get('t').trim(),b=fd.get('b').trim();if(t.length<3)return ferr(f,'Escreve um título.');if(!b)return ferr(f,'Escreve a mensagem.');
 act(()=>add('announcements',{kind:fd.get('kind'),title:t,body:b}),'Aviso enviado',['notices']).then(ok=>{if(ok!==false){const el=$('#an-t');if(el){el.value='';$('#an-b').value=''}}})};
SHEETS.rmnews=d=>sheet(`<h2 class="h2">Apagar este aviso?</h2><p class="sub">Deixa de aparecer a todas as pessoas.</p><div class="stack"><button class="btn" data-act="rmnews" data-id="${esc(d.id)}">Apagar</button><button class="btn ghost" data-act="close">Cancelar</button></div>`);
ACT.rmnews=d=>act(()=>remove('announcements?id=eq.'+d.id),'Apagado',['notices']);
{const o=V.admin;V.admin={tab:o.tab,after:o.after,html:p=>o.html(p).replace(/<button class="menu feat" data-act="go" data-v="sellers">/,m=>menu('bell','Avisos para todas','Escreve avisos e novidades','data-act="go" data-v="announce"',1)+m)}}
