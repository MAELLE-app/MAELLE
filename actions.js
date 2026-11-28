'use strict';
const num=s=>{const n=parseFloat(String(s).replace(',','.'));return isNaN(n)?NaN:n};
const reportBtn=(kind,who)=>`<button class="link" data-act="sheet" data-s="report" data-kind="${kind}" data-who="${esc(who)}">Denunciar este anúncio</button>`;
const SHEETS={
 age(){sheet(`<h2 class="h2">Só para maiores de 18</h2><p class="sub">A MAELLE é um espaço para maiores de 18 anos. Confirma a tua idade para explorar.</p><form data-form="age" class="stack" novalidate><label class="agree"><input type="checkbox" name="ok" id="age-ok"><span>Tenho 18 anos ou mais.</span></label><p class="err" role="alert"></p><button class="btn" type="submit">Entrar</button><button class="btn ghost" type="button" data-act="close">Cancelar</button></form>`)},
 forgot(){sheet(`<h2 class="h2">Nova palavra-passe</h2><p class="sub">Enviamos-te um e-mail com uma ligação para escolheres uma nova.</p><form data-form="forgot" class="stack" novalidate><input class="field" id="fg-email" name="email" type="email" placeholder="O teu e-mail" aria-label="O teu e-mail"><p class="err" role="alert"></p><button class="btn" type="submit">Enviar e-mail</button></form>`)},
 newpw(){sheet(`<h2 class="h2">Escolhe a nova palavra-passe</h2><form data-form="newpw" class="stack mt" novalidate><input class="field" id="np-pw" name="pw" type="password" placeholder="Nova palavra-passe" aria-label="Nova palavra-passe" autocomplete="new-password"><p class="err" role="alert"></p><button class="btn" type="submit">Guardar</button></form>`)},
 delaccount(){sheet(`<h2 class="h2">Apagar a conta?</h2><p class="sub">A tua conta, perfil, listas e fotos são apagados. Não é possível desfazer.</p><form data-form="delaccount" class="stack" novalidate><p class="err" role="alert"></p><button class="btn" type="submit">Apagar a minha conta</button><button class="btn ghost" type="button" data-act="close">Cancelar</button></form>`)},
 wipe(){sheet(`<h2 class="h2">Apagar tudo?</h2><p class="sub">Vamos apagar a conta, o perfil, as listas, os moodboards e as publicações guardadas neste dispositivo. Não é possível desfazer.</p><div class="stack"><button class="btn" data-act="wipe">Apagar tudo</button><button class="btn ghost" data-act="close">Cancelar</button></div>`)},
 event(){sheet(`<h2 class="h2">Novo evento</h2><form data-form="event" class="stack mt" novalidate><input class="field" id="ev-t" name="t" placeholder="Título" maxlength="80" aria-label="Título"><input class="field" id="ev-d" name="date" type="date" value="${AG.sel}" aria-label="Data"><input class="field" id="ev-h" name="time" type="time" aria-label="Hora (opcional)"><input class="field" id="ev-n" name="note" placeholder="Nota (opcional)" maxlength="120" aria-label="Nota"><p class="err" role="alert"></p><button class="btn" type="submit">Guardar evento</button></form>`)},
 goal(){sheet(`<h2 class="h2">Novo objetivo</h2><form data-form="goal" class="stack mt" novalidate><input class="field" id="go-t" name="t" placeholder="O que queres conquistar?" maxlength="90" aria-label="Objetivo"><label class="lbl" for="gd">Data (opcional)</label><input class="field" id="gd" name="date" type="date"><p class="err" role="alert"></p><button class="btn" type="submit">Guardar objetivo</button></form>`)},
 habit(){sheet(`<h2 class="h2">Novo hábito</h2><form data-form="habit" class="stack mt" novalidate><input class="field" id="hb-t" name="t" placeholder="Ex.: Alongar de manhã" maxlength="60" aria-label="Hábito"><p class="err" role="alert"></p><button class="btn" type="submit">Guardar hábito</button></form>`)},
 board(){sheet(`<h2 class="h2">Novo moodboard</h2><form data-form="board" class="stack mt" novalidate><input class="field" id="bd-n" name="name" placeholder="Nome (ex.: Verão em Lisboa)" maxlength="40" aria-label="Nome do moodboard"><span class="lbl">Paleta</span>${PALETTES.map((p,i)=>`<label class="pal"><input type="radio" name="pal" value="${i}" ${i===0?'checked':''} style="accent-color:var(--ink)"><span>${p.n}</span><span class="sw-row">${p.c.map(c=>`<i style="background:${c}"></i>`).join('')}</span></label>`).join('')}<p class="err" role="alert"></p><button class="btn" type="submit">Criar moodboard</button></form>`)},
 boardnote(d){sheet(`<h2 class="h2">Nova nota</h2><form data-form="boardnote" data-id="${d.id}" class="stack mt" novalidate><textarea class="field" id="bn-t" name="t" placeholder="Uma ideia, uma frase, uma lista" maxlength="200" aria-label="Nota"></textarea><p class="err" role="alert"></p><button class="btn" type="submit">Adicionar</button></form>`)},
 delboard(d){sheet(`<h2 class="h2">Apagar moodboard?</h2><p class="sub">As fotos e notas deste moodboard serão apagadas.</p><div class="stack"><button class="btn" data-act="delboard" data-id="${d.id}">Apagar</button><button class="btn ghost" data-act="close">Cancelar</button></div>`)},
 addprod(){tmpImg=null;sheet(`<h2 class="h2">Vender um produto</h2><p class="sub">Mostra o teu produto na loja da MAELLE.</p><form data-form="addprod" class="stack" novalidate><label class="pimg" for="pimgin" id="pimgprev" style="cursor:pointer;background:var(--cream);color:var(--muted);font:500 12px var(--sans);letter-spacing:.12em;text-transform:uppercase;gap:6px;align-content:center;justify-items:center;margin:0">${ic(P.cam,22)}<span>Adicionar foto</span></label><input type="file" id="pimgin" accept="image/*" hidden data-change="tmpimg"><input class="field" id="ap-n" name="n" placeholder="Nome do produto" maxlength="60" aria-label="Nome do produto"><input class="field" id="ap-b" name="bn" placeholder="Marca (opcional)" maxlength="40" aria-label="Marca"><input class="field" id="ap-p" name="price" placeholder="Preço em €" inputmode="decimal" aria-label="Preço em euros"><select class="field" id="ap-c" name="c" aria-label="Categoria">${PCATS.map(k=>`<option value="${k}">${TOPICS[k].label}</option>`).join('')}</select><textarea class="field" id="ap-d" name="d" placeholder="Descrição" maxlength="200" aria-label="Descrição" style="min-height:84px"></textarea><input class="field" id="ap-l" name="link" placeholder="Link da loja (opcional)" inputmode="url" autocapitalize="off" aria-label="Link da loja"><p class="note" style="margin:0">Só podes vender produtos legais e teus para vender.</p><p class="err" role="alert"></p><button class="btn" type="submit">Publicar produto</button></form>`)},
 addsvc(){tmpImg=null;sheet(`<h2 class="h2">Oferecer um serviço</h2><p class="sub">Maquilhagem, fotografia, aulas, design e muito mais.</p><form data-form="addsvc" class="stack" novalidate><label class="pimg" for="pimgin" id="pimgprev" style="cursor:pointer;background:var(--cream);color:var(--muted);font:500 12px var(--sans);letter-spacing:.12em;text-transform:uppercase;gap:6px;align-content:center;justify-items:center;margin:0">${ic(P.cam,22)}<span>Adicionar foto (opcional)</span></label><input type="file" id="pimgin" accept="image/*" hidden data-change="tmpimg"><input class="field" id="as-n" name="n" placeholder="Nome do serviço" maxlength="60" aria-label="Nome do serviço"><select class="field" id="as-c" name="c" aria-label="Categoria">${SVC_CATS.map(k=>`<option>${k}</option>`).join('')}</select><select class="field" id="as-m" name="mode" aria-label="Modalidade"><option>Presencial</option><option>Online</option><option>Presencial e online</option></select><input class="field" id="as-city" name="city" placeholder="Cidade (se for presencial)" maxlength="40" aria-label="Cidade"><input class="field" id="as-p" name="price" placeholder="Preço desde, em €" inputmode="decimal" aria-label="Preço desde, em euros"><textarea class="field" id="as-d" name="d" placeholder="O que inclui o serviço?" maxlength="240" aria-label="Descrição" style="min-height:96px"></textarea><input class="field" id="as-ct" name="contact" placeholder="Contacto: e-mail, telefone ou link" maxlength="120" aria-label="Contacto"><p class="note" style="margin:0">Só podes oferecer serviços legais. O contacto fica visível para quem abrir o anúncio.</p><p class="err" role="alert"></p><button class="btn" type="submit">Publicar serviço</button></form>`)},
 addsale(){sheet(`<h2 class="h2">Vender um livro</h2><form data-form="addsale" class="stack mt" novalidate><input class="field" id="bs-t" name="t" placeholder="Título" maxlength="80" aria-label="Título"><input class="field" id="bs-a" name="a" placeholder="Autora ou autor" maxlength="60" aria-label="Autora ou autor"><input class="field" id="bs-p" name="price" placeholder="Preço em €" inputmode="decimal" aria-label="Preço em euros"><select class="field" id="bs-c" name="cond" aria-label="Estado">${BOOK_CONDS.map(c=>`<option>${c}</option>`).join('')}</select><input class="field" id="bs-city" name="city" placeholder="Cidade (opcional)" maxlength="40" aria-label="Cidade"><input class="field" id="bs-ct" name="contact" placeholder="Contacto: e-mail, telefone ou link" maxlength="120" aria-label="Contacto"><p class="err" role="alert"></p><button class="btn" type="submit">Publicar anúncio</button></form>`)},
 suggest(d){const b=d&&d.id?allBooks().find(x=>String(x.id)===d.id):null,v=(x,def)=>b&&x!==def?esc(x):'';sheet(`<h2 class="h2">${b?'Editar indicação':'Indicar um livro'}</h2>${b?'':'<p class="sub">Partilha um livro de que gostaste com o clube.</p>'}<form data-form="suggest" data-id="${b?esc(b.id):''}" class="stack${b?' mt':''}" novalidate><input class="field" id="sg-t" name="t" placeholder="Título" maxlength="80" aria-label="Título" value="${b?esc(b.t):''}"><input class="field" id="sg-a" name="a" placeholder="Autora ou autor" maxlength="60" aria-label="Autora ou autor" value="${v(b&&b.a,'Autor por indicar')}"><textarea class="field" id="sg-d" name="d" placeholder="Porque o recomendas?" maxlength="200" aria-label="Porque o recomendas" style="min-height:90px">${v(b&&b.d,'Indicado por ti.')}</textarea><p class="err" role="alert"></p><button class="btn" type="submit">${b?'Guardar':'Indicar livro'}</button></form>`)},
 rmbook(d){sheet(`<h2 class="h2">Apagar esta indicação?</h2><p class="sub">O livro sai das indicações do clube.</p><div class="stack"><button class="btn" data-act="rmbook" data-id="${esc(d.id)}">Apagar</button><button class="btn ghost" data-act="close">Cancelar</button></div>`)},
 newroom(){sheet(`<h2 class="h2">Começar uma conversa</h2><p class="sub">Escolhe um tema ou um livro e escreve a primeira mensagem.</p><form data-form="newroom" class="stack" novalidate><input class="field" id="nr-n" name="n" placeholder="Tema ou livro" maxlength="60" aria-label="Tema ou livro"><textarea class="field" id="nr-t" name="t" placeholder="A tua primeira mensagem" maxlength="300" aria-label="Primeira mensagem" style="min-height:90px"></textarea><p class="err" role="alert"></p><button class="btn" type="submit">Começar</button></form>`)},
 newgroup(){sheet(`<h2 class="h2">Criar um grupo</h2><p class="sub">Reúne pessoas com os teus interesses. Serás a administradora.</p><form data-form="newgroup" class="stack" novalidate><input class="field" id="ng-n" name="n" placeholder="Nome do grupo" maxlength="40" aria-label="Nome do grupo"><textarea class="field" id="ng-d" name="d" placeholder="Do que se fala neste grupo?" maxlength="140" aria-label="Descrição do grupo" style="min-height:84px"></textarea><select class="field" id="ng-k" name="k" aria-label="Tema">${Object.keys(TOPICS).map(k=>`<option value="${k}">${TOPICS[k].label}</option>`).join('')}</select><textarea class="field" id="ng-r" name="rules" placeholder="Regras do grupo (opcional)" maxlength="240" aria-label="Regras do grupo" style="min-height:84px"></textarea><label class="agree"><input type="checkbox" name="ok" id="ng-ok"><span>Vou garantir um espaço respeitoso, só para maiores de 18 anos.</span></label><p class="err" role="alert"></p><button class="btn" type="submit">Criar grupo</button></form>`)},
 delgroup(d){sheet(`<h2 class="h2">Eliminar o grupo?</h2><p class="sub">O grupo e as suas publicações deixam de existir.</p><div class="stack"><button class="btn" data-act="delgroup" data-id="${d.id}">Eliminar</button><button class="btn ghost" data-act="close">Cancelar</button></div>`)},
 invite(){const msg='Olá! Estou a lançar a MAELLE, uma app para mulheres com agenda, ideias e uma loja de marcas selecionadas. Gostava de convidar a tua marca para fazer parte da loja. Se tiveres interesse, responde-me e envio mais detalhes.';sheet(`<h2 class="h2">Convidar uma marca</h2><p class="sub">Copia esta mensagem e envia por e-mail ou mensagem.</p><textarea class="field" id="invmsg" readonly aria-label="Mensagem de convite" style="min-height:160px">${esc(msg)}</textarea><div class="stack mt"><button class="btn" data-act="copyinv">Copiar mensagem</button></div>`)},
 product(d){const p=findItem(d.id);if(!p)return closeSheet();const fav=S.favs.includes(p.id),w=S.wishes.some(x=>x.src===p.id);sheet(`<div class="pimg" style="background:${grad(p.c)}">${itemPic(p)}</div><p class="eyebrow">${esc(brandName(p))}</p><h2 class="h2">${esc(p.n)}</h2><p class="price">${eur(p.p)}</p><p class="sub">${esc(p.d)}</p><div class="stack"><button class="btn" data-act="fav" data-id="${p.id}" data-sheet="1">${fav?'Remover dos favoritos':'Guardar nos favoritos'}</button><button class="btn ghost" data-act="wishprod" data-id="${p.id}">${w?'Já está na lista de desejos':'Adicionar à lista de desejos'}</button>${p.link?`<a class="btn ghost" href="${esc(p.link)}" target="_blank" rel="noopener">Ver na loja da marca</a>`:''}${p.mine?`<button class="btn ghost" data-act="delmine" data-k="prod" data-id="${p.id}">Apagar produto</button>`:''}</div><p class="note c">${p.mine?'Produto adicionado por ti.':'Produto de exemplo. A compra online liga-se numa próxima fase.'}</p>`)},
 service(d){const s=findItem(d.id);if(!s)return closeSheet();const fav=S.favs.includes(s.id);sheet(`<div class="pimg" style="background:${grad('moda')}">${itemPic(s)}</div><p class="eyebrow">${esc(s.by)}</p><h2 class="h2">${esc(s.n)}</h2><div><span class="tg">${esc(s.c)}</span><span class="tg">${esc(s.mode)}${s.city?' · '+esc(s.city):''}</span></div><p class="price">Desde ${eur(s.p)}</p><p class="sub">${esc(s.d)}</p><div class="stack">${contactHTML(s.contact)}<button class="btn" data-act="fav" data-id="${s.id}" data-sheet="1">${fav?'Remover dos favoritos':'Guardar nos favoritos'}</button>${s.mine?`<button class="btn ghost" data-act="delmine" data-k="svc" data-id="${s.id}">Apagar serviço</button>`:`<div class="c">${reportBtn('serviço',s.by)}</div>`}</div><p class="note c">${s.mine?'Serviço oferecido por ti.':'Serviço de exemplo. A reserva e o pagamento na app ligam-se numa próxima fase.'}</p>`)},
 sale(d){const x=S.sales.find(y=>y.id===d.id);if(!x)return closeSheet();sheet(`<div class="bigcv">${bookCover(x.t,x.a)}</div><p class="eyebrow">${esc(x.a)}</p><h2 class="h2">${esc(x.t)}</h2><div><span class="tg">${esc(x.cond)}</span>${x.city?`<span class="tg">${esc(x.city)}</span>`:''}<span class="tg">Vendido por ${esc(x.mine?'ti':x.by)}</span></div><p class="price">${eur(x.p)}</p><div class="stack">${contactHTML(x.contact)}${x.mine?`<button class="btn ghost" data-act="delmine" data-k="sale" data-id="${x.id}">Apagar anúncio</button>`:`<div class="c">${reportBtn('anúncio de livro',x.by)}</div>`}</div>`)},
 report(d){sheet(`<h2 class="h2">Denunciar</h2><p class="sub">Diz-nos o que aconteceu com ${esc(d.who)}. A equipa MAELLE analisa cada denúncia.</p><form data-form="report" data-kind="${esc(d.kind)}" data-who="${esc(d.who)}" class="stack" novalidate>${REPORT_REASONS.map((r,i)=>`<label class="agree" style="background:var(--white);border-radius:18px;padding:12px 14px;align-items:center"><input type="radio" name="r" value="${esc(r)}" ${i===0?'checked':''}><span style="color:var(--ink);font-size:14px">${r}</span></label>`).join('')}<p class="err" role="alert"></p><button class="btn" type="submit">Enviar denúncia</button><button class="btn ghost" type="button" data-act="close">Cancelar</button></form>`)},
 block(d){sheet(`<h2 class="h2">Bloquear ${esc(d.who)}?</h2><p class="sub">Deixas de ver as publicações, comentários e mensagens desta utilizadora. Podes desbloquear no teu perfil.</p><div class="stack"><button class="btn" data-act="doblock" data-who="${esc(d.who)}">Bloquear</button><button class="btn ghost" data-act="close">Cancelar</button></div>`)}
};
let ACT_BUSY=false;
const ACT={
 ptab:d=>{PTABS[d.sc]=d.t;render(true)},
 newpost:()=>{newPost=!newPost;if(!newPost)clearDraft();render(true)},
 draftclear:(d,el)=>{const box=el.closest('.postprev'),sc=draft.sc,t=draft.t;clearDraft();draft.sc=sc;draft.t=t;box.innerHTML=''},
 go:d=>go(d.v,Object.assign({},d)),
 back:()=>back(), tab:d=>tab(d.v), close:()=>closeSheet(),
 bg:(d,t,e)=>{if(e.target===t)closeSheet()},
 sheet:d=>SHEETS[d.s](d),
 lang:d=>setLang(d.l),
 logout:()=>{if(online())return signOut();S.session=false;save();stack=[{v:'welcome',p:{}}];render()},
 wipe:()=>{try{localStorage.removeItem(KEY)}catch(e){}const keepBlock=S.blocked18;S=D();S.blocked18=keepBlock;seed();closeSheet();stack=[{v:'welcome',p:{}}];render()},
 int:d=>{const i=S.interests.indexOf(d.k);if(i>=0)S.interests.splice(i,1);else S.interests.push(d.k);save();render(true)},
 intdone:d=>{if(!S.interests.length)return;S.onboarded=true;save();if(d.edit){back();toast('Interesses guardados')}else{stack=[{v:'home',p:{}}];render()}},
 saveidea:d=>{const i=S.saved.indexOf(d.id);if(i>=0)S.saved.splice(i,1);else S.saved.push(d.id);commit(i>=0?'Removida das coleções':'Guardada em Coleções')},
 del:d=>{S[d.l]=S[d.l].filter(x=>x.id!==d.id);commit()},
 toggle:d=>{const x=S[d.l].find(i=>i.id===d.id);if(x){x[d.f]=!x[d.f];commit()}},
 agsel:d=>{AG.sel=d.d;render(true)},
 agm:d=>{AG.m+=Number(d.d);if(AG.m<0){AG.m=11;AG.y--}if(AG.m>11){AG.m=0;AG.y++}render(true)},
 tf:d=>{TF=d.f;render(true)},
 cleardone:()=>{S.tasks=S.tasks.filter(t=>!t.done);commit('Tarefas concluídas limpas')},
 hab:d=>{const h=S.habits.find(x=>x.id===d.id),i=h.days.indexOf(d.d);if(i>=0)h.days.splice(i,1);else h.days.push(d.d);commit()},
 bo:d=>{BO=BO===d.k?'':d.k;render(true)},
 skin:d=>{const sk=skinToday(),a=sk[d.w],i=a.indexOf(Number(d.i));if(i>=0)a.splice(i,1);else a.push(Number(d.i));commit()},
 hairwash:()=>{S.hair=today();commit('Registado')},
 chjoin:d=>{S.ch[d.id+'-'+monthKey()]={joined:true,days:[]};commit('Desafio iniciado')},
 chleave:d=>{delete S.ch[d.id+'-'+monthKey()];commit()},
 chday:d=>{const st=S.ch[d.id+'-'+monthKey()],i=st.days.indexOf(today());if(i>=0)st.days.splice(i,1);else st.days.push(today());commit(i>=0?'':'Mais um dia conquistado')},
 breath:()=>{if(bt){breathStop();setBreath('idle');return}let n=0;const step=()=>{if(n>=12){breathStop();setBreath('done');return}setBreath(n%2===0?'in':'out');n++;bt=setTimeout(step,4000)};step()},
 remind:d=>{const e=CLUB_EVENTS.find(x=>x.id===d.id),id='club-'+e.id,i=S.events.findIndex(x=>x.id===id);if(i>=0){S.events.splice(i,1);commit('Removido da agenda')}else{const dt=new Date();dt.setDate(dt.getDate()+e.off);S.events.push({id:id,t:e.t,date:iso(dt),time:e.time,note:'The Club'});commit('Adicionado à agenda')}},
 like:d=>{S.likes[d.k]=!S.likes[d.k];commit()},
 postdel:d=>{const a=postsOf(d.sc),i=a.findIndex(p=>p.id===d.id);if(i>=0)a.splice(i,1);commit('Publicação apagada')},
 msgdel:d=>{S.rooms[d.r]=(S.rooms[d.r]||[]).filter(m=>m.id!==d.id);commit()},
 group:d=>{S.groups[d.id]=!S.groups[d.id];commit(S.groups[d.id]?'Bem-vinda ao grupo':'Saíste do grupo')},
 delgroup:d=>{S.mygroups=S.mygroups.filter(g=>g.id!==d.id);delete S.groups[d.id];delete S.gposts[d.id];closeSheet();stack=stack.filter(s=>!(s.v==='group'&&s.p&&s.p.id===d.id));if(!stack.length)stack=[{v:'groups',p:{}}];commit('Grupo eliminado')},
 doblock:d=>{if(S.blocked.indexOf(d.who)<0)S.blocked.push(d.who);closeSheet();commit(d.who+' foi bloqueada')},
 unblock:d=>{S.blocked=S.blocked.filter(n=>n!==d.n);commit('Desbloqueada')},
 shop:d=>{SF={t:'prod',c:'all',b:d.b||null,sc:'all'};go('shop')},
 sft:d=>{SF.t=d.t;render(true)},
 sf:d=>{if(d.c!==undefined)SF.c=d.c;if(d.b!==undefined)SF.b=d.b||null;if(d.sc!==undefined)SF.sc=d.sc;render(true)},
 fav:d=>{const i=S.favs.indexOf(d.id);if(i>=0)S.favs.splice(i,1);else S.favs.push(d.id);save();render(true);if(d.sheet){const it=findItem(d.id);if(it)(it.by?SHEETS.service:SHEETS.product)({id:d.id})}else toast(i>=0?'Removido dos favoritos':'Guardado nos favoritos')},
 brand:d=>{const i=S.brands.indexOf(d.id);if(i>=0)S.brands.splice(i,1);else S.brands.push(d.id);commit(i>=0?'':'A seguir')},
 wishprod:d=>{if(!S.wishes.some(w=>w.src===d.id)){const p=findItem(d.id);S.wishes.push({id:uid(),t:p.n,price:p.p,bought:false,src:p.id});save();toast('Adicionado à lista de desejos')}SHEETS.product({id:d.id})},
 copyinv:()=>{const t=$('#invmsg');t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('Mensagem copiada'),()=>toast('Seleciona o texto e copia.'))}catch(e){toast('Seleciona o texto e copia.')}},
 copyc:()=>{const t=$('#ctxt');if(!t)return;try{navigator.clipboard.writeText(t.textContent).then(()=>toast('Contacto copiado'),()=>toast('Seleciona o texto e copia.'))}catch(e){toast('Seleciona o texto e copia.')}},
 delmine:d=>{
  if(d.k==='prod'){S.myprods=S.myprods.filter(p=>p.id!==d.id);S.wishes=S.wishes.filter(w=>w.src!==d.id)}
  else if(d.k==='svc'){S.mysvc=S.mysvc.filter(p=>p.id!==d.id)}
  else{S.sales=S.sales.filter(x=>x.id!==d.id)}
  S.favs=S.favs.filter(x=>x!==d.id);closeSheet();commit('Anúncio apagado')},
 rmcover:d=>{delete S.covers[d.k];commit('Capa removida')},
 delitem:d=>{const b=S.boards.find(x=>x.id===d.b);b.items=b.items.filter(i=>i.id!==d.id);commit()},
 rmbook:d=>{S.mybooks=S.mybooks.filter(b=>b.id!==d.id);delete S.shelf[d.id];closeSheet();commit('Indicação apagada')},
 delboard:d=>{S.boards=S.boards.filter(b=>b.id!==d.id);closeSheet();stack.pop();commit('Moodboard apagado')},
 fg:d=>{FG=d.g==='m'?'m':'w';if(d.go){FQ='';FT='';go('finder')}else render(true)},
 savelook:d=>{const o=OUTFITS.concat(OUTFITS_M).find(x=>x.id===d.id);if(S.looks.some(l=>l.t===o.t)){toast('Este look já está guardado');return}S.looks.unshift({id:uid(),t:o.t+': '+o.pieces.slice(0,3).join(', '),date:today()});save();toast('Look guardado em Beauty & Style')},
 ft:d=>{FT=d.t;render(true)},
 shelf:d=>{if(S.shelf[d.id]===d.s)delete S.shelf[d.id];else S.shelf[d.id]=d.s;commit()},
 bk:d=>{BK=d.t;render(true)},
 bkf:d=>{BKF=d.f;render(true)}
};
function setBreath(m){const c=$('#breath');if(!c)return;const on=m==='in'||m==='out';c.className='breath '+(on?m:'');$('#btxt').textContent={in:'Inspira',out:'Expira',idle:'Começar',done:'Bom trabalho'}[m];$('#bbtn').textContent=on?'Parar':'Começar'}
function enterAsGuest(){if(S.owner)resetLocal();if(!S.onboarded){S.profile.username='Convidada';S.interests=['moda','beleza','viagens'];S.onboarded=true}S.age18=true;S.session=true;save();closeSheet();stack=[{v:'home',p:{}}];render()}
async function busy(f,fn){if(f.dataset.busy)return;f.dataset.busy='1';const b=f.querySelector('[type=submit]');if(b)b.disabled=true;ferr(f,'');
 try{await fn()}catch(e){ferr(f,e.code==='23505'?'Esse nome de utilizador já está em uso.':authMsg(e))}finally{delete f.dataset.busy;if(b)b.disabled=false}}
const FORM={
 age(fd,f){if(!fd.get('ok'))return ferr(f,'Confirma que tens 18 anos ou mais para continuar.');enterAsGuest()},
 async signup(fd,f){const name=fd.get('name').trim(),email=fd.get('email').trim().toLowerCase(),pw=fd.get('pw'),dob=fd.get('dob'),invite=String(fd.get('invite')||'').trim().toUpperCase();
  if(!name)return ferr(f,'Diz-nos o teu nome.');
  if(!/^\S+@\S+\.\S+$/.test(email))return ferr(f,'Confirma o e-mail. Falta alguma coisa.');
  if(pw.length<8)return ferr(f,'A palavra-passe precisa de pelo menos 8 caracteres.');
  if(!dob)return ferr(f,'Indica a tua data de nascimento.');
  const age=ageOf(dob);if(isNaN(age)||age<0||age>120)return ferr(f,'Confirma a data de nascimento.');
  if(age<18){S.blocked18=true;save();render();return}
  if(inviteRequired&&!invite)return ferr(f,'Escreve o teu código de convite.');
  if(!fd.get('agree'))return ferr(f,'Confirma que aceitas os Termos e que leste a Política de Privacidade.');
  await busy(f,async()=>{if(!await signUp(name,email,pw,dob,invite)){go('login');toast('Enviámos um e-mail. Confirma-o e depois entra.')}})},
 async login(fd,f){const email=fd.get('email').trim().toLowerCase(),pw=fd.get('pw');
  if(!email||!pw)return ferr(f,'Preenche o e-mail e a palavra-passe.');
  await busy(f,()=>signIn(email,pw))},
 async forgot(fd,f){const email=fd.get('email').trim().toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email))return ferr(f,'Confirma o e-mail.');
  await busy(f,async()=>{await recover(email);closeSheet();toast('Se a conta existir, vais receber um e-mail.')})},
 async newpw(fd,f){const pw=fd.get('pw');if(pw.length<8)return ferr(f,'A palavra-passe precisa de pelo menos 8 caracteres.');
  await busy(f,async()=>{await api('/auth/v1/user',{method:'PUT',body:{password:pw}});closeSheet();toast('Palavra-passe atualizada')})},
 async delaccount(fd,f){await busy(f,async()=>{await deleteAccount();closeSheet();stack=[{v:'welcome',p:{}}];render();toast('Conta apagada')})},
 async profile(fd,f){const u=fd.get('username').trim(),bio=fd.get('bio').trim();if(u.length<2)return ferr(f,'O nome de utilizador precisa de pelo menos 2 caracteres.');
  const done=()=>{photoTmp=null;if(!save())return ferr(f,'A foto é grande demais para guardar. Escolhe outra.');if(f.dataset.edit){back();toast('Perfil guardado')}else go('interests')};
  if(!online()){S.profile=Object.assign({},S.profile,{username:u,bio:bio,photo:photoTmp!==null?photoTmp:S.profile.photo});return done()}
  await busy(f,async()=>{await saveProfile(u,bio,photoTmp);done()})},
 task(fd){const t=fd.get('t').trim();if(!t)return;S.tasks.unshift({id:uid(),t:t,done:false});TF='todo';commit()},
 wish(fd){const t=fd.get('t').trim();if(!t)return;const pr=num(fd.get('price'));S.wishes.unshift({id:uid(),t:t,price:isNaN(pr)?0:pr,bought:false});commit()},
 event(fd,f){const t=fd.get('t').trim(),date=fd.get('date');if(!t)return ferr(f,'Dá um título ao evento.');if(!date)return ferr(f,'Escolhe uma data.');
  S.events.push({id:uid(),t:t,date:date,time:fd.get('time')||'',note:fd.get('note').trim()});const a=date.split('-').map(Number);AG={y:a[0],m:a[1]-1,sel:date};closeSheet();commit('Evento guardado')},
 goal(fd,f){const t=fd.get('t').trim();if(!t)return ferr(f,'Escreve o teu objetivo.');S.goals.unshift({id:uid(),t:t,date:fd.get('date')||'',p:0});closeSheet();commit('Objetivo guardado')},
 habit(fd,f){const t=fd.get('t').trim();if(!t)return ferr(f,'Dá um nome ao hábito.');S.habits.push({id:uid(),t:t,days:[]});closeSheet();commit('Hábito criado')},
 board(fd,f){const n=fd.get('name').trim();if(!n)return ferr(f,'Dá um nome ao moodboard.');const b={id:uid(),name:n,pal:PALETTES[Number(fd.get('pal'))||0].c,items:[]};S.boards.unshift(b);closeSheet();save();go('board',{id:b.id})},
 boardnote(fd,f){const t=fd.get('t').trim();if(!t)return ferr(f,'Escreve a nota.');S.boards.find(b=>b.id===f.dataset.id).items.unshift({id:uid(),type:'note',text:t});closeSheet();commit()},
 addprod(fd,f){const n=fd.get('n').trim();if(!n)return ferr(f,'Dá um nome ao produto.');const pr=num(fd.get('price'));if(isNaN(pr)||pr<0)return ferr(f,'Indica o preço em euros.');let link=fd.get('link').trim();if(link&&!/^https?:\/\//i.test(link))link='https://'+link;
  const p={id:'u'+uid(),mine:true,n:n,bn:fd.get('bn').trim(),p:pr,c:fd.get('c'),d:fd.get('d').trim(),link:link,img:tmpImg||''};S.myprods.unshift(p);
  if(!save()){S.myprods.shift();return ferr(f,'A foto é grande demais para guardar. Escolhe outra.')}closeSheet();SF={t:'prod',c:'all',b:null,sc:'all'};render(true);toast('Produto publicado')},
 addsvc(fd,f){const n=fd.get('n').trim();if(!n)return ferr(f,'Dá um nome ao serviço.');const pr=num(fd.get('price'));if(isNaN(pr)||pr<0)return ferr(f,'Indica o preço desde, em euros.');
  const d=fd.get('d').trim();if(!d)return ferr(f,'Explica o que inclui o serviço.');const ct=fd.get('contact').trim();if(!ct)return ferr(f,'Indica um contacto para quem quiser falar contigo.');
  const s={id:'v'+uid(),mine:true,n:n,by:uname(),p:pr,c:fd.get('c'),mode:fd.get('mode'),city:fd.get('city').trim(),d:d,contact:ct,img:tmpImg||''};S.mysvc.unshift(s);
  if(!save()){S.mysvc.shift();return ferr(f,'A foto é grande demais para guardar. Escolhe outra.')}closeSheet();SF={t:'svc',c:'all',b:null,sc:'all'};if(cur().v!=='shop'&&cur().v!=='sell')go('shop');else render(true);toast('Serviço publicado')},
 addsale(fd,f){const t=fd.get('t').trim();if(!t)return ferr(f,'Indica o título do livro.');const pr=num(fd.get('price'));if(isNaN(pr)||pr<0)return ferr(f,'Indica o preço em euros.');const ct=fd.get('contact').trim();if(!ct)return ferr(f,'Indica um contacto para quem quiser comprar.');
  S.sales.unshift({id:'k'+uid(),mine:true,t:t,a:fd.get('a').trim(),p:pr,cond:fd.get('cond'),city:fd.get('city').trim(),by:uname(),contact:ct});BK='sale';closeSheet();if(cur().v==='sell')render(true);else if(cur().v==='bookclub')render(true);else go('bookclub');toast('Livro anunciado')},
 suggest(fd,f){const t=fd.get('t').trim();if(!t)return ferr(f,'Indica o título do livro.');if(f.dataset.id){const b=S.mybooks.find(x=>x.id===f.dataset.id);if(b)Object.assign(b,{t:t,a:fd.get('a').trim()||'Autor por indicar',d:fd.get('d').trim()||'Indicado por ti.'});closeSheet();return commit('Indicação atualizada')}S.mybooks.unshift({id:'x'+uid(),mine:true,t:t,a:fd.get('a').trim()||'Autor por indicar',tag:'Indicação',d:fd.get('d').trim()||'Indicado por ti.'});BK='rec';BKF='all';closeSheet();commit('Livro indicado')},
 newroom(fd,f){const n=fd.get('n').trim(),t=fd.get('t').trim();if(!n)return ferr(f,'Dá um tema à conversa.');if(!t)return ferr(f,'Escreve a primeira mensagem.');const id='r'+uid();S.myrooms.unshift({id:id,n:n});S.rooms[id]=[{id:uid(),me:true,a:uname(),t:t}];closeSheet();save();go('room',{id:id})},
 newgroup(fd,f){const n=fd.get('n').trim();if(n.length<3)return ferr(f,'Dá ao grupo um nome com pelo menos 3 letras.');if(!fd.get('ok'))return ferr(f,'Confirma que vais garantir um espaço respeitoso.');
  const g={id:'u'+uid(),mine:true,n:n,d:fd.get('d').trim()||'Um novo grupo da comunidade.',k:fd.get('k'),m:0,rules:fd.get('rules').trim()};S.mygroups.unshift(g);S.groups[g.id]=true;S.gposts[g.id]=[];closeSheet();save();go('group',{id:g.id});toast('Grupo criado')},
 report(fd,f){S.reports.push({id:uid(),kind:f.dataset.kind,who:f.dataset.who,reason:fd.get('r')||'',date:today()});closeSheet();commit('Denúncia enviada. Obrigada por ajudares a manter a MAELLE segura.')},
 bnote(fd,f){S.bnotes[f.dataset.k]=fd.get('t').trim();commit('Nota guardada')},
 look(fd){const t=fd.get('t').trim();if(!t)return;S.looks.unshift({id:uid(),t:t,date:today()});commit('Look guardado')},
 journal(fd,f){const t=fd.get('t').trim();if(!t)return ferr(f,'Escreve algumas linhas antes de guardar.');S.journal.push({id:uid(),date:today(),p:f.dataset.p,t:t});commit('Página guardada')},
 words(fd){S.words[monthKey()]=[fd.get('w1').trim(),fd.get('w2').trim(),fd.get('w3').trim()];commit('Palavras guardadas')},
 post(fd,f){const t=fd.get('t').trim(),img=draft.sc===f.dataset.sc?draft.img:'';if(!t&&!img)return;const l=postsOf(f.dataset.sc);l.unshift({id:uid(),me:true,a:uname(),ago:'agora',l:0,t:t,img:img,c:[]});if(!save()){l.shift();return toast('A foto é grande demais para guardar. Escolhe outra.')}clearDraft();if(f.dataset.sc==='main'&&cur().v==='me'){newPost=false;PTABS.main=img?'grid':'text'}commit('Publicado')},
 comment(fd,f){const t=fd.get('t').trim();if(!t)return;const p=postsOf(f.dataset.sc).find(x=>x.id===f.dataset.id);if(p){p.c.push({a:uname(),t:t,me:true});commit()}},
 ask(fd){const q=fd.get('q').trim();if(!q)return;S.qa.unshift({id:uid(),q:q,a:[]});commit('Pergunta publicada')},
 answer(fd,f){const t=fd.get('t').trim();if(!t)return;S.qa.find(q=>q.id===f.dataset.id).a.push({by:uname(),t:t});commit()},
 msg(fd,f){const t=fd.get('t').trim();if(!t)return;const r=f.dataset.r;(S.rooms[r]||(S.rooms[r]=[])).push({id:uid(),me:true,a:uname(),t:t});commit()}
};
const setDraft=(form,d)=>{const t=form.elements.t.value;clearDraft();draft=Object.assign({sc:form.dataset.sc,img:'',vid:null,url:'',t:t},d);form.querySelector('.postprev').innerHTML=draftHTML()};
/* capa do perfil: com conta é guardada no servidor e todas a veem; sem conta fica só no dispositivo */
function setCover(data){
 const old=S.profile.cover||'';
 if(!online()){S.profile.cover=data;if(!save()){S.profile.cover=old;save();return toast('A foto é grande demais para guardar. Escolhe outra.')}render(true);return toast(data?'Capa atualizada':'Capa retirada')}
 return act(()=>saveCover(data),data?'Capa atualizada':'Capa retirada',['member:'+S.auth.uid]);
}
ACT.nocover=()=>setCover('');
const CHANGE={
 photo:el=>{const f=el.files[0];if(!f)return;readImg(f,360,.82).then(d=>{photoTmp=d;$('#avatar').innerHTML=`<img src="${d}" alt="A tua foto"><em>${ic(P.cam,18)}</em>`}).catch(()=>toast('Não foi possível abrir essa imagem.'))},
 pcover:el=>{const f=el.files[0];if(!f)return;el.value='';readImg(f,1280,.8).then(setCover).catch(()=>toast('Não foi possível abrir essa imagem.'))},
 boardimg:el=>{const f=el.files[0];if(!f)return;readImg(f,640,.76).then(d=>{S.boards.find(b=>b.id===el.dataset.id).items.unshift({id:uid(),type:'img',src:d});commit()}).catch(()=>toast('Não foi possível abrir essa imagem.'))},
 tmpimg:el=>{const f=el.files[0];if(!f)return;readImg(f,640,.76).then(d=>{tmpImg=d;$('#pimgprev').innerHTML=`<img src="${d}" alt="" style="width:100%;height:100%;object-fit:cover">`}).catch(()=>toast('Não foi possível abrir essa imagem.'))},
 postimg:el=>{const f=el.files[0];if(!f)return;el.value='';readImg(f,900,.76).then(d=>{setDraft(el.form,{img:d})}).catch(()=>toast('Não foi possível abrir essa imagem.'))},
 postvid:el=>{const f=el.files[0];if(!f)return;el.value='';if(!VIDEO_TYPES[f.type])return toast('Este formato de vídeo não é suportado.');if(f.size>VIDEO_MAX)return toast('O vídeo é grande demais. O limite é 30 MB.');setDraft(el.form,{vid:f,url:URL.createObjectURL(f)})},
 cover:el=>{const f=el.files[0];if(!f)return;readImg(f,520,.74).then(d=>{S.covers[el.dataset.k]=d;commit('Capa atualizada')}).catch(()=>toast('Não foi possível abrir essa imagem.'))},
 goalp:el=>{const g=S.goals.find(x=>x.id===el.dataset.id);g.p=Number(el.value);commit(g.p>=100?'Objetivo conquistado!':'')}
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t)return;const fn=ACT[t.dataset.act];if(fn)fn(Object.assign({},t.dataset),t,e)});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();const fn=FORM[f.dataset.form];if(fn)fn(new FormData(f),f)});
document.addEventListener('change',e=>{const t=e.target.closest('[data-change]');if(t&&CHANGE[t.dataset.change])CHANGE[t.dataset.change](t)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.input==='finder'){FQ=t.value;const r=$('#fres');if(r)r.innerHTML=finderBody()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();if((e.key==='Enter'||e.key===' ')&&e.target.id==='avatar'){e.preventDefault();$('#photo').click()}});
render();
startSupabase();
