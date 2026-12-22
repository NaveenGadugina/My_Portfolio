(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const select = selector => [...document.querySelectorAll(selector)];
  const active = new Map();
  const targets = new Map();
  const effects = {
    rise: 'translateY(24px)',
    slide: 'translateX(-22px)',
    sweep: 'translateX(22px)',
    focus: 'scale(.94)',
    unfold: 'perspective(900px) rotateX(9deg) translateY(18px)',
    pop: 'translateY(10px) scale(.88)',
    tilt: 'translateY(18px) rotate(-1.6deg) scale(.97)'
  };

  // Keep content visible until the browser actually starts an entrance.
  function group(selector, effect) {
    for (const el of select(selector)) {
      if (el.parentElement.closest('[data-entrance]')) continue;
      const index = [...el.parentElement.children].indexOf(el);
      const type = effect === 'alternate' ? (index % 2 ? 'sweep' : 'slide') : effect;
      el.dataset.entrance = type;
      targets.set(el, {type, delay: (index % 4) * 55});
    }
  }
  group('.art, .hero-art, .hero-pic, .feature-photo, .gallery-frame, .guest-gallery img, .fall .hero .card', 'focus');
  group('.credential, .arm .step', 'tilt');
  group('#projects article, .arm .demo, .campus .diagram', 'unfold');
  group('.card, .about > *, #contact .grid > *, .publication', 'alternate');
  group('.stat, .node, .skills > *, .tags span, .stack .pill, .mini span, .social > *, .hero-actions > *, .actions > *', 'pop');
  group('main .eyebrow, main .pill, main h1, main h2, .fall .hero h1', 'slide');
  group('.intro > p, .hero-layout p, .hero > div > p, main header p, main header .button, section > p, .section-head p, .arm-copy > p, .gallery-nav, .thumbs, footer > *', 'rise');

  if ('IntersectionObserver' in window && Element.prototype.animate) {
    const loops = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        target.classList.toggle('motion-paused', !isIntersecting);
      }
    });
    select('.orbit, .hero-art, .hero-pic').forEach(el => loops.observe(el));

    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (reduced.matches || target.matches(':focus-within')) continue;
        const {type, delay} = targets.get(target);
        const animation = target.animate([
          {opacity: 0.15, transform: effects[type]},
          {opacity: 1, transform: 'none'}
        ], {
          duration: type === 'pop' ? 410 : 560,
          easing: 'cubic-bezier(.2,.75,.25,1)', delay, fill: 'backwards'
        });
        active.set(target, animation);
        animation.oncancel = animation.onfinish = () => active.delete(target);
      }
    }, {rootMargin:'0px 0px 12px 0px'});
    for (const el of targets.keys()) observer.observe(el);
    document.addEventListener('focusin', e => {
      active.get(e.target.closest('[data-entrance]'))?.cancel();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) active.forEach(animation => animation.cancel());
    });

    const top = document.createElement('button');
    top.className = 'return-top';
    top.type = 'button';
    top.setAttribute('aria-label', 'Back to top');
    top.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12l7-7 7 7M12 5v15"/></svg>';
    top.hidden = true;
    document.body.append(top);
    const start = document.querySelector('#home, .hero, main > header');
    new IntersectionObserver(([entry]) => {
      top.hidden = entry.isIntersecting || entry.boundingClientRect.top >= 0;
    }).observe(start);
    top.onclick = () => {
      document.querySelector('header a, nav a')?.focus({preventScroll:true});
      window.scrollTo({top:0, behavior:reduced.matches ? 'instant' : 'smooth'});
    };
  }

  const media = select('.arm main img:not(.thumb), .fall main svg, .campus .hero-art svg');
  if (!media.length || !window.HTMLDialogElement) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'media-viewer';
  dialog.innerHTML = '<button type="button" aria-label="Close preview">&times;</button><div></div>';
  document.body.append(dialog);
  const stage = dialog.querySelector('div');
  dialog.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => stage.replaceChildren());
  for (const item of media) {
    const label = item.alt || item.getAttribute('aria-label');
    item.setAttribute('role','button');
    item.setAttribute('aria-label','Enlarge ' + label);
    item.setAttribute('aria-haspopup','dialog');
    item.setAttribute('tabindex','0');
    item.classList.add('expandable');
    function open() {
      const copy = item.cloneNode(true);
      for (const attr of ['id','class','style','role','tabindex','aria-haspopup','aria-label','loading']) copy.removeAttribute(attr);
      dialog.setAttribute('aria-label', label);
      stage.replaceChildren(copy);
      dialog.showModal();
    }
    item.addEventListener('click', open);
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  }
})();
