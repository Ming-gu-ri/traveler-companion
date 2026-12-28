'use strict';
const tours={
  pc:[
    ['pc-ride','런던에서 출발','초록 바람막이를 입은 여행자가 런던을 떠날 준비를 합니다. 수첩 아래 ‘오늘 출발’을 누르면 첫 엽서가 와요.','영국 남해안으로 가는 첫 구간의 PC 라이딩 수첩'],
    ['map','백두대간 따라 33일','수원에서 지리산까지 이어진 길이에요. 오른쪽에서 날짜를 고르면 그날의 경로와 영상을 볼 수 있어요.','백두대간 지도와 마지막 날 천왕봉까지의 경로'],
    ['pc-letter','런던에서 온 첫 엽서','출발한 지 얼마 되지도 않았는데 벌써 길가에 앉았어요. 유럽 여행 첫날의 이야기가 런던 소인 아래 이어집니다.','풀밭에 앉아 간식을 먹는 여행자와 런던 소인이 담긴 첫 엽서'],
    ['pc-album','다시 보고 싶은 얼굴들','엽서와 사진에 하트를 눌러 두세요. ‘내 앨범’을 펼치면 길 위에서 만난 반가운 얼굴들을 다시 볼 수 있어요.','내 앨범에 간직한 엽서와 인연 사진'],
    ['pc-diary','하루가 여행기로','그날 지나온 길과 만난 사람들이 한 편의 여행기로 남아요. ‘목차’에서 다시 읽고 싶은 날을 찾아보세요.','지브롤터에서 원숭이를 찾던 날의 기록과 도트 풍경을 담은 PC 여행기']
  ],
  phone:[
    ['ride','런던에서 출발','작은 여행자가 페달을 밟기 시작합니다. 빗줄기가 굵어지면 잠깐 쉬었다 가도 좋아요.','런던의 빅벤을 지나 영국 남해안으로 향하는 라이딩 화면'],
    ['phone-route','백두대간 따라 33일','수원에서 지리산까지 달리는 여정이에요. 날짜를 눌러 각 구간과 그날의 풍경을 펼쳐 보세요.','백두대간 여행 일정과 첫날 수원에서 하남까지의 길'],
    ['postcard','레온에서 온 엽서','자전거 행렬을 따라가다 순례자가 된 날. 엽서에 찍힌 붉은 소인 옆으로 그날의 이야기가 이어집니다.','레온에서 받은 여행 엽서와 날짜가 새겨진 소인'],
    ['album','잠시 앉아 본 풍경','길 위에 잠깐 멈춰 앉았던 자리들. 좋아하는 장면에 하트를 눌러 나만의 앨범에 담아 보세요.','앉아서 본 풍경을 모아 둔 추억 앨범'],
    ['diary','하루를 덮으며','야영을 시작하면 오늘의 여행기가 완성됩니다. 내일은 이곳에서 다시 출발해요.','하루의 여행기와 지나온 길의 도트 그림']
  ]
};
const devices=many('.tour-devices button');
let stops=tours.pc;
let sceneIndex=0,tick=0,remaining=6000,started=0,ended=false;
const play=one('#play-tour'), points=one('#tour-points');
function displayScene(i){
  sceneIndex=i;
  const [file,title,note,alt]=stops[i];
  const os=stops===tours.pc?'Windows':'Android';
  one('#tour-view').src='media/'+file+'.png';
  one('#tour-view').alt=alt;
  one('#tour-context').textContent=os+' 실제 화면　'+(i+1)+' / '+stops.length;
  one('#tour-heading').textContent=title;
  one('#tour-note').textContent=note;
  one('#tour-letter').hidden=file!=='postcard';
  Array.from(points.children).forEach((button,n)=>{
    button.setAttribute('aria-pressed',String(n===i));
    button.setAttribute('aria-label',stops[n][1]+' 장면');
  });
}
function pauseTour(){
  if(tick)remaining=Math.max(0,remaining-(performance.now()-started));
  clearTimeout(tick);
  tick=0;
  play.textContent=ended?'다시 보기':'이어서 보기';
}
function runTour(){
  if(ended){ended=false;remaining=6000;displayScene(0)}
  started=performance.now();
  play.textContent='잠시 멈추기';
  tick=setTimeout(()=>{
    tick=0;
    if(sceneIndex===stops.length-1){ended=true;pauseTour();return}
    displayScene(sceneIndex+1);
    remaining=6000;
    runTour();
  },remaining);
}
stops.forEach((stop,i)=>{
  const button=node('button',String(i+1));
  button.type='button';
  button.onclick=()=>{ended=false;pauseTour();remaining=6000;displayScene(i)};
  points.append(button);
});
function chooseDevice(device,index){
  devices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.device===device)));
  stops=tours[device];
  ended=false;pauseTour();remaining=6000;displayScene(index);
}
devices.forEach(b=>b.onclick=()=>{
  if(b.getAttribute('aria-pressed')==='true')return;
  chooseDevice(b.dataset.device,sceneIndex);
});
function openTour(device){
  chooseDevice(device,0);
  tour.showModal();
  tour.scrollTop=0;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)runTour();
  else play.textContent='30초 재생';
}
one('#preview').onclick=()=>openTour(matchMedia('(max-width: 700px)').matches?'phone':'pc');
one('#desk-preview').onclick=()=>openTour('pc');
one('#tour-zoom').onclick=()=>{
  pauseTour();
  const shot=one('#tour-view');
  one('#full-photo').src=shot.src;
  one('#full-photo').alt=shot.alt;
  one('#photo-title').textContent=one('#tour-heading').textContent;
  one('#photo-link').replaceChildren();
  const box=one('#lightbox');
  box.dataset.screen=stops===tours.pc?'pc':'phone';
  box.showModal();
  box.scrollTop=0;
  box.addEventListener('close',()=>delete box.dataset.screen,{once:true});
};
play.onclick=()=>tick?pauseTour():runTour();
tour.addEventListener('close',pauseTour);
one('#tour-letter').onclick=()=>{
  pauseTour();
  tour.close();
  mailbox.preview();
};
one('#tour-install').onclick=()=>tour.close();
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseTour()});
function revealGuide(hash){
  const target=document.getElementById(hash.slice(1));
  if(target?.tagName!=='DETAILS')return;
  target.open=true;
  target.querySelector('summary').focus({preventScroll:true});
  target.scrollIntoView({block:'start'});
}
many('a[href^="#guide-"]').forEach(a=>a.addEventListener('click',()=>revealGuide(a.hash)));
window.addEventListener('hashchange',()=>revealGuide(location.hash));
if(location.hash)revealGuide(location.hash);
const checker=one('#file-check'),result=one('#file-status');
checker.onchange=async()=>{
  const file=checker.files[0];
  if(!file){result.textContent='';return}
  const info=distribution.files.find(item=>item.size===file.size);
  if(!info){
    result.textContent='이 버전의 배포 파일과 크기가 다릅니다. 설치하지 말고 파일을 다시 확인해 주세요.';
    return;
  }
  checker.disabled=true;
  result.textContent='파일을 확인하고 있습니다. 잠시만 기다려 주세요.';
  try{
    const hash=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
    const value=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
    result.textContent=value===info.sha256?'일치합니다. '+info.name+' 파일과 같은 값입니다.':'확인값이 다릅니다. 설치하지 말고 파일을 다시 확인해 주세요.';
  }catch{
    result.textContent='이 브라우저에서 확인하지 못했습니다. 다른 기기에서 다시 시도하거나 아래 확인값을 직접 비교해 주세요.';
  }finally{checker.disabled=false;checker.value=''}
};
many('[data-copy]').forEach(b=>b.onclick=async()=>{
  const issue=b.dataset.copy==='issue';
  const value=issue?one('#issue').value:distribution.files.find(f=>f.id===b.dataset.copy).sha256;
  const status=issue?one('#copy-status'):result;
  try{
    await navigator.clipboard.writeText(value);
    status.textContent=issue?'양식을 복사했습니다. 원하는 곳에 붙여 넣어 작성하세요.':'SHA-256 값을 복사했습니다.';
    if(!issue){b.textContent='복사 완료';setTimeout(()=>b.textContent='값 복사',2300)}
  }catch{
    if(issue){one('#issue').focus();one('#issue').select()}
    else{const range=document.createRange();range.selectNodeContents(b.parentNode.querySelector('code'));getSelection().removeAllRanges();getSelection().addRange(range)}
    status.textContent='선택된 내용을 직접 복사해 주세요.';
  }
});
