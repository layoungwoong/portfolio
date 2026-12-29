function mountZooPlayer(host) {
  const names = ['Forest', 'Arctic', 'Ocean', 'Savannah', 'City', 'Enchanted'];
  const path = i => 'images/zoo/' + names[i].toLowerCase();
  const number = i => String(i + 1).padStart(2, '0');
  const suffix = matchMedia('(max-width:768px)').matches ? '-mobile.mp4' : '.mp4';
  const icons = [
    'M12 2 5 11h3l-5 7h18l-5-7h3ZM12 18v4',
    'M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M4 14l4 1-1 4M20 10l-4-1 1-4',
    'M2 8q3-3 6 0t6 0 8 0M2 13q3-3 6 0t6 0 8 0M2 18q3-3 6 0t6 0 8 0',
    'M2 19h20M12 19v-6L7 9m5 5 6-6M5 11C0 11 2 6 6 6c2-5 9-5 11 0 6-1 7 5 2 5ZM7 21h10',
    'M2 21h20M4 21V9h5v12M9 21V4h7v17M16 21V11h4v10M12 8h1m-1 4h1m-1 4h1',
    'M10 3Q11 12 19 13 11 14 10 22 9 14 2 13 9 12 10 3ZM19 2v6m-3-3h6'
  ];
  host.innerHTML = `
    <div class="zoo-stage"><video muted playsinline controls preload="auto"></video></div>
    <div class="zoo-switch" role="group" aria-label="Virtual Zoo">
      ${names.map((name,i)=>`<button type="button" title="${name}" aria-label="${number(i)} · ${name}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg><span>${name}</span>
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
  let index = -1, start, animation;
  function select(i) {
    if (index === i) return;
    index = (i + names.length) % names.length;
    buttons.forEach((button,n)=>{
      button.setAttribute('aria-pressed',String(n === index));
    });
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
