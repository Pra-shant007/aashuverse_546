window.ParkScene = (() => {
  function create(canvas, reducedMotion) {
    const T = window.THREE;
    const { geometry, stops } = ParkWorld;
    const { paths, pond, trees, speckles, spacing, expand } = geometry;
    const {zones,pondCenter:[pondX,pondZ]}=geometry;
    const renderer = new T.WebGLRenderer({ canvas, antialias:true });
    let quality='Auto';
    try{quality=localStorage.getItem('park-quality')||quality}catch{}
    const pixelLimit=()=>Math.min(devicePixelRatio,quality==='Eco'?.85:quality==='High'?2:1.65);
    renderer.setPixelRatio(pixelLimit());
    renderer.outputColorSpace = T.SRGBColorSpace;
    const scene = new T.Scene();
    const sky='#ffeed6';
    scene.background=new T.Color(sky);
    scene.fog=new T.Fog(sky,515,1850);
    const dome=new T.Mesh(new T.SphereGeometry(2300,32,24),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,uniforms:{horizon:{value:new T.Color(sky)},zenith:{value:new T.Color('#369ee6')}},
      vertexShader:'varying float h; void main(){ h=normal.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:'uniform vec3 horizon,zenith; varying float h; void main(){ gl_FragColor=vec4(mix(horizon,zenith,smoothstep(-.04,.52,h)),1.);\n#include <colorspace_fragment>\n}'
    }));
    scene.add(dome);
    const ambient=new T.HemisphereLight('#e3efff','#b2ac90',1.85);
    scene.add(ambient);
    const sun=new T.DirectionalLight('#ffe1bb',2.25);
    sun.position.set(-1260,2060,1210);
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
    let zoom=0, pointerPitch=0;
    let resetCamera = true;
    let frameAverage=16, frames=0;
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
    const [minX,minZ]=expand([0,0]);
    const texel=1.6/spacing;
    function pixelAt(x,z){
      return 4*(Math.floor((z-minZ)*texel)*2048+Math.floor((x-minX)*texel));
    }
    function worldTransform(){
      g.setTransform(texel,0,0,texel,-minX*texel,-minZ*texel);
    }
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
    g.save();worldTransform();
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
    // A stone compass with coloured inlays pointing to the eight gates.
    g.translate(620,510);
    for(const [r,c] of [[212,'#857055'],[208,'#fce0ae'],[199,'#a88059'],[195,'#dbc49e'],[145,'#f4dbaf'],[140,'#9b7553'],[137,'#eed7b3'],[80,'#ae8256'],[74,'#4e7870'],[65,'#ffe4a9']]){
      g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fillStyle=c;g.fill();
    }
    for(const {angle,color} of zones){
      g.save();g.rotate(angle);
      for(const side of [-1,1]){
        g.fillStyle='#aa805a';g.fillRect(side*28-3,-692,6,480);
        g.fillStyle=color;g.fillRect(side*28-2,-692,4,480);
        g.beginPath();g.moveTo(0,-135);g.lineTo(side*19,-76);g.lineTo(0,-83);
        g.fillStyle=side===1?'#47736d':'#70938a';g.fill();
      }
      for(const d of [166,330,510]){
        g.fillStyle='#624631';g.beginPath();g.moveTo(-16,-d);g.lineTo(0,-d-14);g.lineTo(16,-d);g.lineTo(0,-d-6);g.fill();
        g.fillStyle=color;g.fillRect(-9,-d+4,18,5);
      }
      g.restore();
    }
    g.restore();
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
    g.save();worldTransform();
    for(const t of trees) contact(t.x,t.y,36);
    for(const s of stops) contact(s.x,s.y,s.prop?52:90);
    g.restore();
    for(const [x,z,a,b] of [[0,0,0,86],[0,0,65,0],[1280,0,1170,0],[0,1280,0,960]]){
      const edge=g.createLinearGradient(x,z,a,b);
      edge.addColorStop(0,'#77994e');edge.addColorStop(1,'#77994e00');
      g.fillStyle=edge;g.fillRect(0,0,1280,1280);
    }
    const turf=new T.CanvasTexture(lawn);
    turf.colorSpace=T.SRGBColorSpace;
    turf.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    const floor=new T.Mesh(new T.PlaneGeometry(1280*spacing,1280*spacing),new T.MeshStandardMaterial({map:turf}));
    const [cx,cz]=expand([640,640]);
    floor.position.set(cx,0,cz);
    floor.rotation.x=-Math.PI/2;
    scene.add(floor);
    mesh('cube','#77994e',620,-22,516,6800,40,6800);
    for(let i=0;i<36;i++){
      const a=i*2.4;
      mesh('hill',i%2?'#537e66':'#658e68',620+Math.cos(a)*2400,-62,510+Math.sin(a)*2170,360+rand()*260,160+rand()*270,420);
    }
    groundShape(pond.map(([x,z])=>[pondX+(x-pondX)*1.14,pondZ+(z-pondZ)*1.16]),'#bea677',.5);
    groundShape(pond,'#5a9999',1.1);
    groundShape(pond.map(([x,z])=>[pondX+(x-pondX)*.83,pondZ+(z-pondZ)*.81]),'#69a8a3',1.3);
    const ripples = [[pondX-63,pondZ-26],[pondX+16,pondZ-35],[pondX+67,pondZ+30]].map(([x,z]) => {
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
      const count=(x<minX+55||x>minX+1175*spacing||z<minZ+65||z>minZ+960*spacing)?16:pine?30:43;
      const leaves=new T.InstancedMesh(shapes.foliage,material('#ffffff'),count);
      for(let i=0;i<count;i++){
        const a=i*2.4+x, t=i/count;
        const d=(pine?18:25)*(1-t)*(.73+.55*rand());
        const dx=Math.cos(a)*d,dz=Math.sin(a)*d;
        const h=(pine?32+56*t:46+28*t)+rand()*8;
        if(i<7) branch([1,20+i*3,0],[dx,h,dz],1.8);
        instance.position.set(dx,h,dz);
        const r=pine?9-4*t:6+rand()*7;
        instance.scale.set(r,r*(pine?1.3:.87),r*.96);
        instance.rotation.set(rand()*.45,a,rand()*.4);
        instance.updateMatrix();
        leaves.setMatrixAt(i,instance.matrix);
        leaves.setColorAt(i,new T.Color(pine?'#306747':color).multiplyScalar(.58+t*.65+rand()*.34));
      }
      const bark=new T.InstancedMesh(shapes.trunk,material('#705039'),parts.length);
      parts.forEach((m,i)=>bark.setMatrixAt(i,m));
      // Keep the full silhouettes but use fewer triangles for distant foliage.
      canopy.add(leaves,bark);
    }
    const lowLeaves=new T.IcosahedronGeometry(1,0);
    trees.forEach(tree);
    for(let i=0;i<68;i++){
      const a=i*2.4;
      tree({x:620+Math.cos(a)*spacing*(800+rand()*120),y:512+Math.sin(a)*spacing*(680+rand()*120),size:1.2+rand(),pine:i%3===0,color:'#538044'});
    }
    const plants=new T.InstancedMesh(shapes.rock,material('#ffffff'),speckles.length*6);
    const pixels=g.getImageData(0,0,2048,2048).data;
    let n=0;
    const underFloor=(x,z)=>stops.some(s=>s.studio&&Math.hypot(x-s.x,z-s.y)<150)||geometry.halls.some(h=>{
      const [u,v]=h.local(x,z);return Math.abs(u)<206&&v<6&&v> -280;
    });
    for(const dot of speckles){
      if(underFloor(dot.x,dot.y))continue;
      const idx=pixelAt(dot.x,dot.y);
      if(pixels[idx]>pixels[idx+1])continue;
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
      labelSprite.position.set(stop.x,stop.id==='welcome'?163:stop.prop?74:148,stop.y);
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

    const timber='#754332', cedar='#bc7742', iron='#223942', slate='#34575d', cream='#ffe4b3';
    function board(parent,title,y,z,w,h,ink=cream,bg=iron){
      const c=document.createElement('canvas');
      c.width=1024; c.height=192;
      const p=c.getContext('2d');
      p.fillStyle=bg; p.fillRect(0,0,1024,192);
      p.strokeStyle=ink; p.lineWidth=4; p.strokeRect(12,12,1000,168);
      p.fillStyle=ink; p.font='900 108px Arial'; p.textAlign='center'; p.textBaseline='middle';
      p.fillText(title,512,102,944);
      const tex=new T.CanvasTexture(c);
      tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=4;
      for(const side of [-1,1]){
        const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
        face.position.set(0,y,side*z); face.rotation.y=side<0?Math.PI:0;
        parent.add(face);
      }
    }
    const fountains=[];
    const buildings=[];
    let arch;
    const hallViews=[];
    function studio(stop){
      const [name,tint,icon]={
        gyani:['GYANISAYS','#157967','COACH'],
        repair:['REPAIR AI','#b94729','FIX'],
        gesture:['GESTURE BOARD','#784192','DRAW'],
        fit:['FITCOACH AI','#51752d','MOVE'],
        career:['CAREERFORGE','#275998','SCORE']
      }[stop.id];
      const part=()=>{
        const o=new T.Group();o.position.set(stop.x,0,stop.y);o.rotation.y=stop.rotation;scene.add(o);return o;
      };
      const face=part(),room=part(),back=part(),sides=[part(),part()];
      const box=(o,c,x,y,z,w,h,d)=>mesh('cube',c,x,y,z,w,h,d,o);
      const dark='#15283a';
      box(room,'#b9c2af',0,.2,-56,180,1,114);
      box(room,tint,0,.8,-50,68,.2,100);
      box(back,dark,0,62,-115,184,124,6);
      box(back,tint,0,76,-110,145,70,6);
      const screen=new T.Group();screen.position.z=-105;back.add(screen);
      board(screen,icon+'   /   E',82,.2,123,26,cream,dark);
      if(stop.id==='fit'){
        box(room,cream,0,48,-96,75,3,4);
        for(const x of [-30,30])box(room,dark,x,48,-96,8,16,15);
      }else if(stop.id==='gesture'){
        for(let i=0;i<7;i++)box(room,['#ffb058','#dd5479','#69ded4'][i%3],i*10-30,45,-96,8,9,14);
      }else if(stop.id==='repair'){
        for(const x of [-22,0,22])box(room,x?'#ffc044':'#4bf0ba',x,47,-96,16,13,16);
      }else{
        box(room,dark,0,51,-99,39,22,3);
        box(room,'#95dcd9',0,51,-97,35,18,1);
        for(let i=0;i<3;i++)box(room,tint,-4,55-i*4,-96,24-i*4,1,1);
        box(room,dark,0,41,-89,42,2,13);
      }
      box(room,dark,0,19,-96,86,38,25);
      box(room,cream,0,39,-96,92,3,30);
      for(let j=0;j<5;j++)box(room,tint,-32+j*16,26,-83,9,9,2);
      for(const side of [-1,1]){
        const wall=sides[side===1?1:0];
        box(wall,dark,side*90,62,-56,6,124,122);
        for(let i=0;i<5;i++)box(wall,tint,side*86,60,-10-i*21,9,85,14);
        box(face,tint,side*67,48,0,45,96,9);
        for(let j=0;j<3;j++)box(face,cream,side*67,32+j*14,6,28,4,3);
      }
      box(face,dark,0,110,0,194,34,16);
      board(face,name,110,8.3,188,30,cream,tint);
      box(face,tint,0,129,-53,204,6,145);
      for(let j=-4;j<=4;j++)box(face,j%2?tint:cream,j*21,132,16,21,6,24);
      hallViews.push((p,cam,high)=>{
        const [u,v]=stop.local(p.x,p.y),[a,b]=stop.local(cam.x,cam.z);
        const near=Math.abs(u)<100&&v<115&&v> -121;
        face.visible=high||!(near&&v<10||Math.abs(a)<107&&b<8&&b> -142);
        back.visible=high||!near||b> -110;
        sides[0].visible=high||!near||a> -82;
        sides[1].visible=high||!near||a<82;
        return near&&v<0;
      });
    }
    function station(stop){
      const {id,color,x,y:z}=stop;
      sign(stop);
      if(stop.studio){studio(stop);return;}
      if(stop.desks){hallViews.push(ParkHalls.build(stop,{T,scene,mesh,board}));return;}
      if(id==='pond')return;
      const group=new T.Group();
      group.position.set(x,0,z);
      scene.add(group);
      const box=(c,a,b,d,w,h,l)=>mesh('cube',c,a,b,d,w,h,l,group);
      const drum=(c,a,b,d,r,h)=>mesh('cylinder',c,a,b,d,r,h,r,group);
      function roof(half,base,depth,rise,tint){
        const length=Math.hypot(half,rise);
        for(const side of [-1,1]){
          const panel=(c,y,z,d)=>{box(c,side*half/2,y+rise/2,z,length,4,d).rotation.z=-side*Math.atan2(rise,half);};
          panel(tint,base,0,depth);
          for(let k=-depth/2;k<=depth/2;k+=10)panel(iron,base+.8,k,1);
          for(const k of [-1,1])panel(cedar,base,k*(depth/2+1),2);
        }
        box(iron,0,base+rise+1,0,5,4,depth+4);
      }
      if(id==='welcome'){
        arch=group;
        group.rotation.y=0;
        for(const side of [-1,1]){
          const a=side*64;
          box(timber,a,54,0,11,108,12);
          box(cedar,a,55,6,6,92,1);
          for(let j=0;j<4;j++)box(j%2?'#908370':'#b39c7e',a,4+j*8,0,22-j*2,7.6,22-j*2);
          for(const y of [33,82,105])box(iron,a,y,0,14,4,15);
          box(timber,side*52,87,0,6,38,7).rotation.z=side*.72;
          box(iron,a,65,11,7,16,8);
          box('#ffdb82',a,65,12,7.4,11,8);
          box(iron,a,74,11,11,2,11);
        }
        box(timber,0,101,0,166,7,14);
        box(cedar,0,124,0,157,6,16);
        box(timber,0,113,0,127,24,10);
        board(group,'A A S H A R ’ S   P A R K',113,5.2,122,21);
        roof(87,129,34,19,slate);
        return;
      }
      if(id==='awards'){
        for(const [r,y,h,c] of [[53,4,8,slate],[41,14,13,cream],[31,32,25,iron],[35,48,7,cream],[11,68,42,'#f4ae38'],[36,110,4,'#ffe290']])drum(c,0,y,0,r,h);
        mesh('trunk','#f2af37',0,91,0,36,37,36,group).rotation.x=Math.PI;
        for(const side of [-1,1]){
          const handle=new T.Mesh(new T.TorusGeometry(17,4,8,24),material('#ffcb5c'));
          handle.position.set(side*31,94,0);group.add(handle);
        }
        board(group,'WE4X  /  WINNER',33,32,94,20);
        return;
      }
      if(id==='bench'){
        for(const a of [-20,20]){
          box(iron,a,11,0,3,22,16);
          box(iron,a,27,-8,3,24,3);
        }
        for(let j=-2;j<=2;j++)box(cedar,0,21,j*4,54,3,3.6);
        for(const y of [29,36])box(cedar,0,y,-7,54,5,3);
        return;
      }
      if(id==='fountain'){
        for(const [r,y,h,c] of [[45,3,6,'#bca88e'],[41,9,9,'#e8d7b6'],[36,14,1,'#46b1bc'],[9,23,18,'#b29f83'],[21,33,5,'#e7cfaa'],[18,36,1,'#5db8ba'],[4,42,12,'#d7bf99']])drum(c,0,y,0,r,h);
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6;
          const points=[];
          for(let k=0;k<=12;k++){
            const t=k/12,r=2+30*t;
            points.push(new T.Vector3(Math.cos(a)*r,48+55*t-89*t*t,Math.sin(a)*r));
          }
          const jet=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),16,.65,4,false),new T.MeshBasicMaterial({color:'#bcecf1',transparent:true,opacity:.68}));
          group.add(jet);
          const drop=mesh('round','#efffff',0,0,0,1.2,1.7,1.2,group);
          fountains.push({drop,a});
        }
        return;
      }
      buildings.push({group,stop});
      group.rotation.y=stop.rotation;
      group.scale.y=1.38;
      const open=['fit','gesture','experience'].includes(id);
      const accent={gyani:'#9e452d',skills:'#3d6078',career:'#277066',repair:'#ad4c31',arcade:'#663957',education:'#964d37',awards:'#876321',contact:'#a34e63'}[id]||slate;
      box('#907d68',0,2,0,94,4,79);
      for(let j=-5;j<=5;j++)box(cedar,0,5,j*7,94,2,6.7);
      for(const a of [-39,39])for(const d of [-29,29]){
        box(timber,a,37,d,6,64,6);
        box(iron,a,12,d,8,13,8);
        box(cedar,a*.79,57,d,4,24,4).rotation.z=Math.sign(a)*.78;
      }
      if(open){
        for(let j=-4;j<=4;j++)box(timber,j*10,67,0,4,5,78);
        box(cream,0,70,0,95,2,74);
        box(iron,0,38,-25,66,40,3);
        box(id==='gesture'?'#ffefd7':accent,0,38,-23,62,36,2);
        if(id==='fit'){
          for(const d of [-15,18]){
            box(iron,0,18,d,51,2,2);
            for(const a of [-19,19])drum('#293440',a,18,d,11,6).rotation.z=Math.PI/2;
          }
        }else for(let j=-2;j<=2;j++)box(id==='gesture'?['#cf6a53','#ebad44','#40978b'][Math.abs(j)]:cream,j*11,38,-21,6,14+j*4,1).rotation.z=id==='gesture'?j*.37:0;
      }else{
        box(timber,0,36,0,76,59,56);
        for(let j=0;j<13;j++)box(j%2?'#c38654':'#bb794b',0,9+j*4.3,0,77,4,57);
        for(const side of [-1,1]){
          box(iron,-18,29,side*29,23,46,3);
          box('#517777',-18,34,side*31,17,27,1);
          box(iron,16,37,side*29,30,28,3);
          box('#78a0a1',16,37,side*31,26,24,1);
          box(cream,16,37,side*32,2,25,1);
          box(cream,16,37,side*32,26,2,1);
          box(iron,side*39,37,0,2,28,37);
          box('#79a2a1',side*41,37,0,2,24,33);
          for(const d of [-8,8])box(cream,side*42,37,d,2,25,2);
          box(timber,16,21,side*34,31,6,9);
          for(let k=0;k<8;k++)mesh('rock',k%2?color:'#66863d',3+4*k,25+rand()*3,side*34,3,3,3,group);
        }
        const rise=id==='arcade'?10:24;
        const profile=new T.Shape();
        profile.moveTo(-51,65);profile.lineTo(0,66+rise);profile.lineTo(51,65);profile.closePath();
        const attic=new T.Mesh(new T.ExtrudeGeometry(profile,{depth:67,bevelEnabled:false}),material(timber));
        attic.position.z=-33.5;
        group.add(attic);
        roof(52,66,86,rise,accent);
        box(timber,0,60,0,92,12,72);
      }
      box(iron,0,60,0,88,15,76);
      board(group,({gyani:'GYANISAYS',fit:'FITCOACH',gesture:'ART STUDIO',experience:'TIMELINE',repair:'REPAIR AI',career:'CAREERFORGE',skills:'WORKSHOP',arcade:'ARCADE',education:'UNIVERSITY',awards:'HALL OF FAME',contact:'CONTACT CAFE'})[id],60,38.2,86,14,color);
    }
    stops.forEach(station);
    const gates=[];
    for(const zone of zones){
      const {x,y:z,angle,key,title,color}=zone;
      const group=new T.Group();
      group.position.set(x,0,z);
      group.rotation.y=-angle;
      scene.add(group);
      gates.push({group,zone});
      sign(zone);
      const box=(c,a,b,d,w,h,l)=>mesh('cube',c,a,b,d,w,h,l,group);
      const classic=['campus','awards'].includes(key);
      const modern=['city','lab','work'].includes(key);
      const base=classic?'#ecd3aa':modern?slate:timber;
      const trim=classic?'#deae5c':modern?color:cedar;
      const panel={campus:'#702e21',work:'#163451',city:'#642820',lab:'#0b4448',garden:'#234528',play:'#492668',contact:'#73364a',awards:'#473221'}[key];
      for(const side of [-1,1]){
        const a=side*80;
        box(base,a,55,0,18,110,20);
        for(const h of [5,15,94,105])box(h===15?trim:base,a,h,0,h===5?32:26,8,29);
        for(const face of [-1,1]){
          box(trim,a,55,face*10.4,5,68,1);
          box(iron,a,64,face*13,11,23,6);
          box('#ffdd91',a,64,face*14,8,17,6);
        }
        if(classic){
          for(const dx of [-6,0,6])mesh('cylinder',base,a+dx,55,0,5,71,5,group);
          box(panel,side*51,137,0,103,8,30).rotation.z=-side*.28;
          box(trim,side*51,143,0,103,3,31).rotation.z=-side*.28;
          box(base,side*23,133,0,46,13,15);
          if(side===1){
            box(panel,0,146,0,8,13,28);
            box(trim,0,157,0,10,5,34);
            if(key==='campus'){
              box(iron,0,172,0,2,29,2);
              box(panel,14,179,0,27,12,2);
            }
          }
          if(key==='awards'){box(trim,a,130,0,9,10,9);mesh('rock',trim,a,142,0,10,14,10,group);}
        }else if(modern){
          const levels=key==='city'?4:key==='work'?3:0;
          if(key==='lab'){
            box(iron,side*53,135,0,92,13,16);
            for(const i of [26,56,86]){
              box(trim,side*i,143,0,4,24,5);
              mesh('rock',color,side*i,155,0,6,6,6,group);
            }
          }
          if(key==='work'){
            box(slate,side*33,133,0,66,13,12);
            box(trim,side*33,141,0,66,3,12);
          }
          for(let i=0;i<levels;i++){
            const h=20+9*i;
            box(iron,side*(95-i*10),124+h/2,0,9,h,16);
            for(let j=0;j<h-6;j+=8)box(color,side*(95-i*10),128+j,0,5,3,17);
          }
          box(trim,side*58,88,0,42,5,10).rotation.z=-side*.79;
        }else if(key==='garden'){
          for(let i=0;i<7;i++){
            const b=side*(87-13*i);
            mesh('foliage',i%2?'#386f41':'#669447',b,126+i%3*4,0,17,14,15,group);
            mesh('rock',i%2?'#ffd591':'#f18e74',b,128,14,4,4,3,group);
          }
        }else if(key==='contact'){
          for(let j=0;j<8;j++)box(j%2?cream:color,side*(6+j*12),127,0,12,9,40);
          box(cedar,side*49,136,0,101,5,36).rotation.z=-side*.14;
        }else{
          for(let i=0;i<5;i++){
            box(panel,side*(90-i*18),125+i*2,0,18,6+i*4,11);
            box(i%2?color:'#ffc05c',side*(90-i*18),131+i*4,0,16,12,13);
          }
          if(side===1)box(panel,0,136,0,22,23,11);
          for(let i=0;i<5;i++)box(i%2?color:cream,a,27+i*13,0,20,5,22);
        }
      }
      box(panel,0,109,0,202,32,23);
      for(const h of [93,125])box(trim,0,h,0,211,4,26);
      board(group,title.toUpperCase(),109,16,186,29,color,panel);
    }
    // Cut a single grass mesh from the same painted lawn mask as the flower beds.
    const blades=[], hues=[];
    for(let i=0;i<24000;i++){
      const [x,z]=expand([65+rand()*1100,95+rand()*830]);
      if(underFloor(x,z))continue;
      const idx=pixelAt(x,z);
      if(pixels[idx]>=pixels[idx+1]-4)continue;
      if(Math.hypot((x-pondX)/153,(z-pondZ)/105)<1)continue;
      const tone=new T.Color(rand()>.55?'#b3bf47':'#739642');
      for(let j=0;j<3;j++){
        const a=rand()*6.28,dx=Math.cos(a),dz=Math.sin(a), h=1.8+rand()*4;
        blades.push(x-dx,.1,z-dz,x+dx,.1,z+dz,x+dz*2,h,z-dx*2);
        hues.push(.09,.18,.025,.09,.18,.025,tone.r,tone.g,tone.b);
      }
    }
    const grassGeo=new T.BufferGeometry();
    grassGeo.setAttribute('position',new T.Float32BufferAttribute(blades,3));
    grassGeo.setAttribute('color',new T.Float32BufferAttribute(hues,3));
    const wind={value:0};
    const grassMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    grassMat.onBeforeCompile=shader=>{
      shader.uniforms.breeze=wind;
      shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x += position.y*.22*sin(position.x*.04+position.z*.09+breeze);');
    };
    scene.add(new T.Mesh(grassGeo,grassMat));
    const birds=[];
    for(let j=0;j<9;j++){
      const body=new T.Group();
      const wings=[-1,1].map(side=>{
        const wing=new T.Group(); body.add(wing);
        mesh('rock','#324357',side*5,0,0,6,.65,2,wing);
        return wing;
      });
      scene.add(body);
      birds.push({body,wings});
    }
    const clouds=new T.InstancedMesh(shapes.hill,new T.MeshBasicMaterial({color:'#fff7ea',fog:false}),85);
    for(let i=0;i<85;i++){
      const a=Math.floor(i/5)*2.4;
      instance.position.set(620+Math.cos(a)*1250+rand()*215,272+Math.sin(a*4)*92+rand()*48,510+Math.sin(a)*1250+rand()*125);
      instance.scale.set(75+rand()*96,24+rand()*37,85);
      instance.rotation.set(0,a,0);
      instance.updateMatrix(); clouds.setMatrixAt(i,instance.matrix);
    }
    scene.add(clouds);
    // Keep the visible fence aligned with the walkable boundary.
    const border=geometry.land;
    for(let i=0;i<border.length;i++){
      const [x,z]=border[i], [u,v]=border[(i+1)%border.length];
      const len=Math.hypot(u-x,v-z),count=Math.ceil(len/52);
      if(i===4){
        const openingX=paths[0][0][0];
        const fenceZ=k=>z+(v-z)*(k-x)/(u-x);
        for(const [a,b] of [[u,openingX-80],[openingX+80,x]]){
          for(let k=a;k<b;k+=46)mesh('cube',timber,k,13,fenceZ(k),4,26,4);
          for(const y of [9,21])mesh('cube',cedar,(a+b)/2,y,fenceZ((a+b)/2),b-a,4,3).rotation.y=.022;
        }
        continue;
      }
      for(let k=0;k<count;k++)mesh('cube',timber,x+(u-x)*k/count,13,z+(v-z)*k/count,4,26,4);
      for(const y of [9,21])mesh('cube',cedar,(x+u)/2,y,(z+v)/2,3,4,len).rotation.y=Math.atan2(u-x,v-z);
    }
    for(const [x,z] of geometry.lamps){
      mesh('cylinder',iron,x,36,z,1.55,72,1.55);
      mesh('cylinder',iron,x,7,z,4,14,4);
      mesh('cylinder',iron,x,71,z,7,3,7);
      mesh('cylinder',iron,x,86,z,8,2,8);
      mesh('pine',iron,x,90,z,9,7,9);
      const lamp=mesh('cylinder','#ffdd91',x,78,z,5,13,5);
      lamp.material.emissive.set('#feb557');
      for(const dx of [-4,4])for(const dz of [-4,4])mesh('cube',iron,x+dx,78,z+dz,.9,13,.9);
    }
    // Combine repeated construction pieces without losing individual building visibility.
    function batch(group){
      const boxes=group.children.filter(o=>o.geometry===shapes.cube);
      if(!boxes.length)return;
      const batchMesh=new T.InstancedMesh(shapes.cube,material('#ffffff'),boxes.length);
      boxes.forEach((o,i)=>{
        o.updateMatrix(); batchMesh.setMatrixAt(i,o.matrix); batchMesh.setColorAt(i,o.material.color);
        group.remove(o);
      });
      group.add(batchMesh);
    }
    for(const group of [...scene.children,scene])if(group.isGroup||group===scene)batch(group);
    // Cache sunlight for the static park. The moving player has a separate contact shadow.
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=true;
    sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048);
    Object.assign(sun.shadow.camera,{left:-850*spacing,right:850*spacing,top:850*spacing,bottom:-850*spacing,near:10,far:5200});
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
    const shirt='#ef641f', pants='#293444', skin='#af6243', hem='#b8441b';
    // Profiles are measured from the joint, tapering separately across and front to back.
    function tailor(parent,c,profile,depth=1,x=0,z=0){
      const shape=new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),20);
      const part=new T.Mesh(shape,material(c));
      part.position.set(x,0,z);
      part.scale.z=depth;
      parent.add(part);
      return part;
    }
    const hips=joint(avatar,0,34);
    const torso=joint(hips,0,0);
    rounded(hips,pants,0,0,0,8.5,4.6,5.6);
    tailor(torso,shirt,[[-1,0],[-1,8.7],[1,9.4],[3,9.7],[8,9.1],[16,10.6],[19,10.1],[21,7],[22,4],[22,0]],.66);
    tailor(torso,hem,[[-1.1,9], [.6,9.2]],.67);
    rounded(torso,skin,0,23,0,3.4,5,3.4);
    rounded(torso,hem,0,21,2,9,4,6.3);
    rounded(torso,shirt,0,20,4,9.4,5,6);
    rounded(torso,'#923926',0,23.3,3,6.5,2,4.6);
    const head=joint(torso,0,29.7,-1);
    tailor(head,skin,[[-6.7,0],[-6.3,3.3],[-3,5.1],[1,5.6],[4,5.4],[6,3.3],[6.1,0]],1.08,0,-.35);
    const hair='#241c20';
    rounded(head,hair,0,3.2,.6,6.25,5.3,6.45);
    rounded(head,hair,0,.4,2.9,5.7,4.3,3.7);
    for(let j=0;j<18;j++){
      const a=j*2.4;
      rounded(head,hair,4.35*Math.cos(a),4.7+1.4*Math.sin(a*3),4.45*Math.sin(a),2.3,2.55,2.1).rotation.z=.38;
    }
    rounded(head,skin,0,-1,-6.1,.9,1.5,1);
    rounded(head,'#703632',0,-3.8,-5.5,1.7,.28,.42);
    for(const side of [-1,1]){
      rounded(head,hair,side*2.4,1.75,-5.82,1.6,.38,.38).rotation.z=side*.08;
      rounded(head,'#fff5db',side*2.4,.45,-5.8,1.16,.61,.42);
      rounded(head,hair,side*2.4,.5,-6.17,.55,.59,.3);
      rounded(torso,cream,side*3,16,-6.8,.24,4,.25);
      rounded(torso,iron,side*3,12,-6.8,.34,.7,.34);
    }
    const pack=joint(torso,0,0,7);
    tailor(pack,'#182938',[[1,0],[1,5.4],[2,7],[13,7],[16,5.7],[17,3],[17,0]],.51);
    tailor(pack,'#354751',[[2,0],[2,5.3],[3,6.7],[8,6.6],[9,5.7],[9,0]],.28,0,2.65);
    mesh('cube',iron,0,7.6,4.45,10,.55,.45,pack);
    mesh('cube',cream,3.6,6.7,4.84,.5,1.65,.45,pack);
    mesh('cube','#f4ad54',0,12,3.6,3.3,3.3,.38,pack).rotation.z=Math.PI/4;
    const limbs=[-1,1].map(side=>{
      rounded(head,skin,side*5.55,-.7,0,.9,1.5,1);
      rounded(torso,'#243448',side*7,15,0,1.55,8,6.3);
      const arm=joint(torso,side*10,17.6);
      rounded(arm,shirt,0,0,0,3.6,3.8,4);
      tailor(arm,shirt,[[-12,2.9],[-10,3.5],[-8,3.1],[-1,3.7],[0,3.55]],1.08);
      const elbow=joint(arm,0,-11);
      rounded(elbow,shirt,0,0,0,3.2,3.25,3.4);
      tailor(elbow,shirt,[[-10,2],[-8,2.8],[-7,3.3],[-5,3.1],[0,3.25]]);
      tailor(elbow,hem,[[-11,2.15],[-9,2.35]]);
      rounded(elbow,skin,0,-12.7,0,1.8,2.8,2);
      rounded(elbow,skin,-side*1.45,-12,-1.2,.82,1.55,.86);
      const thigh=joint(hips,side*4.2,0);
      tailor(thigh,pants,[[-16,3.3],[-14,3.55],[-10,3.85],[-3,4.3],[1,4.2]],1.13);
      mesh('cube','#354353',side*3.65,-8,0,1.4,6,5.7,thigh);
      mesh('cube','#1e2c39',side*3.9,-6,0,1.6,1.5,6,thigh);
      const knee=joint(thigh,0,-16);
      rounded(knee,pants,0,0,0,3.4,3.6,3.65);
      tailor(knee,pants,[[-15,2.35],[-13,3],[-11,2.8],[-6,3.45],[-2,3.23],[0,3.4]],1.06);
      const foot=joint(knee,0,-16);
      rounded(foot,cream,0,-.6,-1.8,3.35,2.65,5.8);
      rounded(foot,'#293848',0,-.5,1.1,3.46,2.45,3.16);
      rounded(foot,'#ff782d',0,-.45,4.05,1.74,.68,.45);
      rounded(foot,'#fff7df',0,-2.6,-2,3.65,1.28,6.45);
      return {side,arm,elbow,thigh,knee,foot,hand:joint(elbow,0,-13)};
    });
    const playerShadow = new T.Mesh(shapes.circle,new T.MeshBasicMaterial({color:'#243b2d',transparent:true,opacity:.3}));
    playerShadow.rotation.x=-Math.PI/2;
    scene.add(playerShadow);
    // Project the animated skeleton onto a transparent ground decal instead of
    // rendering the whole park's shadow map again for each step.
    const shadowCanvas=document.createElement('canvas');
    shadowCanvas.width=shadowCanvas.height=192;
    const brush=shadowCanvas.getContext('2d');
    const shadowTexture=new T.CanvasTexture(shadowCanvas);
    shadowTexture.generateMipmaps=false;
    shadowTexture.minFilter=T.LinearFilter;
    const cast=new T.Mesh(new T.PlaneGeometry(144,144),new T.MeshBasicMaterial({map:shadowTexture,transparent:true,opacity:.25,depthWrite:false}));
    cast.rotation.x=-Math.PI/2;
    scene.add(cast);
    const point=new T.Vector3();
    function paintShadow(player){
      cast.position.set(player.x+44,.48,player.y-16);
      brush.clearRect(0,0,192,192);
      brush.strokeStyle='#1a2331';
      brush.lineCap='round';
      function stroke(width,...joints){
        brush.beginPath();
        brush.lineWidth=width*4/3;
        for(const joint of joints){
          joint.getWorldPosition(point);
          brush.lineTo(96+(point.x-cast.position.x+point.y*940/1030)*4/3,96+(point.z-cast.position.z-point.y*350/1030)*4/3);
        }
        brush.stroke();
      }
      stroke(17,hips,limbs[0].arm);
      stroke(17,hips,limbs[1].arm);
      stroke(12,hips,head);
      for(const limb of limbs){
        stroke(7,limb.thigh,limb.knee,limb.foot);
        stroke(6,limb.arm,limb.elbow,limb.hand);
      }
      shadowTexture.needsUpdate=true;
    }
    let phase=0, gait=0, sprint=0, air=0;
    function animate(player,dt,time){
      const speed=player.moving?Math.hypot(player.vx,player.vy):0;
      const blend=1-Math.exp(-dt*16);
      gait+=(Math.min(1,speed/45)-gait)*blend;
      sprint+=(T.MathUtils.clamp((speed-75)/99,0,1)-sprint)*blend;
      air+=((player.lift!==0?1:0)-air)*blend;
      // Advance by ground distance. Each planted ankle travels back at walking speed.
      const reach=15+4*sprint;
      phase=(phase+dt*speed/(4*reach))%1;
      const wave=Math.cos(phase*Math.PI*2);
      const weight=gait*(1-air);
      const sway=reducedMotion.matches?0:weight;
      pack.rotation.x=.055*Math.sin(phase*4*Math.PI)*sway;
      pack.position.y=.6*Math.sin(phase*4*Math.PI)*sway;
      hips.position.set(-Math.sin(phase*Math.PI*2)*1.05*sway,35.3-3.6*wave*wave*weight-1.7*sprint-4*(player.impact||0),0);
      torso.rotation.set(-.045-.26*sprint-.17*(player.impact||0)-.12*air+.016*Math.sin(time*.003),wave*.14*sway,.045*Math.sin(phase*Math.PI*2)*sway);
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
        arm.rotation.z=side*(.15+air*.55);
        arm.rotation.x=side*wave*weight*(.38+.25*sprint)-.21-.43*sprint-side*air*.65;
        elbow.rotation.x=.28+.85*sprint+.23*air+.14*weight*(1+side*wave);
      }
    }

    // Interpolate the sky, light and fog together. Rain travels with the camera
    // so the number of drops stays constant regardless of park size.
    const skies={
      Sunny:['#ffeed6','#369ee6','#ffe1bb','#e3efff','#fff7ea',2.25,1.85,0,0],
      Rain:['#98a9b9','#334c68','#d6e4ff','#c2daff','#899aab',.42,1.48,1,.45],
      Sunset:['#ffc58f','#764d93','#ff9856','#ffdfd7','#ffb78a',1.88,1.15,0,.52],
      Night:['#354768','#060e25','#aac0ff','#a0baff','#354665',.39,.62,0,1]
    };
    for(const values of Object.values(skies)){
      for(let i=0;i<5;i++)values[i]=new T.Color(values[i]);
    }
    let forecast=skies.Sunny,rain=0,dark=0,weatherTime=1,windPhase=0;
    function changeWeather(mode){
      const next=skies[mode]||skies.Sunny;
      if(next===forecast)return;
      forecast=next;
      weatherTime=0;
    }
    // Incremental smoothstep starts from the visible scene even if another
    // forecast is chosen mid-fade. Reduced motion still allows gradual lighting.
    function weatherBlend(dt){
      if(weatherTime>=1)return 1;
      const smooth=t=>t*t*(3-2*t);
      const previous=smooth(weatherTime);
      weatherTime=Math.min(1,weatherTime+dt/6);
      return weatherTime===1?1:(smooth(weatherTime)-previous)/(1-previous);
    }
    const drops=new Float32Array(1850*6);
    for(let i=0;i<drops.length;i+=6){
      drops[i]=rand()*560-280;drops[i+1]=rand()*330;drops[i+2]=rand()*560-280;
    }
    const showerGeo=new T.BufferGeometry();
    showerGeo.setAttribute('position',new T.BufferAttribute(drops,3).setUsage(T.DynamicDrawUsage));
    const shower=new T.LineSegments(showerGeo,new T.LineBasicMaterial({color:'#c7e4ff',transparent:true,depthWrite:false}));
    shower.frustumCulled=false;scene.add(shower);
    const starlight=new Float32Array(2400);
    for(let i=0;i<starlight.length;i+=3){
      const a=rand()*Math.PI*2,h=.06+rand()*1.4;
      starlight[i]=1900*Math.cos(a)*Math.cos(h);
      starlight[i+1]=1900*Math.sin(h);
      starlight[i+2]=1900*Math.sin(a)*Math.cos(h);
    }
    const starGeo=new T.BufferGeometry();
    starGeo.setAttribute('position',new T.BufferAttribute(starlight,3));
    const stars=new T.Points(starGeo,new T.PointsMaterial({color:'#fff9dc',size:1.8,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false}));
    scene.add(stars);
    const disc=document.createElement('canvas');disc.width=disc.height=128;
    const ctx=disc.getContext('2d'),halo=ctx.createRadialGradient(64,64,0,64,64,64);
    halo.addColorStop(0,'#ffce7c');halo.addColorStop(.35,'#ffae453e');halo.addColorStop(1,'#ffac5100');
    ctx.fillStyle=halo;ctx.fillRect(0,0,128,128);
    const glow=new T.SpriteMaterial({map:new T.CanvasTexture(disc),blending:T.AdditiveBlending,depthWrite:false,transparent:true});
    const pool=new T.MeshBasicMaterial({map:glow.map,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
    for(const [x,z] of geometry.lamps){
      const orb=new T.Sprite(glow);orb.position.set(x,78,z);orb.scale.set(64,64,1);
      const light=new T.Mesh(new T.PlaneGeometry(125,125),pool);
      light.rotation.x=-Math.PI/2;light.position.set(x,.24,z);
      scene.add(orb,light);
    }
    function atmosphere(dt,player,overview){
      const blend=weatherBlend(dt);
      const colors=[scene.fog.color,dome.material.uniforms.zenith.value,sun.color,ambient.color,clouds.material.color];
      colors.forEach((color,i)=>color.lerp(forecast[i],blend));
      dome.material.uniforms.horizon.value.copy(scene.fog.color);
      sun.intensity+=(forecast[5]-sun.intensity)*blend;
      ambient.intensity+=(forecast[6]-ambient.intensity)*blend;
      rain+=(forecast[7]-rain)*blend;
      dark+=(forecast[8]-dark)*blend;
      player.rain=rain;
      glow.opacity=dark*.84;pool.opacity=dark*.64;
      grassMat.color.setScalar(1-dark*.81-rain*.18);
      floor.material.roughness=1-rain*.79;
      if(!overview){scene.fog.near=515-rain*325;scene.fog.far=1850-rain*940;}
      stars.position.copy(camera.position);
      stars.material.opacity=Math.max(0,dark*2-1);
      stars.visible=!overview&&stars.material.opacity>.02;
      shower.visible=rain>.01&&!overview&&!reducedMotion.matches;
      if(!shower.visible)return;
      shower.position.set(player.x,0,player.y);
      shower.material.opacity=.61*rain;
      for(let i=0;i<drops.length;i+=6){
        drops[i+1]-=dt*360;
        drops[i]+=dt*56;
        if(drops[i+1]<0){drops[i+1]+=330;drops[i]=rand()*560-280;}
        drops[i+3]=drops[i]-2.1;drops[i+4]=drops[i+1]+13;drops[i+5]=drops[i+2];
      }
      showerGeo.attributes.position.needsUpdate=true;
    }
    const updateLife=ParkLife.create({T,scene,avatar,joint,mesh,rounded,hips,torso,head,limbs,geometry});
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

    function flyPoint(x,y,z){
      const [a,b]=expand([x,z]);
      return new T.Vector3(a,y*spacing,b);
    }
    const opening=new T.CubicBezierCurve3(
      flyPoint(220,600,800),flyPoint(355,433,1010),
      flyPoint(780,280,960),flyPoint(620,143,830)
    );
    const aerialTarget=new T.Vector3(630,72,492);
    const checkpoint=new T.Mesh(new T.TorusGeometry(65,4,8,44),new T.MeshBasicMaterial({color:'#ffcc45'}));
    checkpoint.rotation.x=Math.PI/2;scene.add(checkpoint);
    const chevrons=new T.InstancedMesh(shapes.cube,new T.MeshBasicMaterial({color:'#ffaf18'}),220);
    chevrons.frustumCulled=false;
    scene.add(chevrons);
    let lastRoute;
    function draw({player,overview,time,nearby,visited,tracked,dt,shot,route}){
      checkpoint.visible=!shot&&tracked.title.startsWith('Checkpoint ');
      if(checkpoint.visible)checkpoint.position.set(tracked.x,3,tracked.y);
      chevrons.visible=!!route && !shot && nearby!==tracked;
      if(route && route!==lastRoute){
        lastRoute=route;
        let count=0;
        for(let i=1;i<route.length && count<220;i++){
          const [x,z]=route[i-1],[u,v]=route[i];
          const a=Math.atan2(u-x,v-z);
          for(const side of [-1,1]){
            instance.position.set(x+side*4*Math.cos(a),1.1,z-side*4*Math.sin(a));
            instance.rotation.set(0,a+side*.61,0);
            instance.scale.set(11,.45,3.4);
            instance.updateMatrix();chevrons.setMatrixAt(count++,instance.matrix);
          }
        }
        chevrons.count=count;
        chevrons.instanceMatrix.needsUpdate=true;
      }
      avatar.position.set(player.x,player.height,player.y);
      avatar.rotation.y=-player.heading;
      animate(player,dt,time);
      player.visitor=updateLife(player,dt);
      if(!overview)paintShadow(player);
      playerShadow.position.set(player.x,.72,player.y);
      playerShadow.scale.set(16+player.height*.12,12+player.height*.1,1);
      playerShadow.material.opacity=Math.max(.09,.31-player.height*.003);
      const dx=Math.sin(player.yaw);
      const dz=-Math.cos(player.yaw);
      const distance=(width<600?176:185)+zoom+(player.ride?32:0);
      const fov=overview?62:(width<600?62:54)+(reducedMotion.matches?0:sprint*5);
      camera.fov+= (fov-camera.fov)*(resetCamera?1:1-Math.exp(-dt*7));
      camera.far=overview?Math.max(4900,3900/camera.aspect):2800;
      camera.updateProjectionMatrix();
      target.set(player.x+dx*47,49+player.height*.5,player.y+dz*47);
      if(overview){
        desired.set(615,spacing*Math.max(1030,1100/camera.aspect),710);
        target.set(615,0,505);
      } else {
        let offset=distance;
        const shoulder=width<600?9:22;
        desired.set(player.x-dx*offset-dz*shoulder,86+pointerPitch+player.height*.68,player.y-dz*offset+dx*shoulder);
      }
      const showcase=shot?.mode==='tour';
      avatar.visible=cast.visible=playerShadow.visible=!showcase;
      if(showcase){
        const {x,y:z}=shot.stop;
        const p=reducedMotion.matches?.5:shot.p;
        const angle=(shot.stop.rotation||0)+(p-.5)*.86*(shot.index%2?-1:1);
        const radius=width<540?238:211;
        desired.set(x+radius*Math.sin(angle),122-26*p,z+radius*Math.cos(angle));
        target.set(x,31,z);
      }else if(shot){
        // Finish on the live follow camera, including its current zoom and pitch.
        const blend=T.MathUtils.smoothstep(shot.p,.35,1);
        desired.lerp(opening.getPoint(shot.p),1-blend);
        target.lerp(aerialTarget,1-T.MathUtils.smoothstep(shot.p,.1,.98));
      }
      if(shot || resetCamera || reducedMotion.matches) camera.position.copy(desired);
      else camera.position.lerp(desired,1-Math.exp(-dt*9));
      resetCamera=false;
      camera.lookAt(target);
      scene.fog.near=overview?camera.far:515; scene.fog.far=overview?camera.far+1000:1850;
      clouds.visible=!overview;
      dome.visible=!overview;
      dome.position.copy(camera.position);
      const focusX=showcase?shot.stop.x:player.x;
      const focusZ=showcase?shot.stop.y:player.y;
      const cameraX=camera.position.x-focusX;
      const cameraZ=camera.position.z-focusZ;
      const cameraLength=cameraX*cameraX+cameraZ*cameraZ;
      const gate=stops[0];
      const depth=(gate.x-focusX)*cameraX+(gate.y-focusZ)*cameraZ;
      const high=overview||camera.position.y>220;
      let indoors=false;
      for(const update of hallViews)if(update(player,camera.position,high,dt,reducedMotion.matches))indoors=true;
      arch.visible=high || depth<0 || depth>cameraLength*1.05 || Math.abs((gate.x-focusX)*cameraZ-(gate.y-focusZ)*cameraX)>95*Math.sqrt(cameraLength);
      for(const {group,zone} of gates){
        const x=zone.x-focusX,z=zone.y-focusZ;
        const t=(x*cameraX+z*cameraZ)/Math.max(1,cameraLength);
        group.visible=high || t<0 || t>1.15 || Math.hypot(x-t*cameraX,z-t*cameraZ)>111;
      }
      for(const {group,stop} of buildings){
        const t=((stop.x-focusX)*cameraX+(stop.y-focusZ)*cameraZ)/Math.max(1,cameraLength);
        group.visible=high || t<=0 || Math.abs(stop.x-focusX-cameraX*Math.min(t,1))>55 || Math.abs(stop.y-focusZ-cameraZ*Math.min(t,1))>49;
      }
      for(const {x,z,size,canopy} of treeCanopies){
        const treeX=x-focusX;
        const treeZ=z-focusZ;
        const t=(treeX*cameraX+treeZ*cameraZ)/Math.max(1,cameraLength);
        const inSight=t>.03 && t<.98 && Math.hypot(treeX-t*cameraX,treeZ-t*cameraZ)<33*size;
        canopy.visible=high || !inSight;
        const far=quality==='Eco'?520:quality==='Auto'?1080:Infinity;
        canopy.children[0].geometry=treeX*treeX+treeZ*treeZ>far*far?lowLeaves:shapes.foliage;
      }
      for(const {stop,labelSprite,ring} of markers){
        if(shot||indoors&&!overview){labelSprite.visible=ring.visible=false;continue;}
        const distanceToStop=Math.hypot(stop.x-player.x,stop.y-player.y);
        const labelScale=overview?Math.min(width*.248,137)*2*Math.tan(camera.fov*Math.PI/360)*camera.position.distanceTo(labelSprite.position)/(120*height):Math.min(1,camera.position.distanceTo(labelSprite.position)/395);
        labelSprite.scale.set(120*labelScale,24*labelScale,1);
        if(stop.entrance)labelSprite.position.set(620+Math.sin(stop.angle)*(overview?842:460),180,510-Math.cos(stop.angle)*(overview?842:460));
        labelSprite.visible=overview ? stop.entrance || stop.id==='fountain' : stop.entrance ? tracked===stop && distanceToStop>360 : (stop.id!=='welcome' && stop.id!=='fountain' && (distanceToStop<235 || tracked===stop));
        if((stop.desks||stop.studio)&&distanceToStop<320&&!overview)labelSprite.visible=false;
        labelSprite.material.opacity=overview || nearby===stop || tracked===stop?1:visited.has(stop.id)?.69:.85;
        ring.visible=stop.id!=='welcome' && (nearby===stop || tracked===stop);
        ring.material.color.set(tracked===stop?'#f5df83':stop.color);
      }
      if(!reducedMotion.matches) {
        ripples.forEach((ripple,i)=>{ripple.scale.setScalar(1+Math.sin(time*.002+i)*.19);});
      }
      const clock=reducedMotion.matches?0:time*.001;
      atmosphere(dt,player,overview);
      if(indoors)shower.visible=false;
      if(shot){
        if(showcase)shower.position.set(focusX,0,focusZ);
        const extra=Math.max(0,camera.position.y-140);
        scene.fog.near+=extra;
        scene.fog.far+=extra*2;
      }
      if(!reducedMotion.matches)windPhase+=dt*(2+rain*2);
      wind.value=windPhase;
      fountains.forEach(({drop,a})=>{
        const t=(clock*1.3+a)%1,r=2+t*30;
        drop.position.set(Math.cos(a)*r,48+55*t-89*t*t,Math.sin(a)*r);
      });
      birds.forEach(({body,wings},i)=>{
        const a=clock*.14+i*.063;
        body.position.set(615+Math.sin(a)*430,195+Math.sin(i*4+clock)*13,490-Math.cos(a)*(350+i*9));
        body.rotation.y=-a-Math.PI/2;
        wings[0].rotation.z=.43*Math.sin(clock*6+i);
        wings[1].rotation.z=-wings[0].rotation.z;
      });
      if(quality==='Auto'&&!overview && dt>0){
        frameAverage+=.05*(dt*1000-frameAverage);
        if(++frames===100){
          const ratio=renderer.getPixelRatio();
          const cap=Math.min(devicePixelRatio,1.65);
          const next=frameAverage>33?Math.max(.85,ratio-.2):frameAverage<19?Math.min(cap,ratio+.1):ratio;
          if(Math.abs(next-ratio)>.01)renderer.setPixelRatio(next);
          frames=0;
        }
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
      get quality(){return quality},
      cycleQuality(){
        quality=quality==='Auto'?'Eco':quality==='Eco'?'High':'Auto';
        renderer.setPixelRatio(pixelLimit());frames=0;
        try{localStorage.setItem('park-quality',quality)}catch{}
      },
      weather:changeWeather,
      zoom(delta){zoom=T.MathUtils.clamp(zoom+delta*.16,-38,100);},
      tilt(delta){ pointerPitch=T.MathUtils.clamp(pointerPitch+delta*.58,-31,91); },
      reset(){ resetCamera=true; }
    };
  }

  return {create};
})();

