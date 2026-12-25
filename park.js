(() => {
  const regions = {
    welcome: {
      category:'Welcome', title:'Meet Ashar', summary:'I’m Ashar Kumar Prashant, a full-stack developer and B.Tech Computer Science student at Dr. A.P.J. Abdul Kalam Technical University in Lucknow.',
      points:['I build React interfaces, Node.js APIs and computer vision tools.', 'I expect to graduate in 2028. Visit the Experience Trail for my internships and hackathon work.'],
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
      category:'Experience', title:'Experience Trail', summary:'My internships and hackathon work.',
      points:['GyaniSays · Software development internship. Migrated the backend and built coaching, reporting and booking workflows.', 'Zalima Development · Backend internship, March–May 2026. Shipped résumé scoring with Express and MongoDB.', 'WE4X Hackathon · Winner. Built and presented Repair AI, an electronics repair assistant.'],
      links:[['Download résumé','assets/ashar-resume.pdf']]
    },
    arcade: {
      category:'Mini-game', title:'Arcade Corner', summary:'Rotate the tiles to connect the battery to the lamp.', points:[]
    },
    pond: {
      category:'Park landmark', title:'The Pond', summary:'Watch the ripples. You can use this spot to reorient yourself between the Outdoor Gym and the Drawing Deck.', points:[]
    },
    fountain: {
      category:'Park landmark', title:'Compass Fountain', summary:'The fountain marks the crossroads. Open the map and choose a project to put a destination on your compass.', points:[]
    },
    bench: {
      category:'About Ashar', title:'Picnic Bench', summary:'I’m interested in software that turns real-world inputs into useful feedback, from hand gestures on a browser tab to joint angles during a workout.', points:[]
    }
  };

  const { stops, start, canWalk, create } = ParkWorld;
  let canvas = document.getElementById('world');
  const dialog = document.getElementById('info');
  const content = document.getElementById('dialog-content');
  const actions = document.getElementById('dialog-actions');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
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
  const player = { ...start, facing:1, yaw:-.48, heading:-.48, height:0, lift:0, vx:0, vy:0, moving:false, running:false };
  const held = new Set();
  const inputKeys = new Set(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright','shift']);
  const joystick = { x:0, y:0, pointer:null };
  const tour = ['welcome','gyani','skills','experience','arcade'];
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
  let tracked = stops[0];
  let lookDrag;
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
    player.vx = 0;
    player.vy = 0;
    controls.joystick.style.removeProperty('--joy-x');
    controls.joystick.style.removeProperty('--joy-y');
  }

  function showDialog(title, label) {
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

  function updatePrompt() {
    const stop = nearest();
    if (stop === nearby && controls.interact.disabled===!stop) return;
    nearby = stop;
    controls.status.textContent = stop ? stop.title : 'Follow the marker or choose a stop on the map.';
    controls.interact.disabled = !stop;
  }

  function moveToStop(stop) {
    const spots = stop.id==='welcome'?[[51,98]]:[[0,94],[-32,80],[32,80],[-32,55],[45,48],[-45,38],[18,-60]];
    const [dx, dy] = spots.find(([x,y]) => canWalk(stop.x + x, stop.y + y)) || [0,50];
    player.x = stop.x + dx;
    player.y = stop.y + dy;
    player.height = 0;
    player.impact=0;
    player.lift = 0;
    player.heading = player.yaw = Math.atan2(stop.x-player.x,player.y-stop.y);
    renderer.reset?.();
    updatePrompt();
  }

  function openStop(stop, jump = false) {
    if (jump) moveToStop(stop);
    stamp(stop.id);
    const region = regions[stop.id];
    showDialog(region.title, region.category);
    describe(region, content, true);
    if (stop.id === 'arcade') startCircuit();
    else if (projectDemos[stop.id]) projectDemos[stop.id]();
    if (stop.id === 'fountain') actions.append(button('Set a waypoint', openMap));
    for (const item of region.links || []) actions.append(link(item, 'button secondary'));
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
    showDialog('Park map', 'Set your next waypoint');
    content.append(make('p','Choose a stop, then follow its marker on your minimap.'));
    const map = make('div', '', 'map-list');
    for (const stop of stops) {
      const entry = button(stop.title, () => {
        tracked=stop;
        dialog.close();
      });
      if (stop === tracked || visited.has(stop.id)) entry.append(make('small',stop === tracked ? 'Tracked' : 'Visited'));
      map.append(entry);
    }
    content.append(map);
    actions.append(button('Jump to tracked stop', () => openStop(tracked,true)));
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
    const forwardX = Math.sin(player.yaw);
    const forwardY = -Math.cos(player.yaw);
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
    const pace = player.running ? 174 : 75;
    const analog=renderer.is3D && !destination ? Math.min(distance,1) : 1;
    const amount=distance ? Math.min(pace*analog,destination?distance*8:pace)/distance : 0;
    const ease = 1-Math.exp(-dt*(distance?10:14));
    player.vx+=(dx*amount-player.vx)*ease;
    player.vy+=(dy*amount-player.vy)*ease;
    const ground = player.height >= 26 && Math.hypot(player.x-688,player.y-741)<27 ? 28 : 0;
    player.impact=Math.max(0,(player.impact||0)-dt*5);
    player.lift -= 900*dt;
    player.height += player.lift*dt;
    if (player.height <= ground) {
      if(player.lift < -130) player.impact=1;
      player.height=ground;
      player.lift=0;
    }
    if (canWalk(player.x+player.vx*dt,player.y,player.height)) player.x+=player.vx*dt;
    else player.vx=0;
    if (canWalk(player.x,player.y+player.vy*dt,player.height)) player.y+=player.vy*dt;
    else player.vy=0;
    player.moving=Math.hypot(player.vx,player.vy)>8;
    if (dx !== dy) player.facing = Math.sign(dx - dy);
    if (renderer.is3D) {
      const goal=player.moving?Math.atan2(player.vx,-player.vy):player.heading;
      const turn=Math.atan2(Math.sin(goal-player.heading),Math.cos(goal-player.heading));
      player.heading+=turn*(reducedMotion.matches?1:Math.min(1,dt*13));
    }
  }

  function jump() {
    if (!dialog.open && renderer.is3D && player.lift === 0) player.lift=260;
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
    line([[player.x,player.y],[tracked.x,tracked.y]]);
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
    const label=`${tracked.title} · ${nearby===tracked?'nearby':Math.round(distance/39)+' m'}`;
    if (waypointLabel.textContent!==label) waypointLabel.textContent=label;
  }

  function loop(now) {
    const dt = previousTime ? Math.min(.1, (now - previousTime) / 1000) : 0;
    previousTime = now;
    if (active && !document.hidden) {
      const steps=Math.max(1,Math.ceil(dt*90));
      for(let n=0;n<steps;n++)walk(dt/steps);
      updatePrompt();
      renderer.draw({ player, overview, time:now, visited, nearby, tracked, destination, dt });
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
    content.append(make('p','Walk with WASD or the joystick. Drag the park to turn the camera. Press E near a stop to try the project, and use the minimap to choose where to go next.'));
    actions.append(button('Resume game',()=>dialog.close(),'button primary'),button('Park map',openMap),button('Quick tour',startTour),button('Arcade',()=>reveal('arcade')));
    for (const item of regions.welcome.links) actions.append(link(item,'button secondary'));
  }

  function demoPanel(title, instruction) {
    const panel=make('section','','demo');
    const result=make('p','','demo-output');
    result.setAttribute('aria-live','polite');
    panel.append(make('h3',title),make('p',instruction));
    content.append(panel);
    return {panel,result};
  }

  const projectDemos = {
    gyani() {
      const {panel,result}=demoPanel('Try coaching prep','Sample client: Maya wants to speak up more in meetings. Pick three questions for her first session.');
      const choices=[
        'When is it easiest for you to speak up?',
        'What usually holds you back?',
        'What is one small change you could try?',
        'What outcome would feel like progress?'
      ];
      const picked=new Set();
      choices.forEach(question=>{
        const choice=button(question,()=>{
          if(picked.has(question)) picked.delete(question);
          else if(picked.size<3) picked.add(question);
          choice.setAttribute('aria-pressed',String(picked.has(question)));
          result.textContent=picked.size===3?`Session plan ready: ${[...picked].join(' ')}`:`${picked.size} of 3 questions selected`;
        });
        choice.setAttribute('aria-pressed','false');
        panel.append(choice);
      });
      result.textContent='0 of 3 questions selected';
      panel.append(result);
    },
    fit() {
      const {panel,result}=demoPanel('Try a simulated squat','Move the slider from standing down to the target depth, then return to standing.');
      const input=make('input');
      input.type='range';
      input.min='0';
      input.max='100';
      input.value='0';
      input.setAttribute('aria-label','Squat depth');
      const pose=make('div','','demo-pose');
      const body=make('span');
      pose.append(body);
      let reachedDepth=false;
      let reps=0;
      const refresh=()=>{
        const depth=Number(input.value);
        body.textContent=`Knee angle ${Math.round(174-depth*.96)}°`;
        if(depth>=82) reachedDepth=true;
        if(depth<=9 && reachedDepth) {
          reps++;
          reachedDepth=false;
        }
        result.textContent=`Reps: ${reps}. ${reachedDepth?'Target depth reached. Stand up to count the rep.':depth>=30?'Go a little deeper.':'Start the next squat.'}`;
      };
      input.addEventListener('input',refresh);
      panel.append(input,pose,result);
      refresh();
    },
    gesture() {
      const {panel,result}=demoPanel('Try the drawing board','Draw with your mouse or finger. The real extension uses hand tracking to move the pointer.');
      const board=make('canvas','','demo-drawing');
      board.width=900;
      board.height=300;
      board.setAttribute('aria-label','Drawing board');
      const ink=board.getContext('2d');
      ink.strokeStyle='#d9f497';
      ink.lineWidth=7;
      ink.lineCap='round';
      let drag=null;
      function point(event){
        const bounds=board.getBoundingClientRect();
        return [(event.clientX-bounds.left)*board.width/bounds.width,(event.clientY-bounds.top)*board.height/bounds.height];
      }
      board.addEventListener('pointerdown',event=>{
        board.setPointerCapture(event.pointerId);
        drag=event.pointerId;
        ink.beginPath();
        ink.moveTo(...point(event));
      });
      board.addEventListener('pointermove',event=>{
        if(event.pointerId!==drag) return;
        ink.lineTo(...point(event));
        ink.stroke();
        result.textContent='Stroke captured.';
      });
      board.addEventListener('lostpointercapture',()=>{drag=null;});
      panel.append(board,button('Clear drawing',()=>{
        ink.clearRect(0,0,board.width,board.height);
        result.textContent='Drawing cleared.';
      }),result);
    },
    repair() {
      const {panel}=demoPanel('Try the repair challenge','Trace the faulty circuit and restore power to the lamp.');
      panel.append(button('Start Connect the Circuit',()=>{
        panel.remove();
        startCircuit();
      },'button primary'));
    },
    career() {
      const {panel,result}=demoPanel('Try a résumé check','Write a sample bullet for a backend role. The game gives feedback on evidence and relevant skills.');
      const bullet=make('textarea');
      bullet.rows=3;
      bullet.placeholder='Built an Express API that served 200 weekly requests.';
      bullet.setAttribute('aria-label','Sample résumé bullet');
      panel.append(bullet,button('Check my bullet',()=>{
        const value=bullet.value.trim();
        if(!value) {
          result.textContent='Enter a sample bullet to check.';
          return;
        }
        const evidence=/\d/.test(value);
        const skills=/api|express|node|database|sql/i.test(value);
        result.textContent=evidence&&skills?'Good match. Your bullet names a relevant skill and includes measurable evidence.':[
          evidence?'You included a number.':'Add a number that shows the outcome or scale.',
          skills?'Your bullet names a relevant skill.':'Name the API, database, or backend tool you used.'
        ].join(' ');
      }),result);
    }
  };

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
    tourIndex = null;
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
    if (dialog.open || event.ctrlKey || event.metaKey || event.altKey) return;
    if (!document.activeElement?.closest('.game') && document.activeElement !== document.body) return;
    const key = event.key.toLowerCase();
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
    player.yaw-=dx*.0065;
    renderer.tilt(-dy);
  });
  canvas.addEventListener('lostpointercapture',()=>{lookDrag=null;});
  canvas.addEventListener('pointerup', event => {
    if (event.button !== 0 || dialog.open || (lookDrag?.travel||0)>8) return;
    const bounds = canvas.getBoundingClientRect();
    const point = renderer.pick(event.clientX - bounds.left, event.clientY - bounds.top);
    if(!point) return;
    if(point.stop) {
      if(nearby===point.stop) useNearby();
      else tracked=point.stop;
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
  requestAnimationFrame(loop);
})();
