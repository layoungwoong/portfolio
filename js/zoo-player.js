function mountZooPlayer(host) {
  const names = ['Forest', 'Arctic', 'Ocean', 'Savannah', 'City', 'Enchanted'];
  const path = i => 'images/zoo/' + names[i].toLowerCase();
  const number = i => String(i + 1).padStart(2, '0');
  const suffix = matchMedia('(max-width:768px)').matches ? '-mobile.mp4' : '.mp4';
  host.innerHTML = `
    <div class="zoo-stage"><video muted playsinline controls preload="auto"></video></div>
    <div class="zoo-caption" aria-live="polite"><span></span><strong></strong></div>
    <div class="zoo-strip" role="group" aria-label="Virtual Zoo">
      ${names.map((name,i)=>`<button type="button" aria-label="${number(i)} · ${name}">
        <img src="${path(i)}.jpg" alt=""><span>${name}</span>
      </button>`).join('')}
    </div>`;
  const player = host.querySelector('video');
  const stage = player.parentElement;
  let queued, activeURL;
  function clearQueue() {
    if (!queued) return;
    queued.controller.abort();
    if (queued.url) URL.revokeObjectURL(queued.url);
    queued = null;
  }
  const buttons = [...host.querySelectorAll('button')];
  const caption = host.querySelector('.zoo-caption');
  let index = -1, start, animation;
  function select(i) {
    if (index === i) return;
    index = (i + names.length) % names.length;
    buttons.forEach((button,n)=>{
      button.setAttribute('aria-pressed',String(n === index));
      button.style.setProperty('--played',0);
    });
    caption.firstElementChild.textContent = number(index) + ' / 06';
    caption.lastElementChild.textContent = names[index];
    player.setAttribute('aria-label','Virtual Zoo · ' + names[index]);
    player.poster = path(index) + '.jpg';
    stage.style.backgroundImage = 'url("' + player.poster + '")';
    if (activeURL) URL.revokeObjectURL(activeURL);
    const src = path(index) + suffix;
    activeURL = queued?.src === src ? queued.url : null;
    if (activeURL) queued.url = null;
    clearQueue();
    player.src = activeURL || src;
    player.play().catch(()=>{}); // Native controls remain available if autoplay is blocked.
  }
  player.onplaying = () => {
    // Cover the black leader with the selected still while the soundtrack starts.
    if (player.currentTime < 1.4) player.classList.add('zoo-leader');
    const upcoming = path((index + 1) % names.length) + suffix;
    if (queued || navigator.connection?.saveData) return;
    const item = queued = {src: upcoming, controller: new AbortController()};
    fetch(upcoming, {signal:item.controller.signal})
      .then(response => response.ok ? response.blob() : null)
      .then(blob => {
        if (blob && queued === item) item.url = URL.createObjectURL(blob);
      }).catch(()=>{}); // Fall back to the file URL on selection.
  };
  player.onloadeddata = () => {
    animation?.cancel();
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      animation = stage.animate([{filter:'blur(12px)',opacity:.35},{filter:'blur(0)',opacity:1}],{duration:450,easing:'ease-out'});
    }
  };
  player.onpause = () => player.classList.remove('zoo-leader');
  player.ontimeupdate = () => {
    if (player.currentTime >= 1.85) player.classList.remove('zoo-leader');
    if (player.duration) buttons[index].style.setProperty('--played',player.currentTime/player.duration);
  };
  player.onended = () => select(index + 1);
  buttons.forEach((button,i)=>button.onclick = () => select(i));
  player.ontouchstart = e => {
    const t=e.touches[0];
    start=e.touches.length===1 && t.clientY < player.getBoundingClientRect().bottom-45 ? t : null;
  };
  player.ontouchend = e => {
    if (!start) return;
    const t=e.changedTouches[0], dx=t.clientX-start.clientX, dy=t.clientY-start.clientY;
    start=null;
    if (Math.abs(dx)>Math.max(40,Math.abs(dy)*1.5)) select(index+(dx<0?1:-1));
  };
  select(0);
  return () => {
    player.onended=player.onplaying=player.onloadeddata=player.ontimeupdate=null;
    clearQueue();
    player.pause();
    player.removeAttribute('src');
    player.load();
    if (activeURL) URL.revokeObjectURL(activeURL);
  };
}
