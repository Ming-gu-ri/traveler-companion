'use strict';
const one = q => document.querySelector(q);
const many = q => Array.from(document.querySelectorAll(q));
const node = (type, text, cls) => {
  const el = document.createElement(type);
  if (text !== null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
const menu = one('.menu-toggle'), nav = one('#main-nav');
function openMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  nav.classList.toggle('open', open);
}
menu.onclick = () => openMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if(!menu.contains(e.target)) openMenu(false);
});
document.addEventListener('keydown', e=>{
  if(e.key === 'Escape' && nav.classList.contains('open')) {
    openMenu(false); menu.focus();
  }
});
document.addEventListener('focusin', e=> {
  if (!e.target.closest('.topbar')) openMenu(false);
});
const links = many('#main-nav a');
function highlightLink() {
  let link = null;
  for(const a of links) {
    if (one(a.hash).getBoundingClientRect().top <= window.innerHeight * .38) link = a;
  }
  if (one('#install').getBoundingClientRect().top<=window.innerHeight*.38 && one('#faq').getBoundingClientRect().top>window.innerHeight*.38) link=null;
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight-3) link = links.at(-1);
  links.forEach(a=>a.classList.toggle('active',a === link));
}
window.addEventListener('scroll',highlightLink,{passive:true});
highlightLink();

const scenes=many('.scene'), skyButtons=many('.timepicker button');
let current=0;
function setScene(i){
  current=i;
  one('.hero').dataset.scene=String(i);
  one('#desk-view').setAttribute('href','media/screen-'+i+'.png');
  one('#location').textContent=skyButtons[i].title;
  scenes.forEach((s,j)=>{
    s.classList.toggle('is-current',i===j);
    s.setAttribute('aria-hidden',String(i!==j));
    skyButtons[j].setAttribute('aria-pressed',String(i===j));
  });
}
skyButtons.forEach((b,i)=>b.onclick=()=>setScene(i));

const reader=one('#reader'), tour=one('#tour');
for (const d of [reader,tour,one('#lightbox')]){
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    const r=d.getBoundingClientRect();
    if (e.target===d && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) d.close();
  });
}
