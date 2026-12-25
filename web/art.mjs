import {clock,current,duration,end} from './core.mjs'
export const esc = value => String(value).replace(/[&<>"']/g,l=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[l]))
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const icons={
  add:'M12 5v14M5 12h14',search:'M17 17l5 5M19 10.5A8.5 8.5 0 1 1 2 10.5a8.5 8.5 0 1 1 17 0',
  Today:'M3 10l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  Calendar:'M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6zM7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2',
  Pages:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  Goals:'M1 20l9-16 9 16H1M14 11l3-4 6 13h-4M6 12l2 1 2-2 2 2 2-1',
  Health:'M12 21C-9 6 7-1 12 7c5-8 21-1 0 14',
  Money:'M19 8V4L5 6a2 2 0 0 0 0 4h16v10H5a2 2 0 0 1-2-2V8m18 5h-5v4h5',
  Family:'M2 20a7 6 0 0 1 14 0M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 5a3.5 3.5 0 0 1 0 7m2 3q4 1 4 5',
  Books:'M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  Journal:'M4 20l1-5L17 3q4-1 4 4L9 19zM14 6l4 4M13 21h8',
  moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z', undo:'M4 10l5 5M4 10l5-5M4 10h10q8 0 6 9',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  mic:'M9 5a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0zM5 10a7 7 0 0 0 14 0m-7 7v5m-4 0h8',
  send:'M12 20V4M5 11l7-7 7 7',water:'M12 2C8 8 5 10 5 14a7 7 0 0 0 14 0q0-4-7-12M9 14q0 2 2 3',
  steps:'M8 3l3 6q4 4 10 6l1 4H3l-1-5 3-4 1-7ZM3 16h18M12 10l-2 2m5 0-2 2',
  time:'M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 8v5l3 2M3 6l3-3m12 0 3 3M5 22l2-2m10 0 2 2',
  plane:'M2 8l9 1 6-6q5-2 4 3l-6 6 1 9-2 1-4-7-4 3-1 3-3-6 3-1 3-3-6-1Z',
  magic:'M3 19L16 6l3 3L6 22zM13 9l3 3M7 2v6M4 5h6m9 9v6m-3-3h6M20 2v2m-1-1h2',
  panel:'M3 4h18v16H3ZM14 4v16',check:'M4 12l5 5L20 6',close:'M6 6l12 12M6 18L18 6',list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
  next:'M8 5l7 7-7 7',prev:'M16 5l-7 7 7 7',lock:'M5 11h14v10H5ZM8 11V7a4 4 0 1 1 8 0v4'
}
export const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]||icons.Pages}"/></svg>`
const season={
  day:['#397bb5','#84c8ed','#fff8d9','#ffd345','#f9ae2c'],
  dawn:['#7867ac','#f69da2','#ffe6a8','#ffdf57','#ffc155'],
  dusk:['#79538f','#fc9972','#ffdf9d','#fff295','#ffba51'],
  night:['#122655','#345a91','#87a7cb','#fff9d6','#e2e7ed']
}
const grad=(name,a,b)=>`<linearGradient id="${name}" x2="0.16" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const tree=(x,y,s,c='#0c805c',t='#075746')=>`<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-22-36Q-21-82 0-86Q22-79 22-36A22 22 0 1 1-22-36" fill="${c}"/>
  <path d="M0-86Q22-79 22-36A22 22 0 0 1 0-14" fill="${t}" opacity=".4"/>
  <path d="M0 0V-66M0-43l11-11M0-30l-14-12" fill="none" stroke="#254b46" stroke-width="3" stroke-linecap="round"/>
</g>`
const cottage=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v-25L12-42 25-25V0Z" fill="#fffedf"/><path d="M25-25h30V0H25" fill="#e7b680"/><path d="M-4-22l16-21h31l16 21H24L12-38 1-22" fill="#b93f37"/><path d="M8 0v-14h8V0M30-18h6v9h-6zm14 0h6v9h-6z" fill="#345262"/></g>`
const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#fffced"><path d="M0 0q2-18 22-16c-1-26 35-31 42-10q16-4 20 12Q104-11 104 0Z"/><path d="M11 0q15-18 33-10 12-22 28-9 17 1 19 19" fill="#daeafa"/></g>`
function landmark(page){
  let shape
  switch(page){
    case 'Goals':
      shape='<path d="M-142 15L-50-97 16-30 72-82 140 25" fill="#8da0bf"/><path d="M-103 4L0-144 124 10" fill="#506da1"/><path d="M-36-92L0-144 42-92 11-105 4-98-8-112" fill="#fff9ec"/><path d="M0-142v-30h39l-9 8 9 9H2v14" fill="#e24836"/>'
      break
    case 'Student':case 'Books':case 'Money':
      shape=`<path d="M-78 8V-73H78V8" fill="#d99f6e"/><path d="M-90-70L0-117 90-70" fill="${page==='Student'?'#a8383d':page==='Books'?'#684278':'#204c72'}"/>
      ${repeat(6,i=>`<path d="M${-76+i*28} 6v-74h12V6" fill="#fff0c8"/>`)}
      <circle cy="-87" r="12" fill="#fff0c8"/>${page==='Student'?'<path d="M0-96v9h7" stroke="#5e4437" stroke-width="3" fill="none"/>':''}
      <path d="M-12 6v-34a12 12 0 0 1 24 0V6" fill="#643934"/>`
      break
    case 'Yoga':
      shape=`<g fill="#f2c9a2">${repeat(3,i=>`<g transform="translate(0 ${-i*31}) scale(${1-i*.15})"><path d="M-50 15v-40H50V15"/><path d="M-86-33Q-50-10 0-57Q50-10 86-33Q57-1 0-20Q-57-1-86-33" fill="#984553"/><path d="M-26-10h52v17h-52" fill="#583157"/></g>`)}</g>`
      break
    case 'Family':case 'Account':case 'Welcome':
      shape=cottage(-78,0,1.3)+cottage(-17,6,2)+tree(112,0,1.4)
      break
    case 'Garden':
      shape=repeat(6,i=>`<g transform="translate(${i*35-80} ${-55-22*(i%2)})"><path d="M0 0V85" stroke="#397953" stroke-width="5"/>${repeat(9,j=>`<ellipse transform="rotate(${j*40})" cy="14" rx="6" ry="11" fill="${i%2?'#ffb233':'#fff6db'}"/>`)}<circle r="10" fill="#a54b24"/></g>`)
      break
    case 'Athlete':case 'Health':
      shape=`<path d="M-88 0v-109h6V0M82 0v-109h6V0" fill="#96573b"/><path d="M-85-101Q0-75 85-101" stroke="#5b5665" fill="none" stroke-width="3"/>${repeat(10,i=>`<path d="M${i*16-79} ${-98+Math.sin(i*.35)*10}l7 19 7-19" fill="${i%2?'#fff4df':'#ed5f47'}"/>`)}<path d="M-86-26H88" stroke="#df4746" stroke-width="6"/>`
      break
    case 'Traveller':
      shape=`<path d="M-360-8h820M-360-103h820M-25-66l30-35 43 35" stroke="#49566c" stroke-width="4" fill="none"/><g class="cloud"><rect x="-91" y="-80" width="182" height="68" rx="12" fill="#efb634"/><rect x="-96" y="-84" width="192" height="8" rx="4" fill="#b34328"/>${repeat(6,i=>`<rect x="${i*28-82}" y="-70" width="23" height="30" rx="4" fill="#38637f"/>`)}<path d="M-91-35H91" stroke="white" stroke-width="5"/><circle cx="-55" cy="-13" r="9" fill="#493e36"/><circle cx="55" cy="-13" r="9" fill="#493e36"/></g>`
      break
    case 'Journal':case 'Pages':
      shape='<path d="M-4 0v-130h8V0" fill="#765043"/><path d="M-50-124H62L83-107 62-91H-50" fill="#e56343"/><path d="M55-82H-60L-79-64-60-48H55" fill="#317984"/>'
      break
    case 'Calendar':
      shape='<path d="M-32 10V-96h64V10" fill="#f5d8a2"/><path d="M-48-94L0-147 48-94" fill="#dc5f44"/><circle cy="-58" r="24" fill="#fffbe6"/><path d="M0-74v16h14" stroke="#533b39" stroke-width="4" fill="none"/>'
      break
    default:
      return `    <g class="mill" transform="translate(534 257)">
      <path d="M-26 0l10-64h32L27 0" fill="#fff4ce"/><path d="M0 0V-64h16L27 0" fill="#f4d098"/>
      <path d="M-25-61L0-90 25-61" fill="#c3422e"/><path d="M-6 0v-15a6 6 0 0 1 12 0V0M-3-33h6v9h-6" fill="#4e4542"/>
      <g transform="translate(0 -58)"><g class="sails">${repeat(4,i=>`<g transform="rotate(${i*90})"><path d="M0 0V-59" stroke="#815038" stroke-width="3"/><path d="M2-57H17L9-14H2" fill="#fff8cd" stroke="#bd8056"/></g>`)}<circle r="6" fill="#9b4129"/></g></g>
    </g>`
  }
  return `<g transform="translate(698 258)">${shape}</g>`
}
export function scene(now,page='Today'){
  const variant=page==='Today'?0:page.length
  const phase=now<330||now>=1200?'night':now<450?'dawn':now>=1050?'dusk':'day'
  const [a,b,c,d,e]=season[phase], night=phase==='night'
  return `<svg class="art ${phase}" viewBox="0 0 960 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x2=".15" y2="1"><stop stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset=".78" stop-color="${c}"/></linearGradient>
    ${grad('sun',d,e)}${grad('gold','#ffde76','#d99428')}${grad('light','#c1da66','#6fac59')}${grad('mid','#87cd7d','#40985d')}${grad('pines','#2aa97d','#11664f')}${grad('fore','#137567','#063f44')}
    <filter id="cut" x="-35%" y="-55%" width="170%" height="230%"><feDropShadow dx="1" dy="5" stdDeviation="5" flood-opacity=".26" flood-color="#192d44"/></filter>
    <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".46" numOctaves="3" stitchTiles="stitch"/></filter>
  </defs>
  <rect width="960" height="400" fill="url(#sky)"/>
  ${night?repeat(52,i=>`<circle cx="${i*47%960}" cy="${i*97%215}" r="${.8+i%2}" fill="white" opacity=".6"/>`):''}
  <g class="sun" transform="translate(${545+variant*6} 112)">
  ${night?'':repeat(18,i=>`<path d="M-6-54L0-72 6-54" fill="#ffdf71" transform="rotate(${i*20})"/>`)}
  <circle r="49" fill="url(#sun)" filter="url(#cut)"/></g>
  <g class="cloud" filter="url(#cut)">${cloud(459,156,1.15)}${cloud(840,78,1.7)}${cloud(-30,217,1.2)}${cloud(305,195,.54)}${cloud(553,71,.48)}</g>
  <g stroke="#205377" fill="none" stroke-width="2.4" stroke-linecap="round">${repeat(4,i=>`<path transform="translate(${333+i*23} ${66+(i%3)*13}) scale(${.7+i*.12})" d="M-9-4q7 0 9 6 2-6 9-6"/>`)}</g>
  <g class="hotAir" transform="translate(${433-variant*4} 88)"><g class="balloon" filter="url(#cut)">
    <path d="M-12 23l6 18H6l6-18" stroke="#664b4a" stroke-width="2" fill="none"/>
    <path d="M-10 31Q-32 9-32-6A32 31 0 1 1 32-6Q32 8 10 31" fill="#df4936"/>
    <path d="M-8 31Q-38-31 0-37Q38-31 8 31" fill="#fff5d1"/>
    <path d="M-3 31Q-14-27 0-37Q14-27 3 31" fill="#fb8545"/>
    <path d="M0-37A32 31 0 0 1 32-6Q32 8 10 31L0 31" fill="#893034" opacity=".15"/>
    <rect x="-8" y="39" width="16" height="11" rx="2" fill="#995231"/><rect x="-10" y="38" width="20" height="4" fill="#f6bd50"/>
  </g></g>
  <g class="land" ${night?'style="filter:brightness(.6) hue-rotate(50deg)"':''}>
  <path d="M0 220Q137 165 226 232Q366 202 420 247Q570 144 745 207Q911 164 960 193V400H0" fill="#7eb6bc"/>
  <g filter="url(#cut)">
    <path d="M0 209Q120 196 278 265Q420 211 564 242Q748 299 960 217V406H0" fill="url(#gold)"/>
    ${repeat(8,i=>`<path d="M-30 ${218+i*8}Q60 ${187+i*11} 300 ${280+i*5}" fill="none" stroke="#fae999" stroke-width="3" opacity=".6"/>`)}
  </g>
  <g filter="url(#cut)">
    ${tree(340,248,.52,'#91b64c')}${cottage(356,244,.75)}${cottage(399,242,.52)}${tree(450,247,.63)}
    ${landmark(page)}${tree(599,260,.84)}
    <path d="M0 295Q155 328 343 243Q402 222 538 249Q671 287 930 233L960 238V406H0" fill="url(#light)"/>
    <path d="M526 249Q445 260 528 280Q586 297 498 320H565Q610 299 541 276Q472 260 533 249" fill="#fff1ac"/>
  </g>
  <g filter="url(#cut)">${tree(58,281,.9)}${tree(87,288,.65,'#fec737','#de8828')}${tree(134,300,.58)}
    <path d="M0 269C148 246 308 336 495 316S832 173 960 189V405H0" fill="url(#mid)"/>
    ${tree(905,283,1.0)}${tree(948,273,1.33,'#ffbe43','#de8e24')}
  </g>
  <g filter="url(#cut)">${tree(224,349,.9)}${tree(275,343,1.3,'#f3aa3e','#c3692e')}${tree(312,325,.85,'#68ae64')}
    <path d="M0 352Q247 370 386 300C492 252 658 372 960 239V412H0" fill="url(#pines)"/>
    ${repeat(30,i=>`<circle cx="${340+i*9}" cy="${322+Math.sin(i)*9}" r="2.5" fill="#fee39b"/>`)}
  </g>
  <path d="M0 315Q228 383 481 359T960 311V410H0" fill="url(#fore)" filter="url(#cut)"/>
  </g>
  <rect width="960" height="400" filter="url(#paper)" opacity=".085" style="mix-blend-mode:soft-light"/>
  </svg>`
}

export const colors=['#57b8ff','#ab8afa','#ff738b','#ffbd52','#68dfba','#fc8ccc','#ffda69']
function point(time,r){
  const a=time/720*Math.PI
  return [150-Math.sin(a)*r,150+Math.cos(a)*r]
}
export function dial(day,now){
  const b=current(day,now), next=day.blocks.find(t=>t.start>now&&!t.done)
  const until=b?end(b):next?.start??1440
  const [x,y]=point(now,110)
  return `<svg viewBox="0 0 300 300" aria-label="24 hour plan">
    <circle cx="150" cy="150" r="145" fill="#223147" opacity=".8"/>
    ${repeat(96,i=>{const [a,b]=point(i*15,126),[x,y]=point(i*15,i%4===0?132:128);return `<path d="M${a} ${b}L${x} ${y}" stroke="white" opacity=".75"/>`})}
    ${[0,6,12,18].map(h=>{const [x,y]=point(h*60,137);return `<text x="${x}" y="${y+3}" fill="white" text-anchor="middle" font-size="10">${String(h).padStart(2,'0')}</text>`}).join('')}
    <circle cx="150" cy="150" r="110" stroke="#808b9b" stroke-width="23" fill="none" opacity=".45"/>
    ${day.blocks.map((t,i)=>{
      const [x,y]=point(t.start,110),[u,v]=point(end(t)-.01,110)
      const title=esc(t.title)+' '+clock(t.start)+' to '+clock(end(t))
      return `<path class="arc" data-act="jump" data-id="${t.id}" role="button" tabindex="0" aria-label="${title}" d="M${x} ${y}A110 110 0 ${t.length>720?1:0} 1 ${u} ${v}" fill="none" stroke="${colors[i%colors.length]}" stroke-width="22" opacity="${t.done?.4:1}"><title>${title}</title></path>`
    }).join('')}
    <circle cx="${x}" cy="${y}" r="6.5" fill="#ff4766" stroke="white" stroke-width="3" pointer-events="none"/>
    <circle cx="150" cy="150" r="96" fill="#fffef9"/>
  </svg>
  <div class="dialInfo"><small><i></i> Now</small><b>${esc(b?.title||'Free time')}</b><strong>${duration(until-now)}</strong>left until ${clock(until)}<span class="track"><span style="width:${b?(now-b.start)/b.length*100:now/14.4}%"></span></span></div>`
}
