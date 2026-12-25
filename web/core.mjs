export const two = n => String(n).padStart(2, '0')
export const clock = m => two(Math.floor(m / 60) % 24) + ':' + two(m % 60)
export const minutes = d => 60 * d.getHours() + d.getMinutes()
export const dateKey = (d = new Date()) => [d.getFullYear(),two(d.getMonth()+1),two(d.getDate())].join('-')
export const noon = key => new Date(key + 'T12:00:00')
export function shift(key, days) {
  const d = noon(key)
  d.setDate(d.getDate() + days)
  return dateKey(d)
}
export const daysUntil = (key, from=dateKey()) => Math.round((noon(key)-noon(from))/86400000)
export const duration = m => [m>=60 && Math.floor(m/60)+'h', m%60 && m%60+'m'].filter(Boolean).join(' ') || '0m'
export const end = b => b.start + b.length
export const current = (day, now) => day.blocks.find(b => !b.done && b.start<=now && now<end(b))
export const prioritize = (a,b) => b.priority-a.priority || b.length-a.length
export const emptyDay = () => ({blocks:[],tasks:[],water:0,steps:0,spent:0,sleep:0,reading:0,workout:'',meal:'',notes:'',mood:0,review:'',closed:false})
export const getDay = (s,key) => s.days[key] ??= emptyDay()
export const task = (s,title,length=30,priority=1) => ({id:s.next++,title,length,priority,fixed:false,done:false})

export function sample(key=dateKey()){
  const s={version:1,next:1,profile:{name:'Maya',theme:'light',start:420,stop:1320,currency:'USD',persona:'Yoga',goal:'Make time to read'},days:{},
    pages:142,total:320,book:'The Lantern Keeper',budget:60,paid:false,trip:shift(key,18),birthday:shift(key,6),race:shift(key,35),exam:shift(key,12),bill:shift(key,1),
    savings:420,goal:7,turn:0,checked:[],grade:[83,91,87],travelDay:0,plants:[['Basil',shift(key,-16),shift(key,34)],['Peas',shift(key,-40),shift(key,18)],['Carrots',shift(key,-48),shift(key,36)]],
    sessions:0,load:[28,15,0,40,25,0,0],homework:['Sketch a cell','Read chapter 8'],shopping:['Bread','Tea'],books:['The Hidden Life of Trees','The Wind in the Willows'],flash:[['Capital of Portugal','Lisbon'],['Number of bones in an adult skeleton','206'],['Chemical symbol for iron','Fe']]}
  const day=getDay(s,key)
  Object.assign(day,{water:3,steps:4280,spent:18,sleep:7.5,reading:14,workout:'Morning walk',meal:'Pesto pasta'})
  day.blocks=[['Morning walk',450,45],['Breakfast',510,30],['Deep work: pitch deck',550,110],['Design review',690,60,true],['Lunch',780,45],['Write proposal',870,90],['Call Ana',1020,30],['Dinner',1140,60],['Reading',1260,45]].map(([title,start,len,fixed=false])=>({...task(s,title,len),start,fixed}))
  day.tasks=['Finish the pitch deck story','Send the brief','Book a train','Pick up flowers','Water plants','Call the dentist','Stretch','Write a journal entry'].map((title,i)=>task(s,title,[30,15,20,30,10,15,15,20][i],i<2?2:1))
  for(let i=1;i<70;i++)Object.assign(getDay(s,shift(key,-i)),{mood:1+((i*i*3+i*7+1)%7)%5,reading:(i*13)%24,spent:(i*7)%46})
  return s
}

export function gaps(blocks,from,to){
  const result=[]
  let cursor=from
  for(const b of [...blocks].sort((a,b)=>a.start-b.start)){
    if(b.start>cursor && cursor<to)result.push([cursor,Math.min(b.start,to)])
    cursor=Math.max(cursor,end(b))
  }
  if(cursor<to)result.push([cursor,to])
  return result
}

export function plan(s,key,now){
  const day=getDay(s,key)
  const left=[]
  let placed=0
  for(const t of day.tasks.sort(prioritize)){
    const slot=gaps(day.blocks,Math.max(s.profile.start,Math.ceil(now/5)*5),s.profile.stop).find(([a,b])=>b-a>=t.length)
    if(!slot){left.push(t);continue}
    day.blocks.push({...t,start:slot[0]})
    placed++
  }
  day.blocks.sort((a,b)=>a.start-b.start)
  day.tasks=left
  return placed+' scheduled. '+left.length+' still need a time.'
}

function reflow(s,key,floating){
  const day=getDay(s,key)
  let cursor=s.profile.start, overflow=0
  for(const b of floating.sort((a,b)=>a.start-b.start)){
    const start=gaps(day.blocks,Math.max(cursor,b.start),s.profile.stop).find(([a,z])=>z-a>=b.length)?.[0]
    if(start==null){
      const {start:unused,...t}=b
      getDay(s,shift(key,1)).tasks.push(t)
      overflow++
    }else{
      day.blocks.push({...b,start})
      cursor=start+b.length
    }
  }
  day.blocks.sort((a,b)=>a.start-b.start)
  return overflow ? ' '+overflow+' moved to the next day’s list.' : ''
}

export function place(s,src,item,key,start){
  if(item.fixed||item.done)throw Error('Unlock or reopen this block to move it.')
  const blocks=(s.days[key]?.blocks??[]).filter(b=>b.id!==item.id)
  const target={...item,start}
  if(!Number.isInteger(start)||start<0||end(target)>1440)throw Error('Choose a time that fits in one day.')
  const overlap=b=>b.start<end(target)&&end(b)>start
  if(blocks.some(b=>(b.fixed||b.done)&&overlap(b)))throw Error('A fixed or completed block is in the way.')
  const from=getDay(s,src)
  from.blocks=from.blocks.filter(b=>b.id!==item.id)
  from.tasks=from.tasks.filter(b=>b.id!==item.id)
  const floating=blocks.filter(b=>!b.fixed&&!b.done&&end(b)>start)
  getDay(s,key).blocks=[...blocks.filter(b=>!floating.includes(b)),target]
  return item.title+' at '+clock(start)+'.'+reflow(s,key,floating)
}

export function delay(s,key,now,by){
  const day=getDay(s,key)
  const flex=day.blocks.filter(b=>!b.fixed&&!b.done&&end(b)>now)
  day.blocks=day.blocks.filter(b=>!flex.includes(b))
  return flex.length+' shifted by '+duration(by)+'.'+reflow(s,key,flex.map(b=>({...b,start:b.start+by})))
}

export function readTime(input){
  const parts=input.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i)
  if(!parts)throw Error('Try a time like 2pm or 14:00.')
  let h=+parts[1], m=+(parts[2]||0)
  const ampm=parts[3]?.toLowerCase()
  if(m>=60||h>=24||(ampm&&(h>12||h===0)))throw Error('That time is outside the day.')
  if(ampm)h=h%12+(ampm==='pm'?12:0)
  else if(h>0&&h<8&&!parts[2])h+=12
  return 60*h+m
}

export function parse(input){
  const parts=input.split(/,|\band\b/i).map(x=>x.trim()).filter(Boolean)
  if(!parts.length)throw Error('Enter a task name.')
  return parts.map(part=>{
    const tomorrow=/\btomorrow\b/i.test(part)
    const time=part.match(/\b(?:at\s+(\d{1,2}(?::\d\d)?\s*(?:am|pm)?)|(\d{1,2}(?::\d\d)?\s*(?:am|pm)|\d{1,2}:\d\d))\b/i)
    const span=part.match(/\b(?:for\s+)?(\d+)\s*(h(?:ou)?rs?|hours?|h|min(?:ute)?s?|m)\b/i)
    const title=part.replace(time?.[0]||'','').replace(span?.[0]||'','').replace(/\btomorrow\b/i,'').trim()
    const length=span?Number(span[1])*(/^h/i.test(span[2])?60:1):30
    if(length<1||length>1440||!title||title.length>120)throw Error('Give each task a short title and a duration of 1 to 1440 minutes.')
    return {title,tomorrow,length,start:time?readTime(time[1]||time[2]):null}
  })
}

export function quickAdd(s,key,input){
  const lines=[]
  for(const part of parse(input)){
    const date=part.tomorrow?shift(key,1):key
    const item=task(s,part.title,part.length)
    if(part.start!=null)lines.push(place(s,date,item,date,part.start))
    else{
      getDay(s,date).tasks.push(item)
      if(/^buy\s+/i.test(item.title))s.shopping.push(item.title.slice(4))
      lines.push(item.title+' added to '+(part.tomorrow?'the next day':'tasks')+'.')
    }
  }
  return lines.join(' ')
}

export function ask(s,key,now,input){
  const day=getDay(s,key)
  const match=input.match(/move\s+(.+?)\s+to\s+(.+?)\s*[?.!]?$/i)
  if(match){
    const item=[...day.blocks,...day.tasks].find(t=>t.title.toLowerCase().includes(match[1].toLowerCase()))
    if(!item)throw Error('I could not find that item on this day.')
    return place(s,key,item,key,readTime(match[2]))
  }
  if(/free|gap|available/i.test(input))return gaps(day.blocks,Math.max(now,s.profile.start),s.profile.stop).map(([a,b])=>clock(a)+' to '+clock(b)).join(', ')||'No free time left. Try tomorrow.'
  if(/first|next/i.test(input))return (day.blocks.find(b=>!b.done&&end(b)>now)||[...day.tasks].sort(prioritize)[0])?.title||'All clear.'
  if(/plan|schedule/i.test(input))return plan(s,key,now)
  if(/late|delay/i.test(input)){
    const by=Number(input.match(/\d+/)?.[0]||30)
    if(by<1||by>1440)throw Error('Try a delay between 1 and 1440 minutes.')
    return delay(s,key,now,by)
  }
  throw Error('Try “Move lunch to 2pm”, “When am I free?” or “Plan my day”.')
}

export function restore(raw){
  const reject=()=>{throw Error('Invalid backup. Choose a Day Planner Pro JSON export.')}
  if(raw.length>5000000)reject()
  let s
  try{s=JSON.parse(raw)}catch{reject()}
  const ref=sample()
  const fields=(a,b)=>{
    if(!a||Object.keys(b).some(k=>typeof a[k]!==typeof b[k]||(typeof a[k]==='number'&&!Number.isFinite(a[k]))||a[k]===null||Array.isArray(a[k])!==Array.isArray(b[k])))reject()
  }
  const date=k=>{if(typeof k!=='string'||!/^\d{4}-\d\d-\d\d$/.test(k)||dateKey(noon(k))!==k)reject()}
  if(s?.paidDate!=null)date(s.paidDate)
  fields(s,ref)
  fields(s.profile,ref.profile)
  const p=s.profile
  if(s.version!==1||!Number.isSafeInteger(s.next)||!p.name.trim()||!['light','dark'].includes(p.theme)||!/^([A-Z]{3})$/.test(p.currency)||!['Yoga','Athlete','Garden','Student','Traveller'].includes(p.persona)||p.start<0||p.start>=p.stop||p.stop>1439||!Number.isInteger(p.start)||!Number.isInteger(p.stop))reject()
  if(s.total<=0||s.budget<=0||s.pages<0||s.pages>s.total||s.travelDay<0||s.travelDay>2||!Number.isInteger(s.travelDay)||s.load.length!==7||!s.grade.length||!s.flash.length)reject()
  for(const k of ['trip','birthday','race','exam','bill'])date(s[k])
  for(const k of ['load','grade'])if(s[k].some(n=>!Number.isFinite(n)||n<0))reject()
  for(const k of ['books','shopping','homework','checked'])if(s[k].some(n=>typeof n!=='string'))reject()
  for(const k of ['plants','flash'])for(const a of s[k]){
    if(!Array.isArray(a)||a.length!==(k==='plants'?3:2)||a.some(v=>typeof v!=='string'))reject()
    if(k==='plants'){date(a[1]);date(a[2])}
  }
  const ids=new Set()
  for(const [key,d] of Object.entries(s.days)){
    date(key)
    fields(d,emptyDay())
    let t=0
    for(const b of d.blocks){
      if(!Number.isInteger(b.start)||b.start<t||end(b)>1440)reject()
      t=end(b)
    }
    if(d.tasks.some(b=>'start' in b))reject()
    for(const b of [...d.blocks,...d.tasks]){
      fields(b,{id:0,title:'',length:0,priority:0,fixed:false,done:false})
      if(!Number.isInteger(b.id)||b.id<=0||ids.has(b.id)||b.id>=s.next||!Number.isInteger(b.length)||b.length<1||b.length>1440||!b.title.trim())reject()
      ids.add(b.id)
    }
  }
  return s
}
