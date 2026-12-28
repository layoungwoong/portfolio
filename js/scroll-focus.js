(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const selector = [
    '.project-video-hero-copy > *', '.about-classic-hero-copy .page-title',
    '#about .page-desc', '#about .about-three-grid .section-title',
    '.channel-note p', '#career .page-title', '#career .page-desc',
    '.project-inline-detail .project-dialog-title', '#projectDialogTitle'
  ].join(',');
  const groups = new Map();
  const segmenter = window.Intl?.Segmenter && new Intl.Segmenter(undefined, {granularity:'grapheme'});
  let frame, start = performance.now() + 550;
  const clamp = n => Math.max(0, Math.min(1, n));

  function split(el) {
    const runs = [], letters = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (walker.currentNode.data.trim()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const run = document.createElement('span');
      run.dataset.focusRun = '';
      run.dataset.noTranslate = '';
      run.setAttribute('aria-hidden','true');
      const chars = segmenter ? Array.from(segmenter.segment(node.data), s => s.segment) : Array.from(node.data);
      for (const char of chars) {
        if (/\s/.test(char)) { run.append(char); continue; }
        const glyph = document.createElement('span');
        glyph.textContent = char;
        run.append(glyph);
        letters.push(glyph);
      }
      runs.push({node, run});
    }
    if (!letters.length) return;
    const label = el.getAttribute('aria-label');
    if (!label) el.setAttribute('aria-label', el.textContent.trim());
    for (const {node, run} of runs) node.replaceWith(run);
    groups.set(el, {runs, letters, label, hero:!!el.closest('.project-video-hero'), last:[]});
  }

  // Restore the actual text nodes so the translation dictionary keeps its originals.
  function reset() {
    for (const [el, {runs, label}] of groups) {
      for (const {run, node} of runs) run.replaceWith(node);
      if (!label) el.removeAttribute('aria-label');
    }
    groups.clear();
  }
  function scan() {
    if (motion.matches) return;
    for (const [el, group] of groups) {
      if (!el.isConnected || !group.runs.every(r => el.contains(r.run))) {
        if (!group.label) el.removeAttribute('aria-label');
        groups.delete(el);
      }
    }
    document.querySelectorAll(selector).forEach(el => {
      if (!groups.has(el) && !el.closest('[hidden]')) split(el);
    });
    schedule();
  }
  function schedule() {
    if (!frame && groups.size) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    const h = innerHeight;
    const boxes = Array.from(groups, ([el, group]) => [el, group, el.getBoundingClientRect()]);
    for (const [el, {letters, hero, last}, box] of boxes) {
      if (el.matches('.about-greeting .page-title') && !motion.matches) {
        const portrait = el.previousElementSibling;
        // Match the end of the heading's letter reveal. Re-arm below the viewport.
        if (box.top >= h || !portrait.classList.contains('is-shown')) {
          const ready = box.top <= h * .72;
          portrait.classList.toggle('is-waiting', !ready);
          portrait.classList.toggle('is-shown', ready);
        }
      }
      if (!box.height || box.bottom < 0 || box.top > h) continue;
      const entry = hero ? (el.tagName === 'P' ? clamp((now - start - 1080)/800) : 1)
        : clamp((h * .97 - box.top) / (h * .25));
      const exit = hero ? clamp((scrollY - 12) / Math.max(1, scrollY + box.top - 12)) : 0;
      if (hero && entry < 1) schedule();
      letters.forEach((glyph, i) => {
        const offset = i / letters.length * .62;
        const focus = clamp((entry - offset)/.38) * (1 - clamp((exit - offset)/.38));
        const blur = Math.round((1 - focus)*60);
        if (last[i] === blur) return;
        last[i] = blur;
        glyph.style.filter = blur ? 'blur(' + blur/10 + 'px)' : '';
        glyph.style.opacity = blur ? String(1 - blur/(hero ? 60 : 68)) : '';
      });
    }
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('portfolio:beforelanguagechange', reset);
  addEventListener('portfolio:languagechange', () => { start = performance.now() - 1900; scan(); });
  motion.addEventListener('change', () => { reset(); scan(); });
  const observer = new MutationObserver(() => requestAnimationFrame(scan));
  for (const el of document.querySelectorAll('#about,#career,#selectedWorkGrid')) {
    observer.observe(el, {childList:true, subtree:true});
  }
  document.fonts.ready.then(schedule);
  scan();
})();
