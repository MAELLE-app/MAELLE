'use strict';
/* Lembretes criados por cada pessoa. Ficam na agenda e avisam enquanto a app está aberta;
   para tocar com a app fechada, passam-se para o calendário do telemóvel (ficheiro .ics). */
const REPEATS=[['none','Não repetir'],['daily','Todos os dias'],['weekly','Todas as semanas'],['monthly','Todos os meses']];
const repeatName=r=>(REPEATS.find(x=>x[0]===(r||'none'))||REPEATS[0])[1];
const myReminders=()=>S.events.filter(e=>e.reminder).sort((a,b)=>((nextDate(a)||'9')+(a.time||'')).localeCompare((nextDate(b)||'9')+(b.time||'')));
function reminderCard(e){const n=nextDate(e);
 return `<div class="card reminder"><div class="row-between"><h3 class="h3" data-nt>${esc(e.t)}</h3>${delBtn('events',e.id)}</div>
 <span class="meta">${n?(n===today()?'<span>Hoje</span>':`<span>${longDate(n)}</span>`):'<span>Já passou</span>'}${e.time?` <span data-nt>· ${e.time}</span>`:''}</span>${e.repeat&&e.repeat!=='none'?` <span class="tg">${repeatName(e.repeat)}</span>`:''}
 ${n?`<p style="margin:12px 0 0"><button class="btn small ghost" data-act="ics" data-id="${e.id}">${ic(P.bell,16)} Pôr no calendário do telemóvel</button></p>`:''}</div>`}
V.reminders={tab:'myplace',html:()=>{const l=myReminders();return `<div class="page">${head('Os meus lembretes','Escreve o que não queres esquecer e quando.')}<button class="btn" data-act="sheet" data-s="reminder">${ic(P.plus,18)} Novo lembrete</button>
 <div class="mt">${l.map(reminderCard).join('')||'<div class="empty">Ainda não tens lembretes. Cria o primeiro.</div>'}</div>
 <p class="note">A MAELLE avisa-te quando está aberta. Para o telemóvel tocar com a app fechada, toca em «Pôr no calendário do telemóvel».</p></div>`}};
SHEETS.reminder=()=>sheet(`<h2 class="h2">Novo lembrete</h2><form data-form="reminder" class="stack mt" novalidate><input class="field" id="rl-t" name="t" placeholder="Ex.: Tomar vitaminas, ligar à avó" maxlength="80" aria-label="O que queres lembrar?"><label class="meta" for="rl-d">Dia</label><input class="field" id="rl-d" name="date" type="date" value="${today()}"><label class="meta" for="rl-h">Hora</label><input class="field" id="rl-h" name="time" type="time" value="09:00"><label class="meta" for="rl-r">Repetir</label><select class="field" id="rl-r" name="repeat">${REPEATS.map(r=>`<option value="${r[0]}">${r[1]}</option>`).join('')}</select><p class="err" role="alert"></p><button class="btn" type="submit">Guardar lembrete</button></form>`);
FORM.reminder=(fd,f)=>{const t=fd.get('t').trim(),date=fd.get('date'),time=fd.get('time')||'';
 if(!t)return ferr(f,'Escreve o que queres lembrar.');if(!date)return ferr(f,'Escolhe uma data.');if(!time)return ferr(f,'Escolhe uma hora.');
 const e={id:uid(),t:t,date:date,time:time,note:'',reminder:true,repeat:fd.get('repeat')};
 if(!nextDate(e))return ferr(f,'Essa data já passou.');
 /* se a hora de hoje já passou, não avisa de imediato */
 if(date<=today()&&time<=hhmm())markRung(e);
 S.events.push(e);closeSheet();commit('Lembrete guardado')};

/* ---------- calendário do telemóvel ---------- */
const icsText=s=>String(s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/([,;])/g,'\\$1');
function icsFor(e){
 const d=(nextDate(e)||e.date).replace(/-/g,''),t=(e.time||'09:00').replace(':','')+'00',stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const freq={daily:'DAILY',weekly:'WEEKLY',monthly:'MONTHLY'}[e.repeat];
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MAELLE//PT','BEGIN:VEVENT','UID:'+e.id+'@maelle','DTSTAMP:'+stamp,'DTSTART:'+d+'T'+t,'DURATION:PT15M',freq?'RRULE:FREQ='+freq:'','SUMMARY:'+icsText(e.t),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsText(e.t),'TRIGGER:PT0S','END:VALARM','END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n')+'\r\n';
}
ACT.ics=d=>{const e=S.events.find(x=>x.id===d.id);if(!e)return;
 const url=URL.createObjectURL(new Blob([icsFor(e)],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download='lembrete-maelle.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 toast('Abre o ficheiro para o juntar ao calendário.')};

/* ---------- aviso com a app aberta ---------- */
const hhmm=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
function markRung(e){S.rung=S.rung||{};S.rung[e.id]=today()}
const dueReminders=()=>S.session?S.events.filter(e=>e.reminder&&occurs(e,today())&&(e.time||'00:00')<=hhmm()&&(S.rung||{})[e.id]!==today()):[];
function ring(){
 if(document.hidden||$('#sheet').innerHTML)return;const l=dueReminders();if(!l.length)return;
 l.forEach(markRung);save();
 sheet(`<h2 class="h2">Lembrete</h2>${l.map(e=>`<div class="item"><span class="time">${e.time}</span><span class="tx" data-nt>${esc(e.t)}</span></div>`).join('')}<div class="stack mt"><button class="btn" data-act="close">Está visto</button></div>`);
}
setInterval(ring,20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)ring()});
setTimeout(ring,1500);

/* no Início, os lembretes de hoje ficam à vista */
{const o=V.home;V.home={tab:o.tab,after:o.after,html:p=>{const l=S.events.filter(e=>e.reminder&&occurs(e,today())).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
 const h=o.html(p);return l.length?h.replace('<h2 class="sec" style="margin-top:22px">DISCOVER</h2>',m=>`<button class="card cream today" data-act="go" data-v="reminders"><span class="meta">Lembretes de hoje</span>${l.slice(0,4).map(e=>`<span class="line" data-nt>${e.time} · ${esc(e.t)}</span>`).join('')}</button>`+m):h}}}
