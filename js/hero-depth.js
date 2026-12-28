(() => {
  const copy = document.querySelector('.project-video-hero-copy');
  const title = copy.querySelector('h1');
  const host = document.querySelector('.depth-window');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  document.body.append(host);
  host.append(canvas);

  // Project camera rays into a gridded room and through the glyph volume.
  const fragment = `#version 300 es
  precision highp float;
  uniform sampler2D ink;
  uniform vec2 size,tilt;
  uniform float phase,seconds;
  uniform vec4 glyphs[20];
  out vec4 pixel;
  mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
  float hash(vec2 p){return fract(sin(dot(p,vec2(37.7,91.1)))*15731.51);}
  // Stable lane IDs keep missing segments in place as the camera moves.
  float lane(vec2 p,float layer){
    float key=floor(p.x+.5);
    float seed=hash(vec2(key,layer));
    float dist=abs(fract(p.x+.5)-.5)/max(fwidth(p.x),.0001);
    float span=p.y*.36+seed*8.;
    float a=hash(vec2(floor(span),seed));
    float b=hash(vec2(floor(span)+1.,seed));
    float section=mix(a,b,smoothstep(.15,.85,fract(span)));
    float sweep=.5+.5*sin(.84*p.y+seed*32.+seconds*.55);
    return (1.-smoothstep(.02,.88,dist))*smoothstep(.16,.9,section)
      *(.08+.92*seed)*(.18+.82*sweep);
  }
  float grid(vec2 p,float layer){
    return lane(p,layer)+lane(p.yx,layer+17.);
  }
  float glints(vec2 g,float layer){
    // Each point travels along one grid lane at its own speed.
    vec2 id=vec2(floor(g.y+.5),layer);
    float seed=hash(id+7.);
    float speed=(.32+seed*.78)*sign(seed-.5);
    vec2 q=vec2(fract(g.x/9.+seed+seconds*speed/9.+.5)*9.-4.5,fract(g.y+.5)-.5);
    float pulse=.5+.5*sin(seconds*(1.8+seed*2.)+seed*48.);
    float glow=length(q);
    return smoothstep(.49,.96,pulse)*(.99*exp(-glow*100.)+.28*exp(-glow*18.)+.1*exp(-abs(q.y)*170.-abs(q.x)*10.));
  }
  float inkAt(vec2 cell,vec2 st){
    if(any(lessThan(st,vec2(.003)))||any(greaterThan(st,vec2(.997))))return 0.;
    return textureLod(ink,(cell+st)*.2,0.).a;
  }
  void main(){
    vec2 uv=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/size;
    vec2 dims=size/max(size.x,size.y);
    vec2 p=(uv-.5)*dims;
    float pulse=4.*phase*(1.-phase);
    float r=length(p);
    float angle=atan(p.y,p.x+.000001);
    float streak=hash(vec2(floor(angle*168.),1.));
    float rip=sin(angle*7.+phase*5.)*.027+sin(angle*27.-phase*6.)*.012+(streak-.5)*.032;
    float wave=r+rip*pulse-mix(-.14,length(dims)*.5+.16,phase);
    float mask=1.-smoothstep(-.085,.085,wave);
    float rim=exp(-abs(wave)*35.);
    vec2 axis=p/max(r,.001);
    float tear=sign(p.y+.022*sin(p.x*34.));
    p.x+=tear*pulse*(.028+.055*rim);
    p*=1.+pulse*(.7*r*r-.2)+rim*.35;
    p-=axis*streak*(rim*.085+pulse*.022);
    // The camera pans along the text and pitches toward the next depth plane.
    vec3 eye=vec3(.67*tilt.x*phase,.13*tilt.y*phase,1.);
    vec3 ray=vec3(p,-1.);
    ray.xz=turn(-.32*tilt.x*phase)*ray.xz;
    ray.yz=turn(.38*tilt.y*phase)*ray.yz;
    vec3 safe=sign(ray+1e-7)*max(abs(ray),vec3(.00001));
    vec3 walls=(sign(safe)*vec3(1.42,1.06,1.6)-eye)/safe;
    float t=min(walls.x,min(walls.y,walls.z));
    vec3 point=eye+t*ray;
    vec2 plane=t==walls.x?point.yz:(t==walls.y?point.xz:point.xy);
    float grey=.003+grid(plane*6.,21.)*.3;
    // Stacked grid sections and glints extend beyond the title.
    for(int k=0;k<6;k++){
      float d=(.5+float(k)*.38)/max(.08,-ray.z);
      vec2 g=(eye.xy+ray.xy*d)*5.;
      float line=grid(g,float(k)+1.);
      float stars=glints(g,float(k))+glints(g.yx,float(k)+13.);
      grey+=(line*.17+stars)*step(d,t)*phase;
    }
    grey+=.052*streak*smoothstep(.2,.65,r);
    vec2 back=eye.xy-ray.xy*1.45/min(ray.z,-.01);
    vec2 textUV=(back-vec2(0.,.34))/vec2(1.28*dims.x,.115)+.5;
    if(all(greaterThan(textUV,vec2(0)))&&all(lessThan(textUV,vec2(1))))
      grey+=textureLod(ink,vec2(textUV.x,.8+textUV.y*.095),0.).a*.52;
    vec3 prism=vec3(0);
    float nearest=5.;
    for(int i=0;i<20;i++){
      vec4 glyph=glyphs[i];
      float expand=1.+.115*phase;
      glyph.xy*=expand;
      glyph.w*=expand;
      float distanceToFace=(1.-glyph.z*phase)/max(.05,-ray.z);
      if(distanceToFace>nearest)continue;
      vec2 at=(eye.xy+ray.xy*distanceToFace-glyph.xy)/glyph.w+.5;
      vec2 drift=ray.xy*(.095*phase/max(.1,-ray.z))/glyph.w;
      if(any(greaterThan(abs(at-.5),vec2(.5)+abs(drift)))) continue;
      vec2 cell=vec2(i%5,i/5);
      vec2 px=vec2(1.2/(max(size.x,size.y)*glyph.w));
      float face=inkAt(cell,at);
      float surface=0.;
      float depth=0.;
      for(int j=0;j<=18;j++){
        float z=float(j)/18.;
        float sampleInk=inkAt(cell,at+drift*z);
        if(sampleInk>.24){surface=sampleInk;depth=z;break;}
      }
      vec2 q=at+drift*depth;
      float edge=abs(inkAt(cell,q+vec2(px.x,0))-inkAt(cell,q-vec2(px.x,0)))+
                 abs(inkAt(cell,q+vec2(0,px.y))-inkAt(cell,q-vec2(0,px.y)));
      vec2 split=axis*(.007+.024*r)*pulse/glyph.w;
      vec3 rgb=vec3(inkAt(cell,at+split),face,inkAt(cell,at-split));
      prism=max(prism,abs(rgb-face)*pulse);
      if(surface<.1 && edge<.1)continue;
      nearest=distanceToFace;
      float border=depth==0.?.78:.035;
      // Trace the front contour even when the ray also intersects a side.
      vec2 normal=vec2(drift.y,-drift.x)/max(length(drift),.001)*px;
      float silhouette=abs(inkAt(cell,q+normal)-inkAt(cell,q-normal));
      float lip=abs(inkAt(cell,at+vec2(px.x,0))-inkAt(cell,at-vec2(px.x,0)))+
                abs(inkAt(cell,at+vec2(0,px.y))-inkAt(cell,at-vec2(0,px.y)));
      grey=.003+min(1.,edge)*border*.72;
      if(depth>0.) grey+=.022+.23*pow(silhouette,6.)+.52*min(1.,lip);
      if(depth>.94)grey+=.19;
    }
    float flash=pow(pulse,3.)*(.23+.77*rim);
    vec3 dispersion=.5+.5*cos(37.*wave+vec3(0.,2.1,4.2));
    vec3 col=vec3(grey)+prism*.9+flash*(.38+dispersion*(.18+.34*streak));
    pixel=vec4(col,mask);
  }`;
  let gl, program, locations, pointer, frame=0, last=0, phase=0, dx=0, dy=0;
  let figures, figureTime, figureView;
  function initialize(){
    gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false});
    if(!gl || gl.isContextLost()) return false;
    program=gl.createProgram();
    function attach(type,source,target=program){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(target,shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,`#version 300 es
      void main(){
        vec2 pt=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
        gl_Position=vec4(pt*2.-1.,0.,1.);
      }`);
    attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
      console.warn(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      program=null;
      return false;
    }
    // A separate line pass projects small wire shapes using the same camera.
    figures=gl.createProgram();
    attach(gl.VERTEX_SHADER,`#version 300 es
      uniform vec4 view;
      uniform float seconds;
      out vec3 tint;
      mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      void main(){
        int id=gl_InstanceID;
        float n=float(id);
        int edge=gl_VertexID/2;
        float endPt=float(gl_VertexID%2);
        float tick=seconds/(.95+.13*mod(n,9.))+n*2.7;
        float event=floor(tick);
        float u=clamp(fract(tick)*3.6,0.,1.);
        float ease=1.-exp(-6.*u)*cos(8.*u);
        float stepTime=event+ease;
        vec3 local;
        if(id%3==1){
          float angle=6.283185*(float(edge)+endPt)/24.;
          local=vec3(cos(angle),sin(angle),0.);
        }else{
          vec3 v=vec3(endPt*2.-1.,float(edge%2)*2.-1.,float((edge/2)%2)*2.-1.);
          local=edge<4?v:(edge<8?v.yxz:v.yzx);
        }
        local.xy=rot(n+.12*seconds)*local.xy;
        local.xz=rot(stepTime*1.570796+n)*local.xz;
        local.yz=rot(.35*sin(seconds*.7+n)+.52)*local.yz;
        vec3 pos=vec3((mod(n,2.)-.5)*(.64+.17*mod(n,5.)),.59*sin(n*4.83+.48),-.14-.16*mod(n,6.));
        pos+=.056*mix(sin(vec3(1.,2.,3.)*event+n),sin(vec3(1.,2.,3.)*(event+1.)+n),ease);
        pos+=local*(.013+.006*mod(n,3.));
        pos-=vec3(.67*view.x,.13*view.y,1.);
        pos.yz=rot(-.38*view.y)*pos.yz;
        pos.xz=rot(.32*view.x)*pos.xz;
        gl_Position=vec4(pos.xy*vec2(2.,-2.)/view.zw,0.,-pos.z);
        tint=(id%3==0?vec3(1.,.43,.54):id%3==1?vec3(.52,.76,1.):vec3(.81,.96,.35));
        tint*=.72;
        if(id%3!=1 && edge>=12)gl_Position=vec4(2.,2.,2.,1.);
      }`,figures);
    attach(gl.FRAGMENT_SHADER,`#version 300 es
      precision mediump float;
      in vec3 tint;
      out vec4 pixel;
      void main(){pixel=vec4(tint,1.);}
    `,figures);
    gl.linkProgram(figures);
    if(!gl.getProgramParameter(figures,gl.LINK_STATUS)){
      console.warn(gl.getProgramInfoLog(figures));
      gl.deleteProgram(figures);
      figures=null;
    }else{
      figureTime=gl.getUniformLocation(figures,'seconds');
      figureView=gl.getUniformLocation(figures,'view');
    }
    gl.useProgram(program);
    locations={};
    for(const key of ['size','glyphs[0]','tilt','phase','seconds']) locations[key]=gl.getUniformLocation(program,key);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    return true;
  }

  // Rasterize the actual loaded Lexend face only when entering the scene.
  function prepare(){
    if(!program && !initialize()) return false;
    const w=innerWidth,h=innerHeight;
    const scale=Math.min(devicePixelRatio,1.35,Math.sqrt(900000/(w*h)));
    canvas.width=Math.round(w*scale);
    canvas.height=Math.round(h*scale);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(locations.size,canvas.width,canvas.height);
    const atlas=document.createElement('canvas');
    atlas.width=atlas.height=1280;
    const ctx=atlas.getContext('2d');
    const style=getComputedStyle(title);
    ctx.font=style.fontWeight+' 177px '+style.fontFamily;
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    const layout=[];
    const words=title.getAttribute('aria-label').split(' ');
    const mobile=matchMedia("(max-width:700px)").matches;
    const lines=mobile?words:[words.slice(0,-1).join(' '),words.at(-1)];
    const unit=Math.min(w/h,1);
    let i=0;
    for(const [row,word] of lines.entries()){
      const advance=Array.from(word,ch=>ctx.measureText(ch).width-9);
      let x=-advance.reduce((a,b)=>a+b,0)/2;
      for(const [index,ch] of Array.from(word).entries()){
        if(ch!==' '){
          ctx.fillText(ch,(i%5+.5)*256,(Math.floor(i/5)+.46)*256);
          const z=.09+.29*(.5+.5*Math.sin(i*8.13+1.1));
          const spacing=unit*(1-z)/(mobile?840:1275);
          layout.push((x+advance[index]/2)*spacing,(row-(lines.length-1)/2)*202*spacing,z,256*spacing);
          i++;
        }
        x+=advance[index];
      }
    }
    gl.uniform4fv(locations['glyphs[0]'],layout);
    ctx.font='300 27px Lexend, "Pretendard Variable", sans-serif';
    ctx.fillStyle='#fff';
    ctx.fillText(copy.querySelector('p').textContent,640,1085,1180);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
    return true;
  }
  function stop(){
    cancelAnimationFrame(frame);
    host.classList.remove('is-active');
    pointer=null;
    frame=last=phase=progress=pan=pitch=0;
  }
  let progress=0, pan=0, pitch=0, leavingFrom=0;
  function draw(now){
    const dt=last?Math.min(80,now-last):16;
    last=now;
    const entering=pointer?.drag;
    progress=Math.min(1,Math.max(0,progress+dt/(entering?700:-600)));
    if(!progress){stop();return;}
    phase=entering ? (progress<.5?4*progress**3:1-4*(1-progress)**3)
      : leavingFrom*progress*progress;
    pan+=(dx-pan)*(1-Math.exp(-dt/95));
    pitch+=(dy-pitch)*(1-Math.exp(-dt/95));
    gl.useProgram(program);
    gl.uniform1f(locations.seconds,now*.001);
    gl.uniform1f(locations.phase,phase);
    gl.uniform2f(locations.tilt,pan,pitch);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(figures && phase>.94){
      gl.useProgram(figures);
      const span=Math.max(canvas.width,canvas.height);
      gl.uniform4f(figureView,pan*phase,pitch*phase,canvas.width/span,canvas.height/span);
      gl.uniform1f(figureTime,now*.001);
      gl.drawArraysInstanced(gl.LINES,0,48,16);
    }
    host.classList.add('is-active');
    frame=requestAnimationFrame(draw);
  }
  function release(){
    if(!pointer) return;
    if(pointer.drag){leavingFrom=phase;progress=1;}
    pointer=null;
    if(progress&&!frame){last=0;frame=requestAnimationFrame(draw);}
  }
  copy.addEventListener('pointerdown',e=>{
    if(reduced.matches || !e.isPrimary || e.button!==0) return;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
    copy.setPointerCapture(e.pointerId);
  });
  copy.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId) return;
    const x=e.clientX-pointer.x,y=e.clientY-pointer.y;
    if(!pointer.drag){
      if(Math.hypot(x,y)<6 || (e.pointerType==='touch' && Math.abs(y)>Math.abs(x))) return;
      if(!prepare()){stop();return;}
      progress=phase<.5?Math.cbrt(phase/4):1-Math.cbrt((1-phase)/4);
      pointer.drag=true;
    }
    dx=e.clientX/innerWidth*2-1;
    dy=e.clientY/innerHeight*2-1;
    if(!frame) frame=requestAnimationFrame(draw);
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    copy.addEventListener(event,release);
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();program=null;stop();});
  window.addEventListener('blur',stop);
  window.addEventListener('resize',stop);
  reduced.addEventListener('change',stop);
})();
