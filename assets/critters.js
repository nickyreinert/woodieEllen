// Animals now and then wander through the other worlds (a sheep in the forest, a bee in the field, ...)
(function(){
  const WORLDS={forest:['.world:not(.fieldworld):not(.beesworld):not(.corpworld)',[['🐑',0],['🐝',1],['🦌',0],['🦊',0]]],field:['#fieldWorld',[['🪵',0],['🐝',1],['🦋',1],['🐇',0]]],bees:['#beesWorld',[['🐑',0],['🦋',1],['🐞',0]]],corp:['#corpWorld',[['🐑',0],['🐝',1],['🐈',0],['🕊️',1]]]};
  // Critters always move left to right (keyframes crit/critfly); these emoji look to the left, so they are mirrored to face their way.
  // The separate `scale` property is used because the flying animation (critfly) overrides `transform`.
  const FACE_L=['🐑','🦌','🐇','🐝','🐈','🕊️'];
  const spawn=()=>{
    if(document.hidden)return;
    const [sel,list]=WORLDS[world],host=document.querySelector(sel);if(!host||host.offsetParent===null||host.querySelector('.critter'))return;
    const [ch,fly]=list[Math.floor(Math.random()*list.length)],el=document.createElement('span');
    el.className='critter'+(fly?' fly':'');el.textContent=ch;if(FACE_L.includes(ch))el.style.scale='-1 1';el.style.setProperty('--d',(fly?9:16)+Math.random()*5+'s');el.style.setProperty('--y',30+Math.random()*30+'%');
    el.addEventListener('animationend',()=>el.remove());host.appendChild(el);
  };
  setInterval(()=>{if(Math.random()<0.5)spawn()},12000);
  setTimeout(spawn,4000);
})();
