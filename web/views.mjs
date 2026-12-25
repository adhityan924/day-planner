import {shift,noon,clock,current,duration,end,prioritize,daysUntil} from './core.mjs'
import {esc,icon,scene,dial,colors} from './art.mjs'
import {bases,auth,round,button,bar,count,identity,extra} from './pages.mjs'
const dateString=key=>noon(key).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})
const field=(type,placeholder)=>`<form data-form="${type}" class="field"><input name="text" autocomplete="off" maxlength="250" required aria-label="${type==='quick'?'Quick add':'Ask assistant'}" placeholder="${placeholder}">${round('voice','mic','Dictate with browser speech recognition')}<button class="round" aria-label="Send">${icon('send')}</button></form>`
const chip=name=>`<span class="chip">${icon(name)}</span>`
const greeting=now=>now<720?'morning':now<1080?'afternoon':'evening'
function nav(s,v){
  return `<nav aria-label="Planner">
    ${round('quick','add','Add task')}${round('search','search','Find a page or task')}
    ${bases.map((name,i)=>`<a href="#${name}" title="${name}" aria-label="${name}" ${v.page===name?'aria-current="page"':''} class="round ${i>2?'wide':''}">${icon(name)}</a>`).join('')}
    <div class="space"></div>
    ${v.page==='Today'?button('show','<i class="dot"></i>','class="round assistantDock" aria-label="Open assistant" title="Assistant"'):''}
    ${round('theme',s.profile.theme==='light'?'moon':'sun','Switch theme')}${round('undo','undo','Undo',v.undo?'':'disabled')}
    <a class="avatar" href="#Account" aria-label="Account">${esc(s.profile.name[0])}</a></nav>`
}
function metric(page,name,title,value,unit,text,percent,i,key,inc){
  return `<section class="metric tone${i}"><div class="row"><a href="#${page}">${chip(name)}${title}</a>${key?button('inc','+'+(inc===1?'':inc),`class="add" aria-label="Add ${inc} ${title}" data-key="${key}" data-value="${inc}"`):''}</div>
    <h3>${value} <span>${unit}</span></h3><p>${esc(text)}</p>${bar(percent)}</section>`
}
function stats(s,d){
  const cash=new Intl.NumberFormat('en-US',{style:'currency',currency:s.profile.currency,maximumFractionDigits:0})
  return `<div class="metrics">
  ${metric('Health','water','Water',d.water,'/ 8 glasses',d.water>=8?'Goal reached':(8-d.water)+' more to go',d.water/8*100,0,'water',1)}
  ${metric('Health','steps','Steps',d.steps.toLocaleString('en-US'),'/ 8k',d.steps>=8000?'Goal reached':(8000-d.steps).toLocaleString('en-US')+' to your 8,000 goal',d.steps/80,1,'steps',500)}
  ${metric('Books','Books','Reading',Math.round(s.pages/s.total*100)+'%','p. '+s.pages+'/'+s.total,s.book,s.pages/s.total*100,2,'pages',10)}
  ${metric('Money','Money','Left today',cash.format(s.budget-d.spent),'of '+cash.format(s.budget),s.paid?'Spotify paid':'Spotify · '+count(s.bill),100-d.spent/s.budget*100,3)}
  ${metric('Family','plane','Coming up',count(s.trip),'to Goa','Ana’s birthday · '+count(s.birthday),100-daysUntil(s.trip)/30*100,4)}
  </div>`
}
function hero(s,d,v,now){
  const ahead=d.blocks.filter(b=>!b.done&&end(b)>now).length+d.tasks.length
  return `<section class="hero">
    ${scene(d.closed?1320:now)}
    <div class="intro"><b>${dateString(v.today)}</b><span class="clock" title="Sample weather">${icon('sun')} <time id="live"></time> · 14° <small>Sample</small></span>
    <h1>${d.closed?'Good night':'Good '+greeting(now)},<br><em>${esc(s.profile.name)}.</em></h1>
    <p>${d.closed?'Day closed. Rest well.':ahead+' things still ahead today.'}</p></div>
    <div id="dial">${dial(d,now)}</div>
    <div class="quickRow">${field('quick','Gym at 5, buy milk')}${button('review',icon('moon')+(d.closed?'Reopen day':'Close the day'))}</div>
  </section>`
}
function assistant(s,d,v,now){
  const curr=current(d,now), next=d.blocks.find(b=>b.start>now&&!b.done)
  const row=(act,name,title,text,tone)=>button(act,chip(name)+'<span><b>'+title+'</b><small>'+esc(text)+'</small></span>'+icon('next'),`class="suggest tone${tone}"`)
  return `<aside class="${v.sheet?'open':''}"><div class="row"><div class="switch">${button('assistant','<i class="dot"></i>Assistant',`aria-pressed="${!v.notes}"`)}${button('notes','Notes',`aria-pressed="${v.notes}"`)}</div>${round('collapse','panel','Collapse panel')}</div>
  ${v.notes?`<form data-form="notes"><h2>Today’s notes</h2><textarea name="notes" rows="14" maxlength="6000" placeholder="Save a thought…">${esc(d.notes)}</textarea><button class="primary">Save notes</button></form>`:`
    <div class="orb"></div><h2>${d.closed?'Sleep well':greeting(now)[0].toUpperCase()+greeting(now).slice(1)}, <em>${esc(s.profile.name)}.</em></h2>
    <p>${curr?'You’re in <b>'+esc(curr.title)+'</b> until '+clock(end(curr))+'.':next?'Next is '+esc(next.title)+' at '+clock(next.start)+'.':'You have the rest of the day free.'}</p>
    ${row('plan','magic','Plan my day',d.tasks.length+' tasks need a time',2)}
    ${row('late','time','I’m running 30 min late',next?next.title+' is at '+clock(next.start):'Move remaining blocks',4)}
    ${row('bill','Money',s.paid?'Spotify paid':'Spotify · '+count(s.bill),s.profile.currency+' 11 · View budget',3)}
    ${row('first','list','What should I do first?',[...d.tasks].sort(prioritize)[0]?.title||next?.title||'Check your day',1)}
    ${v.reply?`<div class="reply" role="status">${esc(v.reply)} ${v.undo?button('undo','Undo'):''}</div>`:''}
    <div class="ask">${field('ask','Move lunch to 2pm')}<small>Local rules · Sample planner</small></div>`}
    </aside>`
}
function calendar(v){
  return `<div class="row dates">${round('prev','prev','Previous day')}<label>Choose date<input type="date" id="chosen" value="${v.key}"></label>${button('today','Today')}${round('nextDay','next','Next day')}</div>
  <div class="strip">${Array.from({length:7},(_,i)=>{
    const key=shift(v.key,i-3)
    return button('date',noon(key).toLocaleDateString('en',{weekday:'short'})+'<br>'+noon(key).getDate(),`data-key="${key}" aria-pressed="${v.key===key}"`)
  }).join('')}</div>${field('quick','Add a task or appointment')}`
}
export function timeline(s,d,v,now){
  const live=v.key===v.today
  let t=s.profile.start
  const gap=to=>{
    if(to<=t)return ''
    return `<div class="gap" data-target="${t}">${clock(t)} · ${duration(to-t)} free ${live&&t<=now&&now<to?'<strong>Now</strong>':''}</div>`
  }
  const item=(b,color)=>{
    const active=live&&current(d,now)===b
    return `<div class="block ${active?'now':''} ${b.done?'done':''}" style="--accent:${color}" data-target="${b.start??''}" ${!b.done&&!b.fixed?'data-movable':''} id="item${b.id}" data-item="${b.id}">
    ${b.start!=null?round('done',b.done?'check':b.fixed?'lock':'add',b.done?'Mark incomplete':'Mark done',`data-id="${b.id}"`):''}
    ${button('edit',`<b>${esc(b.title)}</b><small>${b.start!=null?clock(b.start)+' to '+clock(end(b))+' · ':b.priority>1?'High priority · ':''}${duration(b.length)}${b.fixed?' · Fixed':''}${active?' · Now':!b.done&&live&&end(b)<=now?' · Overdue':''}</small>`,`data-id="${b.id}"`)}
    ${round('edit','Journal','Edit '+esc(b.title),`data-id="${b.id}"`)}</div>`
  }
  return `<section class="timeline"><div class="row"><div><h2>${live?'Your day':dateString(v.key)}</h2><p>${duration(d.blocks.reduce((a,b)=>a+b.length,0))} planned${live&&current(d,now)?', now '+esc(current(d,now).title):''}</p></div>${button('late',icon('time')+'Running late')}</div>
  ${d.blocks.map((b,i)=>{const before=gap(b.start);t=end(b);return before+item(b,colors[i%colors.length])}).join('')}${gap(s.profile.stop)}
  <div class="row"><h2>Tasks · ${d.tasks.length}</h2>${button('plan','Plan my day','class="primary"')}</div>${d.tasks.map(b=>item(b,'#9aa5bf')).join('')||'<p>All tasks have a time.</p>'}</section>`
}
export function view(s,v,d,now){
  const page=v.page,isToday=page==='Today',authPage=auth.includes(page)
  const content=isToday?hero(s,d,v,now)+stats(s,d):authPage?`<div class="auth">${scene(now)}${identity(page)}</div>`:
  `<header class="hero banner">${scene(now,page)}<div class="intro"><b>${dateString(v.key)}</b><h1>${page}</h1></div></header>`+
  (page==='Calendar'?calendar(v):`<div class="panels">${extra(s,v,d)}</div>`)
  return `${nav(s,v)}<main>${content}${isToday||page==='Calendar'?timeline(s,d,v,now):''}</main>
  ${isToday?`${!v.collapsed?assistant(s,d,v,now):''}${button('show','<i class="dot"></i> Assistant','class="show"')}`:''}`
}
