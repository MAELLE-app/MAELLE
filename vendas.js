'use strict';
/* Vendas: condições para vendedores (comissão), encomendas feitas na app e mensagens a quem vende.
   A comissão, o preço e quem pode mudar cada estado são decididos na base de dados. */
const person2=k=>k+':profiles!orders_'+k+'_id_fkey(username)';
Object.assign(LOAD,{
 async seller(){const me=S.auth.uid;const [cfg,terms]=await Promise.all([
   rest('seller_config?select=active,legal_name,nif,address,email,court,launch_used'),
   rest('seller_terms?select=user_id,full_name,version,rate,mailed_to,accepted_at,who:profiles!seller_terms_user_id_fkey(username)&order=accepted_at.asc&limit=1000')]);
  return {cfg:cfg[0]||{active:false},terms:terms,mine:terms.find(t=>t.user_id===me)||null}},
 orders:()=>rest('orders?select=id,listing_id,seller_id,buyer_id,kind,title,qty,amount_cents,rate,note,status,created_at,updated_at,'+person2('buyer')+','+person2('seller')+'&order=created_at.desc&limit=1000')
});
const iAmAdmin=()=>online()&&S.role==='admin';
const needsTerms=()=>!!(online()&&!iAmAdmin()&&C.seller&&C.seller.cfg.active&&!C.seller.mine);
const money=c=>eur(c/100);
const fee=o=>Math.round(o.amount_cents*o.rate/100);
const dayOf=s=>{const d=new Date(s);return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()};

/* antes de anunciar, é preciso aceitar as condições (quando estiverem ativas) */
['addprod','addsvc','addsale'].forEach(n=>{const o=SHEETS[n];SHEETS[n]=function(d){
 if(!online())return o(d);
 return load('seller',true).then(()=>{if(needsTerms()){toast('Aceita primeiro as condições para vendedores.');go('terms')}else o(d)})}});

/* ---------- texto das condições (versão 1, só em português: é o texto que vincula) ---------- */
function termsHTML(c){
 const v=(x,l)=>x?esc(x):'['+l+']';
 const sec=(t,l)=>`<h2 class="sec s">${t}</h2><ol class="terms">${l.map(x=>`<li>${x}</li>`).join('')}</ol>`;
 return `<div class="card legaltext" data-nt lang="pt">
 ${sec('1. Partes e quem pode vender',[
 `Estas condições regem a relação entre a MAELLE (${v(c.legal_name,'nome ou firma')}, NIF ${v(c.nif,'NIF')}, morada ${v(c.address,'morada')}, e-mail ${v(c.email,'e-mail')}) e cada pessoa ou empresa que anuncia produtos ou serviços («Vendedor»).`,
 'O Vendedor tem 18 anos ou mais e atividade aberta nas Finanças quando vende profissionalmente.',
 `Antes de anunciar, o Vendedor envia à MAELLE, para ${v(c.email,'e-mail')}, o nome ou firma, NIF, morada, telefone, e-mail, IBAN e, se existir, o registo comercial. Declara que só vende produtos que cumprem a lei.`,
 'O Vendedor mantém estes dados atualizados. A MAELLE pode verificá-los e suspender anúncios com dados falsos ou incompletos.',
 'Os produtos e serviços são apresentados na aplicação MAELLE. O contrato de venda é celebrado entre o Vendedor e a cliente, que combinam o pagamento entre si, e a MAELLE informa a cliente disso antes da encomenda.'])}
 ${sec('2. Comissão e pagamento',[
 'Anunciar é gratuito. Os utilizadores da aplicação não pagam comissão.',
 'O Vendedor paga à MAELLE uma comissão de 4% se for um dos primeiros 10 Vendedores (por ordem de aceitação destas condições), sem prazo de fim enquanto se mantiver registado, ou de 6% nos restantes casos, sobre o valor de cada venda originada na MAELLE, sem portes, acrescida de IVA à taxa legal quando aplicável.',
 'As encomendas feitas na aplicação ficam registadas com data, artigo e valor. O Vendedor aceita ou recusa cada uma e marca-a como concluída. A comissão incide sobre as vendas concluídas.',
 'Até ao dia 5 de cada mês, o Vendedor comunica por escrito as devoluções e quaisquer outras vendas originadas na MAELLE no mês anterior. Uma venda iniciada na MAELLE conta para a comissão mesmo que seja concluída fora da aplicação.',
 'A MAELLE emite fatura da comissão, que o Vendedor paga no prazo de 15 dias.',
 'Se a venda for anulada ou a cliente devolver o artigo, a comissão correspondente é devolvida ou descontada na fatura seguinte.',
 'A MAELLE pode pedir comprovativos das vendas. A falta de comunicação ou de pagamento permite suspender os anúncios, nos termos da secção 4.',
 'Se a MAELLE passar a processar pagamentos, as novas regras são comunicadas como alteração destas condições.'])}
 ${sec('3. Deveres do Vendedor para com as clientes',[
 'Descrever os artigos com verdade, indicar o preço total (impostos e portes) e usar apenas fotografias próprias ou autorizadas.',
 'Dar a informação pré-contratual e respeitar o direito de livre resolução de 14 dias nas compras à distância, com as exceções da lei, como artigos personalizados (Decreto-Lei n.º 24/2014).',
 'Reembolsar a cliente no prazo de 14 dias após ser informado da resolução.',
 'Assegurar a garantia legal de 3 anos nos bens móveis. Nos usados, pode ser reduzida para 18 meses por acordo (Decreto-Lei n.º 84/2021).',
 'Faturar cada venda e disponibilizar Livro de Reclamações.',
 'Entregar no prazo anunciado e responder às encomendas e mensagens das clientes em 2 dias úteis.',
 'Tratar os dados das clientes apenas para cumprir a encomenda, respeitando o RGPD.'])}
 <p class="p14">Proibido vender: contrafações, artigos roubados ou perigosos, medicamentos, tabaco, álcool, armas, conteúdos sexuais, animais e qualquer produto ou serviço ilegal.</p>
 ${sec('4. Regras da plataforma',[
 'Ordem dos anúncios: aparecem do mais recente para o mais antigo. Não há posições pagas. A MAELLE não favorece artigos próprios.',
 'Marcas e imagens: o Vendedor mantém os seus direitos e autoriza a MAELLE a mostrar nome, marca e fotografias na aplicação enquanto o anúncio estiver ativo.',
 'Dados: o Vendedor vê os dados dos seus anúncios e vendas. A MAELLE não vende dados a terceiros. O tratamento segue a Política de Privacidade.',
 'Restrição ou suspensão: pode ocorrer por incumprimento, fraude, falta de pagamento ou conteúdo ilegal. A MAELLE indica os motivos por escrito, antes ou no momento da medida.',
 'Cessação: o Vendedor pode sair a qualquer momento. A MAELLE só encerra todo o serviço a um Vendedor com 30 dias de pré-aviso e motivos, salvo obrigação legal, motivo imperativo previsto na lei ou incumprimento repetido.',
 'Alterações: são enviadas por escrito com pelo menos 15 dias de antecedência, ou mais se exigirem adaptações. O Vendedor pode terminar o contrato antes. Excetuam-se obrigações legais e riscos imprevistos, como fraude ou falhas de segurança.',
 `Reclamações: o Vendedor escreve para ${v(c.email,'e-mail')}. A MAELLE responde em 10 dias úteis.`,
 'Valores já vencidos continuam devidos após a cessação.'])}
 ${sec('5. Impostos, lei e aceitação',[
 'Cada parte cumpre as suas obrigações fiscais.',
 'Quando a lei o exigir (regime DAC7), a MAELLE recolhe dados do Vendedor e das vendas e comunica-os à Autoridade Tributária. O Vendedor fornece esses dados.',
 `Aplica-se a lei portuguesa. São competentes os tribunais da comarca de ${v(c.court,'comarca')}, sem prejuízo das normas imperativas.`,
 'O Vendedor aceita estas condições na aplicação, escrevendo o seu nome completo e assinalando a aceitação, antes do primeiro anúncio. A data fica registada e o Vendedor pode consultar e guardar as condições a qualquer momento.'])}
 </div>`;
}
const mailedCfg=m=>({legal_name:m.nome,nif:m.nif,address:m.morada,email:m.email,court:m.comarca});
V.terms={tab:'edit',html:()=>{checkOwner();if(!online())return needsLogin('Condições para vendedores');
 const d=C.seller;if(!d)return `<div class="page">${head('Condições para vendedores','')}${waiting('seller')}</div>`;
 const m=d.mine;
 if(!d.cfg.active&&!m&&!iAmAdmin())return `<div class="page">${head('Condições para vendedores','')}<div class="empty">As condições ainda estão a ser preparadas.</div></div>`;
 const accept=m?`<div class="card cream"><span class="meta">Condições aceites</span><p class="p14" style="margin:6px 0 0"><span>Aceite em</span> <span data-nt>${dayOf(m.accepted_at)} · ${esc(m.full_name)}</span></p><p class="p14" style="margin:4px 0 0"><span>A tua comissão</span><span data-nt>: ${m.rate}% + IVA</span></p></div>`
  :iAmAdmin()?`<p class="note">${d.cfg.active?'Esta é a versão que as vendedoras veem e aceitam.':'Pré-visualização. As condições ainda não estão ativas.'}</p>`
  :`<form data-form="accept" class="stack" novalidate><p class="p14" style="margin:0">${d.cfg.launch_used<10?'Ainda há lugares entre as primeiras 10: comissão de 4% + IVA.':'A comissão é de 6% + IVA.'}</p><input class="field" id="tm-n" name="n" placeholder="O teu nome completo" maxlength="120" aria-label="O teu nome completo" autocomplete="name"><label class="agree"><input type="checkbox" name="ok"><span>Li e aceito as condições para vendedores.</span></label><p class="err" role="alert"></p><button class="btn" type="submit">Aceitar condições</button></form>`;
 return `<div class="page">${head('Condições para vendedores','Lê com calma antes de aceitar.')}${m?accept:''}${termsHTML(m&&m.mailed_to?mailedCfg(m.mailed_to):d.cfg)}${m?'':accept}</div>`},
 after:()=>{if(online())load('seller')}};
FORM.accept=(fd,f)=>{const n=fd.get('n').trim();if(n.length<5||n.indexOf(' ')<0)return ferr(f,'Escreve o teu nome completo.');if(!fd.get('ok'))return ferr(f,'Assinala que leste e aceitas as condições.');
 act(()=>add('seller_terms',{user_id:S.auth.uid,full_name:n}),'Condições aceites',['seller'])};

/* ---------- encomendar ---------- */
SHEETS.buy=d=>{const x=C.shop&&C.shop.listings.find(l=>l.id===d.id);if(!x)return closeSheet();const svc=x.kind==='service';
 sheet(`<h2 class="h2">${svc?'Pedir reserva':'Encomendar'}</h2><p class="sub" data-nt>${esc(x.title)}</p><p class="price">${svc?'<span>Desde</span> ':''}${money(x.price_cents)}</p><form data-form="buy" data-id="${esc(x.id)}" data-kind="${x.kind}" class="stack" novalidate>
 ${x.kind==='product'?`<label class="meta" for="by-q">Quantidade</label><select class="field" id="by-q" name="q">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option>${n}</option>`).join('')}</select>`:''}
 <textarea class="field" id="by-n" name="note" maxlength="600" placeholder="${svc?'Dia e local que preferes':'Tamanho, cor e morada de entrega'}" aria-label="Mensagem para quem vende" style="min-height:100px"></textarea>
 <p class="note" style="margin:0">A venda é feita entre ti e quem vende; a MAELLE não é parte no contrato. O pagamento e os portes combinam-se por mensagem. A MAELLE nunca pede dados de cartão. Numa compra à distância a um vendedor profissional tens, em regra, 14 dias para desistir.</p>
 <p class="err" role="alert"></p><button class="btn" type="submit">Encomendar com obrigação de pagar</button><button class="btn ghost" type="button" data-act="close">Cancelar</button></form>`)};
FORM.buy=(fd,f)=>{const note=fd.get('note').trim(),id=f.dataset.id,qty=Number(fd.get('q'))||1;
 if(!note)return ferr(f,f.dataset.kind==='service'?'Diz o dia e o local que preferes.':'Escreve os detalhes para a entrega.');
 if(working)return;const x=C.shop.listings.find(l=>l.id===id);working=true;
 add('orders',{listing_id:id,qty:qty,note:note}).then(async()=>{
  /* avisa quem vende pelas mensagens; a encomenda fica feita mesmo que o aviso falhe */
  try{await add('messages',{sender_id:S.auth.uid,recipient_id:x.seller_id,body:('Olá! Fiz uma encomenda na MAELLE: '+x.title+'. Vê em «Encomendas».').slice(0,1000)})}catch(e){console.warn(e.message)}
  closeSheet();toast('Encomenda enviada');OT='buy';C.orders=null;C.at={};go('orders');load('orders',true)
 }).catch(e=>{ferr(f,e.offline||e.blocked?e.message:e.code==='23505'?'Já tens uma encomenda à espera de resposta para este anúncio.':'Não foi possível fazer a encomenda.');console.warn(e.message)}).finally(()=>{working=false})};
ACT.msgseller=d=>{closeSheet();go('chat',{id:d.id})};

/* ---------- as minhas encomendas ---------- */
const ORDER_ST={pending:'À espera de resposta',accepted:'Aceite',declined:'Recusada',cancelled:'Cancelada',done:'Concluída'};
let OT='buy';
const toAnswer=()=>C.orders?C.orders.filter(o=>o.seller_id===S.auth.uid&&o.status==='pending').length:0;
function orderCard(o){
 const selling=o.seller_id===S.auth.uid,other=selling?o.buyer:o.seller,oid=selling?o.buyer_id:o.seller_id;
 const b=(st,l,ghost)=>`<button class="btn small ${ghost?'ghost':''}" data-act="ordst" data-id="${o.id}" data-s2="${st}">${l}</button>`;
 let acts='';
 if(selling&&o.status==='pending')acts=(o.kind==='service'?`<button class="btn small" data-act="sheet" data-s="ordprice" data-id="${o.id}">Aceitar</button>`:b('accepted','Aceitar'))+b('declined','Recusar',1);
 else if(selling&&o.status==='accepted')acts=b('done','Marcar como concluída')+b('cancelled','Cancelar',1);
 else if(!selling&&o.status==='pending')acts=b('cancelled','Cancelar encomenda',1);
 else if(!selling&&o.status==='accepted')acts=b('done',o.kind==='service'?'Serviço realizado':'Já recebi')+b('cancelled','Cancelar',1);
 return `<div class="card order"><span class="tg ${o.status==='pending'?'rose':''}">${ORDER_ST[o.status]}</span><h3 class="h3" data-nt>${esc(o.title)}${o.qty>1?' × '+o.qty:''}</h3>
 <p class="price">${money(o.amount_cents)}</p><p class="meta"><span>${selling?'Comprado por':'Vendido por'}</span> <b data-nt>${esc((other&&other.username)||'—')}</b> · <span data-nt>${dayOf(o.created_at)}</span></p>
 ${o.note?`<p class="p14" data-nt style="white-space:pre-wrap">${esc(o.note)}</p>`:''}
 ${selling&&o.rate&&o.status!=='declined'&&o.status!=='cancelled'?`<p class="meta"><span>Comissão MAELLE</span><span data-nt>: ${o.rate}% = ${money(fee(o))} + IVA</span></p>`:''}
 <div class="orow">${acts}${oid?`<button class="btn small ghost" data-act="msgseller" data-id="${oid}">${ic(P.chat,16)} Enviar mensagem</button>`:''}</div></div>`;
}
V.orders={tab:'edit',html:()=>{checkOwner();if(!online())return needsLogin('Encomendas');
 const l=C.orders,me=S.auth.uid,mine=l?l.filter(o=>OT==='buy'?o.buyer_id===me:o.seller_id===me):null,n=toAnswer();
 return `<div class="page">${head('Encomendas','As tuas compras e as tuas vendas.')}<div class="seg">${[['buy','Compras'],['sell','Vendas']].map(t=>`<button class="${OT===t[0]?'on':''}" data-act="ot" data-t="${t[0]}" aria-pressed="${OT===t[0]}">${t[1]}${t[0]==='sell'&&n?` <b class="count" data-nt>${n}</b>`:''}</button>`).join('')}</div>
 <button class="btn small ghost" data-act="retry" data-k="orders" style="margin-bottom:14px">Atualizar</button>
 ${mine?(mine.map(orderCard).join('')||`<div class="empty">${OT==='buy'?'Ainda não fizeste encomendas.':'Ainda não recebeste encomendas.'}</div>`):waiting('orders')}</div>`},
 after:()=>{if(online()){load('orders');load('seller')}}};
ACT.ot=d=>{OT=d.t;render(true)};
async function setOrder(id,body){
 if(working)return;working=true;
 try{await patch('orders?id=eq.'+id,body);closeSheet();toast('Guardado');C.at={};await load('orders',true)}
 catch(e){if(/aceitar_condicoes/.test(e.message||'')){closeSheet();toast('Aceita primeiro as condições para vendedores.');go('terms')}else toast(e.offline||e.blocked?e.message:'Não foi possível concluir.');console.warn(e.message)}
 finally{working=false}
}
ACT.ordst=d=>setOrder(d.id,{status:d.s2});
SHEETS.ordprice=d=>{const o=C.orders.find(x=>x.id===d.id);sheet(`<h2 class="h2">Aceitar reserva</h2><p class="sub">Confirma o valor combinado. Não pode ser inferior ao preço anunciado.</p><form data-form="ordprice" data-id="${o.id}" data-min="${o.amount_cents}" class="stack" novalidate><input class="field" id="op-v" name="v" inputmode="decimal" value="${(o.amount_cents/100).toFixed(2).replace('.',',')}" aria-label="Valor em euros"><p class="err" role="alert"></p><button class="btn" type="submit">Aceitar</button><button class="btn ghost" type="button" data-act="close">Cancelar</button></form>`)};
FORM.ordprice=(fd,f)=>{const c=cents(fd.get('v'));if(c===null||c<Number(f.dataset.min))return ferr(f,'Indica um valor igual ou superior ao preço anunciado.');setOrder(f.dataset.id,{status:'accepted',amount_cents:c})};

/* ---------- atalhos na loja ---------- */
const ordersMenu=()=>online()?menu('bag','Encomendas',toAnswer()?`<b data-nt>${toAnswer()}</b> <span>por responder</span>`:'As tuas compras e vendas','data-act="go" data-v="orders"',1):'';
['edit','sell'].forEach(n=>{const o=V[n];V[n]={tab:o.tab,html:p=>{
 let h=o.html(p);if(!online())return h;
 if(n==='edit')return h.replace(/<button class="menu[^>]*data-v="help"/,m=>ordersMenu()+m);
 const d=C.seller;
 if(d&&(d.cfg.active||d.mine||iAmAdmin())){const m=d.mine;
  h=h.replace(/<div class="card cream mt">[\s\S]*?<\/div>/,()=>`<div class="card cream mt"><span class="meta">Comissão MAELLE</span><p class="p14" style="margin:6px 0 12px">${m?`<span>A tua comissão sobre cada venda concluída</span><span data-nt>: ${m.rate}% + IVA</span>`:iAmAdmin()?'Como administradora não pagas comissão.':'Para anunciar, lê e aceita as condições para vendedores.'}</p><button class="btn small ghost" data-act="go" data-v="terms">Ver condições</button></div>`)}
 return h.replace('<h2 class="sec s">',m=>ordersMenu()+m)},
 after:p=>{if(o.after)o.after(p);if(online()){load('orders');if(n==='sell')load('seller')}}}});

/* ---------- administração: condições e comissões ---------- */
function commissions(){
 const m=new Map();
 (C.orders||[]).filter(o=>o.status==='done'&&o.rate).forEach(o=>{const d=new Date(o.updated_at),k=d.getFullYear()+'-'+pad(d.getMonth()+1)+'|'+o.seller_id;
  let r=m.get(k);if(!r)m.set(k,r={k:k,month:pad(d.getMonth()+1)+'/'+d.getFullYear(),who:(o.seller&&o.seller.username)||'—',n:0,total:0,fee:0});r.n++;r.total+=o.amount_cents;r.fee+=fee(o)});
 return [...m.values()].sort((a,b)=>b.k.localeCompare(a.k));
}
V.sellers={tab:'community',html:()=>{checkOwner();if(!iAmAdmin())return `<div class="page">${head('Vendedores','')}<div class="empty">Esta área é só para a equipa.</div></div>`;
 const d=C.seller;if(!d)return `<div class="page">${head('Vendedores','')}${waiting('seller')}</div>`;
 const c=d.cfg,f=(id,name,label,val,max,extra)=>`<label class="meta" for="${id}">${label}</label><input class="field" id="${id}" name="${name}" value="${esc(val||'')}" maxlength="${max}" ${extra||''}>`;
 const list=commissions();
 return `<div class="page">${head('Vendedores e comissões','Só a administração vê esta página.')}
 <div class="card ${c.active?'cream':''}"><span class="meta">Estado</span><p class="p14" style="margin:6px 0 0">${c.active?'Condições ativas: quem quiser anunciar tem de as aceitar.':'Condições inativas: ainda não são pedidas a ninguém.'}</p></div>
 <h2 class="sec s">OS TEUS DADOS</h2><form data-form="sellercfg" class="stack" novalidate>
 ${f('sc-n','legal_name','Nome ou firma',c.legal_name,120)}${f('sc-f','nif','NIF',c.nif,9,'inputmode="numeric"')}${f('sc-a','address','Morada',c.address,200)}${f('sc-e','email','E-mail para vendedores',c.email||'MAELLE.appoficial@gmail.com',120,'inputmode="email" autocapitalize="off"')}${f('sc-c','court','Comarca (tribunal)',c.court,80)}
 <p class="note" style="margin:0">Estes dados aparecem nas condições que as vendedoras leem.</p>
 <label class="agree"><input type="checkbox" name="on" ${c.active?'checked':''}><span>Ativar as condições (depois de revistas por advogado e contabilista).</span></label><p class="err" role="alert"></p><button class="btn" type="submit">Guardar</button></form>
 <button class="btn ghost mt" data-act="go" data-v="terms">Ver o texto das condições</button>
 <h2 class="sec s">COMISSÕES A FATURAR</h2>${C.orders?(list.map(r=>`<div class="item"><span class="tx"><span data-nt>${r.month} · ${esc(r.who)}</span><small>Vendas concluídas: ${r.n} · ${money(r.total)} · comissão ${money(r.fee)} + IVA</small></span></div>`).join('')||'<div class="empty">Ainda não há vendas concluídas com comissão.</div>'):waiting('orders')}
 <h2 class="sec s">QUEM ACEITOU</h2><p class="meta">Lugares a 4% usados: ${c.launch_used} de 10</p>${d.terms.map(t=>`<div class="item"><span class="tx"><span data-nt>${esc(t.full_name)}</span><small><span data-nt>${esc((t.who&&t.who.username)||'')} · ${dayOf(t.accepted_at)}</span> · ${t.rate}%</small></span><button class="mini" data-act="sheet" data-s="rmterms" data-id="${t.user_id}">Anular</button></div>`).join('')||'<div class="empty">Ainda ninguém aceitou.</div>'}</div>`},
 after:()=>{if(iAmAdmin()){load('seller');load('orders')}}};
FORM.sellercfg=(fd,f)=>{const b={};['legal_name','nif','address','email','court'].forEach(k=>b[k]=fd.get(k).trim());b.active=!!fd.get('on');
 if(b.nif&&!/^\d{9}$/.test(b.nif))return ferr(f,'O NIF tem 9 algarismos.');
 if(b.active&&['legal_name','nif','address','email','court'].some(k=>!b[k]))return ferr(f,'Para ativar, preenche todos os campos.');
 b.updated_at=new Date().toISOString();act(()=>patch('seller_config?id=is.true',b),'Guardado',['seller'])};
SHEETS.rmterms=d=>sheet(`<h2 class="h2">Anular esta aceitação?</h2><p class="sub">Usa só para testes ou erros. A pessoa terá de aceitar outra vez antes de anunciar. Se estava a 4%, o lugar volta a ficar livre.</p><div class="stack"><button class="btn" data-act="rmterms" data-id="${esc(d.id)}">Anular</button><button class="btn ghost" data-act="close">Cancelar</button></div>`);
ACT.rmterms=d=>act(()=>remove('seller_terms?user_id=eq.'+d.id),'Aceitação anulada',['seller']);
{const o=V.admin;V.admin={tab:o.tab,html:p=>o.html(p).replace(/<button class="menu feat" data-act="go" data-v="images">/,m=>menu('tag','Vendedores e comissões','Condições, vendas e valores a faturar','data-act="go" data-v="sellers"',1)+m),after:o.after}}
