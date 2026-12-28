(function(){
  const stage = document.getElementById('cassetteStage');
  const object = document.getElementById('cassetteObject');
  const viewer = document.getElementById('wm2Viewer');
  const clickSound = document.getElementById('cassetteClickSound');
  if(!stage || !viewer) return;

  const FPS = 30;
  const FRAME = {
    hoverStart: 175,
    hoverEnd: 208,
    clickStart: 209,
    clickEnd: 250
  };
  const TIME = Object.fromEntries(
    Object.entries(FRAME).map(([key, frame])=>[key, frame / FPS])
  );

  let proximity = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let currentTiltX = 0;
  let currentTiltY = 0;
  let targetPlayhead = TIME.hoverStart;
  let playhead = TIME.hoverStart;
  let modelReady = false;
  let renderFilm;

  // Keep the film treatment inside the transparent cassette canvas.
  function createFilmPass(THREE){
    const hdr = renderer.extensions.has('EXT_color_buffer_float');
    const target = new THREE.WebGLRenderTarget(1,1,{
      type:hdr ? THREE.HalfFloatType : THREE.UnsignedByteType,
      samples:Math.min(2,renderer.capabilities.maxSamples)
    });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const dimensions = new THREE.Vector2();
    const uniforms = {
      source:{value:target.texture}, texel:{value:new THREE.Vector2()}, tick:{value:0}, fringe:{value:0}, colorMix:{value:0}
    };
    const material = new THREE.ShaderMaterial({
      uniforms, depthTest:false, depthWrite:false, blending:THREE.NoBlending,
      vertexShader:`
        varying vec2 coord;
        void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
      `,
      fragmentShader:`
        uniform sampler2D source;
        uniform vec2 texel;
        uniform float tick, fringe, colorMix;
        varying vec2 coord;
        float filmLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
        float noiseAt(vec2 p){
          vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
          v+=dot(v,v.yzx+33.33);
          return fract((v.x+v.y)*v.z);
        }
        void main(){
          vec4 base=texture2D(source,coord);
          if(base.a<.001){gl_FragColor=vec4(0.);return;}
          // Keep the red cable in color before and during the reveal.
          if(base.r>base.g*1.15+.002){
            gl_FragColor=vec4(base.rgb/base.a,base.a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            gl_FragColor.rgb*=base.a;
            return;
          }
          float light=filmLuma(base.rgb/base.a);
          float glow=0.;
          for(int i=0;i<8;i++){
            float a=float(i)*2.39996;
            vec2 offset=vec2(cos(a),sin(a))*sqrt(float(i)+1.)*1.65;
            vec4 tap=texture2D(source,coord+offset*texel);
            glow+=smoothstep(.42,1.2,filmLuma(tap.rgb))*tap.a;
          }
          gl_FragColor=vec4(vec3(light*.53+.005*glow),base.a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          float gray=clamp((gl_FragColor.r-.47)*1.14+.47,0.,1.);
          vec2 px=gl_FragCoord.xy+tick*vec2(17.,43.);
          float grain=noiseAt(px)+noiseAt(px*.57+57.)-1.;
          gray+=grain*(.045+.15*gray*(1.-gray)*4.);
          // Restore chroma without changing film luminance or grain.
          vec3 original=sqrt(max(base.rgb/base.a,vec3(0.)));
          vec3 chroma=original-vec3(filmLuma(original));
          vec3 rgb=vec3(gray)+chroma*colorMix;
          if(fringe>0.){
            vec2 shift=(coord-.5)*texel*36.*fringe;
            float red=filmLuma(texture2D(source,coord+shift).rgb);
            float blue=filmLuma(texture2D(source,coord-shift).rgb);
            rgb+=vec3(1.,0.,-1.)*clamp(red-blue,-.22,.22)*fringe;
          }
          gl_FragColor=vec4(clamp(rgb,0.,1.)*base.a,base.a);
        }
      `
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);
    screen.frustumCulled=false;
    const flatCamera=new THREE.Camera();
    return ()=>{
      renderer.getDrawingBufferSize(dimensions);
      target.setSize(dimensions.x,dimensions.y);
      uniforms.texel.value.setScalar(renderer.getPixelRatio()).divide(dimensions);
      const t=transitioning ? Math.min(1,(performance.now()-colorStart)/400) : 0;
      uniforms.colorMix.value=t*t*(3-2*t);
      uniforms.fringe.value=transitioning && !reduced.matches
        ? Math.sin(Math.PI*Math.max(0,Math.min(1,(playhead-TIME.clickStart-.51)/.62))) : 0;
      uniforms.tick.value=reduced.matches ? 0 : Math.floor(performance.now()*.016)%1024;
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      renderer.render(screen,flatCamera);
    };
  }
  let colorStart = 0;
  let transitioning = false;
  let navigating = false;
  function enterPortfolio(){
    if(navigating) return;
    navigating=true;
    location.href=stage.href;
  }
  let mixer = null;
  let tiltGroup = null;
  let clock = null;
  let renderer = null;
  let camera = null;
  let scene = null;

  const clamp01 = value=>Math.min(1, Math.max(0, value));
  const smoothstep = value=>value * value * (3 - 2 * value);

  const dot = document.getElementById('cursorDot');
  function clearRipple(){ dot?.classList.remove('near-cassette'); }
  function updatePointer(event){
    if(transitioning) return;
    const rect = stage.getBoundingClientRect();
    const x = clamp01((event.clientX - rect.left) / rect.width);
    const y = clamp01((event.clientY - rect.top) / rect.height);
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy);
    const unit = Math.min(rect.width,rect.height);
    const near = Math.hypot(dx/(unit*.21), (dy+rect.height*.05)/(unit*.28)) < 1;
    dot?.classList.toggle('near-cassette',near && event.pointerType!=='touch');
    const innerRadius = Math.min(rect.width, rect.height) * .1;
    const outerRadius = Math.hypot(rect.width, rect.height) * .52;

    proximity = smoothstep(clamp01(1 - (distance - innerRadius) / (outerRadius - innerRadius)));
    targetPlayhead = TIME.hoverStart + (TIME.hoverEnd - TIME.hoverStart) * proximity;
    targetTiltX = (0.5 - y) * 12 * Math.PI / 180;
    targetTiltY = (x - 0.5) * 18 * Math.PI / 180;

    stage.style.setProperty('--pointer-x', `${x * 100}%`);
    stage.style.setProperty('--pointer-y', `${y * 100}%`);
    stage.style.setProperty('--proximity', proximity.toFixed(3));
  }

  function resetPointer(){
    clearRipple();
    if(transitioning) return;
    proximity = 0;
    targetPlayhead = TIME.hoverStart;
    targetTiltX = 0;
    targetTiltY = 0;
    stage.style.setProperty('--proximity', '0');
  }

  function render(){
    requestAnimationFrame(render);
    const delta = clock ? Math.min(clock.getDelta(), .05) : 1 / 60;

    if(transitioning){
      playhead = Math.min(TIME.clickEnd, playhead + delta);
      if(playhead >= TIME.clickEnd){
        enterPortfolio();
        return;
      }
    } else {
      const frameDamping = 1 - Math.exp(-9 * delta);
      playhead += (targetPlayhead - playhead) * frameDamping;
    }

    const tiltDamping = 1 - Math.exp(-7 * delta);
    currentTiltX += (targetTiltX - currentTiltX) * tiltDamping;
    currentTiltY += (targetTiltY - currentTiltY) * tiltDamping;
    if(object){
      object.style.transform = `rotateX(${currentTiltX * 180 / Math.PI}deg) rotateY(${currentTiltY * 180 / Math.PI}deg) scale(${1 + proximity * .025})`;
    }

    if(tiltGroup){
      tiltGroup.rotation.x = currentTiltX;
      tiltGroup.rotation.y = currentTiltY;
    }
    if(mixer) mixer.setTime(playhead);
    stage.dataset.currentFrame = (playhead * FPS).toFixed(2);
    stage.dataset.tilt = `${(currentTiltX * 180 / Math.PI).toFixed(2)},${(currentTiltY * 180 / Math.PI).toFixed(2)}`;
    if(modelReady) renderFilm();
  }

  async function initWebGLModel(){
    try {
      const [THREE, {GLTFLoader}, {DRACOLoader}] = await Promise.all([
        import('three'), import('three/addons/loaders/GLTFLoader.js'),
        import('three/addons/loaders/DRACOLoader.js')
      ]);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(32, 1, .01, 100);
      camera.position.set(0, 0, 5.4);

      renderer = new THREE.WebGLRenderer({alpha:true, antialias:true, powerPreference:'high-performance'});
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = .92;
      viewer.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xf6f8fa, 0x5b5b5b, 1.75));
      const key = new THREE.DirectionalLight(0xfff8ee, 2.35);
      key.position.set(3, 4, 5);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xe8edf0, 1.05);
      fill.position.set(-4, 1, 3);
      scene.add(fill);
      const rim = new THREE.DirectionalLight(0xffffff, 1.35);
      rim.position.set(-2, 3, -4);
      scene.add(rim);

      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/');
      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);
      const gltf = await new Promise((resolve, reject)=>{
        const model = matchMedia('(max-width: 768px), (pointer: coarse)').matches ? 'WM2-mobile.glb' : 'WM2.glb';
        gltfLoader.load('assets/' + model, resolve, undefined, reject);
      });

      const bodyMaterials = new Set([
        'BACK', 'FRONT BODY', 'FRONT BODY_BATTERY PART', 'FRONT BODY_BOTTOM'
      ]);
      const blackMaterials = new Set([
        'MATERIAL.009', 'BLACK PARTS_MAIN', 'BLACK PARTS_DATAIL'
      ]);
      const metalMaterials = new Set([
        'BUTTON DETAIL', 'SILVER', 'BASIC METAL.001', 'OPEN BUTTON', 'ALUMINIUM', 'WHEEL_FRONT'
      ]);
      const clearTextureChannels = material=>{
        material.map = null;
        material.normalMap = null;
        material.roughnessMap = null;
        material.metalnessMap = null;
        material.aoMap = null;
      };

      gltf.scene.traverse(node=>{
        if(!node.isMesh) return;
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach(material=>{
          if(!material) return;
          const name = (material.name || '').toUpperCase();

          if(bodyMaterials.has(name)){
            clearTextureChannels(material);
            material.color.set(0x86a9c2);
            material.metalness = .26;
            material.roughness = .4;
            material.clearcoat = .28;
            material.clearcoatRoughness = .34;
          } else if(blackMaterials.has(name)){
            clearTextureChannels(material);
            material.color.set(0x101416);
            material.metalness = .16;
            material.roughness = .48;
            material.clearcoat = .18;
            material.clearcoatRoughness = .42;
          } else if(metalMaterials.has(name)){
            clearTextureChannels(material);
            material.color.set(name === 'BUTTON DETAIL' ? 0x76838d : 0xb8c0c5);
            material.metalness = .82;
            material.roughness = .27;
            material.clearcoat = .12;
          } else if(name === 'BASIC METAL.004'){
            clearTextureChannels(material);
            material.color.set(0x17232d);
            material.metalness = .52;
            material.roughness = .3;
          } else if(name === 'COVER GLASS'){
            clearTextureChannels(material);
            material.color.set(0xe7f2f8);
            material.metalness = 0;
            material.roughness = .12;
            material.transmission = .72;
            material.thickness = .025;
            material.transparent = true;
            material.opacity = .34;
            material.depthWrite = false;
          } else if(name === 'STICKER.001'){
            material.normalMap = null;
            material.roughnessMap = null;
            material.metalnessMap = null;
            material.metalness = 0;
            material.roughness = .45;
          }
          if(name !== 'MATERIAL.003' && !bodyMaterials.has(name) && !metalMaterials.has(name) && !blackMaterials.has(name)){
            material.onBeforeCompile = shader => {
              shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',
                '#include <opaque_fragment>\n gl_FragColor.rgb = vec3(dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722)));');
            };
          }
          material.needsUpdate = true;
        });
      });

      tiltGroup = new THREE.Group();
      const fitGroup = new THREE.Group();
      tiltGroup.add(fitGroup);
      gltf.scene.rotation.y = Math.PI;
      fitGroup.add(gltf.scene);
      scene.add(tiltGroup);

      if(gltf.animations.length){
        mixer = new THREE.AnimationMixer(gltf.scene);
        gltf.animations.forEach(clip=>{
          const action = mixer.clipAction(clip);
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
          action.play();
        });
        mixer.setTime(TIME.hoverStart);
      }

      gltf.scene.updateWorldMatrix(true, true);
      const player = gltf.scene.getObjectByName('PLAYER') || gltf.scene;
      const box = new THREE.Box3().setFromObject(player);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDimension = Math.max(size.x, size.y, size.z);
      const fit = maxDimension > 0 && Number.isFinite(maxDimension) ? 1.25 / maxDimension : 1;
      fitGroup.scale.setScalar(fit);
      fitGroup.position.copy(center).multiplyScalar(-fit);
      fitGroup.position.y += .12;
      viewer.dataset.modelBounds = JSON.stringify({size:size.toArray(), center:center.toArray(), fit});

      const resize = ()=>{
        const rect = viewer.getBoundingClientRect();
        renderer.setSize(rect.width, rect.height, false);
        camera.aspect = rect.width / Math.max(rect.height, 1);
        camera.updateProjectionMatrix();
      };
      new ResizeObserver(resize).observe(viewer);
      resize();
      clock = new THREE.Clock();
      renderFilm = createFilmPass(THREE);
      renderFilm();
      modelReady = true;
      requestAnimationFrame(() => stage.classList.add('has-webgl-model'));
    } catch(error) {
      viewer.replaceChildren();
      const loader = document.querySelector('.tape-loader');
      loader.textContent = 'ENTER →';
      console.warn('WM2 GLB could not be loaded; showing the entry link.', error);
    }
  }

  window.addEventListener('blur',clearRipple);
  stage.addEventListener('pointermove', updatePointer);
  stage.addEventListener('pointerleave', resetPointer);
  stage.addEventListener('click', event=>{
    event.preventDefault();
    if(transitioning) return;
    clearRipple();
    colorStart = performance.now();
    transitioning = true;
    stage.classList.add('is-entering');
    const duration=modelReady ? TIME.clickEnd-TIME.clickStart : .9;
    document.body.style.setProperty('--entry-time',duration+'s');
    document.body.classList.add('entering-work');
    sessionStorage.setItem('portfolio:entry','1');
    window.dispatchEvent(new CustomEvent('grainient-enter'));
    targetTiltX = 0;
    targetTiltY = 0;
    playhead = TIME.clickStart;
    targetPlayhead = TIME.clickEnd;
    if(clickSound){
      clickSound.currentTime = 0;
      clickSound.volume = .72;
      clickSound.play().catch(()=>{});
    }

    if(!modelReady){
      window.setTimeout(enterPortfolio, 900);
    }
  });

  window.addEventListener('pageshow',event=>{
    if(!event.persisted) return;
    document.body.classList.remove('entering-work');
    stage.classList.remove('is-entering');
    navigating=false;
    transitioning=false;
    playhead=targetPlayhead=TIME.hoverStart;
  });
  initWebGLModel();
  render();
})();

// Follow the pointer across the full wordmark, including outside the cassette link.
(() => {
  const image = document.querySelector('.hero-wordmark');
  if (!image) return;
  const frame = image.parentElement;
  const enabled = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  let pending, x, y;
  function clearLens() {
    cancelAnimationFrame(pending);
    pending = 0;
    frame.style.removeProperty('--lens-x');
    frame.style.removeProperty('--lens-y');
  }
  window.addEventListener('pointermove', event => {
    if (!enabled.matches || event.pointerType === 'touch') return;
    x = event.clientX;
    y = event.clientY;
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      const rect = image.getBoundingClientRect();
      frame.style.setProperty('--lens-x', (x - rect.left) + 'px');
      frame.style.setProperty('--lens-y', (y - rect.top) + 'px');
    });
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', clearLens);
  window.addEventListener('blur', clearLens);
  enabled.addEventListener('change', clearLens);
})();
