'use strict';
/* Indicações de filmes: cada pessoa partilha o nome e onde ver, e há conversa em cada filme */
P.film='<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>';
LOAD.movies=()=>rest('movies?select=id,user_id,title,platform,status,created_at,author:profiles!movies_user_id_fkey(username,avatar_url),movie_comments(id,body,created_at,author_id,'+AUTHOR('movie_comments')+')&order=created_at.desc&limit=200');
const filmComments=m=>(m.movie_comments||[]).slice().sort(byDate);
const filmCard=m=>{const n=filmComments(m).length;return `<button class="menu" data-act="go" data-v="movie" data-id="${esc(m.id)}"><span class="ic">${ic(P.film,22)}</span><span class="tx"><span class="t" data-nt>${esc(m.title)}</span><span class="p"><span>Onde ver:</span> <span data-nt>${esc(m.platform)}</span></span><span class="p">${m.user_id===S.auth.uid?'<span>Indicação tua</span>':`<span data-nt>${esc(who(m))}</span>`} · ${ic(P.chat,12)} ${n}</span>${m.status==='hidden'?'<span class="tg rose">Oculta pela equipa</span>':''}</span><span class="ch">${ic(P.next,18)}</span></button>`};
const FILM_SUB='Partilha filmes e conversa sobre eles.';
V.digital={tab:'club',html:()=>{
 const top=head('Filmes',FILM_SUB)+banner('digital');
 if(!online())return `<div class="page">${top}<div class="empty">Entra na tua conta para veres e partilhares filmes.<br><button class="link" data-act="go" data-v="login">Entrar</button></div></div>`;
 checkOwner();const l=C.movies;
 return `<div class="page">${top}<button class="btn" data-act="sheet" data-s="movie" style="margin-bottom:16px">${ic(P.plus,18)} Indicar um filme</button>${l?(l.map(filmCard).join('')||'<div class="empty">Ainda não há filmes. Sê a primeira a indicar um.</div>'):waiting('movies')}</div>`},
 after:()=>{if(online()){load('movies');load('blocks')}}};
V.movie={tab:'club',html:p=>{
 if(!online())return V.digital.html({});
 checkOwner();const m=C.movies&&C.movies.find(x=>x.id===p.id);
 if(!m)return `<div class="page">${head('Filme','')}${C.movies?'<div class="empty">Esta indicação já não está disponível.</div>':waiting('movies')}</div>`;
 const me=S.auth.uid,mine=m.user_id===me,name=who(m),l=filmComments(m);
 return `<div class="page chat">${head(`<span data-nt>${esc(m.title)}</span>`,'')}<div class="card"><span class="meta">Onde ver</span><p class="h3" style="margin:6px 0 10px" data-nt>${esc(m.platform)}</p><div class="row-between"><span class="p14">${person(m.user_id,`<b data-nt>${esc(name)}</b>`)} · ${ago(m.created_at)}</span></div><div class="acts" style="flex-wrap:wrap">${mine||isStaff()?`<button class="mini" data-act="sheet" data-s="rmmovie" data-id="${esc(m.id)}">Apagar</button>`:''}${mine?'':mod('movie',m.id,m.user_id,name)}</div></div>
 <h2 class="sec s">CONVERSA</h2><div class="msgs">${l.length?l.map(c=>{const own=c.author_id===me;return `<div class="m ${own?'me':''}"><b data-nt>${esc(who(c))}</b><span data-nt>${esc(c.body)}</span>${own||isStaff()?`<button class="mini" data-act="filmmsgdel" data-id="${esc(c.id)}">Apagar</button>`:''}${own?'':mod('movie_comment',c.id,c.author_id,who(c))}</div>`}).join(''):'<div class="empty">Ainda ninguém escreveu aqui. Começa tu.</div>'}</div>
 <form class="cmform" data-form="filmmsg" data-id="${esc(m.id)}"><input class="field" id="fm-t" name="t" placeholder="Escreve uma mensagem" maxlength="300" aria-label="Mensagem" autocomplete="off"><button class="btn" type="submit" aria-label="Enviar mensagem">${ic(P.send,18)}</button></form></div>`},
 after:()=>{if(online()){load('movies');load('blocks')}}};
SHEETS.movie=()=>sheet(`<h2 class="h2">Indicar um filme</h2><form data-form="movie" class="stack" novalidate><input class="field" id="fi-t" name="t" placeholder="Nome do filme" maxlength="120" aria-label="Nome do filme" autocomplete="off"><input class="field" id="fi-p" name="p" placeholder="Onde ver (Netflix, cinema…)" maxlength="60" aria-label="Onde ver" autocomplete="off"><p class="err" role="alert"></p><button class="btn" type="submit">Publicar</button></form>`);
FORM.movie=(fd,f)=>{const t=fd.get('t').trim(),p=fd.get('p').trim();if(!t)return ferr(f,'Escreve o nome do filme.');if(!p)return ferr(f,'Escreve onde se pode ver.');
 act(()=>add('movies',{user_id:S.auth.uid,title:t,platform:p}),'Publicado',['movies'])};
FORM.filmmsg=(fd,f)=>{const t=fd.get('t').trim();if(t)send(f,()=>add('movie_comments',{movie_id:f.dataset.id,author_id:S.auth.uid,body:t}),'',['movies'])};
ACT.filmmsgdel=d=>act(()=>remove('movie_comments?id=eq.'+d.id),'Apagado',['movies']);
SHEETS.rmmovie=d=>sheet(`<h2 class="h2">Apagar este filme?</h2><p class="sub">A indicação e a conversa deixam de aparecer.</p><div class="stack"><button class="btn" data-act="rmmovie" data-id="${esc(d.id)}">Apagar</button><button class="btn ghost" data-act="close">Cancelar</button></div>`);
ACT.rmmovie=d=>act(()=>remove('movies?id=eq.'+d.id),'Apagado',['movies']).then(ok=>{if(ok&&cur().v==='movie')back()});
