window.ParkScene = (() => {
  function create(canvas, reducedMotion) {
    const T = window.THREE;
    const { geometry, stops } = ParkWorld;
    const { paths, pond, trees, speckles } = geometry;
    const renderer = new T.WebGLRenderer({ canvas, antialias:true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.outputColorSpace = T.SRGBColorSpace;
    const scene = new T.Scene();
    const sky='#d4ebef';
    scene.background=new T.Color(sky);
    scene.fog=new T.Fog(sky,430,1690);
    const dome=new T.Mesh(new T.SphereGeometry(2300,32,24),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      vertexShader:'varying float h; void main(){ h=normal.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:'varying float h; void main(){ gl_FragColor=vec4(mix(vec3(.83,.92,.94),vec3(.22,.61,.94),smoothstep(-.04,.52,h)),1.); }'
    }));
    scene.add(dome);
    scene.add(new T.HemisphereLight('#e3efff','#b2ac90',1.85));
    const sun=new T.DirectionalLight('#fff1d5',2.25);
    sun.position.set(95,1450,985);
    sun.target.position.set(620,0,510);
    scene.add(sun,sun.target);
    const camera = new T.PerspectiveCamera(58, 1, 2, 2650);
    const raycaster = new T.Raycaster();
    const pointer = new T.Vector2();
    const groundPlane = new T.Plane(new T.Vector3(0,1,0), 0);
    const target = new T.Vector3();
    const desired = new T.Vector3();
    const materials = new Map();
    const shapes = {
      round:new T.SphereGeometry(1,16,12),
      trunk:new T.CylinderGeometry(.48,1,1,10),
      foliage:new T.IcosahedronGeometry(1,1),
      hill:new T.SphereGeometry(1,24,16),
      cube:new T.BoxGeometry(1,1,1),
      rock:new T.DodecahedronGeometry(1,0),
      pine:new T.ConeGeometry(1,1,7),
      cylinder:new T.CylinderGeometry(1,1,1,16),
      circle:new T.CircleGeometry(1,24)
    };
    const markers = [];
    const treeCanopies = [];
    let pointerPitch = 0;
    let resetCamera = true;
    let width = 1;
    let height = 1;

    function material(color) {
      if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness:.88, flatShading:false }));
      return materials.get(color);
    }

    function mesh(shape, color, x, y, z, sx, sy, sz, parent = scene) {
      const item = new T.Mesh(shapes[shape], material(color));
      item.position.set(x, y, z);
      item.scale.set(sx, sy, sz);
      parent.add(item);
      return item;
    }

    function groundShape(points, color, elevation) {
      const shape = new T.Shape();
      points.forEach(([x,z], i) => i ? shape.lineTo(x,-z) : shape.moveTo(x,-z));
      shape.closePath();
      const surface = new T.Mesh(new T.ShapeGeometry(shape), material(color));
      surface.rotation.x = -Math.PI / 2;
      surface.position.y = elevation;
      scene.add(surface);
    }

    let seed=753;
    function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
    // Bake lawn variation, aggregate and brick edging into one ground texture.
    const lawn=document.createElement('canvas');
    lawn.width=lawn.height=2048;
    const g=lawn.getContext('2d');
    g.scale(1.6,1.6);
    g.fillStyle='#85aa54';
    g.fillRect(0,0,1280,1280);
    for(let i=0;i<1800;i++){
      const x=rand()*1280,z=rand()*1280,r=6+rand()*79;
      const patch=g.createRadialGradient(x,z,0,x,z,r);
      patch.addColorStop(0,i%2?'#e2cb5838':'#23633c45');
      patch.addColorStop(1,'transparent');
      g.fillStyle=patch;
      g.fillRect(x-r,z-r,r*2,r*2);
    }
    for(let i=0;i<135000;i++){
      g.fillStyle=i%2?'#fff69439':'#264f2133';
      g.fillRect(rand()*1280,rand()*1280,.7,1+rand()*2);
    }
    const trails=new Path2D();
    for(const path of paths){
      trails.moveTo(...path[0]);
      path.slice(1).forEach(p=>trails.lineTo(...p));
    }
    g.lineCap=g.lineJoin='round';
    for(const [w,c] of [[77,'#72673b55'],[73,'#897562'],[72,'#e7d1ad'],[64,'#a9977c'],[62,'#d6bf99']]){
      g.strokeStyle=c; g.lineWidth=w;
      g.setLineDash(w===72?[9,.6]:[]);
      g.stroke(trails);
    }
    for(let i=0;i<175000;i++){
      g.fillStyle=i%2?'#ffffff34':'#37271324';
      g.fillRect(rand()*1280,rand()*1280,rand()*1.7,.8);
    }
    function contact(x,z,r){
      const grad=g.createRadialGradient(x,z,0,x,z,r);
      grad.addColorStop(0,'#19241599');
      grad.addColorStop(1,'#19241500');
      g.fillStyle=grad;
      g.fillRect(x-r,z-r,r*2,r*2);
    }
    for(const t of trees) contact(t.x,t.y,36);
    for(const s of stops) contact(s.x,s.y,s.prop?52:90);
    const turf=new T.CanvasTexture(lawn);
    turf.colorSpace=T.SRGBColorSpace;
    turf.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    const floor=new T.Mesh(new T.PlaneGeometry(1280,1280),new T.MeshStandardMaterial({map:turf}));
    floor.position.set(640,0,640);
    floor.rotation.x=-Math.PI/2;
    scene.add(floor);
    mesh('cube','#77994e',620,-22,516,4500,40,4500);
    for(let i=0;i<36;i++){
      const a=i*2.4;
      mesh('hill',i%2?'#537e66':'#658e68',620+Math.cos(a)*1450,-62,510+Math.sin(a)*1450,360+rand()*260,160+rand()*270,420);
    }
    groundShape(pond.map(([x,z])=>[894+(x-894)*1.14,301+(z-301)*1.16]),'#bea677',.5);
    groundShape(pond,'#5a9999',1.1);
    groundShape(pond.map(([x,z])=>[894+(x-894)*.83,301+(z-301)*.81]),'#69a8a3',1.3);
    const ripples = [[865,292],[905,289],[924,323]].map(([x,z]) => {
      const ripple = new T.Mesh(new T.RingGeometry(13,14,22),new T.MeshBasicMaterial({color:'#bdd8bf',transparent:true,opacity:.55,side:T.DoubleSide}));
      ripple.rotation.x=-Math.PI/2;
      ripple.position.set(x,2,z);
      scene.add(ripple);
      return ripple;
    });
    const instance=new T.Object3D();
    const up=new T.Vector3(0,1,0);
    // Batch by tree so individual crowns can still disappear behind the camera.
    function tree({x,y:z,size,color,pine}) {
      size*=1.5;
      const canopy=new T.Group();
      canopy.position.set(x,0,z);
      canopy.scale.setScalar(size);
      scene.add(canopy);
      treeCanopies.push({x,z,size,canopy});
      const parts=[];
      function branch(from,to,r){
        const end=new T.Vector3(...to), base=new T.Vector3(...from);
        const axis=end.clone().sub(base);
        instance.position.lerpVectors(base,end,.5);
        instance.scale.set(r,axis.length(),r);
        instance.quaternion.setFromUnitVectors(up,axis.normalize());
        instance.updateMatrix();
        parts.push(instance.matrix.clone());
      }
      branch([0,0,0],[2,56,0],4.5);
      const count=pine?18:26;
      const leaves=new T.InstancedMesh(shapes.foliage,material('#ffffff'),count);
      for(let i=0;i<count;i++){
        const a=i*2.4, t=i/count;
        const d=(pine?15:22)*(1-t)*(.73+.55*rand());
        const dx=Math.cos(a)*d,dz=Math.sin(a)*d;
        const h=(pine?31+52*t:43+27*t)+rand()*8;
        if(i<7) branch([1,20+i*3,0],[dx,h,dz],1.8);
        instance.position.set(dx,h,dz);
        const r=pine?12-6*t:10+rand()*7;
        instance.scale.set(r,r*(pine?1.3:.87),r*.96);
        instance.rotation.set(rand()*.45,a,rand()*.4);
        instance.updateMatrix();
        leaves.setMatrixAt(i,instance.matrix);
        leaves.setColorAt(i,new T.Color(pine?'#306747':color).multiplyScalar(.58+t*.65+rand()*.34));
      }
      const bark=new T.InstancedMesh(shapes.trunk,material('#705039'),parts.length);
      parts.forEach((m,i)=>bark.setMatrixAt(i,m));
      canopy.add(leaves,bark);
    }
    trees.forEach(tree);
    for(let i=0;i<68;i++){
      const a=i*2.4;
      tree({x:620+Math.cos(a)*(780+rand()*120),y:512+Math.sin(a)*(665+rand()*120),size:1.2+rand(),pine:i%3===0,color:'#538044'});
    }
    const plants=new T.InstancedMesh(shapes.rock,material('#ffffff'),speckles.length*6);
    const pixels=g.getImageData(0,0,2048,2048).data;
    let n=0;
    for(const dot of speckles){
      if(pixels[4*(Math.floor(dot.y*1.6)*2048+Math.floor(dot.x*1.6))]>177) continue;
      for(let j=0;j<6;j++){
        const bloom=j===0 && dot.bright;
        instance.position.set(dot.x+rand()*5,bloom?4:1,dot.y+rand()*5);
        instance.rotation.set(rand()-.5,rand(),rand()-.5);
        instance.scale.set(.9,bloom?1:1+rand()*3,.8);
        instance.updateMatrix();
        plants.setMatrixAt(n,instance.matrix);
        plants.setColorAt(n++,new T.Color(bloom?'#ffca4f':j%2?'#548138':'#93b845'));
      }
    }
    plants.count=n;
    scene.add(plants);
    pond.forEach(([x,z],i)=>{
      mesh('rock',i%2?'#938c79':'#b4ae99',x,1,z,4+rand()*6,2+rand()*4,6).rotation.y=i;
    });

    function sign(stop) {
      const label=document.createElement('canvas');
      label.width=384; label.height=76;
      const pen=label.getContext('2d');
      pen.fillStyle='#172a23';
      pen.beginPath();
      pen.roundRect(3,3,378,70,15);
      pen.fill();
      pen.strokeStyle=stop.color;
      pen.lineWidth=4;
      pen.stroke();
      pen.fillStyle='#fbf3d8';
      pen.font='650 30px system-ui';
      pen.textAlign='center';
      pen.textBaseline='middle';
      pen.fillText(stop.title,192,38,345);
      const texture=new T.CanvasTexture(label);
      texture.colorSpace=T.SRGBColorSpace;
      const labelSprite=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:false,transparent:true}));
      labelSprite.position.set(stop.x,stop.prop?58:109,stop.y);
      labelSprite.scale.set(125,25,1);
      labelSprite.renderOrder=5;
      scene.add(labelSprite);
      const ring=new T.Mesh(new T.RingGeometry(56,60,42),new T.MeshBasicMaterial({color:stop.color,side:T.DoubleSide}));
      ring.rotation.x=-Math.PI/2;
      ring.position.set(stop.x,1.05,stop.y);
      ring.visible=false;
      scene.add(ring);
      markers.push({stop,labelSprite,ring});
    }

    function station(stop) {
      const {x,y:z,color,id}=stop;
      if (id==='pond') { sign(stop); return; }
      if (id==='fountain'){

        mesh('cylinder','#d7d4a8',x,8,z,36,16,36);
        mesh('cylinder','#629b96',x,16.2,z,29,1.2,29);
        mesh('cylinder','#d0d6b6',x,24,z,8,19,8);
        mesh('rock','#edf3c8',x,39,z,6,7,6);
        for (let i=0;i<8;i++) {
          const angle=i/8*Math.PI*2;
          mesh('rock','#b2d4b6',x+Math.cos(angle)*19,21+Math.sin(i)*3,z+Math.sin(angle)*19,2.8,2.8,2.8);
        }
        sign(stop);
        return;
      }
      if(id==='bench'){

        for (const dx of [-19,19]) mesh('cube','#746349',x+dx,9,z,5,18,17);
        mesh('cube','#d1ac72',x,20,z,53,5,17);
        mesh('cube','#d1ac72',x,32,z-7,53,11,5);
        sign(stop);
        return;
      }

      mesh('cube','#a79c72',x,3,z,108,6,94);
      mesh('cube','#d6c59a',x,8,z,102,5,89);
      if(id==='welcome'){
        for(const dx of [-34,34]) {
          mesh('cube','#99714c',x+dx,35,z,11,56,16);
          mesh('cube','#dabb78',x+dx,15,z,16,14,20);
        }
        mesh('cube',color,x,64,z,91,16,24);
        mesh('cube','#f7e0a3',x,73,z,96,4,28);
      } else if(['fit','gesture','experience'].includes(id)){
        for(const dx of [-27,27]) for(const dz of [-19,19]) mesh('cube','#a38b65',x+dx,35,z+dz,6,51,6);
        mesh('cube',color,x,65,z,84,8,65);
        mesh('cube','#344f45',x,33,z-21,49,24,7);
        mesh('cube',color,x,32,z-17,34,3,2);
        if(id==='fit') for(const dx of [-27,27]) mesh('cylinder',color,x+dx,20,z+18,7,20,7);
        if(id==='gesture') mesh('cube','#c5acd8',x,18,z+23,45,4,13);
        if(id==='experience') for(const dx of [-18,0,18]) mesh('cube','#f1d895',x+dx,37,z-16,8,9,2);
      } else {
        mesh('cube','#beae86',x,35,z,82,52,63);
        mesh('cube','#4e5e4b',x-17,27,z+32,21,36,2);
        mesh('cube','#47675a',x+19,41,z+32,26,16,3);
        mesh('cube','#e7cca0',x+19,41,z+34,2,16,1);
        const roof=mesh('pine',color,x,70,z,67,28,53);
        roof.geometry=new T.ConeGeometry(1,1,4);
        roof.rotation.y=Math.PI/4;
        mesh('cube',color,x,58,z,96,8,78);
        if(id==='arcade') {
          mesh('cube','#433a4e',x+18,27,z+43,16,31,12);
          mesh('cube','#d7a7d9',x+18,29,z+50,11,12,2);
        }
      }
      sign(stop);
    }
    stops.forEach(station);

    // Cache sunlight for the static park. The moving player has a separate contact shadow.
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=true;
    sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048);
    Object.assign(sun.shadow.camera,{left:-850,right:850,top:850,bottom:-850,near:10,far:2600});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias=.65;
    scene.traverse(obj=>{
      if(!obj.isMesh || obj.material.isMeshBasicMaterial) return;
      obj.receiveShadow=true;
      obj.castShadow=obj!==floor && obj.geometry!==shapes.circle;
    });

    const avatar=new T.Group();
    scene.add(avatar);
    function joint(parent,x,y,z=0){
      const part=new T.Group();
      part.position.set(x,y,z);
      parent.add(part);
      return part;
    }
    function rounded(parent,color,x,y,z,w,h,d){
      return mesh('round',color,x,y,z,w,h,d,parent);
    }
    const shirt='#347570', pants='#293949', skin='#a96747';
    const hips=joint(avatar,0,32);
    const torso=joint(hips,0,0);
    rounded(hips,pants,0,0,0,8,4,5);
    rounded(torso,shirt,0,10,0,9,12,5.7);
    rounded(torso,shirt,0,18,0,10,5,6);
    rounded(torso,skin,0,23,0,3.6,5,3.6);
    const head=joint(torso,0,29,-1);
    rounded(head,skin,0,0,0,5.8,7,6);
    rounded(head,'#251f20',0,3,1,6.3,5.3,6.2);
    rounded(head,'#251f20',0,.5,3,5.6,5,4);
    rounded(head,skin,0,-.5,-5.8,1,1.4,1);
    rounded(torso,'#203143',0,12,6,7.2,10,3.8);
    rounded(torso,'#43566a',0,9,8.7,6,4.8,1.8);
    mesh('cube','#ffbd61',0,15,9.6,3,2,1,torso);
    const limbs=[-1,1].map(side=>{
      rounded(head,skin,side*5.6,-.4,0,1,1.6,1);
      rounded(head,'#251f20',side*2.4,.5,-5.5,.5,.55,.5);
      rounded(torso,'#243448',side*6,19,0,1.5,4,6);
      const arm=joint(torso,side*9,18);
      rounded(arm,shirt,0,-4,0,3.5,6,3.6);
      rounded(arm,skin,0,-9,0,2.4,4,2.4);
      const elbow=joint(arm,0,-11);
      rounded(elbow,skin,0,-5,0,2.2,6,2.2);
      rounded(elbow,skin,0,-11,0,2,3,2);
      const thigh=joint(hips,side*4.1,0);
      rounded(thigh,pants,0,-7,0,3.95,10,4.1);
      const knee=joint(thigh,0,-16);
      rounded(knee,pants,0,-7,0,3.25,9.7,3.45);
      const foot=joint(knee,0,-16);
      rounded(foot,'#202936',0,-.5,-1.8,3.4,2.8,5.6);
      rounded(foot,'#f5efe4',0,-2.3,-2,3.55,1.45,5.9);
      return {side,arm,elbow,thigh,knee,foot};
    });
    const playerShadow = new T.Mesh(shapes.circle,new T.MeshBasicMaterial({color:'#243b2d',transparent:true,opacity:.3}));
    playerShadow.rotation.x=-Math.PI/2;
    scene.add(playerShadow);
    let phase=0, gait=0, sprint=0, air=0;
    function animate(player,dt,time){
      const speed=player.moving?Math.hypot(player.vx,player.vy):0;
      const blend=1-Math.exp(-dt*16);
      gait+=(Math.min(1,speed/45)-gait)*blend;
      sprint+=(T.MathUtils.clamp((speed-75)/99,0,1)-sprint)*blend;
      air+=((player.lift!==0?1:0)-air)*blend;
      // Advance by ground distance. Each planted ankle travels back at walking speed.
      const reach=14+6*sprint;
      phase=(phase+dt*speed/(4*reach))%1;
      const wave=Math.cos(phase*Math.PI*2);
      const weight=gait*(1-air);
      const sway=reducedMotion.matches?0:weight;
      hips.position.set(-Math.sin(phase*Math.PI*2)*1.05*sway,34-2.8*wave*wave*weight-1.5*sprint,0);
      torso.rotation.set(-.045-.21*sprint-.12*air+.016*Math.sin(time*.003),wave*.14*sway,.045*Math.sin(phase*Math.PI*2)*sway);
      head.rotation.set(-torso.rotation.x*.8,-torso.rotation.y*.8,0);
      for(const {side,arm,elbow,thigh,knee,foot} of limbs){
        const p=(phase+(side===1?.5:0))%1;
        const swing=Math.max(0,p*2-1);
        const lift=Math.sin(Math.PI*swing);
        const forward=(p<.5?1-4*p:-Math.cos(swing*Math.PI))*reach*weight+side*air*10;
        const height=hips.position.y-3.7-lift*(6+7*sprint)*weight-air*(side===1?11:5);
        // Two equal leg segments. Solve for knee flexion and keep the sole level in stance.
        const bend=Math.acos(Math.min(1,Math.hypot(height,forward)/32));
        thigh.rotation.x=Math.atan2(forward,height)+bend;
        knee.rotation.x=-2*bend;
        foot.rotation.x=bend-Math.atan2(forward,height)-lift*.48-air*.34;
        arm.rotation.z=side*(.12+air*.55);
        arm.rotation.x=side*wave*weight*(.38+.25*sprint)-.21-.43*sprint-side*air*.65;
        elbow.rotation.x=.28+.85*sprint+.23*air+.14*weight*(1+side*wave);
      }
    }

    function resize(){
      const rect=canvas.getBoundingClientRect();
      width=Math.max(1,rect.width);
      height=Math.max(1,rect.height);
      camera.aspect=width/height;
      camera.fov=width<600?66:56;
      camera.updateProjectionMatrix();
      renderer.setSize(width,height,false);
      resetCamera=true;
    }

    function draw({player,overview,time,nearby,visited,tracked,dt}){
      avatar.position.set(player.x,player.height,player.y);
      avatar.rotation.y=-player.heading;
      animate(player,dt,time);
      playerShadow.position.set(player.x,.72,player.y);
      playerShadow.scale.set(16+player.height*.12,12+player.height*.1,1);
      playerShadow.material.opacity=Math.max(.09,.31-player.height*.003);
      const dx=Math.sin(player.yaw);
      const dz=-Math.cos(player.yaw);
      const distance=width<600?200:235;
      target.set(player.x+dx*66,50+player.height*.55,player.y+dz*66);
      if(overview){
        desired.set(615,990,1075);
        target.set(615,0,505);
      } else {
        let offset=distance;
        for(let step=95;step<distance;step+=24) {
          const x=player.x-dx*step;
          const z=player.y-dz*step;
          const buildingAhead=stops.some(stop=>!stop.prop && Math.hypot(x-stop.x,z-stop.y)<45);
          if(buildingAhead) { offset=step-6; break; }
        }
        const shoulder=width<600?12:26;
        desired.set(player.x-dx*offset-dz*shoulder,112+pointerPitch+player.height*.68,player.y-dz*offset+dx*shoulder);
      }
      if(resetCamera || reducedMotion.matches) camera.position.copy(desired);
      else camera.position.lerp(desired,1-Math.exp(-dt*9));
      resetCamera=false;
      camera.lookAt(target);
      dome.position.copy(camera.position);
      const cameraX=camera.position.x-player.x;
      const cameraZ=camera.position.z-player.y;
      const cameraLength=cameraX*cameraX+cameraZ*cameraZ;
      for(const {x,z,size,canopy} of treeCanopies){
        const treeX=x-player.x;
        const treeZ=z-player.y;
        const t=(treeX*cameraX+treeZ*cameraZ)/Math.max(1,cameraLength);
        const inSight=t>.03 && t<.98 && Math.hypot(treeX-t*cameraX,treeZ-t*cameraZ)<33*size;
        canopy.visible=overview || !inSight;
      }
      for(const {stop,labelSprite,ring} of markers){
        const distanceToStop=Math.hypot(stop.x-player.x,stop.y-player.y);
        const labelScale=Math.min(1,camera.position.distanceTo(labelSprite.position)/395);
        labelSprite.scale.set(120*labelScale,24*labelScale,1);
        labelSprite.visible=overview || distanceToStop<370 || tracked===stop;
        labelSprite.material.opacity=nearby===stop || tracked===stop?1:visited.has(stop.id)?.69:.85;
        ring.visible=nearby===stop || tracked===stop;
        ring.material.color.set(tracked===stop?'#f5df83':stop.color);
      }
      if(!reducedMotion.matches) {
        ripples.forEach((ripple,i)=>{ripple.scale.setScalar(1+Math.sin(time*.002+i)*.19);});
      }
      renderer.render(scene,camera);
    }

    function pick(x,y){
      pointer.set(x/width*2-1,1-y/height*2);
      raycaster.setFromCamera(pointer,camera);
      const signHit=raycaster.intersectObjects(markers.filter(item=>item.labelSprite.visible).map(item=>item.labelSprite))[0];
      if(signHit) {
        const mark=markers.find(item=>item.labelSprite===signHit.object);
        return {x:mark.stop.x,y:mark.stop.y,stop:mark.stop};
      }
      const point=raycaster.ray.intersectPlane(groundPlane,new T.Vector3());
      return point?{x:point.x,y:point.z}:null;
    }

    return {
      resize,draw,pick,is3D:true,
      tilt(delta){ pointerPitch=T.MathUtils.clamp(pointerPitch+delta*.58,-47,90); },
      reset(){ resetCamera=true; }
    };
  }

  return {create};
})();

