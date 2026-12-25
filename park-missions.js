window.createMissions = function({make,button,content,showDialog,reveal,regions,track}){
  const names={gyani:'Active listener',fit:'Rep master',gesture:'Air artist',repair:'Troubleshooter',career:'Résumé editor'};
  const ids=Object.keys(names);
  const key='ashar-park-missions-v1';
  let completed=new Set(), dispose=()=>{};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved))completed=new Set(saved.filter(id=>ids.includes(id)));
  }catch{}
  const hud=document.getElementById('missions');
  function update(){
    hud.textContent='Missions  '+completed.size+'/5  ·  '+completed.size*100+' XP';
  }
  function list(){
    showDialog('Project missions',completed.size*100+' / 500 XP');
    content.append(make('p','Choose a project to play now, or track its location and walk there. Each first win earns 100 XP.'));
    for(const id of ids){
      const row=make('div','','quest-row');
      const desc=make('div');
      desc.append(make('strong',regions[id].title),make('small',(completed.has(id)?'✓ Unlocked · ':'')+names[id]));
      row.append(desc,button('Track',()=>track(id)),button(completed.has(id)?'Replay':'Play',()=>reveal(id),'button primary'));
      content.append(row);
    }
  }
  hud.onclick=list;
  update();
  function play(id){
    const panel=make('section','','demo quest');
    const status=make('div','','quest-status');
    const result=make('p','','demo-output');
    result.setAttribute('role','status');
    const reward=make('div','','reward');
    reward.hidden=true;
    reward.setAttribute('role','status');
    status.textContent=(completed.has(id)?'✓ Replay':'Mission 0'+(ids.indexOf(id)+1)+' / 05')+'   ·   '+names[id];
    panel.append(status);
    content.append(panel,reward);
    let won=false;
    function win(){
      if(won)return;
      won=true;
      const first=!completed.has(id);
      completed.add(id);
      try{localStorage.setItem(key,JSON.stringify([...completed]));}catch{}
      update();
      document.dispatchEvent(new Event('mission-earned'));
      const next=ids.find(k=>!completed.has(k));
      reward.hidden=false;
      reward.append(make('strong',(first?'+100 XP  ·  ':'Replay complete  ·  ')+names[id]),
        make('p',next?completed.size+' of 5 badges earned.':'All five earned! Park Champion · 500 XP'),
        button('All missions',list));
      if(next)reward.append(button('Next · '+regions[next].title,()=>reveal(next),'button primary'));
      reward.scrollIntoView({block:'nearest'});
    }
    const title=(name,instruction)=>panel.append(make('h3',name),make('p',instruction));
    function dialogue(steps){
      let round=0;
      const stage=make('div','','quest-stage');
      panel.append(stage,result);
      function draw(){
        const [prompt,answers]=steps[round];
        stage.replaceChildren(make('small','STEP '+(round+1)+' / '+steps.length),make('p',prompt,'prompt'));
        for(const [label,reply,correct] of answers){
          stage.append(button(label,()=>{
            result.textContent=typeof reply==='function'?reply():reply;
            if(!correct)return;
            if(++round===steps.length){
              stage.replaceChildren(make('strong','✓ '+label));
              win();
            }else draw();
          }));
        }
      }
      draw();
    }
    if(id==='gyani'){
      title('Coach Maya','Practice a three-turn session with a simulated client. Choose a question, listen to Maya and help her plan a next step.');
      dialogue([
        ['Maya — “I have ideas, but I go quiet in team meetings.”',[
          ['Why don’t you just interrupt?', 'That assumes the solution. Ask what gets in her way.'],
          ['What happens just before you go quiet?', 'Maya — “I keep editing my idea until the moment passes.”',true]]],
        ['How can you help Maya find something that already works?',[
          ['When was it easier to share an idea?', 'Maya — “Last week I wrote a one-line note before our stand-up.”',true],
          ['Should we skip the meetings?', 'Look for a time she was able to participate.']]],
        ['Help Maya turn that insight into a small experiment.',[
          ['Can you promise to speak at every meeting?', 'Try one specific, manageable next step.'],
          ['What could you prepare for tomorrow’s stand-up?', 'Maya — “I’ll write one line tonight and share it in the first five minutes.”',true]]]
      ]);
    }
    if(id==='repair'){
      title('Bring the rover back online','A simulated rover stopped moving. Inspect its diagnostic readouts, find the fault and verify the fix.');
      const rover=make('div','','rover');
      rover.innerHTML='<span>BAT <b>?</b></span><span>LINK <b>?</b></span><span>MOTOR <b>?</b></span>';
      panel.append(rover);
      const lights=rover.querySelectorAll('b');
      function set(values){values.forEach((v,i)=>lights[i].textContent=v);}
      const test=()=>{set(['100%','OFF','IDLE']);return 'Power is stable. The controller reports no connection.';};
      const connect=()=>{set(['100%','ON','IDLE']);return 'Link restored. Run the motor test to verify the repair.';};
      const run=()=>{set(['100%','ON','120 RPM']);rover.classList.add('online');return 'Both wheels are turning. The rover is back online.';};
      dialogue([
        ['No wheel movement. What should you try first?',[
          ['Replace both wheels','There is no evidence of wheel damage. Read the diagnostics first.'],
          ['Read the status panel',test,true]]],
        ['What explains these readings?',[
          ['Reconnect the controller',connect,true],['Charge the battery','The battery is already at full capacity.']]],
        ['The motor is idle. Is the repair complete?',[
          ['Close the ticket','Check that the wheels actually spin first.'],['Run a motor test',run,true]]]
      ]);
    }
    if(id==='career'){
      title('Improve a résumé bullet','Sample backend role · Build APIs with Node.js and Express, and store data in MongoDB. Earn all four checks with one bullet.');
      const box=make('textarea');
      box.setAttribute('aria-label','Sample résumé bullet');
      box.rows=3; box.maxLength=500;box.value='Worked on a backend project.';
      const checks=make('div','','checks');
      const score=()=>{
        const text=box.value.trim();
        const rules=[
          [/^(built|developed|created|implemented|delivered|optimized|reduced|designed|improved|scaled|deployed|engineered)\b/i,'Start with an action verb like “Built”'],
          [/\b(apis?|endpoints?|services?)\b/i,'Identify a service, endpoint or API'],
          [/\b(express|node(\.js)?|mongodb)\b/i,'Name a tool from the job description'],
          [/\b\d[\d,.]*\s*(%|ms\b|seconds?\b|users?\b|requests?\b|records?\b|weekly\b|daily\b|monthly\b)/i,'Show scale or impact with a number and unit']
        ];
        let count=0;checks.replaceChildren();
        for(const [pattern,label] of rules){
          const ok=pattern.test(text);
          if(ok)count++;
          checks.append(make('div',(ok?'✓ ':'○ ')+label,ok?'passed':''));
        }
        result.textContent=count*25+' / 100 · Practice rubric only. Use real numbers on your résumé.';
        if(count===4)win();
      };
      panel.append(box,button('Load example',()=>{box.value='Built an Express API serving 200 requests per day.';score();}),checks,result);
      box.oninput=score;score();
    }
    if(id==='fit'||id==='gesture'){
      const pose=id==='fit';
      title(pose?'Complete three squats':'Draw the constellation',pose?'Move the slider down to 95° or less, then back to 160° or more. Or use the camera with your full body in side view.':'Connect the stars in order. Draw with touch or mouse, or use your index finger on camera. Pinch thumb and index finger to draw.');
      const canvas=make('canvas','','demo-drawing');
      canvas.width=760;canvas.height=340;
      canvas.setAttribute('aria-label',pose?'Knee angle demonstration':'Draw through the numbered stars');
      const ctx=canvas.getContext('2d');
      const video=make('video');
      video.playsInline=true; video.muted=true;video.hidden=true;
      panel.append(canvas,result);
      let process, resetInput=()=>{}, cameraActive=false;
      const line=(a,b,color,width)=>{
        ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=width;ctx.lineCap='round';ctx.strokeStyle=color;ctx.stroke();
      };
      const dot=(x,y,r,color)=>{
        ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
      };
      if(pose){
        const slider=make('input');
        slider.type='range';slider.min=0;slider.max=100;slider.value=0;
        slider.setAttribute('aria-label','Squat depth');
        let stage=0,reps=0;
        function bend(angle){
          if(stage===0 && angle>=160)stage=1;
          if(stage===1 && angle<=95)stage=2;
          if(stage===2 && angle>=160){stage=1;reps++;}
          const a=(180-angle)*Math.PI/360;
          const hip=[240,306-170*Math.cos(a)],knee=[240+85*Math.sin(a),306-85*Math.cos(a)];
          const shoulder=[240+53*Math.sin(a),hip[1]-69];
          ctx.fillStyle='#10232a';ctx.fillRect(0,0,760,340);
          line([90,316],[385,316],'#617477',4);
          line(hip,knee,'#89b7c8',24);line(knee,[240,306],'#89b7c8',20);
          line([240,306],[274,306],'white',15);
          line(hip,shoulder,'#f68646',35);line(shoulder,[shoulder[0]+85,shoulder[1]],'#ffc987',14);
          dot(shoulder[0],shoulder[1]-38,21,'#ffc987');dot(...knee,11,'#d9f497');
          ctx.fillStyle='#d9f497';ctx.font='bold 58px system-ui';ctx.fillText(Math.round(angle)+'°',455,158);
          ctx.font='bold 32px system-ui';ctx.fillText(reps+' / 3 REPS',455,217);
          result.textContent=reps>=3?'Set complete!':stage===2?'Depth reached. Return to standing.':stage===0?'Start standing upright.':'Lower to the target angle.';
          if(reps>=3){reps=3;win();}
        }
        slider.oninput=()=>bend(174-Number(slider.value)*.96);
        panel.append(slider,button('Reset set',()=>{stage=0;reps=0;slider.value=0;bend(174);}));
        slider.oninput();
        resetInput=()=>{slider.disabled=cameraActive;stage=0;if(!cameraActive){slider.value=0;slider.oninput();}};
        process=points=>{
          const side=[23,24].find(i=>points && [i,i+2,i+4].every(j=>points[j].visibility>.6));
          if(!side){stage=0;result.textContent='Keep hip, knee and ankle visible in side view.';return;}
          const [a,b,c]=[side,side+2,side+4].map(i=>points[i]);
          const direction=p=>Math.atan2((p.y-b.y)*video.videoHeight,(p.x-b.x)*video.videoWidth);
          bend(Math.acos(Math.cos(direction(a)-direction(c)))*180/Math.PI);
        };
      }else{
        const stars=[[100,246],[244,76],[381,218],[514,72],[660,239]];
        const art=make('canvas');art.width=760;art.height=340;
        const ink=art.getContext('2d');
        let next=0,last=null,pointer=null;
        const paint=cursor=>{
          ctx.drawImage(art,0,0);
          stars.forEach(([x,y],i)=>{
            dot(x,y,25,i<next?'#d9f497':i===next?'#ffb661':'#65818c');
            ctx.fillStyle='#10232a';ctx.font='bold 26px system-ui';ctx.fillText(i+1,x-8,y+9);
          });
          if(cursor)dot(...cursor,10,'#ff7964');
        };
        function reset(){
          next=0;last=null;
          ink.fillStyle='#10232a';ink.fillRect(0,0,760,340);
          paint();result.textContent='Start at star 1. Keep the stroke connected.';
        }
        function draw(p,down){
          if(!down){
            if(next>0&&next<5){reset();result.textContent='Stroke ended. Try again from star 1.';}
            last=null;paint(p);return;
          }
          if(last){
            ink.beginPath();ink.moveTo(...last);ink.lineTo(...p);ink.lineCap='round';ink.strokeStyle='#d9f497';ink.lineWidth=10;ink.stroke();
          }
          last=p;
          if(next<5 && Math.hypot(p[0]-stars[next][0],p[1]-stars[next][1])<43){
            next++;
            result.textContent=next===5?'Constellation complete!':next+' / 5 · Continue to star '+(next+1);
            if(next===5)win();
          }
          paint(p);
        }
        const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*760/r.width,(e.clientY-r.top)*340/r.height];};
        canvas.onpointerdown=e=>{if(cameraActive)return;pointer=e.pointerId;canvas.setPointerCapture(pointer);draw(point(e),true);};
        canvas.onpointermove=e=>{if(pointer===e.pointerId)draw(point(e),true);};
        canvas.onlostpointercapture=()=>{pointer=null;draw(null,false);};
        resetInput=()=>{if(next<5)reset();};
        process=hand=>{
          if(!hand){draw(null,false);return;}
          const d=(i,j)=>Math.hypot(hand[i].x-hand[j].x,hand[i].y-hand[j].y);
          draw([(1-hand[8].x)*760,hand[8].y*340],d(4,8)<d(5,17)*.55);
        };
        panel.append(button('Clear board',reset),button('Save PNG',()=>{
          const a=make('a');a.href=art.toDataURL();a.download='aashuverse.png';a.click();
        }));
        reset();
      }
      const message=make('small','Optional camera · Downloads MediaPipe models. Video stays on this device.');
      const toggle=make('button','Use camera','button secondary');toggle.type='button';toggle.onclick=start;
      panel.append(toggle,message,video);
      let generation=0,stream,model,frame;
      function stop(){
        generation++;
        cancelAnimationFrame(frame);
        stream?.getTracks().forEach(t=>t.stop());stream=null;
        video.srcObject=null;video.hidden=true;
        model?.close();model=null;
        cameraActive=false;resetInput();
        message.textContent='Camera off · Manual controls enabled.';
        toggle.textContent='Use camera';toggle.onclick=start;
      }
      dispose=stop;
      async function start(){
        const token=++generation;
        toggle.textContent='Cancel';toggle.onclick=stop;

        message.textContent='Preparing camera and tracking model…';
        function fail(){
          if(token!==generation)return;
          stop();message.textContent='Camera unavailable. Continue with '+(pose?'the slider.':'touch or mouse.');
        }
        try{
          const source=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:false});
          if(token!==generation){source.getTracks().forEach(t=>t.stop());return;}
          stream=source;video.srcObject=stream;video.hidden=false;
          source.getVideoTracks()[0].onended=fail;
          await video.play();
          const root='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
          const lib=await import(root+'/vision_bundle.mjs');
          const wasm=await lib.FilesetResolver.forVisionTasks(root+'/wasm');
          if(token!==generation)return;
          const tracker=await (pose?lib.PoseLandmarker:lib.HandLandmarker).createFromOptions(wasm,{
            runningMode:'VIDEO',baseOptions:{modelAssetPath:pose?'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task':'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'}
          });
          if(token!==generation){tracker.close();return;}
          model=tracker;cameraActive=true;resetInput();
          toggle.textContent='Stop camera';message.textContent='Camera on · Local processing';
          let last=-100;
          function tick(now){
            if(token!==generation)return;
            try{
              if(video.readyState>=2 && now-last>65){
                last=now;process(model.detectForVideo(video,now).landmarks[0]);
              }
              frame=requestAnimationFrame(tick);
            }catch{fail();}
          }
          frame=requestAnimationFrame(tick);
        }catch{fail();}
      }
    }
  }
  return {play,list,has:id=>ids.includes(id),done:id=>completed.has(id),close(){dispose();dispose=()=>{};}};
};
