import {openViewer,warmViewer} from './viewer.js';
import {initFrameGraph} from './framegraph.js';
initFrameGraph();
for(const button of document.querySelectorAll('[data-figure]')){
  const warm=()=>warmViewer().catch(()=>{});
  button.addEventListener('pointerenter',warm,{once:true});button.addEventListener('focus',warm,{once:true});
  button.addEventListener('click',()=>openViewer(button.dataset.figure,button).catch(console.error));
}
const toc=document.getElementById('toc'),toggle=document.getElementById('toc-toggle');
const tocNav=toc.querySelector('nav');
const stageBadge=document.getElementById('toc-stage-badge');
const groups=[...toc.querySelectorAll('.toc-group')];
const stageLinks=[...toc.querySelectorAll('.nav-stage')];

function setGroupOpen(group,open,manual=false){
  group.classList.toggle('is-open',open);
  if(manual)group.dataset.manual=open?'open':'closed';
  const btn=group.querySelector('.toc-caret');
  if(btn)btn.setAttribute('aria-expanded',String(open));
}
for(const group of groups){
  const btn=group.querySelector('.toc-caret');
  if(btn)btn.addEventListener('click',e=>{
    e.preventDefault();e.stopPropagation();
    setGroupOpen(group,!group.classList.contains('is-open'),true);
  });
}

toggle.addEventListener('click',()=>{const open=toc.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
for(const link of toc.querySelectorAll('a'))link.addEventListener('click',()=>{toc.classList.remove('open');toggle.setAttribute('aria-expanded','false');});
for(const link of document.querySelectorAll('#toc a,.graph-shortcut,.fg-node,main a[href^="#"]'))link.addEventListener('click',event=>{
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  if(!links.has(link.hash.slice(1)))return;
  event.preventDefault();navigate(link.hash,true);
});
function navigate(hash,push=false){
  const target=document.getElementById(hash.slice(1));if(!target||!links.has(target.id))return;
  if(push)history.pushState(null,'',hash);
  target.setAttribute('tabindex','-1');target.scrollIntoView({behavior:'instant',block:'start'});target.focus({preventScroll:true});
  // Several short final sections can share the same clamped scroll position.
  navigation={target,y:window.scrollY};update();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.getElementById('texture-viewer').open){toc.classList.remove('open');toggle.setAttribute('aria-expanded','false');}});
const links=new Map([...toc.querySelectorAll('a')].map(a=>[a.hash.slice(1),a]));
const headings=[...document.querySelectorAll('main h2[id],main h3[id],main h4[id]')];
let scheduled=false,active,navigation,lastAutoGroup=null;

function getStageNum(el){
  if(!el)return 0;
  const id=el.id||'';
  if(id==='life-of-a-frame'||id==='observations'||id.startsWith('obs-')||id==='future')return 19;
  const m=/^stage-(\d+)$/.exec(id);
  if(m)return Number(m[1]);
  const sm=/^s(\d+)-/.exec(id);
  if(sm)return Number(sm[1]);
  return 0;
}

function update(){
  scheduled=false;const amount=window.scrollY/Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  document.getElementById('reading-progress').style.width=Math.min(100,Math.max(0,amount*100))+'%';
  const offset=Math.min(240,Math.max(104,window.innerHeight*0.26));
  let current=headings[0];for(const h of headings){if(h.getBoundingClientRect().top<=offset)current=h;else break;}
  if(window.scrollY>0&&document.documentElement.scrollHeight-window.innerHeight-window.scrollY<=2)current=headings.at(-1);
  if(navigation&&Math.abs(window.scrollY-navigation.y)<=2)current=navigation.target;else navigation=null;

  const stageNum=getStageNum(current);
  if(stageBadge){
    if(stageNum>=1&&stageNum<=18)stageBadge.textContent=`阶段 ${String(stageNum).padStart(2,'0')} / 18`;
    else if(stageNum===19)stageBadge.textContent='总结复盘';
    else stageBadge.textContent='全帧概览';
  }
  for(const sl of stageLinks){
    const n=Number(sl.dataset.stage);
    sl.classList.toggle('is-current',n===stageNum);
    sl.classList.toggle('is-passed',stageNum>n);
  }

  const next=links.get(current?.id);
  if(next&&next!==active){
    active?.classList.remove('active');active?.removeAttribute('aria-current');
    next.classList.add('active');next.setAttribute('aria-current','location');active=next;

    const activeGroup=next.closest('.toc-group');
    for(const g of groups){
      const isCur=g===activeGroup;
      g.classList.toggle('is-current',isCur);
      if(isCur){
        setGroupOpen(g,true,false);
      }else if(g.dataset.manual!=='open'){
        setGroupOpen(g,false,false);
      }
    }
    if(activeGroup&&activeGroup!==lastAutoGroup){
      // Clear stale manual-closed override when entering a new group
      if(activeGroup.dataset.manual==='closed')delete activeGroup.dataset.manual;
      setGroupOpen(activeGroup,true,false);
      lastAutoGroup=activeGroup;
    }

    requestAnimationFrame(()=>{
      const r=next.getBoundingClientRect(),cr=tocNav.getBoundingClientRect();
      if(r.top<cr.top+44||r.bottom>cr.bottom-44){
        tocNav.scrollTop+=r.top-cr.top-cr.height*0.34;
      }
    });
  }
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update);}}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',()=>{navigation=null;schedule();});
function restore(){navigation=null;requestAnimationFrame(()=>{navigate(location.hash);schedule();});}
window.addEventListener('popstate',restore);
window.addEventListener('hashchange',restore);
new ResizeObserver(schedule).observe(document.getElementById('article'));
document.fonts.ready.then(schedule);update();if(location.hash)restore();
function math(){if(!window.katex)return;for(const el of document.querySelectorAll('.math'))try{window.katex.render(el.textContent,el,{displayMode:el.dataset.display==='true',throwOnError:false,trust:false});}catch{}}
if(document.readyState==='loading')window.addEventListener('DOMContentLoaded',math,{once:true});else math();
