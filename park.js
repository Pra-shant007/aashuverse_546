(() => {
  const regions = {
    welcome: {
      category:'Welcome', title:'Meet Ashar', summary:'I’m Ashar Kumar Prashant, a full-stack developer and B.Tech Computer Science student at Dr. A.P.J. Abdul Kalam Technical University in Lucknow.',
      points:['I build React interfaces, Node.js APIs and computer vision tools.', 'I expect to graduate in 2028. Visit the Experience Studio for my internships and hackathon work.'],
      links:[['Download résumé','assets/ashar-resume.pdf'],['Email','mailto:aashuprashant2005@gmail.com'],['GitHub','https://github.com/Pra-shant007'],['LinkedIn','https://linkedin.com/in/ashar-kumar-prashant-7021b6399']]
    },
    gyani: {
      category:'Project · Coaching platform', title:'GyaniSays — Saarthi', summary:'A platform that helps coaches prepare for sessions and lets candidates book appointments through Aarambh.',
      points:['Migrated the public site’s backend from PHP to Node.js and Express while preserving the API routes and MySQL data.', 'Integrated a searchable library of 1,500+ coaching questions and added session preparation and review workflows.', 'Connected booking and consent-based assessment sharing with Aarambh.'],
      image:'assets/saarthi.png', alt:'Public Saarthi landing page from GyaniSays',
      links:[['Visit GyaniSays','https://gyanisays.com/']]
    },
    fit: {
      category:'Project · Pose estimation', title:'FitCoach AI', summary:'A browser workout tracker that counts reps and gives form feedback from camera footage.',
      points:['Used MediaPipe Pose to measure exercise-specific joint angles.', 'Kept video processing in the browser and saved workout totals through a Node.js API and SQLite. Added manual counting for poor camera angles.'],
      links:[['View the source','https://github.com/Pra-shant007/FitCoach-AI']]
    },
    gesture: {
      category:'Project · Hand tracking', title:'Gesture Board', summary:'A Chrome extension for drawing on a webpage with hand gestures and saving the result as a PNG.',
      points:['Ran MediaPipe Hands in an offscreen document and sent gesture state and coordinates to the active tab.', 'Applied a One Euro Filter to smooth fingertip jitter while keeping strokes responsive.'],
      links:[['View the source','https://github.com/Pra-shant007/GestureBoardVC']]
    },
    repair: {
      category:'Project · WE4X Hackathon winner', title:'Repair AI', summary:'A step-by-step electronics repair assistant built for the WE4X Hackathon.',
      points:['Built and presented the React frontend and Node.js/Express API.', 'Try the circuit puzzle at Arcade Corner for a short hands-on companion to this project.'],
      links:[['Open live demo','https://repair-ai-indol.vercel.app/'],['View the source','https://github.com/Pra-shant007/repair-ai']]
    },
    career: {
      category:'Project · Backend development', title:'CareerForge', summary:'An AI résumé builder with an applicant tracking system scoring feature.',
      points:['Built the ATS Checker API and scoring logic with Node.js and Express.', 'Stored scoring data in MongoDB and worked with the React team on integration.']
    },
    skills: {
      category:'Skills', title:'Skills Workshop', summary:'The tools I use and where I’ve applied them.',
      points:['React and the Chrome Extension APIs for interfaces and browser interactions.', 'Node.js, Express and REST APIs for GyaniSays, CareerForge and Repair AI.', 'MySQL for GyaniSays, MongoDB for résumé scoring, and SQLite for FitCoach workout history.', 'MediaPipe Pose and Hands for movement analysis and gesture recognition.']
    },
    experience: {
      category:'Experience', title:'Experience Studio', summary:'My internships and hackathon work.',
      points:['GyaniSays · Software development internship. Migrated the backend and built coaching, reporting and booking workflows.', 'Zalima Development · Backend internship, March–May 2026. Shipped résumé scoring with Express and MongoDB.', 'WE4X Hackathon · Winner. Built and presented Repair AI, an electronics repair assistant.'],
      links:[['Download résumé','assets/ashar-resume.pdf']]
    },
    arcade: {
      category:'Mini-game', title:'Arcade Corner', summary:'Rotate the tiles to connect the battery to the lamp.', points:[]
    },
    education: {
      category:'Education Campus',title:'B.Tech · Computer Science',summary:'Dr. A.P.J. Abdul Kalam Technical University, Lucknow.',
      points:['Expected graduation in 2028.'],links:[['Download résumé','assets/ashar-resume.pdf']]
    },
    awards: {
      category:'Achievement Hills',title:'WE4X Hackathon winner',summary:'Our team won the WE4X Hackathon with Repair AI, an assistant for electronics repairs.',
      points:['I built and presented the React frontend and the Node.js and Express API.'],links:[['Try Repair AI','https://repair-ai-seven.vercel.app/']]
    },
    contact: {
      category:'Contact Point',title:'Get in touch',summary:'Reach me by email or connect with me on LinkedIn.',points:[]
    },
    pond: {
      category:'Park landmark', title:'The Pond', summary:'Take a break by the water in the Personal Garden. The picnic bench is just west of the pond.', points:[]
    },
    fountain: {
      category:'Park landmark', title:'Central Plaza', summary:'Eight avenues lead out from the compass fountain. Follow the coloured paving to a gate or take the outer loop between districts.', points:[]
    },
    bench: {
      category:'About Ashar', title:'Picnic Bench', summary:'I’m interested in software that turns real-world inputs into useful feedback, from hand gestures on a browser tab to joint angles during a workout.', points:[]
    }
  };

  regions.contact.links=regions.welcome.links;
  // A direct recruiter visit can read the profile without creating a WebGL scene.
  let park;
  const openProfile=createRecruiterProfile(regions,(action,id)=>{
    park??=startPark(false);
    park.launch(action,id);
  });
  if(new URLSearchParams(location.search).get('view')==='recruiter'){
    openProfile();
  }else park=startPark(true);

  function startPark(firstVisit){
  const { stops, start, canWalk, create } = ParkWorld;
  let canvas = document.getElementById('world');
  const dialog = document.getElementById('info');
  const content = document.getElementById('dialog-content');
  const actions = document.getElementById('dialog-actions');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const profile=document.getElementById('profile');
  let renderer;
  try {
    renderer = ParkScene.create(canvas, reducedMotion);
  } catch {
    const fallback = canvas.cloneNode(false);
    canvas.replaceWith(fallback);
    canvas = fallback;
    canvas.setAttribute('aria-label','Park map view. Use WASD or arrow keys to walk, E to interact, and M for the map.');
    renderer = create(canvas, reducedMotion);
  }
  const controls = {
    status:document.getElementById('world-status'),
    interact:document.getElementById('interact-button'),
    overview:document.getElementById('center-button'),
    run:document.getElementById('run-button'),
    joystick:document.getElementById('joystick')
  };
  const player = { ...start, facing:1, yaw:0, heading:0, height:0, lift:0, vx:0, vy:0, moving:false, running:false };
  const sounds=ParkLife.sound(ParkWorld.geometry.paths);
  const ride=document.getElementById('ride'),sound=document.getElementById('sound'),talk=document.getElementById('talk');
  ride.hidden=!renderer.is3D;
  function changeRide(){
    if(!renderer.is3D||dialog.open||player.lift!==0||player.height>0)return;
    player.ride=player.ride==='bike'?'board':player.ride==='board'?'cart':player.ride==='cart'?null:'bike';
    player.bank=0;
    player.vx=player.vy=0;
    destination=null;
    ride.textContent=player.ride==='bike'?'Bike · V':player.ride==='board'?'Board · V':player.ride==='cart'?'Cart · V':'Walk · V';
    ride.title=player.ride==='bike'?'Switch to skateboard':player.ride==='board'?'Drive cart':player.ride==='cart'?'Dismount':'Ride a bicycle';
    ride.setAttribute('aria-pressed',String(Boolean(player.ride)));
    controls.run.textContent=player.ride?'Boost':'Run';
    sounds.effect(player.ride==='bike'?'bell':player.ride==='board'?'board':'click');
    canvas.focus({preventScroll:true});
  }
  ride.onclick=changeRide;
  sound.onclick=()=>{
    const on=sounds.toggle();
    sound.textContent=on?'Sound on':'Sound off';
    sound.setAttribute('aria-pressed',String(on));
    canvas.focus({preventScroll:true});
  };
  function chat(){
    const person=player.visitor;
    if(!person||dialog.open)return;
    tourIndex=null;
    if(person.name==='Ashar'){extras.open();return;}
    const stop=stops.find(s=>s.id===person.id);
    showDialog(person.name,person.role);
    extras.earn("social");
    content.append(make('p',person.hint));
    actions.append(button('Track '+stop.title,()=>{tracked=stop;dialog.close();},'button primary'),
      button('Visit now',()=>reveal(person.id)),button('Back to park',()=>dialog.close()));
  }
  talk.onclick=chat;
  const held = new Set();
  const inputKeys = new Set(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright','shift']);
  const joystick = { x:0, y:0, pointer:null };
  const tour = ['welcome','education','gyani','skills','experience','arcade'];
  const visited = new Set();
  const storageKey = 'ashar-park-visited-v1';
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    for (const stop of stops) if (Array.isArray(saved) && saved.includes(stop.id)) visited.add(stop.id);
  } catch {}
  let overview = false;
  let running = false;
  let nearby = null;
  let destination = null;
  let active = true;
  let tourIndex = null;
  let previousTime = 0;
  let previousTarget;
  let circuit;
  const {zones}=ParkWorld.geometry;
  const plaza={title:'Central Plaza',ids:['welcome','fountain'],color:'#ffe1a0'};
  const locationTag=make('div','','district-name');
  canvas.parentElement.append(locationTag);
  let tracked=stops[1],currentZone,routeOrigin,routeTarget,route=[];
  let race=null;
  const checkpoints=Array.from({length:16},(_,i)=>{
    const a=(i+11)*Math.PI/8;
    return {x:620+735*Math.sin(a),y:510-735*Math.cos(a),title:'Checkpoint '+(i+1)};
  });
  function stopRace(){
    if(!race)return;
    tracked=race.previous;race=null;currentZone=null;
  }
  function startRace(){
    if(overview)controls.overview.click();
    stopRace();
    const start=checkpoints.at(-1),yaw=Math.atan2(checkpoints[0].x-start.x,start.y-checkpoints[0].y);
    Object.assign(player,{x:start.x,y:start.y,vx:0,vy:0,lift:0,height:0,yaw,heading:yaw});
    race={previous:tracked,index:0,time:0};tracked=checkpoints[0];
    freeLook=false;moveYaw=null;renderer.reset?.();dialog.close();
  }
  function tickRace(dt){
    if(!race)return;
    race.time+=dt;
    locationTag.textContent='Lap  '+(race.index+1)+'/16 · '+race.time.toFixed(1)+' s';
    if(Math.hypot(player.x-tracked.x,player.y-tracked.y)>73)return;
    sounds.effect('bell');
    if(++race.index<16){tracked=checkpoints[race.index];return}
    const time=race.time;stopRace();
    let best=time;
    try{best=Math.min(time,Number(localStorage.getItem('park-lap'))||time);localStorage.setItem('park-lap',best)}catch{}
    showDialog('Finish line','Outer loop');
    content.append(make('p','Lap '+time.toFixed(2)+' s · Personal best '+best.toFixed(2)+' s'));
    actions.append(button('Race again',startRace,'button primary'));
    extras.earn('lap');
  }
  function navigate(){
    const x=player.x-620,y=player.y-510;
    const atGate=zones.find(z=>Math.hypot(player.x-z.x,player.y-z.y)<125);
    const zone=atGate??(Math.hypot(x,y)<456?plaza:zones[(Math.round(Math.atan2(x,-y)*4/Math.PI)+8)%8]);
    const previousZone=currentZone;
    if(zone!==currentZone){
      currentZone=zone;
      locationTag.textContent=zone.title;
      locationTag.style.setProperty('--district',zone.color);
    }
    if(zone!==plaza && previousZone===plaza && tracked.id==='fountain' && atGate && Math.hypot(x,y)<456)tracked=zone;
    if(tracked.entrance && Math.hypot(player.x-tracked.x,player.y-tracked.y)<44){
      tracked=stops.find(s=>s.id===tracked.ids[0]);
    }
    if(routeTarget!==tracked||Math.hypot(player.x-routeOrigin.x,player.y-routeOrigin.y)>24){
      routeOrigin={x:player.x,y:player.y};
      routeTarget=tracked;
      route=ParkWorld.route(player,tracked);
    }
  }
  let lookDrag;
  // Movement and the follow camera need independent bearings. Otherwise holding
  // a side key would rotate the movement vector again on every camera update.
  let moveYaw=null,forwardOnly=false,freeLook=false;
  const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  const mapCanvas = document.getElementById('minimap');
  const mapInk = mapCanvas.getContext('2d');
  const waypointLabel = document.getElementById('waypoint-label');

  function make(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function button(text, callback, className = 'button secondary') {
    const el = make('button', text, className);
    el.type = 'button';
    el.addEventListener('click', callback);
    return el;
  }

  function link([title, href], className) {
    const el = make('a', title, className);
    el.href = href;
    if (href.endsWith('.pdf')) el.download = '';
    if (href.startsWith('https:')) {
      el.target = '_blank';
      el.rel = 'noopener';
    }
    return el;
  }

  function describe(region, container, withImage = false) {
    container.append(make('p', region.summary));
    if (withImage && region.image) {
      const img = make('img');
      img.src = region.image;
      img.alt = region.alt;
      container.append(img);
    }
    if (region.points.length) {
      const list = make('ul');
      for (const point of region.points) list.append(make('li', point));
      container.append(list);
    }
  }

  function refreshStamps() {
    document.getElementById('stamp-count').textContent = `${visited.size} / ${stops.length} stops visited`;
  }

  function stamp(id) {
    visited.add(id);
    refreshStamps();
    try { localStorage.setItem(storageKey, JSON.stringify([...visited])); } catch {}
  }

  function clearInput() {
    held.clear();
    joystick.x = 0;
    joystick.y = 0;
    joystick.pointer = null;
    lookDrag = null;
    moveYaw=null;
    forwardOnly=false;
    player.vx = 0;
    player.vy = 0;
    controls.joystick.style.removeProperty('--joy-x');
    controls.joystick.style.removeProperty('--joy-y');
  }

  function showDialog(title, label) {
    stopRace();
    sounds.effect('click');
    missions.close();
    document.getElementById('dialog-title').textContent = title;
    document.getElementById('dialog-label').textContent = label;
    content.replaceChildren();
    actions.replaceChildren();
    destination = null;
    clearInput();
    if (!dialog.open) {
      previousTarget = document.activeElement;
      dialog.showModal();
    }
    dialog.scrollTop = 0;
    document.getElementById('dialog-close').focus();
  }

  function nearest() {
    for(const h of ParkWorld.geometry.halls){
      const [u,v]=h.local(player.x,player.y);
      if(Math.abs(u)<180&&v<0&&v> -255)return h;
    }
    let closest = null;
    let distance = 120;
    for (const stop of stops) {
      const current = Math.hypot(stop.x - player.x, stop.y - player.y);
      if (current < distance) {
        distance = current;
        closest = stop;
      }
    }
    return closest;
  }

  function deskAt(stop){
    if(!stop?.desks)return -1;
    const [u,v]=stop.local(player.x,player.y);
    return v< -94?stop.desks.findIndex(d=>Math.abs(u-d.u)<=63):-1;
  }
  let promptIndex=-1;
  function updatePrompt() {
    const stop = nearest();
    const index=deskAt(stop);
    if (stop === nearby && index===promptIndex && controls.interact.disabled===!stop) return;
    promptIndex=index;
    nearby = stop;
    controls.status.textContent = stop ? index<0?stop.title:stop.desks[index].title+' · Open desk' : 'Follow the marker or choose a stop on the map.';
    controls.interact.disabled = !stop;
  }

  function moveToStop(stop) {
    const spots = stop.id==='welcome'?[[0,104]]:[[94*Math.sin(stop.rotation),94*Math.cos(stop.rotation)],[0,94],[-32,80],[32,80],[-32,55],[45,48],[-45,38],[18,-60]];
    const [dx, dy] = spots.find(([x,y]) => canWalk(stop.x + x, stop.y + y)) || [0,50];
    player.x = stop.x + dx;
    player.y = stop.y + dy;
    player.height = 0;
    player.impact=0;
    player.bank=0;
    player.lift = 0;
    player.heading = player.yaw = Math.atan2(stop.x-player.x,player.y-stop.y);
    freeLook=false;
    moveYaw=null;
    renderer.reset?.();
    updatePrompt();
  }

  const showHall=ParkHalls.controller({make,button,showDialog,content,actions,dialog,link,regions,reveal,
    enter(stop,u,v=-124,out=false){
      if(overview)controls.overview.click();
      const [x,y]=stop.world(u,v),yaw=-stop.rotation+(out?Math.PI:0);
      Object.assign(player,{x,y,yaw,heading:yaw,height:0,lift:0,vx:0,vy:0});
      tracked=stop;freeLook=false;moveYaw=null;renderer.reset?.();updatePrompt();
    }
  });
  function openStop(stop, jump = false) {
    if (jump) moveToStop(stop);
    stamp(stop.id);
    const region = regions[stop.id];
    if(stop.desks){
      extras.sync();
      showHall(stop,deskAt(stop));
    }else{
    showDialog(region.title, region.category);
    extras.sync();
    if(stop.studio){
      if(overview)controls.overview.click();
      const [x,y]=stop.world(0,-36);
      Object.assign(player,{x,y,yaw:-stop.rotation,heading:-stop.rotation,vx:0,vy:0,height:0,lift:0});
      tracked=stop;renderer.reset?.();
      actions.append(button('Explore studio',()=>dialog.close()),button('Exit studio',()=>{moveToStop(stop);player.yaw+=Math.PI;player.heading=player.yaw;dialog.close()}));
    }
    if(missions.has(stop.id)){
      missions.play(stop.id);
      const details=make('details','','about-project');
      details.append(make('summary','About the project & my work'));
      describe(region,details,true);
      content.append(details);
    }else describe(region, content, true);
    if (stop.id === 'arcade'){startCircuit();actions.prepend(button('Outer loop race',startRace,'button primary'));}
    if(stop.id==='awards')actions.prepend(button('Badge gallery',extras.list),button('Play Repair AI',()=>reveal('repair')));
    if(stop.id==='pond')pondGame();
    if(stop.id==='bench')sketchbook();
    if(stop.id==="welcome")actions.append(button("Ask Ashar",extras.open),button("Play project missions",missions.list,"button primary"));
    if (stop.id === 'fountain') actions.append(button('Set a waypoint', openMap));
    for (const item of region.links || []) actions.append(link(item, 'button secondary'));
    }
    if (tourIndex !== null && tourIndex + 1 < tour.length) {
      actions.append(button('Next tour stop →', () => {
        tourIndex += 1;
        openStop(stops.find(item => item.id === tour[tourIndex]), true);
      }, 'button primary'));
    } else if (tourIndex !== null) {
      actions.append(button('Finish tour', () => dialog.close()));
    }
  }

  function openMap() {
    tourIndex = null;
    showDialog('Park map','Eight districts · Central Plaza');
    content.append(make('p','Select a gate to follow the gold trail, or travel directly to its entrance.'));
    const list=make('div','','district-list');
    for(const zone of [plaza,...zones]){
      const target=zone===plaza?stops[1]:zone;
      const row=make('div','','district-row');
      row.style.setProperty('--district',zone.color);
      const track=button(zone.title,()=>{
        tracked=target;
        dialog.close();
      },'district-track');
      const inside=zone.ids.map(id=>stops.find(s=>s.id===id));
      track.append(make('small',(target===tracked?'Tracked · ':'')+inside.map(s=>s.title).join(' · ')));
      const travel=button('Travel',()=>{
        if(overview)controls.overview.click();
        if(zone===plaza)moveToStop(stops[1]);
        else{
          const a=zone.angle;
          Object.assign(player,{x:zone.x-112*Math.sin(a),y:zone.y+112*Math.cos(a),yaw:a,heading:a,height:0,lift:0,vx:0,vy:0,bank:0,impact:0});
          moveYaw=null;freeLook=false;renderer.reset?.();
        }
        tracked=target;dialog.close();
      },'world-button');
      travel.setAttribute('aria-label','Travel to '+zone.title);
      row.append(track,travel);list.append(row);
    }
    content.append(list);
    const details=make('details','','stop-directory');
    details.append(make('summary','Individual stops · '+stops.length));
    const map=make('div','','map-list');
    for(const stop of stops){
      const entry=button(stop.title,()=>{tracked=stop;dialog.close();});
      if(stop===tracked||visited.has(stop.id))entry.append(make('small',stop===tracked?'Tracked':'Visited'));
      map.append(entry);
    }
    details.append(map);content.append(details);
    if(!tracked.entrance)actions.append(button('Jump to '+tracked.title,()=>openStop(tracked,true)));
  }

  function reveal(id) {
    tourIndex = null;
    openStop(stops.find(item => item.id === id), true);
  }

  function useNearby() {
    if (!nearby) return;
    tourIndex = null;
    openStop(nearby);
  }

  function walk(dt) {
    if (dialog.open) {
      player.moving = false;
      return;
    }
    const isDown = (first, second) => Number(held.has(first) || held.has(second));
    const h = isDown('d','arrowright') - isDown('a','arrowleft') + joystick.x;
    const v = isDown('s','arrowdown') - isDown('w','arrowup') + joystick.y;
    const straight=h===0 && v<0 && joystick.pointer===null;
    if(!h && !v)moveYaw=null;
    else if(moveYaw===null)moveYaw=freeLook||overview?player.yaw:player.heading;
    else if(straight&&!forwardOnly&&!overview)moveYaw=player.heading;
    forwardOnly=straight;
    const bearing=moveYaw??player.yaw;
    const forwardX = Math.sin(bearing);
    const forwardY = -Math.cos(bearing);
    let dx = renderer.is3D ? -forwardY*h-forwardX*v : h+v*1.7;
    let dy = renderer.is3D ? forwardX*h-forwardY*v : -h+v*1.7;
    if (h || v) destination = null;
    if (destination) {
      dx = destination.x - player.x;
      dy = destination.y - player.y;
      if (Math.hypot(dx, dy) < 8) {
        destination = null;
        dx=0;
        dy=0;
      }
    }
    const distance = Math.hypot(dx, dy);
    player.running = held.has('shift') || running;
    const pace=player.ride==='cart'?(player.running?378:250):player.ride==='bike'?(player.running?330:223):player.ride==='board'?(player.running?264:147):player.running?174:75;
    const analog=renderer.is3D && !destination ? Math.min(distance,1) : 1;
    const amount=distance ? Math.min(pace*analog,destination?distance*8:pace)/distance : 0;
    const braking=held.has('x');
    const rate=player.ride?(braking?20:destination?14:distance?6:4):(distance?10:14);
    const ease=1-Math.exp(-dt*rate);
    if(braking && player.ride){dx=dy=0;destination=null;}
    player.vx+=(dx*amount-player.vx)*ease;
    player.vy+=(dy*amount-player.vy)*ease;
    const bench=ParkWorld.geometry.bench;
    const ground = player.height >= 26 && Math.hypot(player.x-bench.x,player.y-bench.y)<27 ? 28 : 0;
    player.impact=Math.max(0,(player.impact||0)-dt*5);
    player.lift -= 900*dt;
    player.height += player.lift*dt;
    if (player.height <= ground) {
      if(player.lift < -130){player.impact=1;sounds.effect('land');}
      player.height=ground;
      player.lift=0;
    }
    // Probe the leading wheel as well as the rider. Allow backing out of tight corners.
    const speed=Math.hypot(player.vx,player.vy);
    const lead=player.ride==='cart'?34:player.ride==='bike'?21:player.ride==='board'?9:0;
    const clear=(x,y)=>canWalk(x,y,player.height) && (!lead || speed<1 ||
      canWalk(x+lead*player.vx/speed,y+lead*player.vy/speed,player.height));
    if (clear(player.x+player.vx*dt,player.y)) player.x+=player.vx*dt;
    else player.vx=0;
    if (clear(player.x,player.y+player.vy*dt)) player.y+=player.vy*dt;
    else player.vy=0;
    player.moving=Math.hypot(player.vx,player.vy)>8;
    if (dx !== dy) player.facing = Math.sign(dx - dy);
    if (renderer.is3D) {
      const goal=player.moving?Math.atan2(player.vx,-player.vy):player.heading;
      const turn=angleDelta(goal,player.heading);
      player.bank=((player.bank||0)+(Math.max(-1,Math.min(1,turn))-(player.bank||0))*Math.min(1,dt*8));
      player.heading+=turn*(reducedMotion.matches?1:Math.min(1,dt*(player.ride?9:13)));
      if(player.moving && !lookDrag)freeLook=false;
      if(!overview && !lookDrag && !freeLook){
        const error=angleDelta(player.heading,player.yaw);
        const gain=player.ride?10:8;
        const step=Math.min(Math.abs(error)*(1-Math.exp(-gain*dt)),dt*5.8);
        player.yaw+=Math.sign(error)*step;
      }
    }
  }

  function jump() {
    if (!dialog.open && renderer.is3D && player.ride!=='cart' && player.lift === 0){player.lift=player.ride==='bike'?192:player.ride==='board'?286:260;sounds.effect('jump');}
  }

  function drawMap() {
    const ctx=mapInk, scale=.39, yaw=renderer.is3D?player.yaw:0;
    const distance=Math.hypot(player.x-tracked.x,player.y-tracked.y);
    ctx.save();
    ctx.fillStyle='#192a30'; ctx.fillRect(0,0,320,320);
    ctx.translate(160,160); ctx.rotate(-yaw);
    ctx.scale(scale,scale); ctx.translate(-player.x,-player.y);
    const line=points=>{
      ctx.beginPath();
      points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    };
    const {land,pond,trees,paths}=ParkWorld.geometry;
    line(land);ctx.closePath();ctx.fillStyle='#415f51';ctx.fill();
    ctx.lineWidth=5;ctx.strokeStyle='#859477';ctx.stroke();
    line(pond);ctx.fillStyle='#5ec3cf';ctx.fill();
    ctx.fillStyle='#334c42';
    trees.forEach(t=>{ctx.beginPath();ctx.arc(t.x,t.y,t.size*27,0,Math.PI*2);ctx.fill();});
    ctx.lineCap=ctx.lineJoin='round';
    for(const path of paths){
      line(path);ctx.strokeStyle='#a2a991';ctx.lineWidth=25;ctx.stroke();
    }
    for(const zone of zones){
      ctx.fillStyle=zone.color;ctx.fillRect(zone.x-16,zone.y-16,32,32);
    }
    for(const hall of ParkWorld.geometry.halls){
      line([[-200,0],[-200,-275],[200,-275],[200,0]].map(p=>hall.world(...p)));
      ctx.fillStyle='#263941';ctx.fill();ctx.strokeStyle=hall.color;ctx.lineWidth=6;ctx.stroke();
      for(const d of hall.desks){const [x,y]=hall.world(d.u,-208);ctx.fillStyle=hall.color;ctx.fillRect(x-16,y-16,32,32);}
    }
    for(const s of stops.filter(s=>s.studio)){
      line([[-90,0],[-90,-115],[90,-115],[90,0]].map(p=>s.world(...p)));ctx.strokeStyle=s.color;ctx.stroke();
    }
    line([[player.x,player.y],...route]);
    ctx.setLineDash([10,15]);ctx.lineWidth=6;ctx.strokeStyle='#ffcc6c';ctx.stroke();ctx.setLineDash([]);
    for(const stop of stops){
      if(stop===tracked)continue;
      ctx.beginPath();ctx.arc(stop.x,stop.y,17,0,Math.PI*2);
      ctx.fillStyle=visited.has(stop.id)?'#d9f497':stop.color;ctx.fill();
      ctx.strokeStyle='#16262b';ctx.lineWidth=6;ctx.stroke();
    }
    ctx.restore();
    ctx.save();ctx.translate(160,160);
    const angle=Math.atan2(tracked.x-player.x,player.y-tracked.y)-yaw;
    ctx.save();ctx.rotate(angle);ctx.translate(0,-Math.min(133,distance*scale));ctx.rotate(Math.PI/4);
    ctx.fillStyle='#ffba49';ctx.strokeStyle='#332b20';ctx.lineWidth=5;
    ctx.fillRect(-11,-11,22,22);ctx.strokeRect(-11,-11,22,22);ctx.restore();
    ctx.fillStyle='#fff';ctx.font='bold 26px Arial';ctx.textAlign='center';
    ctx.strokeStyle='#182b27';ctx.lineWidth=6;
    const north=[-138*Math.sin(yaw),-138*Math.cos(yaw)+9];
    ctx.strokeText('N',...north);ctx.fillText('N',...north);
    ctx.rotate(player.heading-yaw);
    ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(16,17);ctx.lineTo(0,10);ctx.lineTo(-16,17);ctx.closePath();
    ctx.fill();ctx.stroke();ctx.restore();
    const label=`${tracked.title} · ${nearby===tracked?'nearby':Math.max(1,Math.round(distance/39))+'\u00a0m'}`;
    if (waypointLabel.textContent!==label) waypointLabel.textContent=label;
  }

  function loop(now) {
    const dt = previousTime ? Math.min(.1, (now - previousTime) / 1000) : 0;
    const filmDelta=previousTime?Math.min(.5,(now-previousTime)/1000):0;
    previousTime = now;
    if (active && !document.hidden && !dialog.open && !profile.open) {
      const shot=film.tick(filmDelta);
      if(shot){
        renderer.draw({player,overview:false,time:now,visited,nearby,tracked,dt,shot});
        requestAnimationFrame(loop);
        return;
      }
      const steps=Math.max(1,Math.ceil(dt*90));
      for(let n=0;n<steps;n++)walk(dt/steps);
      updatePrompt();
      navigate();tickRace(filmDelta);
      renderer.draw({ player, overview, time:now, visited, nearby, tracked, destination, route, dt });
      sounds.tick(player,dt);
      extras.tick(dt,player);
      talk.hidden=!player.visitor;
      if(player.visitor){
        const label='Talk · '+player.visitor.name+' [T]';
        if(talk.textContent!==label)talk.textContent=label;
      }
      drawMap();
    }
    requestAnimationFrame(loop);
  }

  function startTour() {
    tourIndex=0;
    openStop(stops[0],true);
  }

  function openMenu() {
    tourIndex=null;
    showDialog('Park menu','Ashar’s Park');
    content.append(make('p',document.getElementById('stamp-count').textContent+' · Press R for recruiter mode.'));
    content.append(make('p','Walk with WASD or the joystick. The camera follows your turns. Drag to look around and move to resume following. Press E near a stop to interact.'));
    if(renderer.is3D)content.append(make('p','Tap Ride or press V to cycle between bicycle, skateboard, electric cart and walking. Shift boosts speed. Hold X to brake. With sound enabled, H rings the bike bell. Space jumps. Press T near a visitor for a tip and directions.'));
    if(renderer.is3D){
      const quality=button('Graphics · '+renderer.quality,()=>{renderer.cycleQuality();quality.textContent='Graphics · '+renderer.quality});
      actions.append(quality);
    }
    content.append(make('p','Outer loop race · Follow 16 gold rings on foot or on a ride. Opening a menu or selecting a new destination ends the lap.'));
    actions.append(button('Outer loop race',startRace));
    actions.append(button('Resume game',()=>dialog.close(),'button primary'),button('Project missions',missions.list),button('Park map',openMap),button('Quick tour',startTour),button('Arcade',()=>reveal('arcade')));
    actions.append(button('Ask Ashar',extras.open),button('Badges',extras.list));
    if(renderer.is3D)actions.prepend(button('30s project tour',()=>film.start('tour'),'button primary'),button('Play flyover',()=>film.start('intro')),button('Weather',extras.choose));
    actions.prepend(button('Recruiter mode',()=>{dialog.close();openProfile();},'button primary'));
    for (const item of regions.welcome.links) actions.append(link(item,'button secondary'));
  }

  const missions=createMissions({make,button,content,showDialog,reveal,regions,track(id){
    tracked=stops.find(stop=>stop.id===id);
    dialog.close();
  }});
  const extras=createParkExtras({make,button,showDialog,content,visited,missions,renderer,dialog,regions,link,reveal});
  document.addEventListener('mission-earned',()=>extras.sync());
  const film=createParkFilm({renderer,dialog,canvas,clearInput,reducedMotion,regions,stops,reveal});
  let returnToProfile=false;
  function launch(action,id){
    clearInput();
    destination=null;
    if(action==='park'){canvas.focus({preventScroll:true});return;}
    if(action==='tour' && renderer.is3D){
      film.start('tour',()=>openProfile(true));
      return;
    }
    returnToProfile=true;
    if(action==='tour')startTour();
    else reveal(id);
  }
  window.addEventListener('pagehide',()=>missions.close());

  // N, E, S, W. Battery enters the left side of row two; the lamp is on its right.
  const traces = [6,12,9,9,5,6,3,3,9];
  const scramble = [1,1,0,2,1,1,0,2,1];
  const headings = ['up','right','down','left'];
  const source = 3;
  const lamp = 5;

  function rotateMask(mask, turns) {
    return ((mask << turns) | (mask >> (4 - turns))) & 15;
  }

  function circuitUpdate() {
    const masks = traces.map((mask, index) => rotateMask(mask, circuit.turns[index]));
    const powered = new Set(masks[source] & 8 ? [source] : []);
    for (const cell of powered) {
      const row = Math.floor(cell / 3);
      const col = cell % 3;
      const candidates = [row > 0 ? cell - 3 : -1, col < 2 ? cell + 1 : -1, row < 2 ? cell + 3 : -1, col > 0 ? cell - 1 : -1];
      candidates.forEach((neighbor, direction) => {
        if (neighbor >= 0 && (masks[cell] & (1 << direction)) && (masks[neighbor] & (1 << ((direction + 2) % 4)))) powered.add(neighbor);
      });
    }
    circuit.cells.forEach((cell, index) => {
      cell.classList.toggle('is-powered', powered.has(index));
      cell.setAttribute('aria-label', `Row ${Math.floor(index / 3) + 1}, column ${index % 3 + 1}. Connectors ${headings.filter((_, side) => masks[index] & (1 << side)).join(' and ')}. Rotate tile.`);
      [...cell.firstElementChild.children].forEach((segment, side) => segment.classList.toggle('inactive', !(masks[index] & (1 << side))));
    });
    const won = powered.has(lamp) && Boolean(masks[lamp] & 2);
    circuit.result.textContent = won ? `Lamp lit! You solved it in ${circuit.moves} moves.` : `Moves ${circuit.moves}`;
    circuit.repair.hidden = !won;
    if(won)extras.earn('arcade');
  }

  function pondGame(){
    let score=0,active=false;
    const bar=make('div','','catch-track'),hook=make('div','','catch-hook');
    const result=make('p','Cast a line. Reel in when the float reaches the green band. Land three catches.');
    result.setAttribute('role','status');bar.append(hook);
    const cast=button('Cast line',()=>{
      if(!active){
        active=true;cast.textContent='Reel in';
        hook.style.animation='float-across '+(reducedMotion.matches?2.5:1.5-score*.24)+'s linear infinite alternate';
        return;
      }
      const pos=hook.offsetLeft/bar.clientWidth;
      active=false;hook.style.animation='none';hook.style.left='0';
      const hit=pos>=.36&&pos<=.64;
      if(hit)score++;
      result.textContent=(hit?'Caught and released! ':'Missed. ')+score+' / 3 catches';
      cast.textContent='Cast again';
      if(score===3){extras.earn('angler');cast.textContent='Play again';score=0}
    },'button primary');
    content.append(result,bar,cast);
  }
  function sketchbook(){
    const stories=[
      ['Lucknow','At AKTU, I’m studying computer science and engineering. I expect to graduate in 2028.','education'],
      ['Building APIs','At Zalima I worked on résumé scoring. At GyaniSays I helped coaches find questions and prepare sessions without disrupting the existing app.','experience'],
      ['WE4X','In June 2026, my team won WE4X with Repair AI. I built and presented the React interface and Express API.','awards']
    ];
    const story=make('section','','hall-lab'),chapters=make('div','','hall-options'),note=make('p');
    let chapter=0;
    const follow=button('Visit this stop',()=>reveal(stories[chapter][2]));
    function selectChapter(i){
      chapter=i;note.textContent=stories[i][1];
      [...chapters.children].forEach((tab,j)=>tab.setAttribute('aria-pressed',String(i===j)));
    }
    stories.forEach(([name],i)=>chapters.append(button(name,()=>selectChapter(i))));
    selectChapter(0);story.append(make('strong','My journey'),chapters,note,follow);content.append(story);
    content.append(make('p','Garden sketchbook · Draw with a finger or mouse. Try the same idea using hand tracking in Gesture Board.'));
    const paper=make('canvas','','garden-paper');
    paper.width=960;paper.height=440;
    const pen=paper.getContext('2d');
    let ink='#17544a';
    const reset=()=>{pen.fillStyle='#fff0cd';pen.fillRect(0,0,960,440)};
    reset();
    const draw=e=>{
      const r=paper.getBoundingClientRect();
      pen.lineTo((e.clientX-r.left)*960/r.width,(e.clientY-r.top)*440/r.height);pen.stroke();
    };
    paper.onpointerdown=e=>{
      paper.setPointerCapture(e.pointerId);pen.beginPath();pen.lineWidth=8;pen.lineCap='round';pen.strokeStyle=ink;draw(e);draw(e);
    };
    paper.onpointermove=e=>{if(paper.hasPointerCapture(e.pointerId))draw(e)};
    const tools=make('div','','hall-options');
    for(const [name,color] of [['Pine','#17544a'],['Coral','#db573f'],['Sky','#3979bd'],['Eraser','#fff0cd']]){
      const pick=button(name,()=>{ink=color;for(const item of tools.children)item.setAttribute('aria-pressed',String(item===pick))});
      pick.setAttribute('aria-pressed',String(color===ink));tools.append(pick);
    }
    content.append(paper,tools);
    actions.append(button('Clear',reset),button('Save sketch',()=>{const a=make('a');a.href=paper.toDataURL();a.download='garden-sketch.png';a.click()}),
      button('Try Gesture Board',()=>reveal('gesture')),button('Try FitCoach',()=>reveal('fit')));
  }

  function startCircuit() {
    const wrap = make('div', '', 'circuit-wrap');
    const grid = make('div', '', 'circuit-board');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Circuit tiles');
    const result = make('p');
    result.id = 'game-result';
    result.setAttribute('aria-live', 'polite');
    const repair = button('Visit the Repair AI shed →', () => reveal('repair'), 'button primary');
    circuit = { turns:[...scramble], moves:0, cells:[], result, repair };
    traces.forEach((_, index) => {
      const cell = button('', () => {
        circuit.turns[index] = (circuit.turns[index] + 1) % 4;
        circuit.moves += 1;
        circuitUpdate();
      }, 'circuit-tile');
      const trace = make('span', '', 'trace');
      trace.setAttribute('aria-hidden', 'true');
      for (let side = 0; side < 4; side++) trace.append(make('i'));
      cell.append(trace);
      circuit.cells.push(cell);
      grid.append(cell);
    });
    wrap.append(make('span','BATTERY','terminal'), grid, make('span','LAMP','terminal'));
    const hint = make('details');
    hint.append(make('summary','Need a hint?'), make('p','From the battery, route up to the top row, then down through the centre and back up to the lamp.'));
    content.append(wrap, result, hint);
    actions.append(button('Reset puzzle', () => {
      circuit.turns = [...scramble];
      circuit.moves = 0;
      circuitUpdate();
    }), repair);
    circuitUpdate();
  }

  document.getElementById('map-button').addEventListener('click', openMap);
  document.getElementById('minimap-button').addEventListener('click',openMap);
  document.getElementById('menu-button').addEventListener('click',openMenu);
  document.getElementById('jump-button').addEventListener('click',jump);
  document.getElementById('dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    missions.close();
    tourIndex = null;
    if(returnToProfile){
      returnToProfile=false;
      openProfile(true);
      return;
    }
    previousTarget?.focus({ preventScroll:true });
  });

  controls.interact.addEventListener('click', useNearby);
  controls.overview.addEventListener('click', () => {
    overview = !overview;
    document.querySelector(".game").classList.toggle("aerial",overview);
    controls.overview.textContent = overview ? 'Follow' : 'Aerial';
    controls.overview.setAttribute('aria-pressed', String(overview));
    canvas.focus({preventScroll:true});
  });
  controls.run.addEventListener('click', () => {
    running = !running;
    controls.run.setAttribute('aria-pressed', String(running));
  });
  window.addEventListener('keydown', event => {
    if (profile.open || film.active || dialog.open || event.ctrlKey || event.metaKey || event.altKey) return;
    if (!document.activeElement?.closest('.game') && document.activeElement !== document.body) return;
    const key = event.key.toLowerCase();
    if(key==='r'&&!event.repeat){clearInput();openProfile();return;}
    if(key==='h'&&player.ride==='bike'&&!event.repeat)sounds.effect('bell');
    if(key==='v'&&!event.repeat)changeRide();
    if(key==='t'&&!event.repeat)chat();
    if(key==='x')held.add(key);
    if (key === 'e' && !event.repeat) useNearby();
    if(key==='m' && !event.repeat) openMap();
    if(key==='escape' && !event.repeat) openMenu();
    if(key===' ' && (document.activeElement===canvas || document.activeElement===document.body)){
      event.preventDefault();
      if(!event.repeat) jump();
    }
    if (inputKeys.has(key)) {
      event.preventDefault();
      held.add(key);
    }
  });
  window.addEventListener('keyup', event => held.delete(event.key.toLowerCase()));
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearInput(); });
  canvas.addEventListener('wheel',event=>{if(renderer.is3D && !overview){event.preventDefault();renderer.zoom(event.deltaY);}}, {passive:false});
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0 || dialog.open) return;
    canvas.focus({ preventScroll:true });
    canvas.setPointerCapture(event.pointerId);
    lookDrag={id:event.pointerId,x:event.clientX,y:event.clientY,travel:0};
  });
  canvas.addEventListener('pointermove',event=>{
    if(!lookDrag || lookDrag.id!==event.pointerId || !renderer.is3D || overview) return;
    const dx=event.clientX-lookDrag.x;
    const dy=event.clientY-lookDrag.y;
    lookDrag.travel+=Math.abs(dx)+Math.abs(dy);
    lookDrag.x=event.clientX;
    lookDrag.y=event.clientY;
    if(lookDrag.travel<5)return;
    freeLook=true;
    player.yaw-=dx*.0065;
    if(moveYaw!==null)moveYaw-=dx*.0065;
    renderer.tilt(-dy);
  });
  canvas.addEventListener('lostpointercapture',()=>{lookDrag=null;});
  canvas.addEventListener('pointerup', event => {
    if (event.button !== 0 || dialog.open || (lookDrag?.travel||0)>8) return;
    const bounds = canvas.getBoundingClientRect();
    const point = renderer.pick(event.clientX - bounds.left, event.clientY - bounds.top);
    if(!point) return;
    if(point.stop) {
      stopRace();
      if(nearby===point.stop) useNearby();
      else {tracked=point.stop;if(overview)controls.overview.click();}
    } else if (canWalk(point.x, point.y)) destination = point;
  });
  function updateJoystick(event) {
    const rect = controls.joystick.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const distance = Math.hypot(x, y);
    const limit = rect.width * .29;
    const factor = Math.min(1, limit / (distance || 1));
    joystick.x = x * factor / limit;
    joystick.y = y * factor / limit;
    controls.joystick.style.setProperty('--joy-x', `${x * factor}px`);
    controls.joystick.style.setProperty('--joy-y', `${y * factor}px`);
  }
  controls.joystick.addEventListener('pointerdown', event => {
    if (joystick.pointer !== null) return;
    joystick.pointer = event.pointerId;
    controls.joystick.setPointerCapture(event.pointerId);
    updateJoystick(event);
  });
  controls.joystick.addEventListener('pointermove', event => {
    if (event.pointerId === joystick.pointer) updateJoystick(event);
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    controls.joystick.addEventListener(type, event => {
      if (event.pointerId === joystick.pointer) clearInput();
    });
  }

  refreshStamps();
  updatePrompt();
  if(!renderer.is3D) {
    const jumpControl=document.getElementById('jump-button');
    jumpControl.style.display='none';
    controls.status.textContent='Map view · 3D unavailable';
  }
  canvas.focus({preventScroll:true});
  new ResizeObserver(renderer.resize).observe(canvas);
  new IntersectionObserver(([entry]) => { active = entry.isIntersecting; }).observe(canvas);
  renderer.resize();
  if(firstVisit)film.firstVisit();
  requestAnimationFrame(loop);
  return {launch};
  }
})();
