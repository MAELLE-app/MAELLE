'use strict';
/* Páginas e partilhas dos temas: página completa de cada uma e partilha entre utilizadoras */
const KINDS={moda:{kind:'fashion',title:'Looks da comunidade',btn:'Partilhar look',items:'Peças',steps:'Como combinar',name:'Nome do look',itemsPh:'Peças, uma por linha (opcional)',stepsPh:'Como combinar, uma dica por linha',none:'Ainda não há looks partilhados. Sê a primeira.'},
 criatividade:{kind:'creative',title:'Criações da comunidade',btn:'Partilhar criação',items:'Materiais',steps:'Como fazer',name:'Nome da criação',itemsPh:'Materiais, um por linha (opcional)',stepsPh:'Como fazer, um passo por linha',none:'Ainda não há criações partilhadas. Sê a primeira.'},
 organizacao:{kind:'organize',title:'Dicas da comunidade',btn:'Partilhar dica',items:'O que precisas',steps:'Como fazer',name:'Nome da dica',itemsPh:'O que precisas, um por linha (opcional)',stepsPh:'Como fazer, um passo por linha',none:'Ainda não há dicas partilhadas. Sê a primeira.'},
 livros:{kind:'reading',title:'Leituras da comunidade',btn:'Partilhar leitura',items:'Livros',steps:'A tua opinião',name:'Título da partilha',itemsPh:'Livros e autores, um por linha (opcional)',stepsPh:'A tua opinião ou dica',none:'Ainda não há leituras partilhadas. Sê a primeira.'},
 beleza:{kind:'beauty',title:'Beleza da comunidade',btn:'Partilhar rotina',items:'Produtos indicados',steps:'Como usar',name:'Nome da rotina ou dica',itemsPh:'Produtos, um por linha (opcional)',stepsPh:'Como usar, um passo por linha',none:'Ainda não há rotinas partilhadas. Sê a primeira.',warn:'Partilha a tua experiência. Se for publicidade ou oferta de uma marca, diz.'},
 viagens:{kind:'travel',title:'Viagens da comunidade',btn:'Partilhar viagem',items:'O que levar',steps:'Roteiro e dicas',name:'Destino ou nome da viagem',itemsPh:'O que levar, um por linha (opcional)',stepsPh:'Roteiro e dicas, um por linha',none:'Ainda não há viagens partilhadas. Sê a primeira.',warn:'Não partilhes moradas nem datas em que a tua casa fica vazia.'},
 receitas:{kind:'recipe',title:'Receitas da comunidade',btn:'Partilhar receita',items:'Ingredientes',steps:'Preparação',name:'Nome da receita',itemsPh:'Ingredientes, um por linha',stepsPh:'Preparação, um passo por linha',none:'Ainda não há receitas partilhadas. Sê a primeira.'},
 decoracao:{kind:'home',title:'Ideias da comunidade',btn:'Partilhar ideia',items:'O que precisas',steps:'Como fazer',name:'Nome da ideia',itemsPh:'O que precisas, um por linha (opcional)',stepsPh:'Como fazer, um passo por linha',none:'Ainda não há ideias partilhadas. Sê a primeira.'}};
const topicOfKind=k=>Object.keys(KINDS).find(t=>KINDS[t].kind===k);
const lines=t=>String(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
const lists=(c,items,steps,own)=>{const nt=own?' data-nt':'';return `${items.length?`<h2 class="sec s">${c.items.toUpperCase()}</h2><ul class="ings">${items.map(x=>`<li${nt}>${own?esc(x):x}</li>`).join('')}</ul>`:''}<h2 class="sec s">${c.steps.toUpperCase()}</h2><ol class="steps">${steps.map(x=>`<li${nt}>${own?esc(x):x}</li>`).join('')}</ol>`};
/* dentro de uma publicação partilhada */
function sharedBody(p){
 const c=KINDS[topicOfKind(p.kind)];if(!c)return '';
 return `<details class="shared" ${cur().v==='post'?'open':''}><summary>${p.kind==='recipe'?'Ver receita':'Ver ideia'}</summary>${lists(c,lines(p.items),lines(p.details),true)}</details>`;
}
const sharedCard=(p,sc)=>{const img=safeImg(p.image_url),likes=(p.post_likes||[]).length;return `<button class="scard" data-act="go" data-v="post" data-id="${esc(p.id)}" data-sc="${sc}">${img?`<img src="${img}" alt="" loading="lazy">`:''}<span class="t" data-nt>${esc(p.title||'')}</span><small>${p.anonymous?'<span>Anónima</span>':`<span data-nt>${esc(who(p))}</span>`} · ${ic(P.heart,12)} ${likes} · ${ic(P.chat,12)} ${(p.comments||[]).length}</small></button>`};
function sharedSection(k,max){
 const c=KINDS[k];if(!c)return '';
 const head2=`<h2 class="sec s">${c.title.toUpperCase()}</h2>`;
 if(!online())return head2+`<div class="empty">Entra na tua conta para veres e partilhares com a comunidade.<br><button class="link" data-act="go" data-v="login">Entrar</button></div>`;
 const sc='kind-'+c.kind,l=C.posts[sc];
 return head2+`<button class="btn" data-act="sheet" data-s="share" data-k="${k}" style="margin-bottom:14px">${ic(P.plus,18)} ${c.btn}</button>`+(l?(l.length?`<div class="sgrid">${l.slice(0,max||l.length).map(p=>sharedCard(p,sc)).join('')}</div>${max&&l.length>max?`<button class="btn small ghost" data-act="go" data-v="topic" data-k="${k}" style="margin-bottom:16px">Ver todos os looks</button>`:''}`:`<div class="empty">${c.none}</div>`):waiting('posts:'+sc));
}
function loadShared(k){if(KINDS[k]&&online()){load('posts:kind-'+KINDS[k].kind);load('blocks')}}

V.idea={tab:'home',html:p=>{
 const i=IDEAS[p.id],d=DETAIL[p.id];if(!i||!d)return `<div class="page">${head('Ideia','')}</div>`;
 const c=KINDS[i.k],on=S.saved.includes(i.id);
 return `<div class="page">${head(i.t,i.d,{right:`<button class="heart ${on?'on':''}" data-act="saveidea" data-id="${i.id}" aria-pressed="${on}" aria-label="Guardar ideia">${ic(P.heart)}</button>`})}
 <div class="hero">${photoImg(IMG[i.id],'',960)}<i class="ilus">Imagem ilustrativa</i></div><p class="note">${d.meta}</p>
 ${d.photos?`<div class="inspo">${d.photos.map(k=>`<button data-act="zoom" data-k="${k}" aria-label="Ampliar imagem">${photoImg(k,'',330)}</button>`).join('')}</div>`:''}
 ${lists(c,d.items,d.steps)}${d.q?`<div class="web">${webLink('https://www.google.com/search?tbm=shop&q='+encodeURIComponent(d.q),'Procurar produtos')}${webLink('https://www.pinterest.com/search/pins/?q='+encodeURIComponent(i.t),'Pinterest')}</div><p class="note">São tipos de produto, não marcas. Lê os rótulos e experimenta primeiro numa pequena zona. Se tiveres um problema de pele ou alergias, fala com um dermatologista.</p>`:''}<button class="btn ghost mt" data-act="go" data-v="topic" data-k="${i.k}">${c.title}</button></div>`}};
ACT.zoom=d=>sheet(`<div class="hero">${photoImg(d.k,'',960)}</div><button class="btn ghost" data-act="close">Fechar</button>`);

SHEETS.share=d=>{const c=KINDS[d.k];tmpImg=null;sheet(`<h2 class="h2">${c.btn}</h2><form data-form="share" data-k="${d.k}" class="stack" novalidate><label class="pimg pick" for="pimgin" id="pimgprev">${ic(P.cam,22)}<span>Adicionar foto</span></label><input type="file" id="pimgin" accept="image/*" hidden data-change="tmpimg"><textarea class="field" id="sh-f" name="f" placeholder="A tua frase (opcional)" maxlength="400" aria-label="A tua frase (opcional)" style="min-height:84px"></textarea><input class="field" id="sh-t" name="t" placeholder="${c.name}" maxlength="80" aria-label="${c.name}"><textarea class="field" id="sh-i" name="i" placeholder="${c.itemsPh}" maxlength="1500" aria-label="${c.items}"></textarea><textarea class="field" id="sh-s" name="s" placeholder="${c.stepsPh}" maxlength="3000" aria-label="${c.steps}"></textarea><fieldset class="vis"><legend class="meta">Quem partilha</legend><label><input type="radio" name="v" value="" checked><span>Mostrar o meu perfil</span></label><label><input type="radio" name="v" value="anon"><span>Partilhar sem aparecer</span></label><p class="note">Sem aparecer, as outras utilizadoras veem «Anónima» e a partilha não fica no teu perfil. A equipa MAELLE vê quem partilhou, para moderação. Se comentares, o comentário leva o teu nome.</p></fieldset><p class="note" style="margin:0">Partilha só fotografias e textos teus.</p>${c.warn?`<p class="note" style="margin:0">${c.warn}</p>`:''}<p class="err" role="alert"></p><button class="btn" type="submit">Publicar</button></form>`)};
FORM.share=(fd,f)=>{
 const c=KINDS[f.dataset.k],t=fd.get('t').trim(),i=fd.get('i').trim(),s=fd.get('s').trim(),frase=fd.get('f').trim(),anon=fd.get('v')==='anon',img=tmpImg,sc='kind-'+c.kind;
 if(!online())return ferr(f,'Entra na tua conta para partilhares.');
 if(!img)return ferr(f,'Adiciona uma fotografia.');
 if(t.length<3)return ferr(f,'Escreve um nome com pelo menos 3 letras.');
 if(c.kind==='recipe'&&i.length<3)return ferr(f,'Escreve os ingredientes.');
 if(s.length<3)return ferr(f,'Explica os passos.');
 act(async()=>{const body={author_id:S.auth.uid,kind:c.kind,title:t,items:i||null,details:s,body:frase,image_url:await uploadImage(img,'post',anon)};if(anon)body.anonymous=true;
  try{await add('posts',body)}catch(e){await dropMedia([body.image_url]);throw e}tmpImg=null},'Publicado',['posts:'+sc,'posts:'+myKey()]);
};
