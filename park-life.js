window.ParkLife=(()=>{
  // Keep each visitor on an uninterrupted stretch of trail, including at bends.
  const visitors=[
    ['Mira','Park guide','gyani',5,'#128480','Looking for the coaching demo? Maya needs help speaking up in meetings. Try asking what gets in her way.'],
    ['Dev','Runner','fit',1,'#ce4142','The gym counts a full squat when you return to standing. You can try it with the slider, too.'],
    ['Nila','Illustrator','gesture',3,'#8357b8','The drawing deck has a constellation puzzle. Connect all five stars without lifting your pen.'],
    ['Kabir','Technician','repair',6,'#e2aa2d','A rover has stopped near the repair shed. Read the sensors before swapping any parts.'],
    ['Ira','Recruiter','career',7,'#3179bd','Try the résumé challenge. A specific tool and a measurable result make a stronger bullet.'],
    ['Arun','Trail runner','skills',9,'#d15187','The workshop has a breakdown of the tools behind each project.'],
    ['Zoya','Arcade regular','arcade',8,'#458761','At the arcade, rotate the connectors until the lamp lights up. The centre tile matters.'],
    ['Anya','Campus guide','education',10,'#955a3a','University Hall has three desks. Try finding 89 in two probes at the Search lab.'],
    ['Neil','Studio guide','experience',4,'#19659c','Try booking a session in the GyaniSays simulation. Sharing a report requires permission first.'],
    ['Ashar','Portfolio guide','welcome',0,'#ef641f','Ask me about my projects.']
  ];
  function trail(path){
    let best=[],current=[];
    for(let k=1;k<path.length;k++){
      const [x,z]=path[k-1], [u,v]=path[k], count=Math.ceil(Math.hypot(u-x,v-z)/3);
      for(let i=0;i<count;i++){
        const p=[x+(u-x)*i/count,z+(v-z)*i/count];
        if(ParkWorld.canWalk(...p))current.push(p);
        else current=[];
        if(current.length>best.length)best=current;
      }
    }
    return best;
  }
  function create({T,scene,avatar,joint,mesh,rounded,hips,torso,head,limbs,geometry}){
    const bike=joint(avatar,0,0),deck=joint(avatar,0,0);
    const metal='#1c2935',yellow='#efab2d',chrome='#bec9ce';
    const wheels=[];
    function rod(parent,a,b,r,c){
      const axis=new T.Vector3(...b).sub(new T.Vector3(...a));
      const part=mesh('cylinder',c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,axis.length(),r,parent);
      part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
    }
    for(const s of [-1,1]){
      const wheel=joint(bike,0,12,21*s);
      wheels.push(wheel);
      const rim=new T.Mesh(new T.TorusGeometry(10.8,1.2,8,32),new T.MeshStandardMaterial({color:metal}));
      rim.rotation.y=Math.PI/2;
      wheel.add(rim);
      for(let i=0;i<8;i++)rod(wheel,[0,0,0],[0,10.5*Math.sin(i*.393),10.5*Math.cos(i*.393)],.21,chrome);
      for(let i=0;i<8;i++)rod(wheel,[0,0,0],[0,-10.5*Math.sin(i*.393),-10.5*Math.cos(i*.393)],.21,chrome);
      rod(wheel,[-3,0,0],[3,0,0],1.55,chrome);
      rod(bike,[s*2,12,21],[s*2,15,0],.9,yellow);
      rod(bike,[s*2,12,21],[0,30,4],.88,yellow);
      rod(bike,[s*2,12,-21],[0,32,-15],1.2,metal);
      rod(bike,[s*8,41,-21],[s*14,41,-21],1.4,metal);
      for(const t of [-1,1])rod(deck,[s*4,2,t*11],[s*6,2,t*11],1.85,'#f27938');
      mesh('cube',metal,0,3,s*11,10,1.4,2,deck);
      mesh('cube',yellow,0,5.2,s*16,11,1.6,5,deck).rotation.x=-s*.32;
    }
    mesh('cube',yellow,0,4.5,0,11,1.5,30,deck);
    mesh('cube',metal,0,5.35,0,10.7,.45,30,deck);
    rod(bike,[0,15,0],[0,34,5],1.5,yellow);
    rod(bike,[0,15,0],[0,32,-15],1.6,yellow);
    rod(bike,[0,30,4],[0,32,-15],1.2,yellow);
    rod(bike,[0,32,-15],[0,41,-21],1,chrome);
    rod(bike,[-13,41,-21],[13,41,-21],.95,chrome);
    rounded(bike,metal,0,34,5,4.6,2,6);
    const pedals=limbs.map(({side})=>joint(bike,side*4,15));
    for(const pivot of pedals){
      mesh('cube',metal,0,0,3.4,1.1,1,7,pivot);
      mesh('cube',chrome,0,0,7,6,1.6,2,pivot);
    }
    const cart=joint(avatar,0,0),tyres=[];
    mesh('cube',metal,0,11,0,45,7,69,cart);
    mesh('cube','#127168',0,20,-26,48,16,21,cart);
    mesh('cube','#f7ddab',0,28,8,40,6,18,cart);
    mesh('cube','#f7ddab',0,38,17,40,20,5,cart);
    mesh('cube','#147972',0,21,29,47,18,11,cart);
    mesh('cube',yellow,0,22,35,16,6,1,cart);
    for(const side of [-1,1]){
      mesh('cube','#fff9cf',side*16,22,-37,10,7,2,cart);
      mesh('cube','#f55945',side*17,22,35,9,6,2,cart);
      for(const end of [-1,1]){
        const tyre=joint(cart,side*22,9,end*23);tyres.push(tyre);
        rod(tyre,[-4,0,0],[4,0,0],9,metal);
        rod(tyre,[-4.5,0,0],[4.5,0,0],5,chrome);
        mesh('cube',metal,side*4.6,0,0,1,2,8,tyre);
      }
    }
    rod(cart,[0,20,-20],[0,36,-13],2,metal);
    rod(cart,[-13,36,-13],[13,36,-13],2,metal);
    let roll=0;
    function ride(player,dt){
      cart.visible=player.ride==='cart';
      bike.visible=player.ride==='bike';
      deck.visible=player.ride==='board';
      hips.rotation.y=0;
      avatar.rotation.z=player.ride?-(player.bank||0)*.14:0;
      if(!player.ride)return;
      const speed=Math.hypot(player.vx,player.vy);
      roll+=speed*dt/12;
      if(cart.visible){
        tyres.forEach(t=>t.rotation.x=-roll*12/9);
        hips.position.set(0,34,6);torso.rotation.set(-.12,0,0);head.rotation.set(.1,0,0);
        for(const {arm,elbow,thigh,knee,foot} of limbs){
          thigh.rotation.x=1.42;knee.rotation.x=-1.42;foot.rotation.x=0;
          arm.rotation.set(.85,0,0);elbow.rotation.x=.7;
        }
        return;
      }
      const cycling=bike.visible,turn=player.bank||0;
      deck.rotation.x=player.lift*.00085;
      wheels.forEach(w=>w.rotation.x=-roll);
      hips.position.set(turn*3,cycling?38:36-(player.impact||0)*3,cycling?5:0);
      hips.rotation.y=cycling?0:1.42;
      torso.rotation.set(cycling?-.53:-.15,cycling?0:-.69,-turn*.16);
      head.rotation.set(.35,cycling?0:-.65,0);
      limbs.forEach(({side,arm,elbow,thigh,knee,foot},i)=>{
        const angle=-roll*.42+i*Math.PI;
        pedals[i].rotation.x=angle;
        const vertical=cycling?19+7*Math.sin(angle):hips.position.y-9.4;
        const forward=cycling?5-7*Math.cos(angle):3;
        const bend=Math.acos(Math.min(1,Math.hypot(vertical,forward)/32));
        thigh.rotation.x=Math.atan2(forward,vertical)+bend;
        knee.rotation.x=-bend*2;
        foot.rotation.x=bend-Math.atan2(forward,vertical);
        arm.rotation.z=side*(cycling?.03:.64+Math.abs(turn)*.55);
        arm.rotation.x=cycling?.93:-.12;
        elbow.rotation.x=cycling?1.05:.31;
      });
    }
    const people=visitors.map(([name,role,id,path,color,hint],index)=>{
      const sitting=index===6;
      const {gate,bench}=geometry;
      const points=name==='Ashar'?[[gate.x-35,gate.y+62]]:sitting?[[bench.x+14,bench.y+5]]:trail(geometry.paths[path]);
      const root=joint(scene,0,0);
      const pelvis=joint(root,0,30);
      const skin=['#b96c49','#78412e','#e2a87c'][index%3];
      const hair=index%2?'#48251b':'#231f2a';
      const suit=index%2?'#364454':'#2c3344';
      const body=joint(pelvis,0,0);
      rounded(body,color,0,9,0,9,13,6);
      rounded(body,color,0,16,0,11,5,6);
      rounded(body,suit,0,0,0,8,5,5);
      rounded(body,skin,0,25,0,5.8,7,5.7);
      rounded(body,hair,0,28,1,6.2,5.4,6.2);
      if(index%2===0)rounded(body,hair,0,24,5,5,7,3);
      else mesh('cylinder',color,0,28,-3,6.5,1,7,body);
      const parts=[-1,1].map(s=>{
        rounded(body,metal,s*2,25,-5.3,.5,.7,.5);
        const arm=joint(body,s*10,16),leg=joint(pelvis,s*4,0);
        rounded(arm,color,0,-4,0,3.2,6.6,3.3);
        rounded(arm,skin,0,-11,0,2.2,6,2.2);
        const hand=joint(arm,0,-14);
        rounded(hand,skin,0,-4,0,2.3,6,2.2);
        rounded(leg,suit,0,-7,0,3.7,9,4);
        const shin=joint(leg,0,-14);
        rounded(shin,suit,0,-6,0,3,8,3);
        rounded(shin,'#f8efe0',0,-13,-1.5,3.6,2.6,5.4);
        return {s,arm,leg,hand,shin};
      });
      const shadow=new T.Mesh(new T.CircleGeometry(1,18),new T.MeshBasicMaterial({color:'#15241f',transparent:true,opacity:.24}));
      shadow.rotation.x=-Math.PI/2;shadow.position.y=.45;shadow.scale.set(13,9,1);root.add(shadow);
      const running=role.toLowerCase().includes('runner');
      return {name,role,id,hint,points,root,pelvis,body,parts,sitting,running,pos:(points.length-1)*(index===0?.13:.47),dir:1,stride:index,wait:0};
    });
    function step(player,dt){
      ride(player,dt);
      let near=null,range=94;
      for(const npc of people){
        const {root,points,body,parts,pelvis,running,sitting}=npc;
        const end=points.length-1;
        const [x,z]=points[Math.round(npc.pos)];
        const distance=Math.hypot(x-player.x,z-player.y);
        const behind=(x-player.x)*Math.sin(player.yaw)-(z-player.y)*Math.cos(player.yaw);
        const across=(x-player.x)*Math.cos(player.yaw)+(z-player.y)*Math.sin(player.yaw);
        root.visible=!(behind<0 && behind>-245 && Math.abs(across)<24);
        const greeting=distance<76 && !player.moving;
        if(distance<range){near=npc;range=distance;}
        npc.wait=Math.max(0,npc.wait-dt);
        const moving=end>0 && !sitting && !greeting && !npc.wait;
        if(moving){
          const pace=running?91:42;
          npc.pos+=npc.dir*dt*pace/2.8;
          npc.stride+=pace*dt*.115;
          if(npc.pos>=end||npc.pos<=0){
            npc.pos=T.MathUtils.clamp(npc.pos,0,end);npc.dir*=-1;npc.wait=.65;
          }
        }
        const i=Math.floor(npc.pos),f=npc.pos-i;
        const a=points[i],b=points[Math.min(i+1,end)];
        root.position.set(a[0]+(b[0]-a[0])*f,0,a[1]+(b[1]-a[1])*f);
        if(!sitting && distance<37){
          const scale=(37-distance)/Math.max(1,distance);
          const u=x+(x-player.x)*scale,v=z+(z-player.y)*scale;
          if(ParkWorld.canWalk(u,v))root.position.set(u,0,v);
        }
        const from=points[Math.max(0,i-3)],to=points[Math.min(end,i+3)];
        const angle=sitting?Math.PI:(name==='Ashar'||greeting)?Math.atan2(x-player.x,z-player.y):Math.atan2((from[0]-to[0])*npc.dir,(from[1]-to[1])*npc.dir);
        const diff=angle-root.rotation.y;
        root.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*8);
        const swing=moving?Math.sin(npc.stride)*(running?.76:.46):0;
        pelvis.position.y=sitting?26:29-Math.abs(swing)*3;
        body.rotation.x=running&&moving?-.22:-.04;
        for(const {s,arm,leg,hand,shin} of parts){
          leg.rotation.x=sitting?1.45:s*swing+.13;
          shin.rotation.x=sitting?-1.48:-.19-Math.max(0,-s*swing)*.82;
          arm.rotation.x=sitting?.19:-s*swing*.85-(running?.6:.18);
          arm.rotation.z=s*(greeting&&s===1?2.2+.15*Math.sin(performance.now()*.008):.15);
          hand.rotation.x=running||sitting?1.14:.32;
        }
      }
      return near;
    }
    return step;
  }
  // Short synthesized effects only. No continuous sources or microphone access.
  function sound(paths){
    let context,noise,enabled=false,travel=0,nextBird=0,nextRain=0;
    function toggle(){
      if(enabled){enabled=false;context.suspend();return false;}
      try{
        if(!context){
          context=new AudioContext();
          noise=context.createBuffer(1,context.sampleRate,context.sampleRate);
          const samples=noise.getChannelData(0);
          for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
        }
        context.resume();
        enabled=true;
        effect('bell');
      }catch{enabled=false;}
      return enabled;
    }
    function burst(freq,end,duration,level,delay=0,rough=false){
      if(!enabled||document.hidden)return;
      const now=context.currentTime+delay,source=rough?context.createBufferSource():context.createOscillator();
      const volume=context.createGain();
      let pitch;
      if(rough){
        source.buffer=noise;
        const filter=context.createBiquadFilter();
        filter.type='lowpass';pitch=filter.frequency;
        source.connect(filter).connect(volume);
      }else{
        pitch=source.frequency;source.connect(volume);
      }
      pitch.setValueAtTime(freq,now);pitch.exponentialRampToValueAtTime(end,now+duration);
      volume.gain.setValueAtTime(.0001,now);
      volume.gain.exponentialRampToValueAtTime(level,now+.008);
      volume.gain.exponentialRampToValueAtTime(.0001,now+duration);
      volume.connect(context.destination);
      source.start(now);source.stop(now+duration);
      source.onended=()=>volume.disconnect();
    }
    function effect(name){
      if(name==='bell'){burst(1460,1458,.58,.045);burst(3090,3070,.19,.019);}
      if(name==='land'){burst(156,50,.18,.085);burst(1100,100,.25,.18,0,true);}
      if(name==='jump')burst(470,1900,.19,.095,0,true);
      if(name==='click')burst(870,430,.08,.046);
      if(name==='board')burst(1700,310,.12,.19,0,true);
    }
    function tick(player,dt){
      if(!enabled)return;
      if(player.rain>.04 && context.currentTime>=nextRain){
        nextRain=context.currentTime+.12;
        burst(3800,2350,.53,.055*player.rain,0,true);
      }
      if(player.rain<.25 && context.currentTime>=nextBird){
        nextBird=context.currentTime+5+Math.random()*8;
        burst(2450,3650,.16,.013);burst(3250,2260,.21,.011,.18);
      }
      if(!player.moving||player.lift!==0){travel=0;return;}
      travel+=Math.hypot(player.vx,player.vy)*dt;
      if(travel<(player.ride?21:player.running?38:30))return;
      travel=0;
      const grass=!paths.some(path=>path.some(([x,z])=>Math.hypot(x-player.x,z-player.y)<35));
      if(player.ride){
        burst(grass?820:1550,260,.23,.094,0,true);
        if(player.ride==='bike')burst(1950,1350,.034,.013);
        else burst(135,85,.08,.032);
      }else{
        burst(grass?2500:1300,grass?720:130,grass?.25:.12,grass?.105:.18,0,true);
        burst(grass?90:158,55,.13,.05);
      }
    }
    return {toggle,tick,effect};
  }
  return {create,sound,trail};
})();
