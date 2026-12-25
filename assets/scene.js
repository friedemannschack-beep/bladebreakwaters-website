{
const host=document.getElementById('stage');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{if(!window.THREE)throw 0;
const T=THREE,BW=16,BD=7,L=1.8,S=-1.2,Y0=-5.6;
const r=new T.WebGLRenderer({antialias:true,alpha:true});
r.setPixelRatio(Math.min(devicePixelRatio,2));host.appendChild(r.domElement);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,300);
sc.add(new T.HemisphereLight(0xffffff,0xd8b98a,.85));
const sun=new T.DirectionalLight(0xffffff,.95);sun.position.set(8,14,10);sc.add(sun);
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const sandH=(x,z)=>S+.05*Math.sin(x*3.1+Math.sin(z*1.3)*1.2)+.13*Math.sin(x*.45+z*.8)+.08*Math.cos(z*.9-x*.3);
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const grain=tex(256,256,(g,w,h)=>{g.fillStyle='#e8cb96';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=rnd();g.fillStyle=v<.5?'rgba(150,110,50,.22)':'rgba(255,250,235,.4)';g.fillRect(rnd()*w,rnd()*h,1.6,1.6)}});
grain.repeat.set(6,3);
const strata=tex(512,256,(g,w,h)=>{const cols=['#e9cf9d','#dcbc82','#e3c690','#cfa96b','#d8b67b','#c39a5c','#b88d52'];let y=0,i=0;while(y<h){const hh=24+rnd()*40;g.fillStyle=cols[i++%cols.length];g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.03+i)*4);g.lineTo(w,h);g.lineTo(0,h);g.fill();y+=hh}for(let k=0;k<3500;k++){g.fillStyle=rnd()<.5?'rgba(90,60,20,.25)':'rgba(255,255,240,.35)';g.fillRect(rnd()*w,rnd()*h,2,2)}});
// sand top
const st=new T.PlaneGeometry(BW,BD,160,70);st.rotateX(-Math.PI/2);
{const p=st.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,sandH(p.getX(i),p.getZ(i)));st.computeVertexNormals()}
sc.add(new T.Mesh(st,new T.MeshStandardMaterial({map:grain,roughness:1,color:0xffffff})));
const sideGeo=(len,seg,edge)=>{const g=new T.PlaneGeometry(len,1,seg,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),top=p.getY(i)>0;const [x,z]=edge(u);p.setXYZ(i,x,top?sandH(x,z):Y0,z)}g.computeVertexNormals();return g};
const sMat=new T.MeshStandardMaterial({map:strata,roughness:1});
sc.add(new T.Mesh(sideGeo(BW,160,u=>[u,BD/2]),sMat));
sc.add(new T.Mesh(sideGeo(BD,70,u=>[BW/2,-u]),sMat));
sc.add(new T.Mesh(sideGeo(BW,160,u=>[-u,-BD/2]),sMat));
sc.add(new T.Mesh(sideGeo(BD,70,u=>[-BW/2,u]),sMat));
// ground shadow
const sh=new T.Mesh(new T.PlaneGeometry(BW*1.7,BD*2.6),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(256,256,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);gr.addColorStop(0,'rgba(10,40,70,.38)');gr.addColorStop(1,'rgba(10,40,70,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)})}));
sh.rotation.x=-Math.PI/2;sh.position.y=Y0-.02;sc.add(sh);
// blades
const bladeGeo=len=>{const N=36,M=64,pos=[],idx=[];for(let j=0;j<=M;j++){const q=j/M,f=sm(.86,1,q);let ch=q<.78?.14+1.26*Math.pow(q/.78,.85):1.4-.9*sm(.78,1,q);let th=Math.max(.06,ch*(.2+.8*f));const tw=(1-q)*.55;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,c=Math.cos(a);let x=ch*.5*c-ch*.12*(1-f),z=th*.5*Math.sin(a)*(1+.3*c*(1-f));pos.push(x*Math.cos(tw)-z*Math.sin(tw),q*len,x*Math.sin(tw)+z*Math.cos(tw))}}
for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N,c=a+N,d=b+N;idx.push(a,b,c,b,d,c)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g};
const bMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.38,metalness:.03,side:T.DoubleSide});
const ringMat=new T.MeshStandardMaterial({color:0xc7d2d8,roughness:.5,metalness:.4});
const capMat=new T.MeshBasicMaterial({color:0x0d2b3a});
const blades=[];
for(const [z,off,n] of [[-1.3,0,7],[1.3,1,6]])for(let k=0;k<n;k++){const len=8.3+rnd()*.6,x=-6+off+k*2+(rnd()-.5)*.25,base=-4.6-rnd()*.3;const g=new T.Group();
g.add(new T.Mesh(bladeGeo(len),bMat));const ring=new T.Mesh(new T.TorusGeometry(.27,.04,8,32),ringMat);ring.rotation.x=Math.PI/2;ring.position.y=len;g.add(ring);
const cap=new T.Mesh(new T.CircleGeometry(.25,32),capMat);cap.rotation.x=-Math.PI/2;cap.position.y=len-.03;g.add(cap);
g.position.set(x,base,z);g.rotation.y=-.25+(rnd()-.5)*.3;sc.add(g);blades.push(g)}
// water
const U={uT:{value:0}};
const WV=`uniform float uT;float wv(vec2 p){float a=mix(.3,1.,smoothstep(-2.2,1.8,p.y));return a*(.26*sin(p.y*1.15+uT*1.5)+.07*sin(p.x*.9+p.y*.5+uT*1.1))+.035*sin(p.x*1.7-p.y*2.1+uT*2.4);}`;
const surf=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT},
vertexShader:WV+`varying vec3 vW;varying vec3 vN;varying float vH;void main(){vec3 p=position;float h=wv(p.xz),hx=wv(p.xz+vec2(.05,0.)),hz=wv(p.xz+vec2(0.,.05));p.y+=h;vN=normalize(vec3(-(hx-h)/.05,1.,-(hz-h)/.05));vH=h;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`varying vec3 vW;varying vec3 vN;varying float vH;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW),l=normalize(vec3(.4,1.,.55));float fr=pow(1.-max(dot(n,v),0.),3.);vec3 c=mix(vec3(.2,.62,.78),vec3(.06,.3,.5),.45-n.x*.8);c=mix(c,vec3(.82,.93,.98),fr*.75);c+=pow(max(dot(reflect(-l,n),v),0.),70.)*.9;c=mix(c,vec3(.96,.99,1.),smoothstep(.17,.3,vH)*.8);gl_FragColor=vec4(c,.86);}`});
const sg=new T.PlaneGeometry(BW,BD,180,80);sg.rotateX(-Math.PI/2);sg.translate(0,L,0);sc.add(new T.Mesh(sg,surf));
const wallMat=a=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.uT,uA:{value:a}},
vertexShader:WV+`varying float vY;varying float vE;varying vec3 vW;void main(){vec3 p=position;float k=step(${L.toFixed(2)}-.001,p.y);p.y+=wv(p.xz)*k;vE=k;vY=p.y;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform float uT;uniform float uA;varying float vY;varying float vE;varying vec3 vW;void main(){float t=clamp((vY-(${S.toFixed(2)}))/(${(L-S).toFixed(2)}),0.,1.2);vec3 c=mix(vec3(.04,.2,.36),vec3(.3,.7,.84),t);float cs=pow(abs(sin(vW.x*1.7+vW.z*1.7+sin(vY*2.6+uT*.9)*1.1+uT*.5)),14.)*.22*t;c+=cs;c=mix(c,vec3(.88,.97,1.),smoothstep(.8,1.,vE)*smoothstep(.96,1.04,t)*.7);gl_FragColor=vec4(c,(.5+.4*(1.-t))*uA);}`});
const wSide=(len,seg,edge,a)=>{const g=new T.PlaneGeometry(len,1,seg,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const top=p.getY(i)>0,[x,z]=edge(p.getX(i));p.setXYZ(i,x,top?L:sandH(x,z),z)}return new T.Mesh(g,wallMat(a))};
sc.add(wSide(BW,180,u=>[u,BD/2+.003],1),wSide(BD,80,u=>[BW/2+.003,-u],1),wSide(BW,180,u=>[-u,-BD/2],.55),wSide(BD,80,u=>[-BW/2,u],.55));
// caustics on the seabed
const cm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:U.uT},vertexShader:`varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,.02,0.),1.);}`,
fragmentShader:`uniform float uT;varying vec2 vP;void main(){vec2 p=vP*1.6;float c=0.;for(int i=0;i<3;i++){p+=vec2(sin(p.y*1.3+uT*.7),cos(p.x*1.1-uT*.6))*.45;c+=pow(abs(sin(p.x)*sin(p.y)),6.);}gl_FragColor=vec4(vec3(.55,.85,.95)*c*.28,1.);}`});
sc.add(new T.Mesh(st,cm));
// fish
const fish=new T.InstancedMesh(new T.SphereGeometry(.1,10,6).scale(2.4,.85,.6),new T.MeshStandardMaterial({color:0xffc35a,roughness:.5}),22);sc.add(fish);
const school=[...Array(22)].map(()=>({cx:-5+rnd()*10,cz:(rnd()-.5)*3,y:-.6+rnd()*1.6,r:.6+rnd()*1.2,s:(.3+rnd()*.4)*(rnd()<.5?-1:1),p:rnd()*6.3}));
const dm=new T.Object3D();
// camera + interaction
let W=1,H=1,R=26,lk=.4,az=.55,el=.33,dragX=0,dragY=0,tx=0,ty=0;
const fit=()=>{W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;r.setSize(W,H,false);const a=W/H;cam.aspect=a;const wide=a>1.25&&W>760;const hf=Math.atan(Math.tan(15*Math.PI/180)*a*(wide?.72:1));R=Math.max(27,11.6/Math.tan(hf));lk=wide?.4:0;if(wide)cam.setViewOffset(W,H,-W*.19,0,W,H);else cam.clearViewOffset();cam.updateProjectionMatrix();if(reduce||!run)frame(2.5)};
const frame=t=>{U.uT.value=t;const a=az+tx+(reduce?0:Math.sin(t*.07)*.12),e=el+ty;cam.position.set(Math.sin(a)*Math.cos(e)*R,Math.sin(e)*R+.6,Math.cos(a)*Math.cos(e)*R);cam.lookAt(0,lk,0);
school.forEach((f,i)=>{const q=f.p+t*f.s;dm.position.set(f.cx+Math.cos(q)*f.r,f.y+Math.sin(q*2)*.12,f.cz+Math.sin(q)*f.r*.6);dm.rotation.set(0,Math.atan2(-Math.cos(q)*.6*f.s,-Math.sin(q)*f.s),0);dm.updateMatrix();fish.setMatrixAt(i,dm.matrix)});fish.instanceMatrix.needsUpdate=true;r.render(sc,cam)};
let run=!reduce,vis=true,t0=performance.now();
const loop=now=>{if(run&&vis)frame((now-t0)/1000);requestAnimationFrame(loop)};
const ro=new ResizeObserver(fit);ro.observe(host);
const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting});io.observe(host);
let down=null;
host.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,tx,ty];host.setPointerCapture(e.pointerId)});
host.addEventListener('pointermove',e=>{if(!down)return;tx=Math.max(-.7,Math.min(.6,down[2]-(e.clientX-down[0])*.004));ty=Math.max(-.2,Math.min(.35,down[3]+(e.clientY-down[1])*.003));if(!run)frame(2.5)});
const up=()=>down=null;host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);
host.style.touchAction='pan-y';host.style.cursor='grab';
fit();frame(0);requestAnimationFrame(loop);
}catch(e){host.style.display='none';console.warn('3D scene unavailable',e)}
}
