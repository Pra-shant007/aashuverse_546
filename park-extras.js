window.ParkGuide=(()=>{
  // A small local text classifier. Each labeled set of keywords is a topic vector.
  // Only the corresponding portfolio record can supply the answer or its links.
  const topics={
    welcome:'hello hi hey introduce introduction yourself about who bio background kaun naam ashar',
    education:'education study student studies university graduate graduation degree college btech aktu schooling lucknow',
    contact:'email contact hire reach linkedin github connect mail resume cv download portfolio',
    projects:'projects project showcase apps portfolio demos examples built work',
    skills:'stack skills languages technical tools frameworks technologies javascript react mysql mongodb database developer',
    experience:'internships internship experience worked jobs history work companies training',
    hire:'hire hiring strengths why select candidate fit role bring team',
    challenge:'challenge challenges hardest technical problem obstacle difficult solved unreliable',
    award:'award awards hackathon we4x winner win achievement achievements won',
    gyani:'gyani gyanisays gyanisay saarthi aarambh coaches coach coaching preparation booking migration php',
    fit:'fitcoach fitness workout squat squats exercise reps pose knee angles tracker counter',
    gesture:'gesture gestures gestureboard drawing draw hands board extension chrome finger tracking',
    repair:'repair electronics troubleshooting circuit rover diagnostics broken',
    career:'careerforge career ats checker scoring resume builder score bullet zalima'
  };
  const projectIds=['gyani','fit','gesture','repair','career'];
  const words=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/fit\s+coach/g,'fitcoach').replace(/career\s+forge/g,'careerforge').replace(/gyani\s+says/g,'gyanisays').match(/[a-z0-9]+/g)||[];
  const vectors=Object.entries(topics).map(([id,s])=>[id,new Set(words(s))]);
  const weights=new Map();
  for(const [,terms] of vectors)for(const term of terms)weights.set(term,(weights.get(term)||0)+1);
  function classify(query,previous){
    const tokens=new Set(words(query));
    const has=re=>re.test([...tokens].join(' '));
    if(has(/\b(salary|age|address|password|phone|married|gpa|marks|birthday|religion|stipend)\b/))return null;
    if(has(/\b(why|should)\b/)&&tokens.has('hire'))return 'hire';
    if(has(/\b(award|hackathon|won|we4x)\b/))return 'award';
    if(has(/\b(ats|careerforge|zalima|scoring|builder)\b/))return 'career';
    if(has(/\b(resume|cv|download|email|linkedin)\b/))return 'contact';
    if(has(/\b(challenge|hardest|difficult|challenges)\b/))return 'challenge';
    if(has(/\b(gyanisays|saarthi|gyani)\b/))return 'gyani';
    if(has(/\b(fitcoach|fitness)\b/))return 'fit';
    if(has(/\b(gesture|gestureboard)\b/))return 'gesture';
    if(has(/\b(repair|rover)\b/))return 'repair';
    if(tokens.has('where') && has(/\b(work|worked|intern|interned)\b/))return 'experience';
    if(tokens.has('who')&&tokens.size===1)return null;
    if(tokens.has('ashar') && has(/\b(about|who|introduce|yourself)\b/))return 'welcome';
    if(tokens.size>1)tokens.delete('ashar');
    let best=0,match=null;
    for(const [id,terms] of vectors){
      let score=0;
      for(const t of tokens)if(terms.has(t))score+=Math.log(1+vectors.length/weights.get(t));
      if(projectIds.includes(id))score*=2.3;
      if(score>best){best=score;match=id;}
    }
    if(previous && projectIds.includes(previous) && (!match||['skills','projects'].includes(match)) &&
      has(/\b(more|that|it|there|this|stack|how|tools|built|technologies)\b/))return previous;
    return match;
  }

  function open({regions,showDialog,content,make,button,link,reveal,missions,earn}){
    showDialog('Ask Ashar','Local portfolio assistant');
    const log=make('div','','ashar-log');
    log.setAttribute('role','log');
    const chips=make('div','','ask-chips');
    const form=make('form','','ask-form'),input=make('input');
    input.placeholder='Ask about a project or internship…';
    input.maxLength=260;input.required=true;input.autocomplete='off';
    input.setAttribute('aria-label','Question for Ashar');
    const send=make('button','Ask','button primary');send.type='submit';
    form.append(input,send);
    content.append(make('small','Answers come from Ashar’s portfolio. Questions stay in this tab.'),log,chips,form);
    const r=regions;
    const answers={
      welcome:r.welcome.summary+' '+r.welcome.points[0],
      education:r.welcome.summary+' I expect to graduate in 2028.',
      projects:'I built projects in coaching, movement tracking, gesture drawing, electronics repair and résumé scoring. Choose a mission to try one.',
      contact:'You can reach me by email or LinkedIn, browse my GitHub or download my résumé below.',
      skills:r.skills.points.join(' '),
      experience:r.experience.points.slice(0,2).join(' '),
      award:r.experience.points[2]+' '+r.repair.points[0],
      hire:'I can take a feature from interface to backend. At GyaniSays I migrated the public backend while keeping the existing API routes and MySQL data. For FitCoach I paired in-browser movement tracking with a workout history API.',
      challenge:'In FitCoach, poor camera angles can make counting unreliable. I included manual counting so a workout can still be logged. In Gesture Board I used a One Euro Filter to smooth fingertip jitter while keeping strokes responsive.'
    };
    let previous=null;
    function ask(value){
      const q=value.trim();
      if(!q)return;
      const id=classify(q,previous);
      const project=projectIds.includes(id);
      const record=r[id];
      let answer=answers[id];
      if(project){
        const detail=id===previous||/stack|tools|technolog|how|backend|internship/i.test(q);
        answer=record.title+' — '+(detail?record.points.join(' '):record.summary+' '+record.points[0]);
        if(id==='career'&&/zalima/i.test(q))answer=r.experience.points[1]+' '+answer;
      }
      const reply=make('div',answer||'I don’t have that detail in my portfolio. Try asking about GyaniSays, FitCoach AI, Gesture Board, Repair AI or CareerForge.','ashar-reply');
      log.append(make('div',q,'ask-question'),reply);
      if(id){
        earn('interview');
        const destination=project?id:({award:'repair',challenge:'fit',hire:'gyani',education:'education'})[id]||id;
        if(id==='projects')reply.append(button('Choose a mission',missions.list));
        else if(id==='contact')r.welcome.links.forEach(item=>reply.append(link(item,'button secondary')));
        else if(r[destination]){
          reply.append(button(projectIds.includes(destination)?'Play '+r[destination].title:'View '+r[destination].title,()=>reveal(destination)));
          if(project)for(const item of record.links||[])reply.append(link(item,'button secondary'));
        }
        previous=id;
      }
      input.value='';log.scrollTop=log.scrollHeight;
    }
    for(const q of ['What did you build at GyaniSays?','Why hire you?','Technical challenges?','Internships','Résumé'])chips.append(button(q,()=>ask(q)));
    form.onsubmit=e=>{e.preventDefault();ask(input.value);};
    log.append(make('div','Hi, I’m Ashar’s in-game guide. What would you like to know about my work?','ashar-reply'));
  }
  return {open,classify};
})();
window.createParkExtras=function(deps){
  const {make,button,showDialog,content,visited,missions,renderer,dialog}=deps;
  const ask=document.getElementById('ask-ashar'),badges=document.getElementById('badges');
  const weather=document.getElementById('weather'),toast=document.getElementById('achievement');
  const key='ashar-park-extras-v1';
  const modes=['Auto','Sunny','Rain','Sunset','Night'];
  let mode='Auto',timer=0,weatherIndex=0,toastTimer,unlocked=new Set();
  const earned={
    interview:['First interview','Ask Ashar a question about his work.'],
    social:['Local connection','Talk to a park visitor.'],
    cart:['Park driver','Drive the electric cart.'],
    lap:['Circuit rider','Complete the outer loop time trial.'],
    angler:['Pond keeper','Land three catches at the pond.'],
    bike:['Two wheels','Ride the bicycle.'],
    board:['Street style','Ride the skateboard.'],
    rain:['Rain walker','Move through the park in the rain.'],
    arcade:['Lights on','Solve the circuit at Arcade Corner.'],
    explorer:['Trailblazer','Visit every park stop.'],
    champion:['Park Champion','Finish all five project missions.']
  };
  const projects=['gyani','fit','gesture','repair','career'];
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(modes.includes(data?.mode))mode=data.mode;
    if(Array.isArray(data?.ids))unlocked=new Set(data.ids.filter(k=>Object.hasOwn(earned,k)));
  }catch{}
  function save(){
    try{localStorage.setItem(key,JSON.stringify({mode,ids:[...unlocked]}));}catch{}
  }
  function refresh(){
    badges.textContent='Badges '+unlocked.size+'/'+Object.keys(earned).length;
  }
  function earn(id,silent=false){
    if(unlocked.has(id))return;
    unlocked.add(id);save();refresh();
    if(silent)return;
    toast.textContent='★  '+earned[id][0]+' unlocked';
    (dialog.open?dialog:document.querySelector('.game')).append(toast);
    toast.hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true;},2500);
  }
  function sync(silent=false){
    if(visited.size===ParkWorld.stops.length)earn('explorer',silent);
    if(projects.every(k=>missions.done(k)))earn('champion',silent);
  }
  function list(){
    sync(true);
    showDialog('Park achievements',unlocked.size+' / '+Object.keys(earned).length+' earned');
    const grid=make('div','','badge-grid');
    for(const [k,[title,desc]] of Object.entries(earned)){
      const done=unlocked.has(k);
      const card=make('div','',done?'badge earned':'badge');
      card.append(make('strong',(done?'★ ':'○ ')+title),make('small',desc));
      grid.append(card);
    }
    content.append(grid,button('Project badges & XP',missions.list));
  }
  function open(){ParkGuide.open({...deps,earn});}
  const cycle=['Sunny','Sunset','Night','Rain'];
  function apply(){
    const current=mode==='Auto'?cycle[weatherIndex]:mode;
    weather.textContent=mode==='Auto'?'Auto · '+current:mode;
    renderer.weather?.(current);
  }
  function choose(){
    showDialog('Park weather','Environment');
    content.append(make('p','Auto changes the scene every 90 seconds of play. Choose a fixed setting to keep it until you change it.'));
    const options=make('div','','ask-chips');
    modes.forEach(name=>{
      const option=button(name,()=>{
        mode=name;timer=0;weatherIndex=0;
        apply();save();dialog.close();
      },mode===name?'button primary':'button secondary');
      options.append(option);
    });
    content.append(options);
  }
  function tick(dt,player){
    if(mode==='Auto' && (timer+=dt)>=90){
      timer=0;weatherIndex=(weatherIndex+1)%cycle.length;apply();
    }
    if(player.moving){
      if(player.ride)earn(player.ride);
      if(player.rain>.55)earn('rain');
    }
  }
  ask.onclick=open;badges.onclick=list;weather.onclick=choose;
  weather.hidden=!renderer.is3D;
  sync(true);refresh();apply();
  return {open,earn,list,tick,choose,sync};
};

