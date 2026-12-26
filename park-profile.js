window.createRecruiterProfile=function(regions,launch){
  const get=id=>document.getElementById(id);
  const profile=get('profile'),sheet=get('project-sheet'),index=get('project-index');
  const nodes={
    gyani:['Coaching platform','Public website','Node.js + Express','MySQL'],
    fit:['Pose estimation','Browser video','MediaPipe Pose','Repetition count','Node.js + SQLite'],
    gesture:['Chrome extension','MediaPipe Hands','One Euro Filter','Active tab','PNG export'],
    repair:['WE4X winner','React interface','Express API','Repair guidance'],
    career:['Résumé scoring','React interface','ATS Checker API','MongoDB']
  };
  const params=new URLSearchParams(location.search);
  let selected=Object.hasOwn(nodes,params.get('project'))?params.get('project'):'gyani';
  const create=(tag,text,cls)=>{
    const node=document.createElement(tag);
    node.textContent=text;
    if(cls)node.className=cls;
    return node;
  };
  function addLink(parent,[title,url]){
    const a=create('a',title);
    a.href=url;
    if(url.endsWith('.pdf'))a.download='Ashar-Kumar-Prashant-Resume.pdf';
    if(url.startsWith('https:')){
      a.target='_blank';a.rel='noopener noreferrer';
      a.textContent+=' ↗';
    }
    parent.append(a);
  }
  regions.welcome.links.forEach(item=>addLink(get('contact-links'),item));
  for(const text of regions.experience.points){
    const [company,details]=text.split(' · ');
    const row=create('div','');
    row.append(create('strong',company),create('span',details));
    get('work-history').append(row);
  }
  function leave(action){
    profile.close();
    document.title='Ashar’s Park';
    launch(action,selected);
  }
  function select(id){
    selected=id;
    for(const b of index.children)b.setAttribute('aria-pressed',String(b.dataset.project===id));
    const project=regions[id];
    const [, ...steps]=nodes[id];
    const flow=create('ol','','project-flow');
    flow.setAttribute('aria-label','Architecture overview');
    for(const step of steps)flow.append(create('li',step));
    const list=create('ul','');
    const contributions=id==='repair'?project.points.slice(0,1):project.points;
    contributions.forEach(point=>list.append(create('li',point)));
    const links=create('div','','profile-links');
    const play=create('button','Try mission →');
    play.onclick=()=>leave('mission');
    links.append(play);
    for(const item of project.links||[])addLink(links,item);
    sheet.replaceChildren(create('h3',project.title),create('p',project.summary),
      create('h4','My contribution'),list,create('h4','System flow'),flow,links);
  }
  Object.entries(nodes).forEach(([id,[category]],i)=>{
    const b=create('button','');
    b.dataset.project=id;
    const title=create('span',regions[id].title);
    title.append(create('small',category));
    b.append(create('span','0'+(i+1)),title);
    b.onclick=()=>select(id);
    index.append(b);
  });
  select(selected);
  get('profile-tour').onclick=()=>leave('tour');
  get('profile-close').onclick=()=>leave('park');
  profile.oncancel=e=>{e.preventDefault();leave('park');};
  function open(restore=false){
    document.title='Ashar Kumar Prashant · Full-stack developer';
    profile.showModal();
    if(!restore)profile.scrollTop=0;
    else if(sheet.getBoundingClientRect().top<get('profile-close').getBoundingClientRect().bottom){
      sheet.scrollIntoView({block:'start'});
    }
    get('profile-close').focus({preventScroll:true});
  }
  get('profile-open').onclick=()=>open();
  return open;
};
