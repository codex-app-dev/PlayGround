const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const map=document.getElementById('map'),mctx=map.getContext('2d');
let W,H,DPR=1,keys={},started=false,vehicle='car',speed=0,health=100,cash=2450,wanted=0,phase=0,time=0,touchJoy={x:0,y:0};
const player={x:0,y:0,a:0};
let boats=[],cars=[],choppers=[],coins=[];
function rnd(a,b){return a+Math.random()*(b-a)}
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);map.width=300;map.height=300}resize();addEventListener('resize',resize);
for(let i=0;i<7;i++)boats.push({x:rnd(-700,700),y:rnd(-700,700),a:rnd(0,6.28),speed:rnd(.3,1.1)});
for(let i=0;i<18;i++)cars.push({x:rnd(-650,650),y:rnd(-650,650),a:rnd(0,6.28),c:['#d84b50','#e9c84c','#3b89a9','#d7d9dc'][i%4]});
for(let i=0;i<28;i++)coins.push({x:rnd(-620,620),y:rnd(-620,620)});
for(let i=0;i<3;i++)choppers.push({x:rnd(-500,500),y:rnd(-500,500),a:rnd(0,6.28)});
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLower==='Escape'){};if(e.key.toLowerCase()==='f')toggleBoat()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function toggleBoat(){let b=boats.find(v=>Math.hypot(v.x-player.x,v.y-player.y)<55);if(b){vehicle=vehicle==='boat'?'car':'boat';speed=0}}
function button(id,fn){document.getElementById(id).addEventListener('pointerdown',e=>{e.preventTarget;fn(true)});document.getElementById(id).addEventListener('pointerup',()=>fn(false))}
document.getElementById('start').onclick=()=>{started=true;document.getElementById('menu').style.display='none'};
document.getElementById('touchBoost').onpointerdown=()=>keys.shift=true;document.getElementById('touchBoost').onpointerup=()=>keys.shift=false;
const joy=document.getElementById('joy');joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId)};joy.onpointermove=e=>{if(e.buttons){let r=joy.getBoundingClientRect();touchJoy.x=(e.clientX-r.left-r.width/2)/(r.width/2);touchJoy.y=(e.clientY-r.top-r.height/2)/(r.height/2)}};joy.onpointerup=()=>touchJoy={x:0,y:0};
function update(dt){if(!started)return;time+=dt;let turn=((keys.a||keys.arrowleft)||touchJoy.x<-.2?-1:0)+((keys.d||keys.arrowright)||touchJoy.x>.2?1:0);let accel=(keys.w||keys.arrowup||touchJoy.y<-.2?1:0)-(keys.s||keys.arrowdown||touchJoy.y>.2?1:0);let max=vehicle==='boat'?210:155;if(keys.shift&&speed>20)speed*=.998;speed+=accel*(vehicle==='boat'?82:68)*dt;speed*=Math.pow(vehicle==='boat'?.988:.975,dt*60);speed=Math.max(-max*.35,Math.min(max,speed));player.a+=turn*dt*(1.7*(vehicle==='boat'?.95:1))*Math.min(1,Math.abs(speed)/25+0.35)*(speed<0?-1:1);player.x+=Math.sin(player.a)*speed*dt;player.y+=-Math.cos(player.a)*speed*dt;
// island and water collision
let onWater=vehicle==='boat'||Math.abs(player.x)>610||Math.abs(player.y)>610;if(!onWater){speed*=.92}if(vehicle==='boat'&&Math.hypot(player.x,player.y)<500){speed*=.986}
boats.forEach(b=>{b.a+=Math.sin(time*.3+b.x)*dt*.08;b.x+=Math.sin(b.a)*b.speed*8*dt;b.y-=Math.cos(b.a)*b.speed*8*dt;if(Math.abs(b.x)>850)b.x*=-.95;if(Math.abs(b.y)>850)b.y*=-.95});
coins.forEach(c=>{if(Math.hypot(c.x-player.x,c.y-player.y)<32){c.x=rnd(-620,620);c.y=rnd(-620,620);cash+=100}});if(wanted>0&&Math.random()<.004)wanted=Math.max(0,wanted-.01);
let target={x:620,y:-620};if(vehicle==='boat'&&Math.hypot(player.x-target.x,player.y-target.y)<75){phase=1;wanted=0;cash+=5000;document.getElementById('missionName').textContent='GETAWAY COMPLETE';document.getElementById('missionText').textContent='Cash secured — keep cruising'}
if(vehicle==='car'&&Math.hypot(player.x,player.y)<520){wanted=Math.max(wanted,.002)}}


function project(x,y,z=0){let dx=x-player.x,dy=y-player.y,cos=Math.cos(-player.a),sin=Math.sin(-player.a);let rx=dx*cos-dy*sin,ry=dx*sin+dy*cos;let dist=Math.max(1,ry);let scale=Math.min(W,H)*.75/Math.max(80,dist);return{x:W/2+rx*scale,y:H*.58-z*scale,scale}}
function poly(points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
function box(x,y,w,h,c,roof){let p=project(x-w/2,y-h/2),p2=project(x+w/2,y+h/2),pw=Math.abs(p2.x-p.x),ph=Math.abs(p2.y-p.y);ctx.fillStyle=c;ctx.fillRect(p.x,p.y,pw||2,ph||2);if(p.scale>1&&roof){ctx.fillStyle='#f1bd75';ctx.fillRect(p.x+pw*.15,p.y-pw*.08,pw*.7,pw*.18)}}
function drawBuilding(x,y,base){let dx=x-player.x,dy=y-player.y;if(Math.abs(dx)>900||Math.abs(dy)>900)return;let p=project(x,y);let h=base*(p.scale/900)*110+25;if(p.scale<.18)return;let w=Math.min(130,h*.9)*p.scale/.7;ctx.fillStyle='#59666a';ctx.fillRect(p.x-w/2,p.y-h,w,h);ctx.fillStyle='#ffd66d';for(let r=0;r<3;r++)for(let c=0;c<2;c++)ctx.fillRect(p.x-w*.38+c*w*.38,p.y-h*.7+r*h*.18,Math.max(2,w*.12),Math.max(2,h*.08));}
function drawCar(x,y,a,c){let p=project(x,y);if(p.scale<.08)return;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a-player.a);let s=Math.max(.5,Math.min(70,p.scale*38));ctx.fillStyle='#111';ctx.fillRect(-s*.55,s*.42,s*.25,s*.55);ctx.fillRect(s*.30,s*.42,s*.25,s*.55);ctx.fillStyle=c;ctx.fillRect(-s*.5,-s*.5,s,s*.9);ctx.fillStyle='#77a8b5';ctx.fillRect(-s*.38,-s*.38,s*.76,s*.28);ctx.restore()}
function drawBoat(b){let p=project(b.x,b.y);if(p.scale<.08)return;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(b.a-player.a);let s=Math.max(5,Math.min(95,p.scale*55));ctx.fillStyle='#e6ece8';ctx.beginPath();ctx.moveTo(0,-s*.7);ctx.lineTo(s*.42,s*.45);ctx.lineTo(s*.25,s*.65);ctx.lineTo(-s*.25,s*.65);ctx.lineTo(-s*.42,s*.45);ctx.closePath();ctx.fill();ctx.fillStyle='#4a5960';ctx.fillRect(-s*.25,-s*.15,s*.5,s*.35);ctx.fillStyle='#ffcf38';ctx.fillRect(-s*.06,-s*.1,s*.12,s*.45);ctx.restore()}
function draw(){ctx.clearRect(0,0,W,H);let horizon=H*.58;let sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#263f66');sky.addColorStop(.55,'#c47878');sky.addColorStop(1,'#ffd9a3');ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizon);ctx.fillStyle='#18384a';ctx.fillRect(0,horizon,W,H-horizon);
// sun and distant skyline
ctx.fillStyle='#ffd98a';ctx.beginPath();ctx.arc(W*.72,horizon*.68,42,0,7);ctx.fill();ctx.fillStyle='#2a3a43';for(let i=0;i<9;i++){let x=i*W/8+(time*2%80);ctx.fillRect(x,horizon-55-rnd(0,25)*0,i%3?W/11:W/9,60)}
// grid roads and water glints
ctx.strokeStyle='#c29d74';ctx.lineWidth=18;ctx.globalAlpha=.65;ctx.beginPath();ctx.moveTo(project(-800,0).x,project(-800,0).y);ctx.lineTo(project(800,0).x,project(800,0).y);ctx.stroke();ctx.beginPath();ctx.moveTo(project(0,-800).x,project(0,-800).y);ctx.lineTo(project(0,800).x,project(0,800).y);ctx.stroke();ctx.globalAlpha=1;
ctx.strokeStyle='#5d94a0';ctx.lineWidth=1;for(let i=0;i<25;i++){let y=horizon+((i*31+time*12)% (H-horizon));ctx.beginPath();ctx.moveTo((i*73)%W,y);ctx.lineTo(((i*73)%W)+45,y);ctx.stroke()}
// buildings around inner city
for(let i=-5;i<=5;i++){for(let j=-5;j<=5;j++){let x=i*150,y=j*150;if(Math.abs(x)<470&&Math.abs(y)<470)continue;drawBuilding(x,y,80+(Math.abs(i*j)%3)*30)}}
boats.forEach(drawBoat);cars.forEach(c=>drawCar(c.x,c.y,c.a,c.c));coins.forEach(c=>{let p=project(c.x,c.y);if(p.scale>.1){ctx.fillStyle='#ffcf38';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,p.scale*4),0,7);ctx.fill()}});
// player vehicle
ctx.save();ctx.translate(W/2,H*.72);ctx.rotate(0);let s=Math.min(58,W*.09);if(vehicle==='boat'){ctx.fillStyle='#e7e9e3';ctx.beginPath();ctx.moveTo(0,-s*.7);ctx.lineTo(s*.48,s*.45);ctx.lineTo(s*.28,s*.7);ctx.lineTo(-s*.28,s*.7);ctx.lineTo(-s*.48,s*.45);ctx.closePath();ctx.fill();ctx.fillStyle='#ffcf38';ctx.fillRect(-s*.06,-s*.2,s*.12,s*.7)}else{ctx.fillStyle='#d95050';ctx.fillRect(-s*.5,-s*.55,s,s*1.1);ctx.fillStyle='#171d20';ctx.fillRect(-s*.55,-s*.35,s*.18,s*.25);ctx.fillRect(s*.37,-s*.35,s*.18,s*.25);ctx.fillStyle='#88b4bc';ctx.fillRect(-s*.38,-s*.38,s*.76,s*.28)}ctx.restore();
// waypoint arrow
let target=vehicle==='boat'?{x:620,y:-620}:boats.find(b=>Math.hypot(b.x-player.x,b.y-player.y)<500)||boats[0];let wp=project(target.x,target.y);ctx.fillStyle='#ffcf38';ctx.beginPath();ctx.moveTo(wp.x,Math.max(70,Math.min(H-80,wp.y-15)));ctx.lineTo(wp.x-12,Math.max(82,Math.min(H-68,wp.y+5)));ctx.lineTo(wp.x+12,Math.max(82,Math.min(H-68,wp.y+5)));ctx.closePath();ctx.fill();drawMap()}
function drawMap(){mctx.clearRect(0,0,300,300);mctx.fillStyle='#183a45';mctx.fillRect(0,0,300,300);mctx.strokeStyle='#c29d74';mctx.lineWidth=18;mctx.beginPath();mctx.moveTo(150,0);mctx.lineTo(150,300);mctx.moveTo(0,150);mctx.lineTo(300,150);mctx.stroke();mctx.fillStyle='#ffcf38';mctx.beginPath();mctx.arc(150+player.x/8,150+player.y/8,6,0,7);mctx.fill();mctx.fillStyle='#f0f4f3';boats.slice(0,4).forEach(b=>mctx.fillRect(150+b.x/8,150+b.y/8,3,3));}
function loop(t){let dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);draw();document.getElementById('health').style.width=health+'%';document.getElementById('cash').textContent=String(cash).padStart(5,'0');document.getElementById('stars').textContent=String(Math.round(wanted*9)).padStart(3,'0');requestAnimationFrame(loop)}let last=0;requestAnimationFrame(loop);
