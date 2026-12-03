'use strict';
/* ---------- utilitários ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>iso(new Date());
const MONTHS=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const longDate=s=>{const a=s.split('-').map(Number);return a[2]+' de '+MONTHS[a[1]-1]};
const eur=n=>n.toFixed(2).replace('.',',')+' €';
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const ageOf=s=>{const b=new Date(s),n=new Date();let a=n.getFullYear()-b.getFullYear();const m=n.getMonth()-b.getMonth();if(m<0||(m===0&&n.getDate()<b.getDate()))a--;return a};
const ic=(p,s)=>`<svg width="${s||22}" height="${s||22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const star=(s,c)=>`<svg width="${s}" height="${Math.round(s*1.5)}" viewBox="0 0 40 60" aria-hidden="true"><path fill="${c||'var(--sand)'}" d="M20 0C21.5 18 24 24 40 30C24 36 21.5 42 20 60C18.5 42 16 36 0 30C16 24 18.5 18 20 0Z"/></svg>`;
const P={
 bell:'<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>',
 video:'<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
 gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 plan:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M9 15l2 2 4-4"/>',
 club:'<path d="M12 3c.8 5 2.6 7.2 8 9-5.4 1.8-7.2 4-8 9-.8-5-2.6-7.2-8-9 5.4-1.8 7.2-4 8-9z"/>',
 chat:'<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
 bag:'<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
 heart:'<path d="M12 20s-8-4.7-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.3 12 20 12 20z"/>',
 back:'<path d="M15 5l-7 7 7 7"/>', next:'<path d="M9 5l7 7-7 7"/>', plus:'<path d="M12 5v14M5 12h14"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', check:'<path d="M5 12l5 5 9-10"/>',
 cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 repeat:'<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
 gift:'<rect x="3" y="8" width="18" height="4"/><path d="M12 8v13M5 12v9h14v-9M12 8c-2-4-6-3-5 0 .5 1.5 3 1.5 5 0zM12 8c2-4 6-3 5 0-.5 1.5-3 1.5-5 0z"/>',
 grid:'<path d="M4 4h16v16H4zM4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>',
 reel:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M10 8.5l6 3.5-6 3.5z"/>',
 lines:'<path d="M5 6h14M5 12h14M5 18h9"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 pen:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
 flower:'<circle cx="12" cy="12" r="3"/><path d="M12 9V3M12 15v6M9 12H3M15 12h6"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-4 3.2-5.5 6.5-5.5s5.7 1.5 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .6 3.2 2.2 3.5 5.2"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
 tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
 spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
 send:'<path d="M4 12l16-8-6 16-3-7z"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7"/>',
 hanger:'<path d="M12 7a2 2 0 1 0-2-2M12 7v2l9 6a1 1 0 0 1-.6 1.8H3.6A1 1 0 0 1 3 15z"/>',
 store:'<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9c0 2 4 2 4 0 0 2 4 2 4 0 0 2 4 2 4 0 0 2 4 2 4 0M10 20v-6h4v6"/>',
 shield:'<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/>'
};

/* ---------- estado ---------- */
const KEY='maelle-v3';
const D=()=>({color:'',auth:null,owner:null,snap:null,role:'user',user:null,session:false,onboarded:false,age18:false,blocked18:false,profile:{username:'',bio:'',photo:''},interests:[],saved:[],events:[],tasks:[],goals:[],habits:[],wishes:[],boards:[],favs:[],brands:[],ch:{},journal:[],words:{},likes:{},looks:[],hair:'',skin:{d:'',am:[],pm:[]},bnotes:{},groups:{},mygroups:[],gposts:null,posts:null,qa:null,myprods:[],mysvc:[],covers:{},blocked:[],reports:[],shelf:{},mybooks:[],sales:null,rooms:null,myrooms:[]});
let S=D();
try{const raw=localStorage.getItem(KEY);if(raw)S=Object.assign(D(),JSON.parse(raw))}catch(e){}
function seed(){
 if(!S.posts)S.posts=[
  {id:'s1',a:'Inês',ago:'2 h',l:14,t:'Comecei a rotina de pele de três passos e já noto diferença. Quem mais está nesta?',c:[{a:'Marta',t:'Eu! Vou em duas semanas.'}]},
  {id:'s2',a:'Beatriz',ago:'5 h',l:9,t:'Guardei hoje o meu moodboard de verão: tons de areia, linho e muito azul.',c:[]},
  {id:'s3',a:'Carolina',ago:'ontem',l:21,t:'Dica de domingo: dez minutos a planear a semana mudam tudo.',c:[]}];
 if(!S.qa)S.qa=[
  {id:'q1',q:'Qual a melhor ordem para aplicar sérum e hidratante?',a:[{by:'Marta',t:'Primeiro o sérum, depois o hidratante e, de manhã, o protetor solar.'}]},
  {id:'q2',q:'Sugestões de destinos para um fim de semana de outono?',a:[]}];
 if(!S.gposts){S.gposts={};GROUPS.forEach(g=>{S.gposts[g.id]=g.seed.map((x,i)=>({id:g.id+'-'+i,a:x.a,ago:'ontem',l:3,t:x.t,c:[]}))})}
 if(!S.sales)S.sales=BOOK_SALES.map(x=>Object.assign({},x));
 if(!S.rooms){S.rooms={};Object.keys(ROOM_SEED).forEach(k=>{S.rooms[k]=ROOM_SEED[k].map((x,i)=>({id:k+'-'+i,a:x.a,t:x.t}))})}
}
seed();
function store(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){return false}}
function save(){const ok=store();scheduleSync();return ok}
function commit(msg){if(!save())toast('Sem espaço para guardar neste dispositivo.');else if(msg)toast(msg);render(true)}
const uname=()=>S.profile.username||(S.user&&S.user.name)||'Tu';
/* abre a fotografia sem a ler toda para memória; se o formato não abrir (ex.: HEIC), tenta outro método */
function openImg(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);(window.createImageBitmap?createImageBitmap(file):Promise.reject()).then(ok,no)};im.src=u})}
async function readImg(file,max,q){const im=await openImg(file),w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h)throw new Error('imagem');const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);if(im.close)im.close();const d=c.toDataURL('image/jpeg',q);if(d.length<100)throw new Error('imagem');return d}
/* fotografias das publicações: boa qualidade no servidor; sem sessão ficam no dispositivo, por isso mais pequenas */
const readPhoto=file=>online()?readImg(file,2048,.9):readImg(file,640,.76);

/* dados derivados */
const allProds=()=>S.myprods.concat(PRODUCTS);
const allSvc=()=>S.mysvc.concat(SERVICES);
const allBooks=()=>S.mybooks.concat(BOOKS);
const allGroups=()=>S.mygroups.concat(GROUPS);
const findItem=id=>allProds().find(p=>p.id===id)||allSvc().find(p=>p.id===id);
const isBlocked=n=>S.blocked.indexOf(n)>=0;
const brandName=p=>{const b=BRANDS.find(x=>x.id===p.b);return b?b.n:(p.bn||'')};
/* ilustrações originais (tools/ilustracoes.py), usadas quando ainda não há foto */
const art=k=>`img/${TOPICS[k]?k:'moda'}.svg`;
const picture=src=>`<img src="${src}" alt="" loading="lazy">`;
const itemPic=x=>x.img?picture(x.img):slotPic('p-'+x.id,'',500,'bag');
/* fotografias da MAELLE (img/f/) e CC0 do Wikimedia Commons (ver creditos.html); se não carregarem, aparece a ilustração */
const PHOTOS={
 hfato:"Blazer Jackets on Rack (Unsplash).jpg",
 hcafe:"Man working on laptop outside (Unsplash).jpg",
 hganga:"Man with a red and blue bag (Unsplash).jpg",
 hcasaco:"Man-red-coat-mountains (Unsplash).jpg",
 hcapuz:"Hooded man near green thicket (Unsplash).jpg",
 hbone:"Man leaning against his hand (Unsplash).jpg",
 hmochila:"Man looking out (Unsplash).jpg",
 hcores:"Men in colorful suits (Unsplash).jpg",
 bolo:"Blueberry Dessert (Unsplash).jpg",
 macacao:"Turquoise Jumpsuit (Unsplash).jpg",
 mala:"Checking Her Purse (Unsplash).jpg",
 compras:"Shopping freak (Unsplash).jpg",
 inverno:"Woman in winter (Unsplash).jpg",
 rua:"Young woman standing at San Francisco crossroads (Unsplash).jpg",
 gorro:"Hooded woman in snow (Unsplash).jpg",
 urbano:"Swag girl (Unsplash).jpg",
 cabelo:"Ombre Hair (Unsplash).jpg",
 cafe:"Red shirt woman in a cafe (Unsplash).jpg",
 olhar:"Woman looking into distance (Unsplash).jpg",
 quarto:"NY loft bedroom (Unsplash).jpg",
 canto:"Getting cozy with a book (Unsplash).jpg",
 plantas:"Cozy greenhouse (Unsplash).jpg",
 vela:"Candle in candle holder (Unsplash).jpg",
 luz:"My little Candlelight (Unsplash).jpg",
 casa:"Cozy white house (Unsplash).jpg",
 malas:"Pack A Bag (Unsplash).jpg",
 roteiro:"Plan a lifetime adventure (Unsplash).jpg",
 caminhada:"Hiker with a large backpack (Unsplash).jpg",
 saco:"Leather duffel bag on the ground (Unsplash).jpg",
 mochila:"Fjallraven Kanken backpack (Unsplash).jpg",
 cereais:"Bowl of Cereal (Unsplash).jpg",
 massa:"Pasta in Bed (Unsplash).jpg",
 salada:"Healthy Lentil Salad (Unsplash).jpg",
 brunch:"Brunching with Friends (Unsplash).jpg",
 lapis:"Taking notes with a pencil (Unsplash).jpg",
 camara:"The Photographers Backpack (Unsplash).jpg",
 aparas:"Pencil shavings on a notebook (Unsplash).jpg",
 caneta:"Pen on a notebook (Unsplash).jpg",
 mesa:"White work table with notes, smartphone and laptop (Unsplash).jpg",
 secretaria:"Ruler and laptop on a desk (Unsplash).jpg",
 arquivo:"Archive storage (Unsplash).jpg",
 caderno:"New text notebook (Unsplash).jpg",
 leitora:"Woman reading a book (Unsplash).jpg",
 colo:"Woman reading a book on lap (Unsplash).jpg",
 estante:"Bookshelf (Unsplash).jpg",
 moda:"Women's_clothes_store_(Unsplash).jpg",
 beleza:'Makeup-beauty-lipstick-make-up_(24030573540).jpg',
 decoracao:'Living_room_(Unsplash).jpg',
 viagens:'Woman_on_sandy_beach_(Unsplash).jpg',
 receitas:'Healthy_Trendy_Brunch_(Unsplash).jpg',
 criatividade:'Watercolor_Flowers_(Unsplash).jpg',
 organizacao:'Coffee,_notebooks_and_pen_(Unsplash).jpg',
 livros:'Open_book_(Unsplash).jpg',
 vestido:'Woman_in_a_dress_(Unsplash).jpg',
 loja:'Little_Black_Dress_(Unsplash).jpg',
 convivio:'Coffee,_flowers_and_books_(Unsplash).jpg',
 /* fotografias escolhidas pela MAELLE (recortes em img/f/) */
 f_casual:'img/f/casual.jpg',f_desporto:'img/f/desporto.jpg',f_street:'img/f/street.jpg',f_elegante:'img/f/elegante.jpg',f_minimal:'img/f/minimal.jpg',f_h_casual:'img/f/h_casual.jpg'
};
const PHOTO_ART={hfato:'moda',hcafe:'moda',hganga:'moda',hcasaco:'moda',hcapuz:'moda',hbone:'moda',hmochila:'moda',hcores:'moda',bolo:'receitas',vestido:'moda',loja:'moda',convivio:'livros',macacao:'moda',mala:'moda',compras:'moda',inverno:'moda',rua:'moda',gorro:'moda',urbano:'moda',cabelo:'beleza',cafe:'beleza',olhar:'beleza',quarto:'decoracao',canto:'decoracao',plantas:'decoracao',vela:'decoracao',luz:'decoracao',casa:'decoracao',malas:'viagens',roteiro:'viagens',caminhada:'viagens',saco:'viagens',mochila:'viagens',cereais:'receitas',massa:'receitas',salada:'receitas',brunch:'receitas',lapis:'criatividade',camara:'criatividade',aparas:'criatividade',caneta:'organizacao',mesa:'organizacao',secretaria:'organizacao',arquivo:'organizacao',caderno:'organizacao',leitora:'livros',colo:'livros',estante:'livros',f_casual:'moda',f_desporto:'moda',f_street:'moda',f_elegante:'moda',f_minimal:'moda',f_h_casual:'moda'};
/* larguras que o Wikimedia aceita; pedir outra dá erro */
const THUMBS=[120,250,330,500,960];
const thumbW=w=>THUMBS.find(t=>t>=w)||960;
const photo=(k,w)=>PHOTOS[k].startsWith('img/')?PHOTOS[k]:'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(PHOTOS[k]).replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29')+'?width='+thumbW(w||960);
const RETRY=[700,2200];
document.addEventListener('error',e=>{const t=e.target;if(t.tagName!=='IMG'||!t.dataset.fb)return;
 const n=+t.dataset.n||0,src=t.getAttribute('src');
 if(n<RETRY.length&&src.indexOf('https:')===0){t.dataset.n=n+1;setTimeout(()=>{t.src=src.replace(/&retry=\d+$/,'')+'&retry='+(n+1)},RETRY[n]);return}
 t.src=t.dataset.fb;delete t.dataset.fb},true);
/* cada sítio tem a sua capa (espaço) e nenhuma fotografia se repete. Sem fotografia, fica um fundo bege.
   A administração troca qualquer capa em "Imagens da app" (imagens.js). */
const SLOTS={
 's-welcome':'img/boasvindas.jpg','s-signup':'img/criarconta.jpg','s-login':'img/f/romantico.jpg',
 't-moda':'moda','t-beleza':'beleza','t-decoracao':'decoracao','t-viagens':'viagens','t-receitas':'receitas','t-criatividade':'criatividade','t-organizacao':'organizacao','t-livros':'livros',
 'pw-casual':'f_casual','pw-moderno':'urbano','pw-elegante':'f_elegante','pw-minimalista':'f_minimal','pw-streetwear':'f_street','pw-classico':'loja','pw-desportivo':'f_desporto','pw-vintage':'cafe','pw-boho':'inverno','pw-romantico':'vestido','pw-basicos':'macacao','pw-alternativo':'gorro',
 'pm-casual':'f_h_casual','pm-moderno':'hcores','pm-elegante':'hfato','pm-minimalista':'hcafe','pm-streetwear':'hcapuz','pm-classico':'hganga','pm-desportivo':'hbone','pm-vintage':'hcasaco','pm-basicos':'hmochila',
 'i-m3':'mala','i-b1':'olhar','i-b2':'cabelo','i-b3':'compras','i-b4':'quarto','i-d1':'canto','i-d2':'casa','i-d3':'plantas','i-d4':'vela',
 'i-v1':'malas','i-v2':'rua','i-v3':'roteiro','i-v4':'caminhada','i-r1':'cereais','i-r2':'massa','i-r3':'salada','i-r4':'bolo','i-c1':'lapis','i-c2':'caderno','i-c3':'camara','i-c4':'aparas',
 'i-o1':'caneta','i-o2':'mesa','i-o3':'secretaria','i-o4':'arquivo','i-l1':'leitora','i-l2':'convivio','i-l3':'colo','i-l4':'estante',
 'o-o7':'mochila','b-saved':'luz','b-groups':'brunch','b-edit':'saco'};
/* fotografias trocadas pela administração */
const IMGKEY='maelle_imagens';
const appURLok=u=>/^https:\/\/bgfnsnxaugvsscdctwse\.supabase\.co\/storage\/v1\/object\/public\/media\/app\/[A-Za-z0-9._-]+$/.test(u);
let APPIMG={};try{Object.entries(JSON.parse(localStorage.getItem(IMGKEY))||{}).forEach(([k,u])=>{if(appURLok(u))APPIMG[k]=u})}catch(e){}
const slotSrc=(s,w)=>APPIMG[s]||(SLOTS[s]?(SLOTS[s].startsWith('img/')?SLOTS[s]:photo(SLOTS[s],w)):'');
function slotImg(s,cls,w){const src=slotSrc(s,w);if(!src)return '';const k=SLOTS[s],fb=art(!APPIMG[s]&&k?PHOTO_ART[k]||k:'moda');return `<img ${cls?`class="${cls}"`:''} src="${src}" data-slot="${s}" data-fb="${fb}" alt="" loading="lazy" referrerpolicy="no-referrer">`}
const slotPic=(s,cls,w,icon)=>slotImg(s,cls,w)||`<span class="nopic${cls?' '+cls:''}" aria-hidden="true">${ic(P[icon||'flower'])}</span>`;
const banner=k=>slotImg('b-'+k,'banner');
/* botão que só a administração vê, por baixo da capa */
const editImg=s=>online()&&S.role==='admin'?`<label class="btn small ghost editimg">${ic(P.cam,16)} Mudar imagem<input type="file" accept="image/jpeg,image/png,image/webp" data-change="appimg" data-slot="${s}" class="vh"></label>`:'';
/* ecrãs que podem ter uma fotografia por baixo do título */
const BANNERS=['interests','saved','boards','board','agenda','tasks','goals','habits','wishes','recs','shop','brands','sell','favs','challenges','creative','digital','cevents','posts','people','follows','inbox','groups','qa','room'];
/* fundo por trás da inicial de quem ainda não tem foto */
const initial=(n,sz)=>`<span class="av ini" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.45)}px"><b>${esc(String(n).charAt(0).toUpperCase())}</b></span>`;
const tileBg=s=>{const u=slotSrc(s,500);return u?`background:linear-gradient(to top,rgba(64,55,47,.74),rgba(64,55,47,.18)),url(${u}) center/cover,#8A7766`:'background:linear-gradient(160deg,#B49C85,#7C6857)'};
const grad=k=>TOPICS[k]?`linear-gradient(160deg,${TOPICS[k].tint[0]},${TOPICS[k].tint[1]})`:'linear-gradient(160deg,#EBE1D3,#D8C5AD)';

/* ---------- navegação ---------- */
const V={};
let stack=[{v:'splash'}];
const cur=()=>stack[stack.length-1];
function go(v,p){stack.push({v:v,p:p||{}});render()}
function back(){if(stack.length>1)stack.pop();render()}
function tab(v){stack=[{v:v,p:{}}];render()}
const TABS=[['home','Início','home'],['myplace','My Place','plan'],['club','Club','club'],['community','Comunidade','chat'],['edit','The Edit','bag'],['me','Perfil','user']];
function render(keep){
 const c=cur(),el=$('#view'),sc=el.scrollTop,atEnd=el.scrollHeight-sc-el.clientHeight<80;
 let def=V[c.v];
 if(S.blocked18&&!S.session&&['welcome','signup','login'].indexOf(c.v)>=0)def=V.underage;
 if(typeof applyTheme==='function')applyTheme();
 el.innerHTML=def.html(c.p||{});
 $('#app').classList.toggle('has-tabs',!!def.tab);
 $('#tabs').innerHTML=TABS.map(t=>`<button data-act="tab" data-v="${t[0]}" class="${def.tab===t[0]?'on':''}" ${def.tab===t[0]?'aria-current="page"':''}>${ic(P[t[2]],22)}<span>${t[1]}</span></button>`).join('');
 const bk=BANNERS.indexOf(c.v)>=0&&banner(c.v),h1=bk&&!el.querySelector('.banner')&&el.querySelector('h1');
 if(h1){const next=h1.nextElementSibling;(next&&next.classList.contains('sub')?next:h1).insertAdjacentHTML('afterend',bk)}
 el.scrollTop=keep?sc:0;
 /* nas conversas, as mensagens ficam em baixo, junto ao teclado */
 if(el.querySelector('.page.chat')&&(!keep||atEnd))el.scrollTop=el.scrollHeight;
 if(typeof paintBadge==='function')paintBadge();
 if(def.after)def.after(c.p||{});
}
/* teclado: as abas escondem-se e o ecrã encolhe para a caixa de escrever ficar mesmo por cima dele */
{const typing=on=>document.body.classList.toggle('typing',on),isBox=e=>e&&e.matches&&e.matches('input,textarea')&&e.closest('.page.chat');
 document.addEventListener('focusin',e=>{if(isBox(e.target)){typing(true);setTimeout(()=>{const v=$('#view');if(v)v.scrollTop=v.scrollHeight},350)}});
 document.addEventListener('focusout',e=>{if(isBox(e.target))setTimeout(()=>{if(!isBox(document.activeElement))typing(false)},80)});
 if(window.visualViewport){const vv=visualViewport,fit=()=>{const kb=vv.scale>1.01?0:Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop));document.documentElement.style.setProperty('--kb',kb+'px')};vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit)}}
let tt=null;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2400)}
function sheet(html){const r=$('#sheet');r.innerHTML=`<div class="sheet-bg" data-act="bg"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;const f=r.querySelector('input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]),textarea');if(f&&window.matchMedia('(pointer:fine)').matches)f.focus()}
function closeSheet(){$('#sheet').innerHTML=''}
const ferr=(f,m)=>{const e=f.querySelector('.err');if(e)e.textContent=m};
let tmpImg=null,tmpVid=null,photoTmp=null;

/* ---------- peças partilhadas ---------- */
const head=(title,sub,o)=>{o=o||{};return `<div class="bar">${o.noBack?'<span></span>':`<button class="icon-btn" data-act="back" aria-label="Voltar">${ic(P.back)}</button>`}<span class="bar-r">${o.right||''}</span></div><h1 class="h1">${title}</h1>${sub?`<p class="sub">${sub}</p>`:''}`};
const avatar=sz=>S.profile.photo?`<span class="av" style="width:${sz}px;height:${sz}px"><img src="${S.profile.photo}" alt=""></span>`:initial(uname(),sz);
const menu=(icon,t,p,act,feat)=>`<button class="menu ${feat?'feat':''}" ${act}><span class="ic">${ic(P[icon]||P.user,22)}</span><span class="tx"><span class="t">${t}</span><span class="p">${p}</span></span><span class="ch">${ic(P.next,18)}</span></button>`;
const delBtn=(l,id)=>`<button class="del" data-act="del" data-l="${l}" data-id="${id}" aria-label="Apagar">${ic(P.trash,18)}</button>`;
const chk=(on,l,id,f)=>`<button class="chk ${on?'on':''}" data-act="toggle" data-l="${l}" data-id="${id}" data-f="${f}" aria-pressed="${!!on}" aria-label="Marcar como feito">${ic(P.check,16)}</button>`;
const openBtn=(i,inner)=>DETAIL[i.id]?`<button class="open" data-act="go" data-v="idea" data-id="${i.id}" aria-label="${i.t}">${inner}</button>`:inner;
const ideaCard=i=>{const on=S.saved.includes(i.id),d=DETAIL[i.id];return `<article class="idea big">${openBtn(i,slotPic('i-'+i.id,'cover',500))}<div><h3>${i.t}</h3><p>${i.d}</p>${d?`<button class="link" data-act="go" data-v="idea" data-id="${i.id}">${i.id[0]==='r'?'Ver receita':'Ver ideia'}</button>`:''}</div><button class="heart ${on?'on':''}" data-act="saveidea" data-id="${i.id}" aria-pressed="${on}" aria-label="Guardar ideia">${ic(P.heart)}</button></article>`};
const monthKey=()=>today().slice(0,7);
function streak(h){let n=0;const d=new Date();if(h.days.indexOf(iso(d))<0)d.setDate(d.getDate()-1);while(h.days.indexOf(iso(d))>=0){n++;d.setDate(d.getDate()-1)}return n}
/* um lembrete que se repete aparece em todos os dias seguintes que lhe correspondem */
function occurs(e,k){
 if(e.date===k)return true;const r=e.repeat;if(!r||r==='none'||k<e.date)return false;
 if(r==='daily')return true;
 if(r==='weekly')return Math.round((Date.parse(k)-Date.parse(e.date))/864e5)%7===0;
 return k.slice(8)===e.date.slice(8);
}
/* a próxima data (hoje ou depois) de um evento; vazio se já passou */
function nextDate(e){const t=today();if(e.date>=t)return e.date;if(!e.repeat||e.repeat==='none')return '';
 const d=new Date();for(let i=0;i<63;i++){const k=iso(d);if(occurs(e,k))return k;d.setDate(d.getDate()+1)}return ''}
function nextEvent(){return S.events.map(e=>Object.assign({},e,{date:nextDate(e)})).filter(e=>e.date).sort((a,b)=>(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99')))[0]}
function skinToday(){if(S.skin.d!==today())S.skin={d:today(),am:[],pm:[]};return S.skin}
const webLink=(href,label)=>`<a class="btn ghost" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>`;
const contactHTML=c=>{if(!c)return '';const u=/^https?:\/\//i.test(c)?c:null;return u?`<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">Abrir contacto</a>`:`<div class="card cream" style="margin:0"><span class="meta">Contacto</span><p style="margin:6px 0 0;font-size:15px;overflow-wrap:anywhere" id="ctxt">${esc(c)}</p></div><button class="btn ghost" data-act="copyc">Copiar contacto</button>`};
