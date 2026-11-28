/* A cor de cada pessoa: muda os botões e os fundos da sua app e aparece no seu perfil.
   O texto continua escuro, por isso as cores fortes são suavizadas nos botões e nos fundos. */
const COLOR_LIST=[['#D9BFC0','Rosa'],['#C8B6D9','Lilás'],['#AFC3D6','Azul'],['#B5C4AD','Verde'],['#D9A38F','Terracota'],['#E3C77D','Dourado'],['#8E3B4A','Bordô'],['#2F3A4A','Azul-marinho'],['#222222','Preto']];
const BASE_VARS={'--bg':'#F5F0E9','--sand':'#D8C5AD','--sand-deep':'#A99A8B','--cream':'#EBE1D3','--line':'#E6DCCF','--rose':'#D9BFC0','--rose-soft':'#EFE2E2'};
const validColor=c=>/^#[0-9a-f]{6}$/i.test(c||'');
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mixColor=(a,b,t)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const lum=h=>{const c=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
function colorVars(c){
 if(!validColor(c))return BASE_VARS;
 let s=c;while(lum(s)<.52)s=mixColor(s,'#FFFFFF',.1);
 return {'--bg':mixColor(s,'#FFFFFF',.8),'--sand':s,'--sand-deep':mixColor(s,'#40372F',.25),'--cream':mixColor(s,'#FFFFFF',.55),'--line':mixColor(s,'#FFFFFF',.45),'--rose':mixColor(s,'#FFFFFF',.2),'--rose-soft':mixColor(s,'#FFFFFF',.55)};
}
function applyTheme(){
 const root=document.documentElement.style,own=validColor(S.color),v=colorVars(S.color);
 Object.keys(BASE_VARS).forEach(k=>own?root.setProperty(k,v[k]):root.removeProperty(k));
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=v['--bg'];
}
/* o perfil de outra pessoa aparece com a cor dela */
const themeStyle=c=>Object.entries(colorVars(c)).map(e=>e[0]+':'+e[1]).join(';');
const coverHTML=c=>validColor(c)?`<div class="pcover" style="background:linear-gradient(160deg,${c},${mixColor(c,'#FFFFFF',.35)})" aria-hidden="true"></div>`:'';
function colorPicker(){
 const cur=validColor(S.color)?S.color.toUpperCase():'';
 const dot=(c,n)=>`<button class="dot ${cur===c?'on':''}" data-act="color" data-c="${c}" aria-pressed="${cur===c}" aria-label="${n}" title="${n}" style="background:${c||'#D8C5AD'}"></button>`;
 return `<div class="card"><p class="p14">Escolhe a cor da tua app e do teu perfil.</p><div class="dots">${dot('','Original')}${COLOR_LIST.map(x=>dot(x[0],x[1])).join('')}</div>
 <label class="mycolor"><input type="color" id="mycolor" value="${cur||'#D8C5AD'}"><span>Outra cor à tua escolha</span></label>
 ${cur?'<button class="link" data-act="color" data-c="">Voltar à cor original</button>':''}<p class="note">Nas cores muito fortes, os botões ficam mais suaves para o texto se ler bem. O teu perfil mostra a cor tal como a escolheste.</p></div>`;
}
function setColor(c){S.color=validColor(c)?c.toUpperCase():'';applyTheme();commit('Cor guardada')}
ACT.color=d=>setColor(d.c);
document.addEventListener('change',e=>{if(e.target.id==='mycolor')setColor(e.target.value)});
render(true);
