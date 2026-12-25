import {shift,daysUntil,noon,clock} from './core.mjs'
import {esc,icon} from './art.mjs'
export const bases=['Today','Calendar','Pages','Goals','Health','Money','Family','Books','Journal']
export const personas=['Yoga','Athlete','Garden','Student','Traveller']
export const auth=['Login','Register','Forgot password','Reset password']
export const pages=[...bases,...personas,'Account','Welcome',...auth]
export const button=(act,text,attr='')=>`<button type="button" data-act="${act}" ${attr}>${text}</button>`
export const round=(act,symbol,label,attr='')=>button(act,icon(symbol),`class="round" aria-label="${label}" title="${label}" ${attr}`)
export const link=(page,title=page)=>`<a href="#${page}">${title}</a>`
export const bar=(n,max=100)=>`<span class="track"><span style="width:${Math.max(0,Math.min(100,100*n/max))}%"></span></span>`
export const count=(key)=>{const d=daysUntil(key);return d>0?d+'d':d===0?'Today':-d+'d ago'}
const panel=(title,content,cls='')=>`<section class="card ${cls}"><h2>${title}</h2>${content}</section>`
const field=(key,label,value='',type='text',attrs='')=>`<label>${label}<input name="${key}" type="${type}" value="${esc(value)}" required maxlength="90" ${attrs}></label>`
const form=(id,fields,submit='Save')=>`<form data-form="${id}">${fields}<button class="primary">${submit}</button></form>`
const more=(key,label='Add item')=>form(key,field('value',label),'Add')
const add=(key,value)=>button('inc','+ '+value,`data-key="${key}" data-value="${value}"`)
const list=(s,id,items)=>items.map((item,i)=>`<label class="todo"><input type="checkbox" data-act="tick" data-id="${id}-${i}" ${s.checked.includes(id+'-'+i)?'checked':''}>${esc(item)}</label>`).join('')
const format=key=>noon(key).toLocaleDateString('en-US',{month:'short',day:'numeric'})
const chart=(values,labels,max=Math.max(1,...values))=>`<div class="chart">${values.map((n,i)=>`<div><small>${n}</small><i style="height:${n/max*88}px"></i>${labels[i]}</div>`).join('')}</div>`
const timer=(info,running)=>`<div class="timer ${running?'active':''}"><b id="timer">${info}</b></div><div class="row">${button('timer',running?'Pause':'Start','class="primary"')}${button('restart','Restart')}</div>`
const jar=(value,max)=>`<div class="jar" style="--full:${Math.min(100,value/max*100)}%"></div>`
function mountain(){
  return `<svg aria-hidden="true" viewBox="0 0 300 140"><path fill="#92b3dc" d="M0 140L80 25 184 140"/><path fill="#567db3" d="M70 140L186 10 300 140"/><path fill="#eef8ff" d="M154 46L186 10 221 50 194 38 189 44 179 36"/><path fill="#529a89" d="M0 99Q133 135 300 89V140H0"/><path d="M42 140Q203 100 145 78T172 26" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 4"/><path fill="#f94f5a" d="M185 15V1h36l-12 6 12 6h-34v4"/></svg>`
}
export function profile(s,page){
  const p=s.profile
  return panel(page==='Account'?'Your preferences':'Make it yours',form('profile',
    field('name','First name',p.name,'text','maxlength="24"')+
    `<label>Favourite page<select name="persona">${personas.map(v=>`<option ${v===p.persona?'selected':''}>${v}</option>`).join('')}</select></label>
    <div class="row">${field('start','Day starts',clock(p.start),'time')}${field('stop','Day ends',clock(p.stop),'time')}</div>`+
    field('goal','Daily goal',p.goal)+field('currency','Currency code',p.currency,'text','pattern="[a-zA-Z]{3}"')+
    `<label>Appearance<select name="theme"><option>light</option><option ${p.theme==='dark'?'selected':''}>dark</option></select></label>`, page==='Account'?'Save preferences':'Get started'))+
    panel('Local data',`<p>Illustrative data stored on this browser. Anyone with this profile can read it. Export before clearing storage.</p>${button('export','Download backup')}<label>Restore JSON backup<input type="file" id="import" accept=".json"></label>${button('reset','Reset to sample')}<hr>Account preview only<p>${auth.map(v=>link(v)).join(' / ')} / ${link('Welcome')}</p>`)
}
export function identity(page){
  const pw=page!=='Forgot password'?field('secret','Sample password','','password','autocomplete="new-password" minlength="6"'):''
  return panel(page,`<p>Demo only. Use invented details. Nothing is sent or saved. This does not secure the planner.</p>${form('auth',field('email','Example email','maya@example.org','email')+pw,page==='Forgot password'?'Preview reset':page)}<hr>${auth.filter(v=>v!==page).map(v=>link(v)).join(' / ')}`,'identity')
}
const poses=['Mountain','Standing fold','Low lunge','Rest']
export const pose=i=>poses[i]
const stops=['Alfama','Baixa','Belém']
const map=idx=>`<svg viewBox="0 0 320 154" role="img" aria-label="Illustrated route through three Lisbon stops, day ${idx+1} selected"><rect width="320" height="154" rx="16" fill="#e7efd9"/><path d="M-2 22L300 96M0 100L320 20M10 80L100 2M160 0L20 140M100 150L250 0M0 125L312 65M155 12L299 120" stroke="white" stroke-width="7"/><path d="M0 117Q93 99 210 127T320 70V154H0" fill="#87cde7"/><path d="M264 64Q199 87 159 43T54 89" stroke="#3e7be4" fill="none" stroke-dasharray="6 4" stroke-width="4"/>${[[264,64],[159,43],[54,89]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===idx?10:6}" fill="${i===idx?'#fe6538':'#344899'}" stroke="white" stroke-width="3"/><text text-anchor="middle" x="${x}" y="${y-16}" fill="#164966" font-size="12">${stops[i]}</text>`).join('')}</svg>`
export function extra(s,v,day){
  const {page,today,elapsed,running,flash,flip}=v
  const prev=Array.from({length:7},(_,i)=>shift(today,i-6))
  const dates=prev.map(k=>noon(k).toLocaleDateString('en',{weekday:'short'}))
  const days=prev.map(k=>s.days[k]||{})
  switch(page){
    case 'Pages':
      return [...personas,...bases.slice(3),'Account'].map((name,i)=>`<a class="card pageLink tone${i%5}" href="#${name}">${icon(bases[i%bases.length])}<h2>${name}</h2>${icon('next')}</a>`).join('')
    case 'Goals':
      return panel('To the summit',mountain()+`<h3>${esc(s.profile.goal)}</h3><p>${s.goal} / 30 days</p>${bar(s.goal,30)}`+button('goal','Mark today complete'))+panel('Milestones',list(s,'goal',['Write down a plan','Keep a seven-day streak','Reach the halfway point','Celebrate day 30'])+link('Account','Change goal'))
    case 'Health':
      return panel('Hydration & steps',`<h3>${day.water} / 8 glasses ${add('water',1)}</h3>${bar(day.water,8)}<h3>${day.steps} / 8,000 steps ${add('steps',500)}</h3>${bar(day.steps,8000)}`)+panel('Daily log',form('health',field('sleep','Sleep in hours',day.sleep,'number','min="0" max="24" step=".25"')+field('workout','Workout',day.workout)+field('meal','Meal plan',day.meal)))
    case 'Money':
      return panel('Spending this month',`<h3>${s.profile.currency} ${Object.entries(s.days).filter(([key])=>key.slice(0,7)===today.slice(0,7)).reduce((n,[,d])=>n+d.spent,0)}</h3>${chart(days.map(d=>d.spent||0),dates)}`+form('money',field('spent','Spent today',day.spent,'number','min="0" max="100000"')+field('budget','Daily budget',s.budget,'number','min="1" max="100000"')))+panel('Travel fund',jar(s.savings,900)+`<p>${s.savings} / 900 ${add('savings',20)}</p><hr><p>Spotify · 11 · due ${format(s.bill)}</p>${button('pay',s.paid?'Paid · undo payment':'Pay from daily budget')}`)
    case 'Family':
      return panel('Shopping',list(s,'shop',s.shopping)+more('shopping'))+panel('Around the house',`<h3>${s.turn%2?'Ana':esc(s.profile.name)} on dishes</h3>${button('turn','Swap turns')}<p>Ana’s birthday · ${count(s.birthday)}</p>${list(s,'family',['Call Ana','Check in with family','Water the plants'])}${link('Garden','Check planting dates')}`)
    case 'Books':
      return panel(esc(s.book),`<h3>Page ${s.pages} / ${s.total} ${add('pages',10)}</h3>${bar(s.pages,s.total)}<p>Pages read in the past 7 days</p>${chart(days.map(d=>d.reading||0),dates)}`)+panel('Bookshelf',list(s,'books',s.books)+more('books','Book title')+'<h3>Last 10 weeks</h3>'+pixels(s,today,'reading',70))
    case 'Journal':
      return panel('Three good things',form('journal',`<label>Reflections<textarea name="review" maxlength="3000" rows="6">${esc(day.review)}</textarea></label><label>Mood, from low to bright<select name="mood">${[1,2,3,4,5].map(i=>`<option ${day.mood===i?'selected':''}>${i}</option>`).join('')}</select></label>`))+panel('Your year in pixels',pixels(s,today,'mood',365)+'<p>Last 365 days · darker means brighter mood. Grey means no entry.</p>'+chart(days.map(d=>d.mood||0),dates,5))
    case 'Yoga':{
      const i=Math.floor(elapsed/30)
      return panel(pose(i)||'Flow complete',timer('0:'+String(30-elapsed%30).padStart(2,'0'),running)+`<p>Follow the circle as it expands and settles. Each pose lasts 30 seconds.</p>`)+panel('Two-minute flow',poses.map((p,j)=>`<p>${j+1}. ${p} ${i===j?'· Now':i>j?'· Done':''}</p>`).join('')+bar(elapsed,120)+`<p>${s.sessions} sessions completed</p>`)
    }
    case 'Athlete':
      return panel('Race in '+count(s.race),`<svg viewBox="0 0 300 95" aria-label="Training track"><rect x="30" y="10" width="240" height="75" rx="37" fill="#daeed6" stroke="#de8165" stroke-width="16"/><rect x="30" y="10" width="240" height="75" rx="37" fill="none" stroke="white" stroke-dasharray="9 4"/></svg>`+timer(Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0'),running)+button('record','Log minutes')+form('race',field('date','Race day',s.race,'date')))+panel('Training minutes',chart(s.load,dates)+list(s,'training',['Base week · easy runs','Build week · hills','Peak week · long run','Taper · short runs','Race day']))
    case 'Garden':
      return panel('Garden bed',s.plants.map(([name,start,end])=>{
        const pct=Math.max(0,Math.min(1,daysUntil(today,start)/Math.max(1,daysUntil(end,start))))
        return `<div class="plant"><svg viewBox="0 0 70 90"><path fill="#ca8259" d="M9 63H60L52 89H17"/><g transform="translate(35 63) scale(${.2+pct*.8})"><path d="M0 0V-50" stroke="#348156" stroke-width="3"/><path d="M0-30Q0-59 30-59Q30-28 0-30M0-12Q-30-9-30-45Q0-43 0-12" fill="#5fa155"/></g></svg><div><b>${esc(name)}</b><p>Sow ${format(start)} · Pick ${format(end)}</p>${bar(pct,1)}</div></div>`
      }).join(''))+panel('Plant a new crop',form('plant',field('name','Crop')+field('start','Sow',today,'date')+field('end','Harvest',shift(today,60),'date'),'Plant'))
    case 'Student':
      return panel('Exam in '+count(s.exam),form('exam',field('date','Exam date',s.exam,'date'))+'<h3>Study plan</h3>'+list(s,'study',['Review notes','Do a practice paper','Check answers'])+list(s,'homework',s.homework)+more('homework','Homework'))+panel('Flashcards',button('flip',esc(s.flash[flash][Number(flip)]),'class="flash"')+button('next','Next card')+form('flash',field('q','Question')+field('a','Answer'),'Add card')+`<h3>Grade average · ${Math.round(s.grade.reduce((a,b)=>a+b)/s.grade.length)}%</h3>`+form('grade',field('value','Score out of 100','','number','min="0" max="100"'),'Log grade'))
    case 'Traveller':
      return panel('Lisbon itinerary',map(s.travelDay)+`<div class="row">${stops.map((v,i)=>button('stop','Day '+(i+1),`data-id="${i}" aria-pressed="${i===s.travelDay}"`)).join('')}</div><h3>${stops[s.travelDay]}</h3><p>${['Castle and the old lanes','Praça do Comércio and the riverfront','Monastery and the waterfront tower'][s.travelDay]}</p><small>Illustrative route</small>`)+panel('Trip checklist',list(s,'travel',['Confirm booking · Flight','Confirm booking · Hotel','Pack passport','Pack chargers','Pack a raincoat']))
    case 'Account':case 'Welcome':return profile(s,page)
  }
}
function pixels(s,today,key,n){
  return `<div class="pixels">${Array.from({length:n},(_,i)=>{
    const day=shift(today,i-n+1),value=s.days[day]?.[key]
    return `<span title="${day} · ${value||'No entry'}" style="opacity:${value?Math.min(1,.2+value/(key==='mood'?6:25)):.09}"></span>`
  }).join('')}</div>`
}
