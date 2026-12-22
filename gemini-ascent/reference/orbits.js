'use strict';
// Orthographic sphere and ring intersections. Each visible world is a single draw.
window.orbits=(()=>{
  const layer=$('#planetStage'),stars=$('#stars');
  const data=[
    // texture, radius, spin-axis inclination, longitude, atmosphere, light incidence
    ['earth',1.02,.28,.535,[.2,.52,1.0],.36],
    ['mars',.94,-.23,.47,[1,.31,.09],.25],
    ['jupiter',1.08,-.14,.724,[1,.57,.32],.41],
    ['saturn',.59,.34,.56,[1,.74,.43],.47],
    ['uranus',.91,1.24,.55,[.26,.93,1],.19],
    ['neptune',1,-.46,.48,[.1,.35,1],.37],
    ['pluto',.81,.42,.56,[.65,.65,.9],.23]
  ];
  let seed=4322453;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  const createCanvas=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el};

  let textures={},loading={};
  function prepare(i){
    if(i<0||i>6||textures[i]||loading[i])return;
    loading[i]=true;
    const img=new Image(),gpu=!!gl;
    img.alt='';img.decoding='async';
    img.onload=()=>{
      if(gpu!==!!gl)return;
      textures[i]=img;
      if(!gpu){img.hidden=true;layer.append(img)}
      dirty=true;wake();
    };
    img.src='assets/'+(gpu?'':'gl-')+data[i][0]+'.webp';
  }
  const canvas=createCanvas(2,2);
  const sourceVertex=`
    attribute vec2 aPos;
    uniform vec4 rect;
    uniform float box;
    varying vec2 uv;
    void main(){
      uv=aPos*box;
      gl_Position=vec4(rect.xy+aPos*rect.zw,0.,1.);
    }`;
  const sourceFragment=`
    precision highp float;
    varying vec2 uv;
    uniform sampler2D albedo;
    uniform float longitude;
    uniform vec2 axis;
    uniform vec3 air;
    uniform float incidence;
    uniform float blend;
    uniform float ring;
    uniform float edge;
    uniform float earth;
    
    vec4 ringColor(vec2 pos,vec3 light){
      float tilt=ring>1.5?.17:.30;
      float z=-pos.y*sqrt(1.-tilt*tilt)/tilt;
      float r=length(vec2(pos.x,pos.y/tilt));
      vec3 loc=vec3(uv,z);
      float timeToSphere=dot(-loc,light);
      float lit=timeToSphere>0.?smoothstep(.94,1.02,length(loc+light*timeToSphere)):1.;
      float line=sin(145.*r)+.52*sin(419.*r)+.54*sin(700.*r);
      float density=.15+.35*smoothstep(1.32,1.61,r)+.29*smoothstep(1.68,1.72,r);
      density+=.1*sin(37.*r)+.055*line;
      density*=smoothstep(1.19,1.43,r)*(1.-smoothstep(2.24,2.28,r));
      density*=1.-.96*(smoothstep(1.904,1.92,r)-smoothstep(1.992,2.003,r));
      density*=1.-.71*(smoothstep(2.127,2.14,r)-smoothstep(2.142,2.15,r));
      vec3 c=vec3(1.,.87,.69)*(.82+.15*sin(r*9.)+.06*line);
      if(ring>1.5){
        density=(1.-smoothstep(.0,.015,abs(r-1.56)))*.31+(1.-smoothstep(.0,.012,abs(r-1.65)))*.18;
        c=vec3(.49,.87,1.);
      }
      return vec4(c*(.12+.88*lit),clamp(density,0.,1.));
    }
    void main(){
      vec3 light=normalize(vec3(-.81,.54,incidence));
      mat2 rotation=mat2(axis.x,-axis.y,axis.y,axis.x);
      vec2 p=rotation*uv;
      float r=length(p);
      vec4 belt=vec4(0.);
      if(ring>0.5)belt=ringColor(p,light);
      float sunlight=max(0.,dot(light.xy,uv)/max(.001,r));
      float atmosphere=.095*exp(-max(0.,r-1.)*9.)+.33*exp(-max(0.,r-1.)*49.);
      float alpha=atmosphere*(.1+sunlight);
      vec3 color=air*alpha;
      if(r<=1.+edge){
        float z=sqrt(max(0.,1.-r*r));
        vec3 normal=vec3(uv,z);
        float tilt=ring>1.5?.17:(ring>.5?.30:.115);
        vec2 latlong=vec2(atan(p.x,z*sqrt(1.-tilt*tilt)-p.y*tilt)*.15915494+longitude,.5-asin(clamp(p.y*sqrt(1.-tilt*tilt)+z*tilt,-1.,1.))*.31830989);
        latlong.x=fract(latlong.x);
        vec3 base=texture2D(albedo,latlong).rgb;
        float sun=dot(normal,light);
        float diffuse=pow(max(0.,sun*.97+.035),.68);
        float rim=pow(1.-z,3.)*(.065+.96*sunlight);
        vec3 surface=base*(.042+1.19*diffuse)+vec3(.004,.009,.021);
        if(earth>.5){
          surface+=vec3(.05,.2,.46)*(.25+.53*diffuse)*pow(1.-z,1.15);
          surface+=vec3(.74,.85,1.)*pow(max(0.,dot(reflect(-light,normal),vec3(0.,0.,1.))),11.)*.22;
        }
        if(ring>.5&&ring<1.5){
          vec3 rn=vec3(-axis.y*.95394,axis.x*.95394,.30);
          float d=-dot(rn,normal)/dot(rn,light);
          float s=length(normal+d*light);
          if(d>0.)surface*=1.-.42*smoothstep(1.27,1.6,s)*(1.-smoothstep(2.15,2.38,s));
        }
        surface+=air*rim+vec3(.96,.94,.88)*pow(1.-z,9.)*sunlight*.8;
        float a=1.-smoothstep(1.-edge,1.+edge,r);
        color=mix(color,surface,a);alpha=mix(alpha,1.,a);
      }
      if(ring>.5&&(r>=1.||p.y<0.)){
        color=mix(color,belt.rgb,belt.a);alpha=alpha+(1.-alpha)*belt.a;
      }
      gl_FragColor=vec4(color,alpha)*blend;
    }`;
  let gl,prog,uniforms={},samplers={},dirty=true,items=[],activated=false,baseDPR=1;
  function startGL(){
    try{
      gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});
      if(!gl)return;
      prog=gl.createProgram();
      for(const [type,source] of [[gl.VERTEX_SHADER,sourceVertex],[gl.FRAGMENT_SHADER,sourceFragment]]){
        const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
        if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
        gl.attachShader(prog,sh);
      }
      gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      for(const name of ['rect','box','longitude','axis','air','incidence','blend','ring','edge','earth'])uniforms[name]=gl.getUniformLocation(prog,name);
      const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const attr=gl.getAttribLocation(prog,'aPos');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      canvas.style.width='100%';canvas.style.height='100%';layer.appendChild(canvas);
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;canvas.remove();textures={};loading={};items.forEach(o=>prepare(o.i));dirty=true;wake()});
    }catch(error){console.warn('Using static worlds',error);gl=null}
  }
  function drawGL(clock){
    gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    for(const {i,x,y,r,opacity,drift} of items){
      if(!textures[i])continue;
      if(!samplers[i]){
        samplers[i]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,samplers[i]);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,textures[i]);
      }
      gl.bindTexture(gl.TEXTURE_2D,samplers[i]);
      const [, ,inclination,lon,atmosphere,incidence]=data[i];
      const box=i===3?2.37:i===4?1.78:1.5;
      gl.uniform4f(uniforms.rect,x/W*2-1,1-y/H*2,2*box*r/W,2*box*r/H);
      gl.uniform1f(uniforms.box,box);
      gl.uniform1f(uniforms.longitude,lon+drift+.093*Math.sin(clock*.000049+i*.12));
      gl.uniform2f(uniforms.axis,Math.cos(inclination),Math.sin(inclination));
      gl.uniform3fv(uniforms.air,atmosphere);
      gl.uniform1f(uniforms.incidence,incidence);
      gl.uniform1f(uniforms.blend,opacity);gl.uniform1f(uniforms.earth,i===0?1:0);
      gl.uniform1f(uniforms.ring,i===3?1:i===4?2:0);gl.uniform1f(uniforms.edge,.82/(r*baseDPR));
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }
  }

  // Use stills rendered by the same shader on devices without WebGL.
  // Draw only the current and incoming world, with compositor-only movement.
  function drawStills(){
    for(const [id,img] of Object.entries(textures)){
      const item=items.find(o=>o.i===+id);
      if(!item){img.hidden=true;continue}
      const {x,y,r,opacity,i}=item;
      img.hidden=false;
      const radius=r*(i===3?2.37:i===4?1.78:1.5);
      img.style.opacity=opacity;
      img.style.transform='translate3d('+(x-radius)+'px,'+(y-radius)+'px,0) scale('+(radius/768)+')';
    }
  }
  function resize(){
    if(!activated)return;
    baseDPR=Math.min(devicePixelRatio||1,2,2320/W,1550/H);
    canvas.width=W*baseDPR;canvas.height=H*baseDPR;
    const dpr=Math.min(devicePixelRatio||1,1.7);
    stars.width=W*dpr*1.16;stars.height=H*dpr*1.25;
    stars.style.width='116%';stars.style.height='125%';stars.style.left='-8%';stars.style.top='-12.5%';
    const c=stars.getContext('2d');c.scale(dpr,dpr);seed=85423;
    for(let i=0;i<W*H/940;i++){
      const x=W*1.16*rnd(),y=H*1.25*rnd(),s=.25+Math.pow(rnd(),10)*1.08;
      c.fillStyle='rgba(201,220,255,'+(.18+rnd()*.68)+')';
      c.beginPath();c.arc(x,y,s,0,2*Math.PI);c.fill();
      if(i%51===0){
        const g=c.createRadialGradient(x,y,0,x,y,s*9);
        g.addColorStop(0,'#c6dcff66');g.addColorStop(1,'#92b2ff00');
        c.fillStyle=g;c.fillRect(x-s*9,y-s*9,18*s,18*s);
      }
    }
    dirty=true;
  }
  function activate(){
    if(activated)return;
    activated=true;startGL();resize();
  }
  function position(p,px,py,mobile,reduce){
    activate();dirty=true;
    stars.style.transform='translate3d('+(-px*14)+'px,'+((p-8.5)*H*.021-py*10)+'px,0)';
    const base=mobile?Math.min(.275*W,.133*H):Math.min(.208*W,.299*H);
    const cx=(mobile?.5:.72)*W+px*18,cy=(mobile?(H<740?.687:.672):.463)*H+py*17;
    items=[];
    for(let i=0;i<=6;i++){
      const delta=p-(i+6);
      if(Math.abs(delta)>1)continue;
      prepare(i);
      const entry=i===0&&delta<0;
      const a=smooth(clamp((Math.abs(delta)-.17)/.75));
      let x=cx+(delta>0?1:-1)*a*W*.16,y=cy+Math.sign(delta)*a*H*.76;
      let r=base*data[i][1]*(1-.78*a),opacity=1-smooth(clamp((a-.48)/.47));
      if(entry){
        const z=smooth(clamp(-delta));
        x=mix(cx,W*.68,z);y=mix(cy,H*1.52,z);r=mix(base,H*1.17,z);
        opacity=smooth(clamp((1-z)*3.5));
      }
      if(opacity>.001)items.push({i,x,y,r,opacity,drift:reduce?0:delta*.068+px*.035});
    }
  }
  function render(clock,reduce){
    if(!dirty&&(reduce||!gl))return;
    dirty=false;
    if(gl)drawGL(reduce?0:clock);else drawStills();
  }
  // Queue textures away from the first paint. No offscreen animation.
  let queue=[0,1,2,6,3,4,5];
  function loadOne(){
    activate();prepare(queue.shift());if(queue.length)setTimeout(loadOne,350);
  }
  setTimeout(loadOne,900);
  if(progress>5){position(progress,px,py,portrait,reduced);wake()}
  return {resize,position,render};
})();
