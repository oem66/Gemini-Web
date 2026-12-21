// Orthographic sphere and ring intersections. One draw per visible world.
export const sourceVertex = `
    attribute vec2 aPos;
    uniform vec4 rect;
    uniform float box;
    varying vec2 uv;
    void main(){
      uv=aPos*box;
      gl_Position=vec4(rect.xy+aPos*rect.zw,0.,1.);
    }`;
export const sourceFragment = `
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
