window.ParkWorld = (() => {

  // Distances are world units. Each avenue runs from the plaza through a gate to the loop.
  const spacing=2.6;
  const expand=([x,z])=>[620+(x-620)*spacing,510+(z-510)*spacing];
  const fountain=[620,510];
  const polar=(a,r,offset=0)=>[620+r*Math.sin(a)+offset*Math.cos(a),510-r*Math.cos(a)+offset*Math.sin(a)];
  const land=[[114,125],[1027,75],[1140,153],[1170,805],[1068,930],[164,950],[65,835],[63,237]].map(expand);
  const zones=[
    ['awards','Achievement Hills','#ffd16b','awards'],
    ['work','Experience District','#87d4ff','experience'],
    ['city','Project City','#ff9474','gyani','fit','gesture','repair','career'],
    ['contact','Contact Point','#ffb6ce','contact'],
    ['garden','Personal Garden','#bce683','bench','pond'],
    ['play','Fun Zone','#ed9aff','arcade'],
    ['lab','Skills Valley','#68e6df','skills'],
    ['campus','Education Campus','#fec18d','education']
  ].map(([key,title,color,...ids],i)=>{
    const angle=i*Math.PI/4;
    const [x,y]=polar(angle,460);
    return {key,title,color,ids,angle,x,y,entrance:true};
  });
  const stops=[];
  function place(id,title,[x,y],color,symbol,prop=false){
    stops.push({id,title,x,y,color,symbol,prop});
  }
  place('welcome','Welcome Gate',polar(Math.PI,225),'#eacb84','↗');
  place('fountain','Central Plaza',fountain,'#abd2bd','✧',true);
  const paths=[[[620,1610],[620,1510],[555,1460],[555,1370],[620,1310],[620,710]]];
  const lamps=[];
  const ring=(r,n)=>Array.from({length:n+1},(_,i)=>polar(i*2*Math.PI/n,r));
  paths.push(ring(735,64),ring(180,48));
  const names={awards:'Hall of Fame',experience:'Experience Studio',contact:'Contact Café',bench:'Picnic Bench',arcade:'Arcade Corner',skills:'Skills Workshop',education:'University Hall'};
  for(const zone of zones){
    const {angle:a,ids,color}=zone;
    const radial=(r,d)=>polar(a,r,d);
    paths.push([radial(82),radial(735),radial(900)]);
    lamps.push(radial(260,58),radial(600,-56),radial(810,55));
    if(zone.key==='city')continue;
    place(ids[0],names[ids[0]],radial(900),color,names[ids[0]][0],ids[0]==='bench');
  }
  const city=[['gyani','Coaching Pavilion',1190,0],['fit','Outdoor Gym',930,-245],['gesture','Drawing Deck',1190,-245],['repair','Repair Shed',1190,245],['career','Career Kiosk',930,245]];
  for(const [id,title,r,d] of city)place(id,title,polar(Math.PI/2,r,d),zones[2].color,title[0]);
  paths.push([[1520,510],[1810,510]],[[1680,265],[1680,755]]);
  for(const z of [265,755])paths.push([[1550,z],[1810,z]]);
  const pondCenter=[877,1420];
  const pond=Array.from({length:40},(_,i)=>{
    const a=i*Math.PI/20;
    return [877+Math.cos(a)*(150+12*Math.sin(3*a)),1420+Math.sin(a)*102];
  });
  place('pond','The Pond',[730,1420],'#8bc6bd','~',true);
  paths.push([[620,1330],[713,1380]]);
  // Intermediate points also drive surface audio and walking NPCs.
  for(const path of paths){
    const points=[path[0]];
    for(const [x,y] of path.slice(1)){
      const [a,b]=points.at(-1),n=Math.ceil(Math.hypot(x-a,y-b)/32);
      for(let j=1;j<=n;j++)points.push([a+(x-a)*j/n,b+(y-b)*j/n]);
    }
    path.splice(0,path.length,...points);
  }
  for(const stop of stops){
    const zone=zones.find(z=>z.ids.includes(stop.id));
    stop.rotation=stop.prop||!zone?0:['career','fit'].includes(stop.id)?Math.PI/2:-zone.angle;
  }
  for(const [id] of city){
    const stop=stops.find(s=>s.id===id);
    const c=Math.cos(stop.rotation),s=Math.sin(stop.rotation);
    stop.studio=true;
    stop.local=(x,y)=>[(x-stop.x)*c-(y-stop.y)*s,(x-stop.x)*s+(y-stop.y)*c];
    stop.world=(u,v)=>[stop.x+u*c+v*s,stop.y-u*s+v*c];
    stop.clear=(x,y)=>{
      const [u,v]=stop.local(x,y);
      return Math.abs(u)>101||v>15||v< -130||Math.abs(u)<69&&v> -75&&(v< -12||Math.abs(u)<35);
    };
  }
  stops.forEach(ParkHalls.configure);
  const halls=stops.filter(s=>s.desks);
  const gate=stops[0],bench=stops.find(s=>s.id==='bench');
  const start={x:620,y:gate.y+104};
  const posts=[...zones,gate].flatMap(({x,y,angle=0})=>[-1,1].map(side=>{
    const d=side*(y===gate.y?64:80);
    return [x+d*Math.cos(angle),y+d*Math.sin(angle)];
  }));

  function inPolygon(x, y, points) {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [ax, ay] = points[i];
      const [bx, by] = points[j];
      if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
    }
    return inside;
  }

  function canWalk(x, y, height = 0) {
    return inPolygon(x, y, land) && !inPolygon(x, y, pond)
      && Math.hypot(x - fountain[0], y - fountain[1]) > 37
      && posts.every(([a,b])=>Math.hypot(x-a,y-b)>20)
      && stops.every(stop => stop.clear?stop.clear(x,y):['pond','welcome'].includes(stop.id) || (stop.id==='bench' && height>26)
        || Math.hypot(x-stop.x,y-stop.y)>(stop.id==='bench'?27:54))
      && lamps.every(([a,b])=>Math.hypot(x-a,y-b)>12)
      && trees.every(tree => Math.hypot(x - tree.x, y - tree.y) > 15);
  }

  function project(x, y, z = 0) {
    return [(x - y) * .84, (x + y) * .42 - z];
  }

  function groundDistance(x, y, [ax, ay], [bx, by]) {
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - ax - dx * t, y - ay - dy * t);
  }

  const greens = ['#cf7032','#d9a437','#528040','#7d963c','#326346','#95aa46','#447747'];
  let seed = 1557;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const trees = [];
  const speckles = [];
  for (let i = 0; i < 600; i++) {
    const [x,y]=expand([90+random()*1040,110+random()*790]);
    if(Math.hypot(x-620,y-510)<305 || zones.some(z=>Math.hypot(x-z.x,y-z.y)<143))continue;
    if (!inPolygon(x, y, land) || inPolygon(x, y, pond)) continue;
    if (paths.some(path => path.slice(1).some((point, j) => groundDistance(x, y, path[j], point) < 55))) continue;
    if (Math.hypot(x - fountain[0], y - fountain[1]) < 92) continue;
    if(stops.some(s=>s.studio&&Math.hypot(s.x-x,s.y-y)<175))continue;
    if(halls.some(h=>{const [u,v]=h.local(x,y);return Math.abs(u)<275&&v<178&&v> -350}))continue;
    if (stops.some(stop => Math.hypot(x - stop.x, y - stop.y) < 107)) continue;
    if(lamps.some(([a,b])=>Math.hypot(x-a,y-b)<34))continue;
    if (trees.some(tree => Math.hypot(x - tree.x, y - tree.y) < 111)) continue;
    trees.push({ x, y, size:.65 + random() * .55, color:greens[Math.floor(random() * greens.length)], pine:random() > .63 });
  }
  for(let i=0;i<540;i++){
    const [x,y]=expand([70+random()*1080,90+random()*860]);
    if(inPolygon(x,y,land)&&!inPolygon(x,y,pond))speckles.push({x,y,size:1+random()*2,bright:random()>.7});
  }

  // Sample the paved network once. Only short, unobstructed links join intersections.
  const nodes=[];
  for(const trail of paths)for(const [x,y] of trail){
    if(!canWalk(x,y)||nodes.some(n=>Math.hypot(n.x-x,n.y-y)<5))continue;
    const node={x,y,edges:[]};
    for(const other of nodes){
      const d=Math.hypot(x-other.x,y-other.y);
      if(d>49||!canWalk((x+other.x)/2,(y+other.y)/2))continue;
      node.edges.push([other,d]);other.edges.push([node,d]);
    }
    nodes.push(node);
  }
  function route(from,to){
    const nearest=p=>nodes.reduce((best,n)=>Math.hypot(n.x-p.x,n.y-p.y)<Math.hypot(best.x-p.x,best.y-p.y)?n:best);
    const startNode=nearest(from);
    const a=Math.atan2(from.x-620,510-from.y);
    const goal=nearest(to.id==='fountain'?{x:620+Math.sin(a)*90,y:510-Math.cos(a)*90}:to);
    const queue=new Set([startNode]),cost=new Map([[startNode,0]]),parent=new Map();
    while(queue.size){
      let current;
      for(const n of queue)if(!current||cost.get(n)<cost.get(current))current=n;
      if(current===goal)break;
      queue.delete(current);
      for(const [next,d] of current.edges){
        const total=cost.get(current)+d;
        if(total>=(cost.get(next)??Infinity))continue;
        cost.set(next,total);parent.set(next,current);queue.add(next);
      }
    }
    const points=[[to.x,to.y]];
    if(Math.hypot(to.x-from.x,to.y-from.y)<120)return points;
    if(cost.has(goal))for(let n=goal;n;n=parent.get(n))points.push([n.x,n.y]);
    return points.reverse();
  }

  function create(canvas, reducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let ratio = 1;
    let scale = 1;
    let originX = 0;
    let originY = 0;
    let camera = null;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }

    function polygon(points, color, stroke) {
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    function floor(points, color, z = 0, stroke) {
      polygon(points.map(([x, y]) => project(x, y, z)), color, stroke);
    }

    function ellipse(x, y, rx, ry, color) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }

    function line(points, color, weight) {
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = weight;
      ctx.stroke();
    }

    function block(x, y, w, d, h, colors, base = 0) {
      const a = project(x, y, base);
      const b = project(x + w, y, base);
      const c = project(x + w, y + d, base);
      const e = project(x, y + d, base);
      const [at, bt, ct, et] = [a, b, c, e].map(([px, py]) => [px, py - h]);
      polygon([e, c, ct, et], colors[1]);
      polygon([b, c, ct, bt], colors[2]);
      polygon([at, bt, ct, et], colors[0]);
    }

    function ground() {
      const points = land.map(([x, y]) => project(x, y));
      const edge = points.map(([x, y]) => [x, y + 29]);
      polygon(edge.map(([x, y]) => [x + 15, y + 20]), '#0e1e1a60');
      for (let i = 0; i < points.length; i++) {
        const next = (i + 1) % points.length;
        polygon([points[i], points[next], edge[next], edge[i]], i % 2 ? '#304c39' : '#3c5940');
      }
      polygon(points, '#5e7d51', '#8da575');
      floor([[112,249],[248,166],[426,210],[469,334],[323,387],[120,371]], '#6a8856');
      floor([[648,709],[855,652],[1006,715],[1083,858],[941,907],[695,879]], '#68885b');
      floor([[149,616],[305,682],[491,785],[390,902],[174,874]], '#668354');
      for (const dot of speckles) {
        const [x, y] = project(dot.x, dot.y);
        ellipse(x, y, dot.size, dot.size * .55, dot.bright ? '#b9c07891' : '#3d654b70');
      }
      for (const path of paths) {
        const points = path.map(([x, y]) => project(x, y));
        line(points, '#8c8761', 40);
        line(points, '#cdbb8e', 34);
        line(points, '#decba2', 25);
      }
      floor(pond, '#779788', 0, '#a7ad83');
      const [waterX,waterY]=pondCenter;
      floor(pond.map(([x, y]) => [waterX + (x - waterX) * .88, waterY + (y - waterY) * .88]), '#528a82', 1);
      for (const [x, y, w] of [[302,277,21],[320,286,15],[354,285,19],[365,306,13]]) {
        const [px, py] = project(waterX+x-335,waterY+y-300);
        line([[px, py], [px + w, py]], '#bae0b472', 1.7);
      }
      for (const [x, y] of [[853,292],[930,315],[890,276]]) {
        const [px, py] = project(waterX+x-890,waterY+y-300, 2);
        ellipse(px, py, 7, 3, '#709c62');
        ellipse(px + 1, py - 3, 2.5, 2, '#f8aba0');
      }
    }

    function tree({x, y, size, color, pine}) {
      const [px, py] = project(x, y);
      ellipse(px + 11 * size, py + 1, 24 * size, 10 * size, '#263e2c66');
      line([[px, py], [px, py - 31 * size]], '#544438', 5 * size);
      if (pine) {
        for (let i = 0; i < 3; i++) {
          const top = py - (45 + i * 12) * size;
          const w = (27 - i * 5) * size;
          polygon([[px, top], [px - w, top + 33 * size], [px, top + 43 * size], [px + w, top + 31 * size]], color);
          polygon([[px, top], [px, top + 43 * size], [px + w, top + 31 * size]], '#2c5c3c45');
        }
      } else {
        ellipse(px + 4 * size, py - 31 * size, 25 * size, 19 * size, '#366749');
        ellipse(px - 13 * size, py - 42 * size, 18 * size, 18 * size, color);
        ellipse(px + 11 * size, py - 43 * size, 20 * size, 20 * size, color);
        ellipse(px - 2 * size, py - 59 * size, 20 * size, 17 * size, color);
        ellipse(px - 8 * size, py - 63 * size, 9 * size, 5 * size, '#d7df9a36');
      }
    }

    function station(stop, visited, nearby) {
      const { x, y, color, id, symbol } = stop;
      const [px, py] = project(x, y);
      if (nearby) {
        ctx.beginPath();
        ctx.ellipse(px, py, 82, 38, 0, 0, Math.PI * 2);
        ctx.strokeStyle = '#f2f8b4';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ellipse(px + 13, py + 10, 65, 24, '#273d2e88');
      block(x - 48, y - 39, 96, 78, 8, ['#d7c49a','#8e8767','#a19a74']);
      if (id === 'welcome') {
        block(x - 37, y - 12, 13, 18, 55, ['#dcc694','#a77753','#9a674c']);
        block(x + 26, y - 12, 13, 18, 55, ['#dcc694','#a77753','#9a674c']);
        block(x - 43, y - 16, 88, 28, 13, [color,'#ad794d','#895938'], 51);
      } else if (id === 'fit' || id === 'gesture' || id === 'experience') {
        block(x - 36, y - 27, 72, 53, 7, [color,'#54705c','#516753'], 8);
        for (const [dx, dy] of [[-26,-16],[20,-16],[-26,14],[20,14]]) {
          block(x + dx, y + dy, 6, 7, 35, ['#e7dcc0','#9b866b','#7a6c5b'], 15);
        }
        if (id === 'fit') {
          block(x - 28, y - 18, 55, 8, 5, ['#e2ddac','#5d6048','#424a36'], 45);
          block(x - 28, y + 12, 55, 8, 5, ['#e2ddac','#5d6048','#424a36'], 45);
          block(x - 13, y - 21, 26, 46, 9, ['#717568','#424d41','#3e4640'], 16);
        } else {
          block(x - 33, y - 20, 64, 15, 27, [color,'#273b32','#465148'], 23);
          const [sx, sy] = project(x, y, 54);
          line([[sx - 16, sy + 7], [sx + 12, sy + 19]], color, 3);
        }
      } else {
        block(x - 38, y - 27, 76, 54, 45, ['#ddd7ae','#aa9a77','#817960'], 8);
        block(x - 25, y + 21, 19, 7, 28, ['#f5db9d','#435d4e','#576654'], 8);
        block(x + 1, y + 21, 25, 7, 16, ['#b9cbc7','#405d53','#527568'], 29);
        block(x - 46, y - 35, 92, 72, 10, [color,'#756c59','#554f45'], 51);
        block(x - 31, y - 21, 62, 40, 5, [color,'#f0e6ba7c','#4a4c3d50'], 61);
      }
      const labelY = py - (id === 'fit' || id === 'gesture' || id === 'experience' ? 72 : 84);
      ellipse(px, labelY, 14, 14, visited ? '#d6ee9a' : '#172a23');
      ctx.fillStyle = visited ? '#283a24' : color;
      ctx.font = '700 14px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(visited ? '✓' : symbol, px, labelY + .5);
    }

    function avatar(player, time) {
      const [x, y] = project(player.x, player.y);
      const stride = player.moving && !reducedMotion.matches ? Math.sin(time / (player.running ? 48 : 74)) : 0;
      ellipse(x + 5, y + 2, 17, 8, '#203c30a0');
      line([[x - 5, y - 14], [x - 6 + stride * 5, y - 2]], '#253844', 7);
      line([[x + 5, y - 14], [x + 6 - stride * 5, y - 2]], '#344957', 7);
      line([[x - 7, y - 26], [x - 12 - stride * 3, y - 16]], '#d4e69c', 5);
      line([[x + 7, y - 26], [x + 12 + stride * 3, y - 16]], '#9cb775', 5);
      ellipse(x, y - 22, 10, 13, '#d9ef9b');
      ellipse(x + 1, y - 28, 7, 7, '#f0f5be');
      ellipse(x, y - 41 - Math.abs(stride) * 2, 9.5, 11, '#ac704f');
      ellipse(x - 2, y - 47 - Math.abs(stride) * 2, 10, 6, '#23312e');
      const face = Math.sign(player.facing || 1);
      ellipse(x + face * 4, y - 41, 1.4, 1.3, '#25312a');
      ellipse(x + face * 7, y - 39, 2.4, 2, '#b97d59');
      ellipse(x, y - 59, 4, 4, '#edfbb4');
    }

    function draw({ player, overview, time, visited, nearby, destination, dt }) {
      if (!width || !height) return;
      const fit = Math.min(width / 1700, height / 935)/spacing;
      const compact = width < 610;
      const [px, py] = project(player.x, player.y);
      const next = {
        x:overview ? 87 : px,
        y:overview ? 433 : py - 45,
        scale:overview ? fit : compact ? Math.max(.47, fit * 1.33) : Math.max(.76,fit * 1.07)
      };
      if (!camera || reducedMotion.matches) camera = next;
      else {
        const blend = 1 - Math.exp(-dt * 7);
        camera.x += (next.x - camera.x) * blend;
        camera.y += (next.y - camera.y) * blend;
        camera.scale += (next.scale - camera.scale) * blend;
      }
      scale = camera.scale;
      originX = width / 2 - camera.x * scale;
      originY = height * .51 - camera.y * scale;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const bg = ctx.createRadialGradient(width * .4, height * .38, 10, width * .54, height * .52, Math.max(width, height) * .77);
      bg.addColorStop(0, '#355043');
      bg.addColorStop(1, '#14241f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#bbd0a319';
      ctx.lineWidth = 1;
      for (let x = 12; x < width; x += 28) {
        for (let y = 12; y < height; y += 28) {
          ctx.beginPath();
          ctx.moveTo(x - 2, y);
          ctx.lineTo(x + 2, y);
          ctx.moveTo(x, y - 2);
          ctx.lineTo(x, y + 2);
          ctx.stroke();
        }
      }
      ctx.translate(originX, originY);
      ctx.scale(scale, scale);
      ground();
      for(const room of stops.filter(s=>s.studio))floor([[-90,0],[90,0],[90,-115],[-90,-115]].map(p=>room.world(...p)),room.color);
      for(const hall of halls){
        floor([[-200,0],[200,0],[200,-275],[-200,-275]].map(p=>hall.world(...p)),hall.color);
        for(const d of hall.desks){
          const [x,y]=hall.world(d.u,-208);
          block(x-20,y-20,40,40,36,['#24323c','#43515a','#202822']);
        }
      }
      for(const [x,y] of posts)block(x-6,y-6,12,12,80, ['#eacb84','#8f714b','#735a39']);
      if (destination) {
        const [x, y] = project(destination.x, destination.y);
        ellipse(x, y, 10, 5, '#f1f8be');
      }
      const props = [
        ...trees.map(item => ({ depth:item.x + item.y, draw:() => tree(item) })),
        ...stops.filter(item => !item.prop&&!item.desks&&!item.studio).map(item => ({ depth:item.x + item.y, draw:() => station(item, visited.has(item.id), nearby?.id === item.id) })),
        { depth:bench.x+bench.y, draw:() => block(bench.x-27, bench.y-10, 54, 15, 12, ['#d3b887','#8f714b','#735a39']) },
        { depth:fountain[0] + fountain[1], draw:() => {
          const [x, y] = project(...fountain);
          ellipse(x, y + 6, 39, 21, '#405745');
          ellipse(x, y, 39, 20, '#b6c29a');
          ellipse(x, y - 1, 31, 14, '#72a49b');
          ellipse(x, y - 6, 8, 4, '#e0e4bf');
          line([[x, y - 5], [x, y - 27]], '#c4e8d3', 3);
          ellipse(x, y - 27, 3, 2, '#e8f4cf');
        } },
        { depth:player.x + player.y, draw:() => avatar(player, time) }
      ];
      props.sort((a, b) => a.depth - b.depth).forEach(prop => prop.draw());
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      for (const stop of overview?zones:[...zones,...stops]) {
        const [x, y] = project(stop.x, stop.y, 102);
        const screenX = originX + x * scale;
        const screenY = originY + y * scale;
        if (screenX < 12 || screenX > width - 12 || screenY < 8 || screenY > height - 10) continue;
        if (!overview && Math.hypot(stop.x-player.x,stop.y-player.y)>450)continue;
        ctx.font = '600 11px system-ui';
        const w = ctx.measureText(stop.title).width + 14;
        ctx.fillStyle = stop === nearby ? '#eff5b9' : '#1a2b22f2';
        ctx.beginPath();
        ctx.roundRect(screenX - w / 2, screenY - 16, w, 21, 5);
        ctx.fill();
        ctx.fillStyle = stop === nearby ? '#203422' : '#f6efd9';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(stop.title, screenX, screenY - 5);
      }
    }

    function pick(screenX, screenY) {
      const a = (screenX - originX) / scale / .84;
      const b = (screenY - originY) / scale / .42;
      return { x:(a + b) / 2, y:(b - a) / 2 };
    }

    return { resize, draw, pick, is3D:false };
  }

  return { stops, start, route, canWalk, create, geometry:{ halls, zones, pondCenter, spacing, expand, gate, bench, lamps, land, paths, pond, fountain, trees, speckles } };
})();
