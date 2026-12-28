'use strict';
const mailbox = (() => {
  const all = mailBook.courses.flatMap(c=>c.samples);
  const chosen = mailBook.spotlight.map(id=>all.find(c=>c.id===id));
  const course=one('#course'), cards=one('#cards'), sheet=one('#sheet');
  const favorite=one('#favorites'), heart=one('#like'), large=one('#enlarge');
  const tabs=many('.readtypes [aria-pressed]'), lightbox=one('#lightbox');
  const storageKey='traveler.website.book.v1';
  let prefs={};
  try { prefs=JSON.parse(localStorage.getItem(storageKey))||{}; } catch {}
  const liked=new Set(all.filter(c=>Array.isArray(prefs.liked)&&prefs.liked.includes(c.id)).map(c=>c.id));
  let enlarged=prefs.enlarged===true, favoritesOnly=false, list=[], stack=[], index=0, page=0;
  function remember(){
    try { localStorage.setItem(storageKey,JSON.stringify({liked:[...liked],enlarged})); }
    catch { one('#sample-size').textContent='이 브라우저에서는 창을 닫으면 선택이 사라져요.'; }
  }
  function image(src,alt,cls){
    const img=node('img',null,cls);
    img.alt=alt;
    img.src=src;
    return img;
  }
  function button(text,action,cls){
    const b=node('button',text,cls);
    b.type='button';
    b.onclick=action;
    return b;
  }
  const recording=c=>(c.original?c.original+' · ':'')+'영상 '+c.number+' · '+c.place+' · 영상 기록 '+c.period;
  function video(c,seconds,label,cls='video-link'){
    const link=node('a',label,cls);
    link.href='https://www.youtube.com/watch?v='+c.id+'&t='+(seconds||0)+'s';
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.title='YouTube에서 해당 장면 보기 · 새 창';
    return link;
  }
  function photo(c,src,alt,seconds){
    const frame=button(null,()=>{
      one('#photo-title').textContent=alt;
      one('#full-photo').src=src;
      one('#full-photo').alt=alt;
      one('#photo-link').replaceChildren(video(c,seconds,'영상에서 이 장면 보기 ↗'));
      lightbox.showModal();
    },'photo-frame');
    frame.setAttribute('aria-label',alt+' · 사진 크게 보기');
    frame.setAttribute('aria-haspopup','dialog');
    frame.append(image(src,alt));
    return frame;
  }
  function setHearts(){
    const on=liked.has(stack[index]?.id);
    heart.textContent=on?'♥':'♡';
    heart.setAttribute('aria-pressed',String(on));
    heart.setAttribute('aria-label',on?'마음에 담은 엽서에서 빼기':'마음에 담기');
    one('#liked-count').textContent=liked.size;
    favorite.firstElementChild.textContent=liked.size?'♥':'♡';
    favorite.setAttribute('aria-pressed',String(favoritesOnly));
  }
  function setType(){
    large.setAttribute('aria-pressed',String(enlarged));
    reader.classList.toggle('enlarged',enlarged);
  }
  for(const route of mailBook.courses)course.add(new Option(route.name,route.id));
  function fill(){
    setHearts();
    list=favoritesOnly?all.filter(c=>liked.has(c.id)):course.value==='chosen'?chosen:
      mailBook.courses.find(route=>route.id===course.value).samples;
    cards.replaceChildren();
    for (const [i,c] of list.entries()){
      const b=button(null,()=>open(list,i),'post');
      b.setAttribute('aria-haspopup','dialog');
      b.setAttribute('aria-label',c.course+' · '+c.place+' · '+c.title+' 엽서 열기');
      const img=image(c.photo,c.title,'cover-photo');
      img.loading='lazy';
      const info=node('span',null,'front-text');
      info.append(image(c.stamp,'','seal'),node('span',c.course+' · '+(c.original||'영상 '+c.number),'front-course'),
        node('strong',c.place,'front-place'),node('span',c.title,'front-title'));
      b.append(img,info);
      if(liked.has(c.id))b.append(node('span','♥','heart-tag'));
      cards.append(b);
    }
    if(!list.length) cards.append(node('p','엽서를 열고 ♡를 누르면 여기에 모여요.','empty-mail'));
    one('#sample-size').textContent=favoritesOnly?'이 브라우저에 담은 엽서 '+list.length+'장 · 앱의 기록과는 따로 보관돼요.':
      mailBook.courses.length+'개 코스에서 고른 엽서 '+all.length+'장 중 '+list.length+'장을 보고 있어요.';
  }
  function letter(c){
    const paper=node('article',null,'paper');
    paper.append(photo(c,c.photo,c.title,c.photoAt),image(c.stamp,'','seal'),
      node('div',recording(c),'letter-meta'),node('h3',c.title));
    c.story.forEach(s=>paper.append(node('p',s)));
    if(c.closing){
      const farewell=video(c,c.end,c.closing,'greeting');
      farewell.setAttribute('aria-label',c.closing+' · 영상에서 끝인사 보기');
      paper.append(farewell);
    }
    paper.append(node('div',mailBook.credit,'credit-line'));
    const row=node('div',null,'paper-links');
    const diary=button('이날 여행기 →',()=>show(1),'action');
    diary.id='more';
    row.append(video(c,c.at,'원본 영상 보기 ↗'),diary);
    sheet.append(paper,row);
    const album=button('함께한 인연과 길 위의 풍경 보기 →',()=>show(2),'see-album');
    if(!c.person)album.textContent='길 위의 풍경 보기 →';
    sheet.append(album);
  }
  function diary(c){
    const d=c.diary, note=node('article',null,'logbook');
    note.append(node('div','앱 시범 주행 · DAY '+d.number+' · '+d.category,'letter-meta'),
      node('h3',d.title),node('strong',d.route,'day-road'));
    const scene=node('div',null,'pixel-view');
    scene.append(image(d.scene,'','background'),image(d.rider,'','rider'));
    note.append(scene);
    d.lines.forEach(line=>note.append(node('p',line)));
    if(d.closing)note.append(node('p',d.closing,'signoff'));
    note.append(node('div','주행 기록 · '+d.length+(d.weather?' · '+d.weather:''),'credit-line'));
    sheet.append(note,button('엽서로 돌아가기',()=>show(0),'see-album'));
  }
  function album(c){
    const block=node('article',null,'album-paper');
    function print(p){
      block.append(photo(c,p.src,p.caption,p.at),video(c,p.at,p.caption+' ↗'));
    }
    if(c.person){
      block.append(node('div','함께한 인연','letter-meta'),node('h3',c.person.title),node('p',c.person.note));
      c.person.photos.forEach(print);
    }
    if(c.views.length){
      block.append(node('h3','길 위의 풍경'));
      c.views.forEach(print);
    }
    block.append(node('h3','엽서에 담긴 장면'));
    print({src:c.photo,caption:c.title,at:c.photoAt});
    sheet.append(block,button('엽서로 돌아가기',()=>show(0),'see-album'));
  }
  function show(tab){
    page=tab;
    const c=stack[index];
    tabs.forEach((t,i)=>t.setAttribute('aria-pressed',String(tab===i)));
    one('#selected-place').textContent=c.course+' · '+c.place;
    one('#prev-mail').disabled=index===0;
    one('#next-mail').disabled=index===stack.length-1;
    one('#save-status').textContent='';
    setHearts();
    sheet.replaceChildren();
    [letter,diary,album][tab](c);
    one('.reader-scroll').scrollTop=0;
  }
  function open(items,i){
    stack=items.slice();
    index=i;
    show(0);
    reader.showModal();
    one('.reader-scroll').focus({preventScroll:true});
  }
  function turn(step){
    if(stack[index+step]){index+=step;show(page)}
  }
  const prompt=new Option('코스 고르기','');
  prompt.disabled=true;
  let priorCourse=course.value;
  course.onchange=()=>{
    favoritesOnly=false;
    prompt.remove();
    fill();
  };
  favorite.onclick=()=>{
    favoritesOnly=!favoritesOnly;
    if(favoritesOnly){
      priorCourse=course.value;
      course.add(prompt,0);
      course.value='';
    }else{
      prompt.remove();
      course.value=priorCourse;
    }
    fill();
  };
  heart.onclick=()=>{
    const id=stack[index].id;
    if(liked.has(id))liked.delete(id);else liked.add(id);
    setHearts();remember();
  };
  large.onclick=()=>{enlarged=!enlarged;setType();remember()};
  one('#prev-mail').onclick=()=>turn(-1);
  one('#next-mail').onclick=()=>turn(1);
  reader.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||lightbox.open)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
  });
  reader.addEventListener('close',()=>{
    const focus=list.indexOf(stack[index]);
    const anchor=cards.contains(document.activeElement);
    fill();
    if(anchor)(cards.children[Math.max(0,focus)]?.matches('button')?cards.children[Math.max(0,focus)]:favorite).focus({preventScroll:true});
  });
  tabs.forEach((tab,i)=>tab.onclick=()=>show(i));
  setType();
  fill();

  // Use the same still, ink impression and text as the open letter.
  async function renderPng(c){
    const art=image(c.photo,''),stamp=image(c.stamp,'');
    await Promise.all([art.decode(),stamp.decode(),document.fonts.ready]);
    const canvas=node('canvas',null),ctx=canvas.getContext('2d');
    const width=1200,margin=50,content=width-margin*2;
    const photoHeight=Math.round(content*art.naturalHeight/art.naturalWidth);
    function draw(){
      let y=margin+photoHeight;
      ctx.fillStyle='#fffef9';ctx.fillRect(0,0,width,canvas.height);
      ctx.save();
      for(let x=-12;x<width;x+=48){
        ctx.fillStyle=x%96===-12||x%96===84?'#ce5034':'#177469';
        ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+27,0);ctx.lineTo(x+17,14);ctx.lineTo(x-10,14);ctx.fill();
      }
      ctx.restore();
      ctx.drawImage(art,margin,margin,content,photoHeight);
      const sealHeight=306*stamp.naturalHeight/stamp.naturalWidth;
      ctx.drawImage(stamp,width-margin-306,y,306,sealHeight);
      const floor=y+sealHeight+38;
      y+=36;
      function textLines(text,font,color,lineHeight,max=content,right=false){
        ctx.font=font+'px Pret, sans-serif';
        ctx.fillStyle=color;ctx.textBaseline='top';ctx.textAlign=right?'right':'left';
        let line='';
        function flush(){ctx.fillText(line,right?width-margin:margin,y);line='';y+=lineHeight}
        for(const word of text.split(' ')){
          if(line&&ctx.measureText(line+' '+word).width>max)flush();
          if(line)line+=' ';
          for(const char of word){
            if(ctx.measureText(line+char).width>max)flush();
            line+=char;
          }
        }
        if(line)flush();
      }
      textLines(recording(c),'500 29','#526b68',46,content-322);
      y+=12;
      textLines(c.title,'750 47','#183637',66,content-322);
      y=Math.max(y+24,floor);
      for(const p of c.story){textLines(p,'450 36','#183637',64);y+=33;}
      if(c.closing){y+=14;textLines(c.closing,'700 35','#086e61',56,content,true);y+=40}
      ctx.setLineDash([9,8]);ctx.strokeStyle='#b1bbae';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(margin,y);ctx.lineTo(width-margin,y);ctx.stroke();
      y+=28;textLines(mailBook.credit,'500 27','#526b68',42);
      return y+32;
    }
    canvas.width=width;canvas.height=draw();draw();
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG')),'image/png'));
  }
  one('#save').onclick=async()=>{
    const c=stack[index],save=one('#save'),status=one('#save-status');
    save.disabled=true;
    try{
      const url=URL.createObjectURL(await renderPng(c)),a=node('a',null);
      a.href=url;a.download='Traveler-Companion-'+c.course+'-'+c.number+'-'+c.place+'.png';
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      status.textContent=c.place+' 엽서를 PNG로 저장했어요.';
    }catch{status.textContent='엽서를 저장하지 못했어요. 다시 시도해 주세요.'}
    finally{save.disabled=false}
  };
  return {preview:()=>open(chosen,0)};
})();
