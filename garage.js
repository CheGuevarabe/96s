// Maquette en perspective. X va de l'arrière à l'avant, Y est la hauteur.
function showroom(canvas,model){
 const ctx=canvas.getContext('2d'), coupe=model===1
 let yaw=-.7,pitch=.32,start,drag,frame
 const paint=coupe?'#e4e6df':'#1859d4', dark=coupe?'#232932':'#123585',light=coupe?'#faf8ed':'#5f9bff'
 const faces=[]
 function quad(c,...v){faces.push([c,v])}
 function box(x,y,z,a,b,d,top,side=top,end=side){
 let p=[x,y,z],q=[a,y,z],r=[a,y,d],s=[x,y,d],u=[x,b,z],v=[a,b,z],w=[a,b,d],k=[x,b,d]
 quad(top,u,v,w,k);quad(side,p,q,v,u);quad(side,r,s,k,w);quad(end,p,s,k,u);quad(end,q,r,w,v);quad(side,p,q,r,s)
 }
 function shell(l1,l2,roof,side,end){
 let [x,y,z,w]=l1,[a,b,u,t]=l2
 quad(roof,[x,z,-w],[x,z,w],[a,u,t],[a,u,-t])
 for(let i of [1,-1])quad(side,[x,y,i*w],[x,z,i*w],[a,u,i*t],[a,b,i*t])
 quad(end,[x,y,-w],[x,z,-w],[x,z,w],[x,y,w]);quad(end,[a,b,-t],[a,u,-t],[a,u,t],[a,b,t])
 }
 box(-2.16,-.17,-.87,2.16,.33,.87,paint,paint,dark)
 box(-2.21,-.18,-.9,2.21,-.04,.9,dark,dark,dark)
 box(-2.18,.03,-.89,2.18,.095,.89,dark,'#161e28','#18202b')
 shell([.88,.32,.49,.87],[2.15,.32,.36,.83],light,paint,paint)
 shell([-2.14,.32,.46,.85],[-1.42,.32,.49,.87],light,paint,dark)
 shell([-1.45,.32,.49,.87],[.89,.32,.49,.87],paint,paint,paint)
 const hatch=coupe?-1.98:-1.55
 quad('#1c3548',[hatch,.49,-.82],[hatch,.49,.82],[-.9,1.02,.68],[-.9,1.02,-.68])
 quad('#2e4a60',[.27,1.02,-.68],[.27,1.02,.68],[.95,.49,.82],[.95,.49,-.82])
 box(-.91,1,-.69,.29,1.055,.69,light,paint)
 for(let s of [-1,1]){
 const Q=(c,...v)=>quad(c,...v.map(([x,y])=>[x,y,s*(.82-(y-.49)*.26)]))
 Q('#112535',[hatch,.49],[-.9,1.02],[.27,1.02],[.95,.49])
 Q(paint,[hatch,.49],[-.9,1.02],[-.78,1.02],[hatch+.28,.49])
 Q(paint,[.2,1.02],[.29,1.02],[.96,.49],[.84,.49])
 Q('#050e13',[-.39,.49],[-.39,1],[-.3,1],[-.3,.49])
 box(.63,.48,.8*s,.84,.59,1.01*s,paint,dark,paint)
 for(let x of coupe?[-.68]:[-.93,-.21])box(x,.36,.873*s,x+.16,.39,.883*s,'#191a23')
 box(2.16,.18,.44*s,2.18,.32,.81*s,'#dde4d6','#dee6dc','#fffbd3')
 box(-2.18,.2,.4*s,-2.16,.36,.85*s,'#ff553b','#ae2314','#f04329')
 box(-2.06,.45,.6*s,-1.96,coupe?.55:.81,.66*s,paint)
 for(let x of [-1.4,1.39]){
 const ring=(r,k,h)=>[x+r*Math.cos(k*Math.PI/12),-.12+r*Math.sin(k*Math.PI/12),s*h]
 for(let k=0;k<24;k++){
 quad('#101418',ring(.445,k,.67),ring(.445,k+1,.67),ring(.445,k+1,.94),ring(.445,k,.94))
 quad('#15191e',ring(.445,k,.94),ring(.445,k+1,.94),ring(.31,k+1,.951),ring(.31,k,.951))
 quad(coupe?'#ccc':'#d99c27',ring(.31,k,.952),ring(.31,k+1,.952),ring(.268,k+1,.955),ring(.268,k,.955))
 quad(k%3===0?(coupe?'#63666a':'#e4ac39'):'#1a2129',ring(.268,k,.956),ring(.268,k+1,.956),ring(.04,k+1,.96),ring(.04,k,.96))
 }}}
 let wh=coupe?.55:.81
 box(-2.19,wh,-.9,-1.86,wh+.06,.9,light,paint)
 box(2.16,.14,-.38,2.19,.33,.38,'#0f1b28')
 box(2.21,-.14,-.27,2.23,.025,.27,'#e6e5dc')
 if(!coupe)box(1.13,.45,-.29,1.54,.56,.29,paint,dark,'#0a1a2e')
 function draw(){
 ctx.clearRect(0,0,960,700);let sn=Math.sin(yaw),cs=Math.cos(yaw),si=Math.sin(pitch),co=Math.cos(pitch)
 function project([x,y,z]){y-=.19;let u=x*cs+z*sn,v=z*cs-x*sn,h=y*co-v*si,d=v*co+y*si,r=149*10/(10-d);return [480+u*r,355-h*r,d]}
 function fill(v,c,outline){ctx.beginPath();v.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(outline){ctx.strokeStyle=c;ctx.lineWidth=1;ctx.stroke()}}
 fill([[-2.25,-.58,-1],[-2.25,-.58,1],[2.25,-.58,1],[2.25,-.58,-1]].map(project),'#0007')
 faces.map(([c,v])=>{let pts=v.map(project);return [c,pts,pts.reduce((a,b)=>a+b[2],0)/v.length]}).sort((a,b)=>a[2]-b[2]).forEach(([c,v])=>fill(v,c,true))
 }
 function spin(){if(!canvas.isConnected)return;if(!drag)yaw+=.003;draw();frame=requestAnimationFrame(spin)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=true;start=[e.clientX,e.clientY,yaw,pitch];cancelAnimationFrame(frame)}
 canvas.onpointermove=e=>{if(!drag)return;yaw=start[2]+(e.clientX-start[0])*.014;pitch=Math.max(.08,Math.min(1,start[3]+(e.clientY-start[1])*.009));draw()}
 canvas.onlostpointercapture=()=>drag=false
 canvas.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();cancelAnimationFrame(frame);yaw+=e.key==='ArrowRight'?.2:-.2;draw()}}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)draw();else spin()
}
