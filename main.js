// Without GSAP (offline) or with reduced motion, the page is simply static.
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  // Wrap each character or word in a span so it can be animated on its own
  const split = (el, sep, cls) => {
    const parts = el.textContent.trim().split(sep);
    el.textContent = '';
    return parts.map((part, i) => {
      const span = document.createElement('span');
      span.className = cls;
      span.textContent = part;
      el.append(span, sep === ' ' && i < parts.length - 1 ? ' ' : '');
      return span;
    });
  };

  const mm = gsap.matchMedia();

  // Sideways scrolling gallery: large screens only
  mm.add('(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', () => {
    const work = document.querySelector('#work');
    const rail = work.querySelector('.rail');
    work.classList.add('horizontal');
    const distance = () => rail.scrollWidth - document.documentElement.clientWidth;
    const tween = gsap.to(rail, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: { trigger: '#work .pin', pin: true, scrub: 1, end: () => '+=' + distance(), invalidateOnRefresh: true }
    });
    // Keep keyboard users in sync: scroll to whichever card receives focus
    const onFocus = e => {
      const card = e.target.closest('.card');
      if (!card || !card.matches(':focus-visible')) return;
      work.querySelector('.pin').scrollLeft = 0;
      const st = tween.scrollTrigger;
      const progress = gsap.utils.clamp(0, 1, (card.offsetLeft - rail.firstElementChild.offsetLeft) / distance());
      window.scrollTo(0, st.start + progress * (st.end - st.start));
    };
    rail.addEventListener('focusin', onFocus);
    return () => { rail.removeEventListener('focusin', onFocus); work.classList.remove('horizontal'); };
  });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Hero entrance
    const chars = gsap.utils.toArray('h1 .line').flatMap(line => split(line, '', 'char'));
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from(chars, { yPercent: 110, duration: 1, stagger: 0.05 })
      .from('.disc', { scale: 0, duration: 1.1 }, 0.2)
      .from('.portrait img', { y: 90, opacity: 0, duration: 1.1 }, 0.35)
      .from('.intro', { y: 30, opacity: 0, duration: 0.8, stagger: 0.12 }, 0.45)
      .from('nav', { yPercent: -100, duration: 0.8 }, 0.5);

    gsap.to('.portrait', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    // Skill marquee, which speeds up while you scroll
    const loop = gsap.to('.track', { xPercent: -50, duration: 24, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      onUpdate: self => {
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 6);
        gsap.fromTo(loop, { timeScale: boost }, { timeScale: 1, duration: 0.8, overwrite: true });
      }
    });

    // About text lights up word by word
    gsap.from(split(document.querySelector('.statement'), ' ', 'word'), {
      opacity: 0.12, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.statement', start: 'top 80%', end: 'bottom 50%', scrub: true }
    });

    gsap.utils.toArray('.count').forEach(el => {
      gsap.from(el, { textContent: 0, snap: { textContent: el.dataset.to ? 0.1 : 1 }, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    // Fade up blocks as they enter the screen
    gsap.utils.toArray('.wrap h2, .skills article, .rows li, .timeline > li').forEach(el => {
      gsap.from(el, { y: 50, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    gsap.fromTo('.timeline', { '--fill': 0 }, { '--fill': 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 75%', end: 'bottom 60%', scrub: true } });
  });

  // Buttons lean toward the mouse
  mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.3 });
      });
      btn.addEventListener('pointerleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' }));
    });
  });
}
