/* Imagens da app: a administração muda qualquer capa; a mudança aparece a todas. */
const isImgAdmin=()=>online()&&S.role==='admin';
const SCREENS={myplace:'My Place',beauty:'Beauty & Style',finder:'Style Finder',finderm:'Style Finder · Homem',club:'The Club',community:'Community',edit:'The Edit',rooms:'Clube de Livros',
 interests:'Interesses',saved:'Coleções',boards:'Moodboards',board:'Moodboard',agenda:'A minha agenda',tasks:'Minha lista de tarefas',goals:'Os meus objetivos',habits:'Os meus hábitos',wishes:'Minha lista de desejos',
 recs:'Recommendations',shop:'Shop',brands:'Brands',sell:'Vender na MAELLE',favs:'MY Favorites',challenges:'Desafios Mensais',creative:'Atividade Criativa',digital:'Filmes',cevents:'Eventos & Conteúdos Especiais',
 posts:'Publicações',people:'Encontrar pessoas',follows:'Seguidores',inbox:'Mensagens',groups:'Grupos',qa:'Perguntas & Respostas',room:'Conversa'};
/* [chave, título do grupo, [[espaço, nome]]] */
const imgGroups=()=>{const looks=l=>l.map(o=>['o-'+o.id,o.t]);return [
 ['entrada','Entrada',[['s-welcome','Boas-vindas'],['s-signup','Criar conta'],['s-login','Iniciar sessão']]],
 ['temas','Temas',Object.keys(TOPICS).map(k=>['t-'+k,TOPICS[k].card])],
 ['ela','Estilos para ela',PIN_STYLES.map(x=>['pw-'+styleId(x[0]),x[0]])],
 ['ele','Estilos para ele',PIN_STYLES.filter(x=>!x[2]).map(x=>['pm-'+styleId(x[0]),x[0]])],
 ['oela','Outfits para ela',looks(OUTFITS)],['oele','Outfits para ele',looks(OUTFITS_M)],
 ...Object.keys(TOPICS).map(k=>['i'+k,TOPICS[k].card,TOPICS[k].ideas.map(i=>['i-'+i.id,i.t])]),
 ['ecras','Topo dos ecrãs',Object.keys(SCREENS).map(k=>['b-'+k,SCREENS[k]])],
 ['loja','Loja e marcas',BRANDS.map(b=>['m-'+b.id,b.n]).concat(PRODUCTS.map(p=>['p-'+p.id,p.n]),SERVICES.map(p=>['p-'+p.id,p.n]))],
 ['outras','Clube e outras',[['x-mood','Moodboards'],['x-saved','Coleções'],['x-room','Salas de conversa']].concat(BEAUTY.map(s=>['bt-'+s.k,s.t]),CHALLENGES.map(c=>['ch-'+c.id,c.t]),CLUB_EVENTS.map(e=>['ev-'+e.id,e.t]))]]};
let IMGOPEN='entrada',imgBusy=false;
const imgPick=(slot,label,cls)=>`<label class="${cls}">${label}<input type="file" accept="image/jpeg,image/png,image/webp" data-change="appimg" data-slot="${slot}" class="vh"></label>`;
const imgRow=([slot,name])=>`<div class="imgrow">${slotPic(slot,'thumbimg',120)}<div class="tx"><b>${name}</b><small>${APPIMG[slot]?'Escolhida por ti':SLOTS[slot]?'Imagem inicial':'Sem imagem'}</small><div class="acts">${imgPick(slot,'Mudar','btn small imgbtn')}${APPIMG[slot]?`<button class="btn small ghost" data-act="appimgreset" data-slot="${slot}">Repor</button>`:''}</div></div></div>`;
V.images={tab:'community',html:()=>{
 checkOwner();if(!isImgAdmin())return `<div class="page">${head('Imagens da app','')}<div class="empty">Esta área é só para a administração.</div></div>`;
 return `<div class="page">${head('Imagens da app','Toca em Mudar e escolhe uma fotografia. A mudança aparece a todas.')}<p class="note">Usa só fotografias tuas ou que tenhas licença para usar.</p>${imgGroups().map(([k,t,l])=>`<button class="acc" data-act="imgg" data-k="${k}" aria-expanded="${IMGOPEN===k}">${t}${ic(P.next,20)}</button>${IMGOPEN===k?`<div class="accbody">${l.map(imgRow).join('')}</div>`:''}`).join('')}</div>`},after:()=>loadImages()};
ACT.imgg=d=>{IMGOPEN=IMGOPEN===d.k?'':d.k;render(true)};
function setAPPIMG(m){APPIMG=m;try{localStorage.setItem(IMGKEY,JSON.stringify(m))}catch(e){}}
/* vai buscar as imagens escolhidas; não redesenha por cima de um formulário a meio */
async function loadImages(){
 try{const l=await sbFetch('/rest/v1/app_images?select=slot,url&limit=500');if(!Array.isArray(l))return;
  const m={};l.forEach(r=>{if(r&&appURLok(r.url))m[r.slot]=r.url});
  const same=o=>JSON.stringify(Object.entries(o).sort());if(same(m)===same(APPIMG))return;
  setAPPIMG(m);
  if(![...document.querySelectorAll('#view input,#view textarea,#sheet input,#sheet textarea')].some(e=>!['file','checkbox','radio','hidden'].includes(e.type)&&e.value))render(true);
 }catch(e){console.warn(e.message)}
}
CHANGE.appimg=async el=>{
 const f=el.files[0],slot=el.dataset.slot;el.value='';if(!f||imgBusy||!isImgAdmin())return;
 imgBusy=true;let url='';
 try{
  const data=await readImg(f,1080,.82).catch(()=>{throw Object.assign(new Error('Não foi possível abrir essa imagem. Tenta outra fotografia ou tira-a com a câmara.'),{shown:true})});
  toast('A enviar a imagem…');
  const bin=atob(data.split(',')[1]),buf=Uint8Array.from(bin,c=>c.charCodeAt(0)),path='app/'+slot+'-'+Date.now()+'.jpg';
  await api('/storage/v1/object/media/'+path,{method:'POST',headers:{'Content-Type':'image/jpeg'},body:new Blob([buf],{type:'image/jpeg'})});
  url=SB_URL+'/storage/v1/object/public/media/'+path;
  const old=APPIMG[slot];
  await api('/rest/v1/app_images?on_conflict=slot',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:{slot:slot,url:url,updated_at:new Date().toISOString()}});
  setAPPIMG(Object.assign({},APPIMG,{[slot]:url}));url='';render(true);toast('Imagem atualizada');
  if(old)await dropMedia([old]);
 }catch(e){if(url)await dropMedia([url]);toast(e.shown||e.offline?e.message:'Não foi possível guardar a imagem.');console.warn(e.message)}
 finally{imgBusy=false}
};
ACT.appimgreset=async d=>{
 if(imgBusy||!isImgAdmin())return;imgBusy=true;
 try{const old=APPIMG[d.slot];await api('/rest/v1/app_images?slot=eq.'+encodeURIComponent(d.slot),{method:'DELETE'});
  const m=Object.assign({},APPIMG);delete m[d.slot];setAPPIMG(m);render(true);toast('Imagem reposta');await dropMedia([old])}
 catch(e){toast(e.offline?e.message:'Não foi possível concluir.');console.warn(e.message)}
 finally{imgBusy=false}
};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')loadImages()});
loadImages();
