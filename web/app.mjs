import {dateKey,shift,minutes,clock,readTime,getDay,sample,restore,quickAdd,place,ask,plan,delay,gaps} from './core.mjs'
import {esc,dial} from './art.mjs'
import {pages,button,link} from './pages.mjs'
import {view} from './views.mjs'
const $=q=>document.querySelector(q)
const app=$('#app'), modal=$('dialog'), notice=$('#notice')
const storage='day-planner-pro-v1',historyStack=[]
let state,warning='',noticeTimeout,lastMinute,origin,started
try{
  const stored=localStorage.getItem(storage)
  state=stored?restore(stored):sample()
}catch{state=sample();warning='Stored data unavailable. Using a temporary sample. Download a backup from Account.'}
const v={today:dateKey(),key:dateKey(),page:'Today',flash:0,flip:false,notes:false,collapsed:false,sheet:false,reply:'',elapsed:0,running:false}
const now=()=>minutes(new Date())
const cursor=()=>v.key===v.today?now():0
const day=()=>getDay(state,v.key)
const find=id=>[...day().blocks,...day().tasks].find(b=>b.id===Number(id))
function show(message,undo=false){
  clearTimeout(noticeTimeout)
  notice.innerHTML=esc(message)+(undo?button('undo','Undo'):'')
  noticeTimeout=setTimeout(()=>notice.replaceChildren(),6000)
}
function save(){
  if(!warning)try{localStorage.setItem(storage,JSON.stringify(state))}catch{warning='Browser storage unavailable. Save a backup from Account.'}
}
function render(){
  if(origin)cancelMove()
  const routeKey=v.page+v.key
  const samePage=app.dataset.route===routeKey
  const animate=samePage&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  const oldTop=new Map()
  if(animate)for(const row of app.querySelectorAll('[data-item]')){
    oldTop.set(row.id,row.getBoundingClientRect().top)
  }
  const scrollTop=app.querySelector('aside')?.scrollTop||0
  app.dataset.route=routeKey
  const drafts=new Map()
  if(samePage)for(const input of app.querySelectorAll('.field input,textarea[name="notes"]')){
    if(input.value!==input.defaultValue)drafts.set(input.form.dataset.form,input.value)
  }
  const focused=document.activeElement
  const sel=focused?.closest('form')?.dataset.form
  const keep=sel&&app.contains(focused)&&focused.name?{value:focused.value,name:focused.name,at:focused.selectionStart}:null
  document.documentElement.dataset.theme=state.profile.theme
  document.title=v.page+' | Day Planner Pro'
  v.undo=!!historyStack.length
  app.className=v.page==='Today'&&!v.collapsed?'withPanel':''
  app.classList.toggle('enter',!samePage)
  app.innerHTML=view(state,v,day(),now())
  const hero=app.querySelector('.hero')
  if(hero){
    const move=(x,y)=>{
      hero.style.setProperty('--lean',x+'px')
      hero.style.setProperty('--rise',y+'px')
    }
    const follow=e=>{
      const r=hero.getBoundingClientRect()
      move((e.clientX-r.left)/r.width*20-10,(e.clientY-r.top)/r.height*12-6)
    }
    hero.onpointermove=follow
    hero.onpointerdown=follow
    hero.onpointerleave=hero.onpointercancel=hero.onblur=()=>move(0,0)
    hero.addEventListener('focusin',()=>move(6,-4))
    hero.addEventListener('focusout',()=>move(0,0))
  }
  if(samePage&&$('aside'))$('aside').scrollTop=scrollTop
  for(const input of app.querySelectorAll('.field input,textarea[name="notes"]')){
    if(drafts.has(input.form.dataset.form))input.value=drafts.get(input.form.dataset.form)
  }
  if(animate)for(const row of app.querySelectorAll('[data-item]')){
    const top=row.getBoundingClientRect().top
    const delta=oldTop.get(row.id)-top
    if(delta&&top<innerHeight&&top>-90){
      const shift=Math.min(190,Math.max(-190,delta))
      row.animate([{transform:'translateY('+shift+'px)',opacity:.4},{transform:'none',opacity:1}],{duration:430,easing:'cubic-bezier(.21,1.19,.32,1)'})
    }
  }
  if($('#live'))$('#live').textContent=new Date().toTimeString().slice(0,8)
  if(keep){
    const input=$(`form[data-form="${sel}"] [name="${keep.name}"]`)
    if(input){input.value=keep.value;input.focus({preventScroll:true});if(keep.at!=null)input.setSelectionRange(keep.at,keep.at)}
  }
  if(warning)app.insertAdjacentHTML('beforeend','<p class="warning">'+esc(warning)+'</p>')
}
function route(){
  let page
  try{page=decodeURIComponent(location.hash.slice(1))}catch{}
  v.page=pages.includes(page)?page:'Today'
  Object.assign(v,{key:v.today,running:false,elapsed:0,sheet:false,flash:0,flip:false})
  modal.close()
  render()
  window.scrollTo(0,0)
}
function commit(action,reply=false){
  const before=JSON.stringify(state)
  try{
    const message=action()||'Saved.'
    const changed=JSON.stringify(state)!==before
    if(changed){
      historyStack.push(before)
      if(historyStack.length>25)historyStack.shift()
      save()
    }
    if(reply)v.reply=message
    else if(changed)v.reply=''
    if(modal.open)modal.close()
    render()
    show(message,changed)
    return true
  }catch(e){
    state=JSON.parse(before)
    if(modal.open)$('#problem').textContent=e.message
    else show(e.message)
    return false
  }
}
function dialog(title,body){
  modal.innerHTML=`<div class="row"><h2>${title}</h2>${button('cancel','Close')}</div>${body}<p id="problem" role="alert"></p>`
  modal.showModal()
  modal.querySelector('input,textarea')?.focus()
}
function edit(item){
  const available=gaps(day().blocks,state.profile.start,state.profile.stop).find(([a,b])=>b-a>=item.length)
  dialog('Edit block',`<form data-form="edit" data-id="${item.id}"><label>Title<input name="title" required maxlength="120" value="${esc(item.title)}"></label>
    <div class="row"><label>Date<input name="date" type="date" value="${v.key}" required></label><label>Time<input name="time" type="time" value="${clock(item.start??available?.[0]??state.profile.start)}" required></label></div>
    <label>Minutes<input type="number" name="length" min="1" max="1440" required value="${item.length}"></label>
    <label class="todo"><input name="fixed" type="checkbox" ${item.fixed?'checked':''}>Fixed appointment</label>
    <label class="todo"><input name="priority" type="checkbox" ${item.priority>1?'checked':''}>High priority</label>
    <div class="row"><button class="primary" name="op" value="save">Schedule</button><button name="op" value="queue">To tasks</button>${button('remove','Delete',`data-id="${item.id}"`)}</div></form>`)
}
function remove(id){
  for(const k of ['tasks','blocks'])day()[k]=day()[k].filter(t=>t.id!==Number(id))
}
function increment(key,value){
  if(key==='pages'){
    const amount=Math.min(value,state.total-state.pages)
    day().reading+=amount
    state.pages+=amount
  }else if(['water','steps'].includes(key))day()[key]+=value
  else if(key==='savings')state.savings+=value
}
function voice(btn){
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!Speech)return show('Dictation unavailable. Type your sentence instead.')
  if(!confirm('Your browser may send audio to its speech service. Start dictation?'))return
  const rec=new Speech(),field=btn.form.elements.text
  rec.lang='en-US'
  rec.onresult=e=>{field.value=e.results[0][0].transcript;field.focus()}
  rec.onerror=()=>show('Could not transcribe. Type your sentence instead.')
  rec.start()
}
function results(query){
  const match=t=>t.toLowerCase().includes(query.toLowerCase())
  $('#results').innerHTML=pages.filter(match).map(page=>link(page)).join('')+[...day().blocks,...day().tasks].filter(t=>match(t.title)).map(t=>button('edit',esc(t.title),`data-id="${t.id}"`)).join('')||'No matches on this day.'
}
document.addEventListener('click',e=>{
  if(e.target.closest('#results a'))modal.close()
  const target=e.target.closest('[data-act]')
  if(!target)return
  const {act,id,key,value}=target.dataset
  const item=find(id),d=day()
  const change=fn=>commit(()=>{fn()})
  switch(act){
    case 'jump':$('#item'+id)?.scrollIntoView({block:'center'});$('#item'+id+' button[data-act="edit"]')?.focus({preventScroll:true});break
    case 'quick':dialog('Add task','<form data-form="quick"><label>Task or appointment<input required name="text" maxlength="250" placeholder="Gym at 5, buy milk"></label><button class="primary">Add</button></form>');break
    case 'search':dialog('Search','<input id="search" aria-label="Search pages and tasks" placeholder="Pages and tasks"><div id="results"></div>');results('');break
    case 'cancel':modal.close();break
    case 'assistant':case 'notes':v.notes=act==='notes';render();break
    case 'collapse':v.collapsed=true;v.sheet=false;render();break
    case 'show':v.collapsed=false;v.sheet=true;render();break
    case 'voice':voice(target);break
    case 'theme':change(()=>state.profile.theme=state.profile.theme==='light'?'dark':'light');break
    case 'plan':commit(()=>plan(state,v.key,cursor()),true);break
    case 'late':commit(()=>delay(state,v.key,cursor(),30),true);break
    case 'first':commit(()=>ask(state,v.key,cursor(),'first'),true);break
    case 'bill':location.hash='Money';break
    case 'review':
      if(d.closed){change(()=>d.closed=false);break}
      dialog('Close the day',`<p>${d.blocks.filter(t=>t.done).length} completed · ${d.tasks.length} unscheduled</p>
      <form data-form="review"><label>What went well?<textarea name="review" maxlength="3000">${esc(d.review)}</textarea></label><label class="todo"><input type="checkbox" name="carry">Carry unfinished flexible items to tomorrow</label><button class="primary">Finish day</button></form>`)
      break
    case 'done':change(()=>item.done=!item.done);break
    case 'edit':edit(item);break
    case 'remove':change(()=>remove(id));break
    case 'inc':change(()=>increment(key,+value));break
    case 'today':case 'date':case 'nextDay':case 'prev':
      v.key=key||(act==='today'?v.today:shift(v.key,act==='prev'?-1:1));render();break
    case 'tick':change(()=>state.checked=state.checked.includes(id)?state.checked.filter(t=>t!==id):[...state.checked,id]);break
    case 'turn':change(()=>state.turn++);break
    case 'pay':change(()=>{
      if(state.paid){
        const paidDay=getDay(state,state.paidDate||v.today)
        paidDay.spent=Math.max(0,paidDay.spent-11)
      }else{
        d.spent+=11
        state.paidDate=v.today
      }
      state.paid=!state.paid
    });break
    case 'goal':change(()=>{
      if(state.checked.includes(v.key))throw Error('Already logged today.')
      if(state.goal>=30)throw Error('Goal reached.')
      state.goal++
      state.checked.push(v.key)
    });break
    case 'timer':v.running=!v.running;started=Date.now()-v.elapsed*1000;render();break
    case 'restart':v.running=false;v.elapsed=0;render();break
    case 'record':
      if(!v.elapsed)return show('Start the timer before logging a workout.')
      change(()=>{state.load[6]+=Math.ceil(v.elapsed/60);v.running=false;v.elapsed=0});break
    case 'flip':v.flip=!v.flip;render();break
    case 'next':v.flash=(v.flash+1)%state.flash.length;v.flip=false;render();break
    case 'stop':change(()=>state.travelDay=+id);break
    case 'export':{
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}))
      a.download='day-planner-'+v.today+'.json'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),1000)
      break
    }
    case 'reset':
      if(confirm('Replace this planner with the Maya sample?')){
        warning=''
        change(()=>state=sample())
      } break
    case 'undo':
      if(historyStack.length){
        state=JSON.parse(historyStack.pop())
        v.reply='';v.flash=0;v.flip=false
        save();render();show('Change undone.')
      } break
  }
})
document.addEventListener('submit',e=>{
  e.preventDefault()
  const f=e.target,id=f.dataset.id,action=f.dataset.form
  const data=Object.fromEntries(new FormData(f))
  for(const k in data)data[k]=data[k].trim()
  if(action==='auth'){
    location.hash=({Login:'Today',Register:'Welcome','Forgot password':'Reset password','Reset password':'Login'})[v.page]
    return
  }
  const d=day()
  const ok=commit(()=>{
    if(Object.values(data).some(v=>!v)&&!['notes','review','journal'].includes(action))throw Error('Fill out the required fields.')
    switch(action){
      case 'quick':return quickAdd(state,v.key,data.text)
      case 'ask':return ask(state,v.key,cursor(),data.text)
      case 'notes':d.notes=data.notes;break
      case 'review':
        d.closed=true
        d.review=data.review
        if(data.carry){
          const tomorrow=getDay(state,shift(v.today,1))
          tomorrow.tasks.push(...d.tasks)
          d.tasks=[]
          for(const item of d.blocks.filter(t=>!t.fixed&&!t.done)){
            const {start,...t}=item
            tomorrow.tasks.push(t)
            remove(t.id)
          }
        }
        break
      case 'edit':{
        const item={...find(id),title:data.title,length:+data.length,priority:data.priority?2:1,fixed:false,done:false}
        if(e.submitter?.value==='queue'){
          remove(id)
          delete item.start
          getDay(state,data.date).tasks.push(item)
          return 'Queued for '+data.date+'.'
        }
        const result=place(state,v.key,item,data.date,readTime(data.time))
        getDay(state,data.date).blocks.find(t=>t.id===item.id).fixed=!!data.fixed
        return result
      }
      case 'profile':
        data.start=readTime(data.start)
        data.stop=readTime(data.stop)
        data.currency=data.currency.toUpperCase()
        if(data.start>=data.stop)throw Error('Choose an end after the start.')
        state.profile=data
        if(v.page==='Welcome')location.hash=data.persona
        break
      case 'health':Object.assign(d,{workout:data.workout,sleep:+data.sleep,meal:data.meal});break
      case 'money':state.budget=+data.budget;d.spent=+data.spent;break
      case 'shopping':case 'books':case 'homework':state[action].push(data.value);break
      case 'journal':d.mood=+data.mood;d.review=data.review;break
      case 'race':case 'exam':state[action]=data.date;break
      case 'grade':state.grade.push(+data.value);break
      case 'flash':state.flash.push([data.q,data.a]);v.flip=false;v.flash=state.flash.length-1;break
      case 'plant':
        if(data.end<=data.start)throw Error('Harvest must follow sowing.')
        state.plants.push([data.name,data.start,data.end]);break
    }
  },action==='ask')
  if(ok&&['quick','ask','shopping','books','homework','flash','grade'].includes(action)){
    $(`form[data-form="${action}"]`)?.reset()
  }
})
document.addEventListener('input',e=>{if(e.target.id==='search')results(e.target.value)})
document.addEventListener('change',async e=>{
  if(e.target.id==='chosen'&&e.target.value){v.key=e.target.value;render()}
  if(e.target.id==='import'&&e.target.files.length){
    try{
      const file=e.target.files[0]
      if(file.size>5000000)throw Error('File too large. Choose a backup under 5 MB.')
      const next=restore(await file.text())
      if(confirm('Replace your current planner with this backup?')){
        warning=''
        commit(()=>{state=next;return 'Backup restored.'})
      }
    }catch(e){show(e.message)}
  }
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')cancelMove()
  if(['Enter',' '].includes(e.key)&&e.target.classList.contains('arc')){
    e.preventDefault()
    e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))
  }
  if(e.key==='Escape'&&v.sheet&&!modal.open){v.sheet=false;render()}
})
function cancelMove(){
  origin?.row.classList.remove('moving')
  origin?.target?.classList.remove('drop')
  origin=null
}
function destination(e){
  const row=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-target]')
  return row!==origin.row&&row?.dataset.target?row:null
}
app.addEventListener('pointerdown',e=>{
  const row=e.target.closest('[data-movable]')
  if(!row||!e.isPrimary||e.button!==0||e.target.closest('[data-act="done"]'))return
  origin={row,pointer:e.pointerId,x:e.clientX,y:e.clientY}
})
document.addEventListener('pointermove',e=>{
  if(origin?.pointer!==e.pointerId)return
  if(!origin.moving){
    if(Math.hypot(e.clientX-origin.x,e.clientY-origin.y)<6)return
    origin.moving=true
    origin.row.setPointerCapture(e.pointerId)
    origin.row.classList.add('moving')
  }
  const target=destination(e)
  if(origin.target===target)return
  origin.target?.classList.remove('drop')
  origin.target=target
  target?.classList.add('drop')
})
document.addEventListener('pointerup',e=>{
  if(origin?.pointer!==e.pointerId)return
  const target=origin.moving&&destination(e)
  const item=find(origin.row.dataset.item)
  cancelMove()
  if(target&&item)commit(()=>place(state,v.key,item,v.key,Number(target.dataset.target)))
})
document.addEventListener('pointercancel',cancelMove)
window.addEventListener('blur',cancelMove)
window.addEventListener('hashchange',route)
route()
lastMinute=now()
save()
setInterval(()=>{
  const t=new Date()
  if(dateKey(t)!==v.today){
    v.today=dateKey(t)
    if(v.page!=='Calendar')v.key=v.today
    render()
  }
  if($('#live'))$('#live').textContent=t.toTimeString().slice(0,8)
  if(lastMinute!==now()){
    lastMinute=now()
    if(v.page==='Today'&&!modal.open&&!document.activeElement.closest('form')&&!origin)render()
    else if($('#dial'))$('#dial').innerHTML=dial(day(),now())
  }
  if(v.running){
    const total=Math.floor((Date.now()-started)/1000)
    const yoga=v.page==='Yoga'
    const stage=Math.floor(v.elapsed/30)
    v.elapsed=total
    if(yoga&&total>=120){
      v.running=false;v.elapsed=0
      commit(()=>{state.sessions++;return 'Flow complete.'})
    }else if(yoga&&Math.floor(total/30)!==stage)render()
    else if($('#timer'))$('#timer').textContent=yoga?'0:'+String(30-v.elapsed%30).padStart(2,'0'):Math.floor(total/60)+':'+String(total%60).padStart(2,'0')
  }
},1000)
