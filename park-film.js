window.createParkFilm=function({renderer,dialog,canvas,clearInput,reducedMotion,regions,stops,reveal}){
  const game=document.getElementById('game');
  const overlay=document.getElementById('film');
  const el=name=>document.getElementById('film-'+name);
  const seen='ashar-park-intro-v1';
  const projects=[
    ['gyani','Node.js  /  Express  /  MySQL','I migrated the public backend from PHP and integrated a library of 1,500+ coaching questions.'],
    ['fit','MediaPipe Pose  /  SQLite','I used joint angles to count exercise reps in the browser, with manual counting for difficult camera angles.'],
    ['gesture','MediaPipe Hands  /  Chrome','I smoothed fingertip movement so you can draw over a webpage with a hand gesture.'],
    ['repair','WE4X winner  /  React  /  Express','I built the interface and API for a step-by-step electronics repair assistant.'],
    ['career','Node.js  /  Express  /  MongoDB','I built the résumé scoring API and connected it to a React interface with my team.']
  ];
  const introDuration=6,shotDuration=6;
  let state=null;
  function chapter(index){
    const [id,stack,description]=projects[index];
    state.index=index;
    state.stop=stops.find(s=>s.id===id);
    state.elapsed=0;
    el('caption').textContent='PROJECT   0'+(index+1)+' / 05';
    el('stack').textContent=stack;
    el('title').textContent=regions[id].title;
    el('copy').textContent=description;
    el('prev').disabled=index===0;
    el('next').textContent=index===4?'Done':'→';
    el('next').setAttribute('aria-label',index===4?'Finish tour':'Next project');
  }
  function pause(value){
    state.paused=value;
    el('pause').textContent=value?'Resume':'Pause';
  }
  function start(mode,onExit){
    if(!renderer.is3D)return;
    if(dialog.open)dialog.close();
    clearInput();
    const intro=mode==='intro';
    state={mode,elapsed:0,p:0,paused:false,index:0,stop:null,onExit};
    overlay.hidden=false;
    game.inert=true;
    overlay.dataset.mode=mode;
    overlay.style.setProperty('--brand-opacity','1');
    el('progress').style.transform='scaleX(0)';
    el('caption').textContent='01  /  ASHAR’S PARK';
    el('exit').textContent=intro?'Skip intro':'Exit tour';
    el('enter').textContent=intro?'Enter park ↗':'Play mission ↗';
    if(!intro)chapter(0);
    pause(false);
    el('enter').focus({preventScroll:true});
  }
  function finish(play=false){
    if(!state)return;
    const {stop,onExit}=state;
    state=null;
    try{localStorage.setItem(seen,'1');}catch{}
    game.inert=false;
    overlay.hidden=true;
    renderer.reset();
    canvas.focus({preventScroll:true});
    if(play && stop)reveal(stop.id);
    else onExit?.();
  }
  function next(){
    if(state.index===projects.length-1)finish();
    else chapter(state.index+1);
  }
  function tick(dt){
    if(!state)return null;
    const intro=state.mode==='intro';
    if(!state.paused)state.elapsed+=dt;
    if(state.elapsed>=(intro?introDuration:shotDuration)){
      if(intro)finish();
      else next();
      if(!state)return null;
    }
    state.p=state.elapsed/(intro?introDuration:shotDuration);
    if(intro)overlay.style.setProperty('--brand-opacity',String(Math.min(1,Math.max(0,(.82-state.p)*5))));
    const progress=intro?state.p:(state.index+state.p)/projects.length;
    el('progress').style.transform='scaleX('+progress+')';
    return state;
  }
  el('exit').onclick=()=>finish();
  el('enter').onclick=()=>finish(true);
  el('tour').onclick=()=>start('tour');
  el('pause').onclick=()=>pause(!state.paused);
  el('prev').onclick=()=>chapter(Math.max(0,state.index-1));
  el('next').onclick=next;
  window.addEventListener('keydown',event=>{
    if(!state || event.altKey||event.ctrlKey||event.metaKey)return;
    const key=event.key.toLowerCase();
    if(key==='tab'||key==='enter'||key===' ')return;
    event.stopImmediatePropagation();
    event.preventDefault();
    if(event.repeat)return;
    if(key==='escape')finish();
    else if(state.mode==='intro'&&['w','a','s','d','arrowup'].includes(key))finish();
    else if(state.mode==='tour'){
      if(key==='arrowright')next();
      if(key==='arrowleft')chapter(Math.max(0,state.index-1));
      if(key==='p')pause(!state.paused);
    }
  },true);
  function firstVisit(){
    const view=new URLSearchParams(location.search).get('view');
    if(view==='tour')return start('tour');
    if(view==='intro')return start('intro');
    if(reducedMotion.matches)return;
    try{if(localStorage.getItem(seen))return;}catch{}
    start('intro');
  }
  return {start,tick,firstVisit,get active(){return !!state;}};
};
