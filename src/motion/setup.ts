// Global motion for Wilder Panamerica. Concept: the further you scroll, the wilder it gets.
// One driver (wildness 1 → 5, from the section under the viewport centre) feeds the corner meter;
// the hero pushes the camera through the word WILDER; chapters cut in like a trailer.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, onScroll, setLoaderFormat, setLoaderExit, setTransition, ease, prefersReducedMotion, isTouch } from '../engine';

gsap.registerPlugin(ScrollTrigger);

// ---------- wildness driver (meter) ----------
const meter = { shown: 1, target: 1 };
let sections: HTMLElement[] = [];
function readTarget() {
  const mid = innerHeight * 0.5;
  let w = parseFloat(document.documentElement.dataset.wild || '1') || 1;
  let show = false;
  for (const s of sections) {
    const r = s.getBoundingClientRect();
    if (r.top <= mid) w = parseFloat(s.dataset.wild || '1');
    if (s.hasAttribute('data-meter') && r.top <= mid && r.bottom >= mid) show = true;
  }
  meter.target = w;
  document.documentElement.classList.toggle('meter-on', show);
}
function paint(t: number) {
  const val = document.querySelector<HTMLElement>('[data-meter-val]');
  const bar = document.querySelector<HTMLElement>('[data-meter-bar]');
  const reduced = prefersReducedMotion();
  meter.shown += (meter.target - meter.shown) * (reduced ? 1 : 0.06);
  const breathe = reduced ? 0 : Math.sin(t * 1.3) * 0.04; // idle: the needle never quite rests
  const v = Math.min(5, Math.max(1, meter.shown + breathe));
  if (val) { const txt = v.toFixed(1); if (val.textContent !== txt) val.textContent = txt; }
  if (bar) bar.style.transform = `scaleX(${v / 5})`;
}

export function setupMotion() {
  // Loader: the word widens from 62% to 125% while fonts and the hero image load.
  setLoaderFormat((p) => {
    const w = document.querySelector<HTMLElement>('.loader__word');
    if (w) w.style.fontStretch = `${62 + (p / 100) * 63}%`;
    return String(Math.round(p)).padStart(3, '0');
  });
  setLoaderExit((root) =>
    gsap.timeline()
      .to(root.querySelectorAll('[data-loader-out]'), { yPercent: -120, autoAlpha: 0, duration: 0.7, ease: ease.inOut, stagger: 0.05 })
      .to(root, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: ease.inOut }, '-=0.35'));

  // Page transition: a hard cut to the word, set wide, then the next shot.
  setTransition({
    leave: (c) => {
      const panel = c.querySelector('.curtain__panel');
      const word = c.querySelector('.curtain__word');
      return gsap.timeline()
        .set(c, { autoAlpha: 1 })
        .to('main', { autoAlpha: 0, duration: 0.3, ease: ease.out }, 0)
        .fromTo(panel, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: ease.inOut })
        .fromTo(word, { fontStretch: '62%', autoAlpha: 0 }, { fontStretch: '125%', autoAlpha: 1, duration: 0.6, ease: ease.out }, 0.35);
    },
    enter: (c) => {
      const panel = c.querySelector('.curtain__panel');
      return gsap.timeline()
        .to(c.querySelector('.curtain__word'), { autoAlpha: 0, duration: 0.25 })
        .to(panel, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.85, ease: ease.inOut }, 0.05)
        .set(c, { autoAlpha: 0 });
    },
  });

  gsap.ticker.add((t) => paint(t));
  let sy = -1;
  gsap.ticker.add(() => { const y = window.scrollY; if (y !== sy) { sy = y; document.documentElement.classList.toggle('scrolled', y > 60); } });
  onScroll(() => readTarget());

  // Header steps aside on scroll down, returns on scroll up.
  let last = 0;
  onScroll(({ y }) => {
    if (Math.abs(y - last) < 4) return;
    document.documentElement.classList.toggle('frame-away', y > 200 && y > last);
    document.documentElement.classList.toggle('scrolled', y > 60);
    last = y;
  });

  onPage(() => {
    sections = [...document.querySelectorAll<HTMLElement>('main [data-wild]')];
    meter.target = meter.shown = parseFloat(document.documentElement.dataset.wild || '1') || 1;
    readTarget();
    document.documentElement.classList.remove('frame-away');

    // Menu (phones)
    const btn = document.querySelector<HTMLButtonElement>('[data-menu]');
    const menu = document.getElementById('menu');
    const close = () => { if (!btn || !menu) return; menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Menu'; };
    const toggle = () => {
      if (!btn || !menu) return;
      const open = menu.hidden;
      menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? 'Close' : 'Menu';
      if (open) gsap.from(menu.querySelectorAll('a'), { yPercent: 60, autoAlpha: 0, duration: 0.8, ease: ease.out, stagger: 0.05 });
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    btn?.addEventListener('click', toggle);
    menu?.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) close(); });
    addEventListener('keydown', key);

    const reduced = prefersReducedMotion();

    // HERO: push the camera through the I of WILDER
    const hero = document.querySelector<HTMLElement>('[data-hero]');
    const mask = document.querySelector<SVGSVGElement>('[data-hero-mask]');
    const word = document.querySelector<SVGTextElement>('[data-hero-word]');
    const himg = document.querySelector<HTMLElement>('[data-hero-img]');
    // phones: WILDER stacks as WIL / DER so the letters fill the first screen
    const stack = () => {
      if (!word) return;
      const a = word.querySelector('[data-w1]'), b = word.querySelector('[data-w2]');
      if (!a || !b) return;
      const two = innerWidth <= 640;
      if (two) { a.setAttribute('x', '50%'); a.setAttribute('dy', '-0.4em'); b.setAttribute('x', '50%'); b.setAttribute('dy', '0.8em'); }
      else { ['x', 'dy'].forEach((k) => { a.removeAttribute(k); b.removeAttribute(k); }); }
    };
    stack();
    addEventListener('resize', stack);
    if (hero && mask && word && himg && !reduced) {
      const origin = () => {
        try {
          const ext = word.getExtentOfChar(1); // the I: its stem becomes the whole screen
          const ctm = word.getScreenCTM(); const box = mask.getBoundingClientRect();
          if (!ctm) return;
          const x = (ext.x + ext.width / 2) * ctm.a + ctm.e - box.left;
          const y = (ext.y + ext.height * 0.55) * ctm.d + ctm.f - box.top;
          gsap.set(mask, { transformOrigin: `${x}px ${y}px` });
        } catch { /* font not ready */ }
      };
      origin();
      document.fonts.ready.then(origin);
      const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true, onRefresh: origin } });
      // the word opens up and dissolves into the footage before any letter edge gets big enough to read as a block
      tl.to(mask, { scale: 7, ease: 'power1.in', duration: 0.6 }, 0)
        .to(mask, { autoAlpha: 0, ease: 'power1.inOut', duration: 0.38 }, 0.12)
        .fromTo(himg, { scale: 1.18 }, { scale: 1, ease: 'none', duration: 1 }, 0)
        .to('[data-hero-copy]', { autoAlpha: 0, y: -40, duration: 0.25 }, 0)
        .to('[data-hero-hint]', { autoAlpha: 0, duration: 0.1 }, 0);
      // idle: the shot keeps drifting while you read
      gsap.to(himg, { xPercent: 1.2, yPercent: -0.8, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      // intro: the word settles in, the copy follows
      gsap.from(mask, { scale: 1.12, duration: 1.6, ease: ease.out, delay: 0.1 });
      gsap.from('[data-hero-copy] > *', { yPercent: 40, autoAlpha: 0, duration: 1.2, ease: ease.out, stagger: 0.08, delay: 0.35 });
    }

    // CHAPTERS: each shot cuts in from below and pushes in
    if (!reduced) {
      document.querySelectorAll<HTMLElement>('[data-ch]').forEach((ch, i) => {
        const frame = ch.querySelector('[data-ch-frame]');
        const img = ch.querySelector('[data-ch-img]');
        if (i > 0 && !matchMedia('(max-width: 900px)').matches) gsap.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { trigger: ch, start: 'top bottom', end: 'top top', scrub: true } });
        gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.from(ch.querySelectorAll('.ch__body > *'), { yPercent: 30, autoAlpha: 0, duration: 1.1, ease: ease.out, stagger: 0.06,
          scrollTrigger: { trigger: ch, start: 'top 35%', once: true } });
      });
      const th = document.querySelector('[data-th-img]');
      if (th) {
        gsap.fromTo(th, { scale: 1.15 }, { scale: 1, duration: 2.2, ease: ease.out });
        gsap.to(th, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: th.parentElement, start: 'top top', end: 'bottom top', scrub: true } });
      }
    }

    // INDEX: preview follows the pointer (fine pointers only)
    const preview = document.querySelector<HTMLElement>('.idx__preview');
    const pimg = preview?.querySelector<HTMLImageElement>('[data-preview-img]');
    let offIdx: (() => void) | undefined;
    if (preview && pimg && !isTouch() && !reduced) {
      const qx = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3.out' });
      const qy = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3.out' });
      const rows = [...document.querySelectorAll<HTMLAnchorElement>('.idx__row')];
      const move = (e: PointerEvent) => { qx(e.clientX + 24); qy(e.clientY - preview.offsetHeight / 2); };
      const enterRow = (e: Event) => {
        const src = (e.currentTarget as HTMLElement).dataset.preview;
        if (src && pimg.getAttribute('src') !== src) pimg.src = src;
        gsap.to(preview, { autoAlpha: 1, scale: 1, duration: 0.5, ease: ease.out });
      };
      const leaveRow = () => gsap.to(preview, { autoAlpha: 0, scale: 0.9, duration: 0.4, ease: ease.soft });
      addEventListener('pointermove', move, { passive: true });
      rows.forEach((r) => { r.addEventListener('pointerenter', enterRow); r.addEventListener('pointerleave', leaveRow); });
      offIdx = () => { removeEventListener('pointermove', move); };
    }

    // TRIP GRID: filter by country, sort; also accepts /trips#colombia
    const tg = document.querySelector<HTMLElement>('[data-tg]');
    if (tg) {
      const grid = tg.querySelector<HTMLElement>('[data-tg-grid]')!;
      const chips = [...tg.querySelectorAll<HTMLButtonElement>('[data-tg-filter]')];
      const sel = tg.querySelector<HTMLSelectElement>('[data-tg-sort]')!;
      const count = tg.querySelector<HTMLElement>('[data-tg-count]')!;
      const cards = [...grid.children] as HTMLElement[];
      let filter = 'all';
      const apply = (animate: boolean) => {
        const key = sel.value;
        const n = (el: HTMLElement, k: string) => parseFloat(el.dataset[k] || '0');
        const sorted = [...cards].sort((a, b) =>
          key === 'price' ? n(a, 'price') - n(b, 'price') : key === 'days' ? n(a, 'days') - n(b, 'days') || n(a, 'price') - n(b, 'price') : n(b, 'wild') - n(a, 'wild') || n(a, 'price') - n(b, 'price'));
        sorted.forEach((c) => grid.appendChild(c));
        let shown = 0;
        sorted.forEach((c) => { const on = filter === 'all' || c.dataset.country === filter; c.hidden = !on; if (on) shown++; });
        chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tgFilter === filter)));
        count.textContent = filter === 'all' ? `Showing all ${shown} trips` : `Showing ${shown} trip${shown === 1 ? '' : 's'} in ${filter}`;
        if (animate && !reduced) gsap.fromTo(sorted.filter((c) => !c.hidden), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: ease.out, stagger: 0.04, overwrite: true });
        ScrollTrigger.refresh();
      };
      chips.forEach((b) => b.addEventListener('click', () => { filter = b.dataset.tgFilter || 'all'; apply(true); }));
      sel.addEventListener('change', () => apply(true));
      const h = decodeURIComponent(location.hash.slice(1)).toLowerCase();
      const match = chips.find((b) => (b.dataset.tgFilter || '').toLowerCase() === h);
      if (match) { filter = match.dataset.tgFilter!; apply(false); }
    }

    return () => { removeEventListener('keydown', key); removeEventListener('resize', stack); offIdx?.(); };
  });
}
