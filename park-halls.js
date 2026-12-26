window.ParkHalls=(()=>{
  const exhibits={
    skills:[
      ['Interface','Frontend · HTML, CSS, JavaScript, React','Connect a gesture to a live drawing interface. Gesture Board combines browser extension APIs with hand tracking.'],
      ['API lab','Backend · Node.js, Express, REST','Build a sample workout request, then inspect the simulated server response.'],
      ['Vision','Python · MediaPipe · SQLite','FitCoach uses pose landmarks and joint angles to count reps. Test a simplified squat detector by changing the knee angle.']
    ],
    education:[
      ['Search lab','Algorithms','Find the target using binary search. Each probe rules out half of the sorted list.'],
      ['AKTU','Degree gallery','Bachelor of Technology in Computer Science and Engineering at Dr. A.P.J. Abdul Kalam Technical University, Lucknow. Expected graduation in 2028.'],
      ['Database lab','Database systems','Explore how a database query filters workout history. Ashar used SQLite in FitCoach AI.']
    ],
    experience:[
      ['Zalima','Backend Development Intern · Mar–May 2026','I shipped a résumé scoring REST API with Node.js and Express, designed MongoDB scoring models and helped integrate the feature into the frontend.'],
      ['GyaniSays','Software Development Internship','I migrated a PHP backend to Node.js and Express while keeping the React/Vite frontend, MySQL data and API contracts intact. I integrated 1,500+ coaching questions, reviews and version history, and built event imports and attendance reports.'],
      ['WE4X','Hackathon winner · June 2026','I built and presented Repair AI for live electronics repair guidance. Recreate the deployment I used for the React interface and Express API.']
    ]
  };
  function configure(stop){
    const items=exhibits[stop.id];
    if(!items)return;
    const c=Math.cos(stop.rotation),s=Math.sin(stop.rotation);
    stop.local=(x,y)=>[(x-stop.x)*c-(y-stop.y)*s,(x-stop.x)*s+(y-stop.y)*c];
    stop.world=(u,v)=>[stop.x+u*c+v*s,stop.y-u*s+v*c];
    stop.desks=items.map(([title,label,text],i)=>({title,label,text,u:(i-1)*126}));
    stop.clear=(x,y)=>{
      const [u,v]=stop.local(x,y);
      if(Math.abs(u)>210||v>18||v< -292)return true;
      if(Math.abs(u)>174||v< -250||v> -20&&Math.abs(u)>47)return false;
      return !stop.desks.some(d=>Math.abs(d.u-u)<56&&Math.abs(v+208)<32);
    };
  }
  function build(stop,{T,scene,mesh,board}){
    const campus=stop.id==='education';
    const skills=stop.id==='skills';
    const base=skills?'#11625d':campus?'#964837':'#203d59',trim=skills?'#99ffcb':campus?'#ffe4ad':'#89edff',ink=skills?'#112c32':campus?'#46302b':'#102437';
    function section(){
      const g=new T.Group();g.rotation.y=stop.rotation;g.position.set(stop.x,0,stop.y);scene.add(g);return g;
    }
    const front=section(),inside=section(),back=section(),walls=[section(),section()];
    const box=(g,c,x,y,z,w,h,l)=>mesh('cube',c,x,y,z,w,h,l,g);
    const doors=[];
    function plaque(parent,x,z,y,w,h,title){
      const group=new T.Group();group.position.set(x,0,z);parent.add(group);
      board(group,title,y,.2,w,h,trim,ink);
    }
    box(inside,campus?'#c99765':'#748e9a',0,.1,-136,400,1,274);
    for(let i=-9;i<=9;i++)box(inside,ink,i*21,.65,-136,.5,.1,270);
    box(inside,base,0,.76,-104,90,.2,214);
    for(const side of [-1,1])box(inside,trim,side*40,.9,-104,1,.1,212);
    box(back,base,0,76,-275,410,152,10);
    box(back,ink,0,153,-275,423,8,17);
    box(front,base,0,152,-136,416,8,297);
    box(front,ink,0,117,0,410,46,15);
    plaque(front,0,10,118,273,39,skills?'SKILLS  /  LABORATORY':campus?'AKTU  /  UNIVERSITY HALL':'EXPERIENCE  /  STUDIO');
    for(const side of [-1,1]){
      const wall=walls[side===1?1:0];
      box(wall,base,side*199,76,-136,10,152,275);
      box(front,base,side*133,50,0,137,100,12);
      box(front,trim,side*133,12,6,137,12,6);
      for(let j=0;j<4;j++){
        const x=side*(82+j*32);
        box(front,ink,x,56,7,27,58,4);
        box(front,'#74a5ac',x,56,10,22,52,3);
        box(front,trim,x,58,12,23,2,2);
        for(let k=0;k<3;k++){
          box(wall,ink,side*193,34+k*38,-42-j*62,4,35,56);
          if(campus){
            for(let b=0;b<7;b++)box(wall,[trim,'#36756c','#d38647','#933a32'][(b+j+k)%4],side*189,30+k*38,-65-j*62+b*7,6,22+(b%3)*4,6);
          }else box(wall,'#699fb5',side*190,34+k*38,-42-j*62,3,31,52);
        }
      }
      for(const x of [65,193]){
        box(front,trim,side*x,51,15,11,102,14);
        for(const h of [7,92])box(front,ink,side*x,h,15,18,9,21);
      }
      const door=new T.Group();front.add(door);doors.push({door,side});
      box(door,ink,0,46,0,63,92,5);
      box(door,campus?'#a86a42':'#498194',0,46,0,56,84,6);
      box(door,trim,-side*24,42,4,3,25,3);
      if(campus){
        box(front,ink,side*105,173,0,223,10,48).rotation.z=-side*.25;
        box(front,trim,side*105,180,0,224,4,49).rotation.z=-side*.25;
        for(let j=0;j<9;j++)box(front,base,side*(10+j*20),142,0,21,102-j*10,11);
      }else{
        for(let j=0;j<7;j++){
          const x=side*(17+j*29),h=100+(j%3)*16;
          box(front,ink,x,151+h/2,-120,28,h,194);
          for(let k=0;k<4;k++)box(front,'#539abb',x,168+k*22,-22,24,17,4);
        }
      }
    }
    for(const d of stop.desks){
      const x=d.u;
      box(back,ink,x,89,-265,117,106,11);
      plaque(back,x,-257,116,111,22,d.title.toUpperCase());
      const art=document.createElement('canvas');
      art.width=480;art.height=256;
      const p=art.getContext('2d');
      p.strokeStyle=p.fillStyle=trim;p.lineWidth=9;p.lineCap='round';
      const line=(...pts)=>{p.beginPath();pts.forEach(([a,b],i)=>i?p.lineTo(a,b):p.moveTo(a,b));p.stroke()};
      const oval=(a,b,w,h)=>{p.beginPath();p.ellipse(a,b,w,h,0,0,2*Math.PI);p.stroke()};
      if(skills){
        p.font='bold 88px monospace';p.textAlign='center';p.fillText(x===0?'{ }':x<0?'</>':'AI',240,142);
        for(let j=0;j<6;j++)box(inside,trim,x-42+j*16,20,-192,7,4,2);
      }else if(campus&&x===0){
        line([100,90],[240,38],[380,90],[240,142],[100,90]);
        line([160,116],[160,172],[240,198],[320,172],[320,116]);
        line([380,90],[380,164]);
      }else if(campus&&x<0){
        oval(214,94,65,65);line([262,144],[319,201]);
        p.font='bold 50px monospace';p.fillText('89',184,110);
      }else if(campus){
        for(const y of [52,112,172])oval(240,y,94,26);
        for(const a of [146,334])line([a,52],[a,172]);
      }else if(x<0){
        p.strokeRect(156,24,168,182);
        for(let i=0;i<3;i++){
          const y=61+i*53;
          line([174,y],[185,y+9],[201,y-9]);line([221,y],[300,y]);
        }
      }else if(x===0){
        p.strokeRect(109,27,200,111);line([145,138],[145,170],[186,138]);
        p.fillStyle='#ffbc75';p.fillRect(229,95,145,84);
        line([327,178],[327,205],[295,178]);
        for(const a of [163,203,243])oval(a,70,5,5);
      }else{
        p.strokeStyle='#ffce65';
        line([170,28],[310,28],[294,106],[240,143],[186,106],[170,28]);
        line([170,48],[134,48],[143,94],[186,106]);
        line([310,48],[346,48],[337,94],[294,106]);
        line([240,143],[240,188]);line([188,191],[292,191]);
      }
      const map=new T.CanvasTexture(art);map.colorSpace=T.SRGBColorSpace;
      const panel=new T.Mesh(new T.PlaneGeometry(108,58),new T.MeshBasicMaterial({map,transparent:true}));
      panel.position.set(x,75,-257);back.add(panel);
      box(inside,ink,x,17,-208,74,34,31);
      box(inside,trim,x,35,-208,84,4,38);
      box(inside,base,x,44,-210,6,16,5);
      box(inside,ink,x,60,-210,53,29,5);
      plaque(inside,x,-206,60,51,17,'OPEN  /  E');
      box(inside,ink,x,38,-196,27,1,8);
      box(inside,trim,x,1,-154,72,.5,4);
    }

    let open=0;
    return (player,camera,high,dt,reduced)=>{
      const [u,v]=stop.local(player.x,player.y);
      const [a,b]=stop.local(camera.x,camera.z);
      const close=Math.abs(u)<220 && v<90 && v> -295;
      const goal=Math.abs(u)<95 && Math.abs(v)<132?1:0;
      open+=(goal-open)*(reduced?1:1-Math.exp(-dt*10));
      for(const {door,side} of doors)door.position.x=side*(32+open*65);
      front.visible=high||!(close&&v<12||!close&&b<0&&b> -300&&Math.abs(a)<210);
      back.visible=high||!close||b> -260;
      walls[0].visible=high||!close||a> -186;
      walls[1].visible=high||!close||a<186;
      inside.visible=!high||close;
      return close&&v<0;
    };
  }

  function controller({make,button,showDialog,content,actions,dialog,enter,link,regions,reveal}){
    const key='ashar-exhibits-v1';
    let done=new Set();
    try{done=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
    function show(stop,index){
      const skills=stop.id==='skills',campus=stop.id==='education',items=stop.desks;
      const d=items[index];
      showDialog(d?d.title:stop.title,d?d.label:skills?'Skills Valley':campus?'Education Campus':'Experience District');
      const meter=make('div','','hall-meter');
      const progress=()=>{
        const count=items.filter(item=>done.has(item.title)).length;
        meter.textContent=(skills?'Skills':campus?'Campus':'Studio')+' pass   ·   '+count+' / 3   '+(count===3?'✓ Complete':'');
      };
      progress();content.append(meter);
      if(!d){
        content.append(make('p',skills?'Try the interface, backend and computer vision labs. I also work with C, MySQL, MongoDB, Mongoose, Git, GitHub, Vercel and Render.':campus?items[1].text:'Explore two internships and the WE4X Hackathon win. Walk through the sliding doors or select a desk.'));
        const list=make('div','','hall-list');
        items.forEach((item,i)=>{
          const row=button((done.has(item.title)?'✓ ':'')+item.title,()=>{enter(stop,item.u);show(stop,i)});
          row.append(make('small',item.label));list.append(row);
        });
        content.append(list);
        actions.append(button('Walk inside',()=>{enter(stop,0,-38);dialog.close()},'button primary'),link(regions.welcome.links[0],'button secondary'));
        return;
      }
      content.append(make('p',d.text));
      const lab=make('section','','hall-lab'),controls=make('div','','hall-options'),feedback=make('div','','hall-feedback');
      feedback.setAttribute('role','status');
      content.append(lab);
      function task(title){
        lab.append(make('strong',title),controls,feedback);
      }
      function finish(msg){
        done.add(d.title);progress();
        try{localStorage.setItem(key,JSON.stringify([...done]))}catch{}
        feedback.textContent='✓ '+msg;
      }
      function options(names,onPick){
        controls.replaceChildren();
        names.forEach((name,i)=>controls.append(button(name,()=>onPick(i),'button')));
      }
      if(skills&&index===0){
        task('Choose the three stages in order, from camera input to screen.');
        const steps=['Detect hand','Smooth coordinates','Draw stroke'];
        let stage=0;
        options([steps[2],steps[0],steps[1]],i=>{
          if([1,2,0][stage]!==i){feedback.textContent='Try this next · '+steps[stage];return}
          controls.children[i].disabled=true;
          if(++stage===3)finish('Stroke rendered. Smoothing reduces jitter before the line reaches the canvas.');
          else feedback.textContent=steps.slice(0,stage).join(' → ');
        });
      }else if(skills&&index===1){
        task('Create a workout record with 12 reps');
        const log=make('pre','/workouts   { "reps": 12 }');lab.prepend(log);
        options(['GET','POST','DELETE'],i=>{
          log.textContent=['200 · Read existing workouts','201 · Created workout #42','405 · Delete disabled'][i];
          if(i===1)finish('Express accepted the payload and created a record.');
          else feedback.textContent='Choose the method that creates a new record.';
        });
      }else if(skills){
        task('Stand tall, squat below 95°, then return above 160° twice');
        const slider=make('input'),pose=make('div');
        slider.type='range';slider.min=60;slider.max=180;slider.value=175;slider.style.width='100%';slider.setAttribute('aria-label','Knee angle');
        controls.append(slider,pose);
        let low=false,n=0;
        slider.oninput=()=>{
          const a=Number(slider.value);
          if(a<95)low=true;
          if(low&&a>160){low=false;n++}
          pose.textContent=a+'° · '+(low?'Stand up':'Squat down')+' · '+n+' reps';
          if(n>=2)finish('Two complete reps. Separate thresholds prevent double counting.');
        };slider.oninput();
      }else if(campus&&index===0){
        const nums=[3,7,10,16,21,29,38,44,52,65,73,89,97,108,119];
        let lo=0,hi=14;
        task('Find 89 · Probe the middle of the remaining range');
        function probe(i){
          if(i!==Math.floor((lo+hi)/2)){feedback.textContent='Use the middle value to split the search range in half.';return}
          if(nums[i]===89){finish('Found 89 in two probes. Binary search runs in O(log n).');return}
          if(nums[i]<89)lo=i+1;else hi=i-1;
          feedback.textContent=nums[i]+' is too low. Search the right half.';
          [...controls.children].forEach((b,j)=>b.disabled=j<lo||j>hi);
        }
        options(nums.map(String),probe);
      }else if(campus&&index===1){
        task('Explore a core CS subject');
        const topics=['DSA','OOP','DBMS','Operating systems'];
        const facts=['Binary search halves a sorted search range. Try the Search lab on the left.','A workout session object can keep its own rep count and update it through a method.','A database can filter workout records by exercise. Try the Database lab on the right.','The operating system schedules processes so a video app and a browser can share CPU time.'];
        options(topics,i=>finish(facts[i]));
      }else if(campus){
        task('Sample workouts · Return only sets with 10 or more reps');
        const output=make('pre','Squats  12\nLunges   8\nSquats  10');lab.prepend(output);
        const sql=['WHERE reps > 10','WHERE reps >= 10','WHERE reps < 10'];
        options(sql,i=>{
          output.textContent=['Squats  12','Squats  12\nSquats  10','Lunges   8'][i];
          if(i===1)finish('Two sets qualify, including the one with exactly 10 reps.');
          else feedback.textContent='Check the boundary at 10 reps.';
        });
      }else if(index===0){
        task('Sample keyword match · Node.js, Express and MongoDB');
        const skills=['React','Express','Node.js','SQLite','MongoDB'],chosen=new Set();
        feedback.textContent='Build a sample résumé by selecting the three matching skills. This simplified exercise is not a hiring score.';
        options(skills,i=>{
          if(chosen.has(i))chosen.delete(i);else chosen.add(i);
          controls.children[i].setAttribute('aria-pressed',chosen.has(i));
          const hits=[1,2,4].filter(n=>chosen.has(n)).length;
          if(hits===3&&chosen.size===3)finish('3 / 3 backend skills matched.');
          else feedback.textContent=hits+' / 3 matches · '+(chosen.size-hits)+' extra';
        });
      }else if(index===1){
        task('Aarambh simulation · Share an assessment with the assigned coach');
        let booked=false,consent=false;
        options(['Book a slot','Grant consent','Share report'],i=>{
          if(i===0)booked=true;if(i===1)consent=true;
          if(i===2&&booked&&consent)finish('Sample report shared with the assigned coach only.');
          else feedback.textContent=(i===2?'Sharing blocked. ':'')+(booked?'Booked':'Slot required')+' · '+(consent?'Consent granted':'Consent required');
          if(i!==2)controls.children[i].disabled=true;
        });
        actions.append(link(regions.gyani.links[0],'button secondary'));
      }else{
        task('Choose a host for the React frontend');
        function deploy(i){
          if(i!==1){feedback.textContent='I used Render for the API. Try the other host.';return}
          lab.querySelector('strong').textContent='React → Vercel · Now deploy the Express API';
          feedback.textContent='';
          options(['Render','Vercel'],j=>{if(j===0)finish('React on Vercel and Express on Render. Both services are mapped.');else feedback.textContent='Try the host I used for the API.'});
        }
        options(['Render','Vercel'],deploy);
      }
      const project=(skills?['gesture','career','fit']:campus?[null,null,'fit']:['career','gyani','repair'])[index];
      actions.prepend(button('Back to hall',()=>show(stop),'button primary'),button('Next desk',()=>{const i=(index+1)%3;enter(stop,items[i].u);show(stop,i)}));
      if(project)actions.append(button('Play '+regions[project].title,()=>reveal(project)));
      actions.append(button('Exit building',()=>{enter(stop,0,105,true);dialog.close()}));
    }
    return show;
  }
  return {configure,build,controller};
})();

