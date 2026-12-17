function artEngine(canvas, toggler) {
  const ctx=canvas.getContext('2d'), media=matchMedia('(prefers-reduced-motion: reduce)');
  const pi=Math.PI, tau=pi*2, {sin,cos,exp,pow,sqrt,abs,min,max}=Math;
  let w,h,s,night,t=0,last,raf=0,paused=media.matches,visible=true,landscape=null;
  function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
  function gauss(x){return exp(-x*x)}
  function glow(c,x,y,r,stops){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v))
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function points(c,count,seed,scale,alpha,edge){
    const rand=rng(seed);
    c.fillStyle=night?'#f8ebff':'#60388b';
    for(let n=0;n<count;n++){
      const x=rand(),y=rand(),q=rand()**5,size=(.44+q*1.15)*scale;
      c.globalAlpha=alpha*rand()*(min(1,max(0,(x-edge)*4)));
      const py=y*h+sin(t*.32+n)*4,px=x*w+cos(t*.18+.5*n)*5;
      c.fillRect(px,py,size,size)
      if (q>.94 && n%3===0){
        c.globalAlpha*=.68;
        c.fillRect(px-size*1.4,py+size*.25,size*3.8,size*.42);
        c.fillRect(px+size*.25,py-size*1.6,size*.42,size*4.2)
      }
    }
    c.globalAlpha=1
  }
  function drawHills(){
    landscape=document.createElement('canvas');
    landscape.width=canvas.width;landscape.height=canvas.height;
    const c=landscape.getContext('2d'),rand=rng(907),mobile=w<555;
    c.scale(s,s);
    const mx=w*(mobile?.764:.703),my=h*(mobile?.28:.271),mr=min(w*.058,h*.141);
    const sky=c.createLinearGradient(0,0,0,h);
    (night?['#211c30','#373157','#9280b5','#66568a','#221b32']:['#ddd5ef','#efe7fc','#fff2ed','#d0bfe6','#aa94cd']).forEach((col,i)=>sky.addColorStop(i/4,col));
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    glow(c,mx,my,h*.88,night?['#ffddeaac','#edc5f355','#c6a3ff18','#ecbfff00']:['#fffcee','#fffdf485','#fff8ff22','#fff5ff00'])
    glow(c,mx,my,mr*1.7,night?['#fff9fa8a','#ffe1fa44','#fff7f300']:['#ffffffe6','#fffdf9c5','#fff8ff00'])
    c.beginPath();c.arc(mx,my,mr,0,tau);
    const moon=c.createLinearGradient(mx-mr,my-mr,mx+mr*.5,my+mr);
    moon.addColorStop(0,night?'#fff9f4':'#fffefd');moon.addColorStop(.55,night?'#faeafa':'#fffaf7');moon.addColorStop(1,night?'#edc7e4':'#f1c9cc');
    c.fillStyle=moon;c.fill()
    c.save();c.clip()
    for(let i=0;i<4500;i++){
      const x=rand()*mr*2-mr,y=rand()*mr*2-mr;
      c.fillStyle=rand()<.5?'#76528a11':'#ffffff2f';c.fillRect(mx+x,my+y,rand()*1.25,.6)
    }
    c.restore();
    const table=Array.from({length:2048},()=>rand()-.5);
    const noise=x=>{let f=x-Math.floor(x),j=Math.floor(x)&2047;return table[j]+(table[(j+1)&2047]-table[j])*f*f*(3-2*f)};
    function ridge(x,l){
      let f=0;
      const p=x+2*l;
      for(let i=0;i<7;i++)f+=noise(p*14*2.15**i)*.068*pow(.56,i);
      const a=[
        .51-.109*gauss((x-.60)/.078)-.141*gauss((x-.85)/.087)+.034*sin(18*x),
        .55-.216*gauss((x-.933)/.126)-.108*gauss((x-.79)/.065)+.023*sin(x*22),
        .72-.275*gauss((x-.502)/.171)-.11*gauss((x-.615)/.084)-.094*gauss((x-.715)/.118),
        .808-.168*gauss((x-.824)/.154)-.43*gauss((x-1.04)/.162)+.035*sin(x*26),
        .93-.178*gauss((x-.31)/.155)-.126*gauss((x-.616)/.17)+.044*sin(x*15)-.138*gauss((x-.999)/.111)
      ][l]
      return a+f*(l===4?.47:1)
    }
    const colors=night?[['#8b78ad','#dcbede'],['#64528d','#b496bf'],['#47386c','#9983b4'],['#32284e','#716293'],['#221c32','#45365d']]:[['#c2b2dc','#f1e6fb'],['#a393c6','#e6daef'],['#9381b4','#e1d6ed'],['#756696','#c4b4d8'],['#635681','#a995c3']];
    for(let l=0;l<5;l++){
      const dx=1/s,top=new Float32Array(landscape.width+1);
      let high=h;
      for(let i=0;i<top.length;i++){
        const z=ridge(i/landscape.width,l)*h;top[i]=z; high=min(high,z)
      }
      const fill=c.createLinearGradient(0,high-5,0,l===4?h*1.4:high+h*.435);
      fill.addColorStop(0,colors[l][0]);fill.addColorStop(1,colors[l][1]);
      c.fillStyle=fill;c.beginPath();c.moveTo(0,h);
      for(let i=0;i<top.length;i++) c.lineTo(i*dx,top[i])
      c.lineTo(w,h);c.closePath();c.fill();
      c.save();c.clip();
      // A set of ridges trails downhill. Higher parts catch more light.
      for(let j=0;j<114;j++){
        const v=j/113,down=pow(v,1.26), drift=(l%2===0?1:-1)*down*.3;
        c.beginPath();
        for(let i=0;i<top.length;i+=2){
          const x=i/landscape.width;
          const u=max(0,min(1,x-drift*(.83+.16*cos(x*20+l*6)+.6*noise(x*11+l*13+down))));
          const y=top[Math.round(u*landscape.width)]*(1-down)+down*h*1.25+h*v*.08*sin(x*25+l);
          c.lineTo(x*w,y)
        }
        c.strokeStyle=(j%5===0?'#fff6ff':'#eed6ff');
        c.globalAlpha=(l<2?.24:.6)*exp(-6*v)*(.48+.52*rand());c.lineWidth=.56;c.stroke()
      }
      c.globalAlpha=1
      for(let i=0;i<top.length;i++){
        const slope=top[min(top.length-1,i+3)]-top[max(0,i-3)];
        const light=min(1,max(0,.5+slope*(i*dx<mx?.28:-.28)));
        c.fillStyle=light>.48?'#fff3ff':'#2d154b';
        c.globalAlpha=.06+abs(light-.48)*.15;
        const x=i*dx,y=top[i],distance=h*(.011+rand()**2*.225)
        c.beginPath();c.moveTo(x,y);
        c.lineTo(x+distance*(l%2===0?1.32:-1.29),y+distance);
        c.lineTo(x+dx,y);c.fill();
        c.fillStyle='#fff5fd'
        for(let j=0;j<12;j++){
          c.globalAlpha=(.155+.69*rand())*(.18+light)*(.97-j/14);
          const m=rand()*.89+.22;
          c.fillRect(x+rand()*5-2.5,y+(rand()-.08)*(.95+pow(j,1.52)),m,m);
        }
      }
      c.restore();
    }
    const shade=c.createLinearGradient(0,0,w,0),col=night?'33,27,45':'240,234,248';
    [[0,1],[.14,.98],[.32,.91],[.44,.82],[.59,.34],[.74,0],[1,.045]].forEach(([x,a])=>shade.addColorStop(x,'rgba('+col+','+a+')'));
    c.fillStyle=shade;c.fillRect(0,0,w,h)
    const tex=c.getImageData(0,0,landscape.width,landscape.height),data=tex.data;
    for(let i=0;i<data.length;i+=4){
      const z=(rand()+rand()-1)*(night?9:8);data[i]+=z;data[i+1]+=z;data[i+2]+=z
    }
    c.putImageData(tex,0,0)
  }
  function hills(){
    if(!landscape)drawHills();
    ctx.drawImage(landscape,0,0,w,h);
    points(ctx,495,3271,.8,night?.82:.52,.32)
    const rand=rng(23)
    for(let n=0;n<4;n++){
      const k=n/4,x=w*(.44+.51*rand()),y=h*(.08+.21*rand()),r=w*(.03+.056*rand());
      const dx=cos(t*.08+3*k)*w*.035;
      const g=ctx.createLinearGradient(x+dx,y,x+r+dx,y-.26*r);
      g.addColorStop(0,night?'#f9edff00':'#85689100');g.addColorStop(1,night?'#fffaffb5':'#85689181')
      ctx.beginPath();ctx.moveTo(x+dx,y);ctx.lineTo(x+r+dx,y-.26*r);ctx.lineWidth=.6;ctx.strokeStyle=g;
      ctx.globalAlpha=.48+.43*sin(t*.4+5*k);ctx.stroke();ctx.globalAlpha=1
    }
  }
  function draw(){
    if (!w||!h)return
    ctx.clearRect(0,0,w,h)
    hills();
  }
  function resize(){
    const r=canvas.getBoundingClientRect()
    night=document.body.classList.contains('dark');
    s=min(2,devicePixelRatio||1);w=r.width;h=r.height
    canvas.width=Math.round(w*s);canvas.height=Math.round(h*s);ctx.setTransform(s,0,0,s,0,0);landscape=null;draw()
  }
  function sync(){
    toggler.setAttribute('aria-label',paused?'Play animation':'Pause animation')
    toggler.setAttribute('aria-pressed',paused)
    toggler.textContent=paused?'▷':'Ⅱ'
    if(raf) cancelAnimationFrame(raf);raf=0;last=0;
    if(visible&&!paused&&!document.hidden)raf=requestAnimationFrame(frame)
  }
  function frame(now){
    if(!last||now-last>32){
      t+=last?min(.08,(now-last)/1000):0;last=now;draw()
    }
    raf=requestAnimationFrame(frame)
  }
  toggler.onclick=()=>{paused=!paused;sync()}
  media.onchange=()=>{paused=media.matches;sync()}
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
  document.addEventListener('visibilitychange',sync)
  resize();sync()
  return resize
}

const $=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>[...r.querySelectorAll(s)]
const body=document.body, viewer=$('#viewer')
const button=$('#theme-toggle'), nav=all('.page-nav a')
const url=new URL(location.href), args=url.searchParams
const symbols={
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3m15 0h3M4.6 4.6l2.1 2.1m10.6 10.6 2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/>',
  moon:'<path d="M21 13.1A9.3 9.3 0 1 1 10.9 3a7.55 7.55 0 0 0 10.1 10.1Z"/>',
  zoom:'<path d="M14 4h6v6M20 4l-7 7m-3 9H4v-6m0 6 7-7"/>',
  paper:'<path d="M6 3h8l4 4v14H6zM13 3v5h5m-9 4h6m-6 4h5"/>',
  code:'<path d="m7 7-5 5 5 5M17 7l5 5-5 5m-4-13-3 16"/>',
  project:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 6.5h.1M9 6.5h.1"/>',
  lookup:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  plus:'<path d="M4 12h16m-8-8v16"/>'
}
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">'+symbols[name]+'</svg>'}
function tag(el,name,text=''){const node=document.createElement(el);node.className=name;node.textContent=text;return node}
function refreshUrl(){
  if(body.classList.contains('dark'))args.delete('light');else args.set('light','1')
  url.hash=location.hash;
  try{ history.replaceState(null,'',url.href) }catch{}
}
function theme(){
  const dark=body.classList.contains('dark');
  button.innerHTML=icon(dark?'sun':'moon');
  button.setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode')
}
let darkDefault = true
try { darkDefault = localStorage.getItem('homepage-color-theme') !== 'light' } catch {}
body.classList.toggle('dark', !args.has('light') && darkDefault)
button.onclick=()=>{
  const dark = body.classList.toggle('dark')
  try { localStorage.setItem('homepage-color-theme',dark?'dark':'light') } catch {}
  theme();refreshUrl();resizeArt()
}
function markNav(){
  let current=nav[0]
  nav.forEach(a=>{if($(a.hash).getBoundingClientRect().top<=158)current=a})
  nav.forEach(a=>{
    a.classList.toggle('active',a===current)
    if(a===current)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
  body.classList.toggle('scrolled',scrollY>160)
}
addEventListener('scroll',markNav,{passive:true})
function jump(el,y=0){scrollBy({top:el.getBoundingClientRect().top-y,behavior:'instant'})}
function navigate(){
  let id=location.hash.slice(1)
  if(!id||id==='about')return scrollTo({top:0,behavior:'instant'})
  let el=document.getElementById(id)
  if(el)jump(el,parseInt(getComputedStyle(document.documentElement).getPropertyValue('--bar'))+78)
}
all('.back-top,.page-nav a[href="#about"]').forEach(a=>a.onclick=e=>{e.preventDefault();url.hash='about';history.replaceState(null,'',url.href);scrollTo({top:0})})
all('a[href^="http"],.portrait-link,.work-body a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'})
const d=viewer
d.addEventListener('click',e=>{if(e.target===d){let b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}})
function showFig(item){
  const src=$('.work-image img',item),img=$('img',viewer),title=$('h3',item);
  img.src=src.src;img.alt=src.alt;
  $('strong',viewer).textContent=title.textContent;
  const a=$('a',viewer);a.href=$('.work-image',item).href;
  a.textContent=item.matches('.project')?'View project ↗':'Read paper ↗'
  viewer.showModal()
}
const projects=$('#other-projects .work-list')
const publications=$('#other-publications .work-list')
const search=tag('div','search')
search.innerHTML='<label>'+icon('lookup')+'<input type="search" placeholder="Search titles, authors, venues…" aria-label="Search other research"></label><select aria-label="Year"></select><button class="expand-all">Expand all</button>'
publications.before(search)
const empty=tag('p','empty','No matching papers. '), clear=tag('button','','Reset search')
empty.hidden=true;empty.append(clear);search.after(empty)
const input=$('input',search),year=$('select',search),expand=$('.expand-all',search)
const researchCount=$('#other-publications .count'),projectCount=$('#other-projects .count')
const normalize=s=>s.toLowerCase().replace(/[-_‐‑–]/g,'')
let other=[]
const seen=new WeakSet()
function prepare(item){
  if(seen.has(item))return
  seen.add(item)
  const image=$('.work-image',item),title=$('h3',item),links=$('.resource-links',item)
  if(!title)return
  item.dataset.search=normalize([item.textContent,item.id,item.dataset.short||''].join(' '))
  item.dataset.year=$('.venue',item)?.textContent.match(/20\d\d/)?.[0]||''
  if(image){
    const figure=tag('div','figure')
    image.replaceWith(figure);figure.appendChild(image)
    const zoom=tag('span','zoom');zoom.innerHTML=icon('zoom');image.appendChild(zoom)
    image.setAttribute('aria-label','Enlarge figure for '+title.textContent)
    image.title='Enlarge figure'
    image.addEventListener('click',e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();showFig(item)}})
    if(item.matches('.featured.publication')&&item.dataset.short){
      const caption=tag('div','caption')
      caption.append(tag('em','',item.dataset.short))
      figure.appendChild(caption)
    }
  }
  if(item.matches('.project.featured')&&links?.children.length>4){
    const note=tag('details','secondary');note.innerHTML='<summary>More resources</summary>'
    const rest=tag('div','additional')
    ;[...links.children].slice(4).forEach(a=>rest.append(a))
    note.append(rest);links.after(note)
  }
  all('.resource-links a',item).forEach(a=>{
    const txt=a.textContent.trim()
    const sym=txt.startsWith('Paper')?'paper':txt.startsWith('Project')?'project':txt.startsWith('Code')?'code':''
    if(sym)a.insertAdjacentHTML('afterbegin',icon(sym))
  })
  if(item.parentElement===publications||item.parentElement===projects){
    const summary=$('.summary',item)
    if(summary)summary.open=true
    const row=tag('button','index-row')
    const label=$('.venue',item)?.textContent||''
    const venue=tag('span','index-venue',label)
    const dated=label.match(/^(.+), (20\d\d)$/)
    if(dated){
      venue.textContent=dated[1]
      venue.append(tag('span','sep',', '),document.createElement('br'),dated[2])
    }
    row.append(venue,tag('span','',title.textContent))
    row.insertAdjacentHTML('beforeend',icon('plus'))
    row.setAttribute('aria-expanded','false')
    row.onclick=()=>{
      setOpen(item,!item.classList.contains('opened'))
      if(item.parentElement===publications)updateExpandButton()
      if(row.getBoundingClientRect().top<65)jump(item,78)
    }
    item.prepend(row)
  }
}
function setOpen(item,open){
  item.classList.toggle('opened',open)
  $('.index-row',item).setAttribute('aria-expanded',open)
}
function updateExpandButton(){
  const visible=other.filter(a=>!a.hidden)
  expand.disabled=!visible.length
  expand.textContent=visible.length&&visible.every(a=>a.classList.contains('opened'))?'Collapse all':'Expand all'
}
function filter(){
  let hits=0
  const words=normalize(input.value).trim().split(/\s+/)
  for(const a of other){
    a.hidden=!!(year.value&&year.value!==a.dataset.year)||!words.every(part=>a.dataset.search.includes(part))
    if(!a.hidden)hits++
  }
  researchCount.textContent=hits===other.length?String(hits):hits+' / '+other.length
  empty.hidden=hits!==0
  updateExpandButton()
}
// Rebuild the counts from the actual entries, independent of the markup inside the headings.
function syncLists(){
  const entries=list=>all(':scope > article',list)
  const otherProjects=entries(projects)
  other=entries(publications)
  otherProjects.forEach(prepare)
  other.forEach(prepare)
  projectCount.textContent=String(otherProjects.length).padStart(2,'0')
  const selected=year.value, years=[...new Set(other.map(a=>a.dataset.year).filter(Boolean))].sort().reverse()
  year.replaceChildren(new Option('All years',''),...years.map(y=>new Option(y,y)))
  if(years.includes(selected))year.value=selected
  filter()
}
input.oninput=year.onchange=filter
clear.onclick=()=>{input.value=year.value='';filter();input.focus()}
expand.onclick=()=>{
  const toOpen=expand.textContent==='Expand all'
  other.filter(a=>!a.hidden).forEach(a=>setOpen(a,toOpen))
  updateExpandButton()
}
all('.featured').forEach(prepare)
syncLists()
const observer=new MutationObserver(syncLists)
for(const list of [projects,publications])observer.observe(list,{childList:true})
function openTarget(){
  const target=document.getElementById(location.hash.slice(1))
  if(target?.parentElement===projects){
    setOpen(target,true)
  }else if(other.includes(target)){
    if(target.hidden){input.value=year.value='';filter()}
    setOpen(target,true);updateExpandButton()
  }
}
theme()
openTarget()
window.addEventListener('hashchange',()=>{openTarget();if(location.hash.startsWith('#work-'))navigate()})
const resizeArt=artEngine($('#flow'),$('#motion-toggle'))
document.fonts.ready.then(()=>{navigate();markNav()})
