const menu = $('#menu')
menu.onclick = () => {
  const open = $('#links').classList.toggle('open')
  menu.setAttribute('aria-expanded', open)
  menu.textContent = open ? '×' : '☰'
}
$('#links').onclick = () => { if ($('#links').classList.contains('open')) menu.click() }

const modes = document.querySelectorAll('.modes button')
function compare(level) {
  const line = strength => Array.from({length: 330}, (_, i) => {
    const signal = Math.sin(i * Math.PI / 41) * 23
    const noise = strength * (14*Math.sin(i*.47)+10*Math.sin(i*.69))
    return (i ? 'L' : 'M') + (92+i) + ' ' + (69-signal-noise).toFixed(2)
  }).join('')
  $('#useful').setAttribute('d',line(0))
  $('#useful').style.opacity = level ? .45 : 0
  $('#received').setAttribute('d',line([0,.6,1.8][level]))
  $('#bars').setAttribute('d',[
    'M446 80v-5m8 5V68m8 12V61m8 19V54',
    'M446 80v-5m8 5V68',
    'M445 65l23 20m0-20l-23 20'
  ][level])
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===level))
  $('#state').textContent=[
    'Le récepteur distingue le signal utile. La voix est claire.',
    'Un parasite déforme le signal reçu en bleu. La voix reste audible, mais des mots se perdent.',
    'Le parasite masque le signal utile en turquoise. Le récepteur ne peut plus restituer la voix.'
  ][level]
}
modes.forEach((b,i)=>b.onclick=()=>compare(i))
compare(0)

// Two ribbons, sampled across a changing sinusoidal envelope.
const canvas = $('#waves'), ctx = canvas.getContext('2d')
const pause = $('#pause'), motion = matchMedia('(prefers-reduced-motion: reduce)')
let time=0, last=0, playing=!motion.matches, visible=true, frame
const {sin,cos,exp,PI} = Math
function draw(){
 const w=canvas.width, h=canvas.height
 ctx.clearRect(0,0,w,h)
 ctx.save()
 ctx.scale(w/900,h/520)
 ctx.globalCompositeOperation='lighter'
 for(let i=0;i<320;i++){
   const x=(i*173.381)%900, y=(i*i*31.237)%520
   ctx.fillStyle='rgba(102,207,255,'+(.34+.23*sin(i+time))+')'
   ctx.beginPath();ctx.arc(x,y,i%7===0?1.45:.65,0,2*PI);ctx.fill()
 }
 for(let layer=0;layer<2;layer++){
  for(let n=0;n<54;n++){
   const v=n/53, phase=v*2.9+time*.63
   ctx.beginPath()
   for(let x=0;x<=904;x+=4){
    const t=x/900
    const env=exp(-(((t-.59)/.32)**2))
    const y=275+sin(t*8+phase*.4)*24+
       (layer?1:-1)*env*(152*sin(12*t-6+phase*.73+layer*1.35)+41*cos(24*t+phase+layer))
       + (v-.5)*68*sin(7*t+time*.3)
    ctx.lineTo(x,y)
   }
   ctx.lineWidth=n%9===0?1.55:.88
   ctx.strokeStyle=layer?'rgba(198,76,172,.38)':'rgba(76,169,255,.54)'
   ctx.stroke()
  }
 }
 ctx.restore()
}
function tick(now){
 if(now-last>48){
  time+=Math.min(80,now-last)/1000
  last=now;draw()
 }
 frame=requestAnimationFrame(tick)
}
function update(){
 cancelAnimationFrame(frame)
 pause.textContent=playing?'Ⅱ':'▷'
 pause.setAttribute('aria-label',playing?'Suspendre l’animation':'Lire l’animation')
 if(playing&&visible)frame=requestAnimationFrame(tick)
}
pause.onclick=()=>{playing=!playing;update()}
motion.onchange=()=>{playing=!motion.matches;update()}
new ResizeObserver(()=>{
 canvas.width=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))
 canvas.height=Math.round(canvas.clientHeight*Math.min(devicePixelRatio,2))
 draw()
}).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas)

const search=$('.search'), query=$('#query'), results=$('#results')
const topics=[
 ['definition','Comprendre le brouillage','signal ondes radioélectriques'],
 ['risques','Les risques','aviation télécommunications secours'],
 ['dependance','Les usages du sans-fil','wifi 5g objets connectés'],
 ['origines','Les sources possibles','parasites brouilleurs gps répéteurs'],
 ['mission','Le rôle de l’ANFR','missions agence'],
 ['diagnostic','Vérifications avant signalement','panne diagnostic'],
 ['ressources','Les enquêtes de l’ANFR','gardiens du spectre podcast'],
 ['equipements','Formulaires de signalement','wifi rfid fréquence libre gps gnss pmr rop ap10 amateur demande opérateur'],
 ['services','Services régionaux','carte département contact adresse courriel'],
 ['enquete','Déroulement de l’enquête','investigation plainte intervention']
]
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-’']/g,'')
function suggest(){
 results.replaceChildren()
 const terms=normalize(query.value.trim()).split(/\s+/)
 for(const [id,title,keywords] of topics){
  const text=normalize(title+' '+keywords+' '+document.getElementById(id).textContent)
  if(!terms.every(word=>text.includes(word)))continue
  const link=document.createElement('a')
  link.textContent=title
  link.href='#'+id
  results.append(link)
 }
 if(!results.childElementCount)results.textContent='Aucun résultat. Essayez « GPS » ou « service ».'
 results.hidden=false
}
function hideSearch(){
 results.hidden=true
 search.classList.remove('expanded')
}
query.oninput=suggest
query.onfocus=suggest
$('#find').onclick=()=>{
 search.classList.add('expanded')
 query.focus()
 suggest()
}
query.onkeydown=e=>{
 if(e.key==='Enter')results.querySelector('a')?.click()
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideSearch()})
document.addEventListener('click',e=>{if(!search.contains(e.target)||e.target.closest('#results a'))hideSearch()})
function breadcrumb(){
 const id=location.hash.slice(1)
 $('#current').textContent=topics.find(t=>t[0]===id)?.[1]||(id==='demande'?'Signaler un brouillage':'Comprendre')
 $('.skip').href=$('#report').hidden?'#definition':'#equipements'
 document.querySelectorAll('#links a').forEach(a=>{
  if(a.hash===location.hash)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 })
}
window.addEventListener('hashchange',breadcrumb)
breadcrumb()
