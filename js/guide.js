/* ============================================================
 *  扉页翻卷  ——  两页滑动翻页
 *  滚轮 / 触摸 / 键盘 / 右侧页码，皆作整页翻动；
 *  CSS scroll-snap 作吸附保险，窄屏交还原生滚动。
 * ============================================================ */

(function () {
  'use strict';

  const scroller = document.getElementById('guideScroll');
  const pages = Array.prototype.slice.call(document.querySelectorAll('.page'));
  const dots = Array.prototype.slice.call(document.querySelectorAll('.page-dot'));
  const tip = document.getElementById('pageNavTip');
  const NAMES = ['封 面', '小 引'];
  const narrow = () => window.matchMedia('(max-width: 720px)').matches;

  let idx = 0;
  let locked = false;
  let lastWheel = 0;

  function sync() {
    dots.forEach((d, i) => {
      const on = i === idx;
      d.classList.toggle('active', on);
      if (on) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    pages.forEach((p, i) => p.classList.toggle('active', i === idx));
    if (tip) tip.textContent = NAMES[idx] || '';
  }

  function go(n) {
    n = Math.max(0, Math.min(pages.length - 1, n));
    idx = n;
    pages[n].scrollIntoView({ behavior: 'smooth', block: 'start' });
    sync();
  }

  /* 滚轮：宽屏整页翻动，带冷却；窄屏或页内容超高时交还原生滚动 */
  scroller.addEventListener('wheel', e => {
    if (narrow() || pages[idx].scrollHeight > scroller.clientHeight + 24) return;
    if (Math.abs(e.deltaY) < 8) return;
    e.preventDefault();
    const now = Date.now();
    if (locked || now - lastWheel < 620) return;
    lastWheel = now;
    locked = true;
    go(idx + (e.deltaY > 0 ? 1 : -1));
    window.setTimeout(() => { locked = false; }, 720);
  }, { passive: false });

  /* 触摸滑动 */
  let touchY = 0;
  scroller.addEventListener('touchstart', e => {
    touchY = e.touches[0].clientY;
  }, { passive: true });
  scroller.addEventListener('touchend', e => {
    const dy = touchY - e.changedTouches[0].clientY;
    if (Math.abs(dy) > 44) go(idx + (dy > 0 ? 1 : -1));
  }, { passive: true });

  /* 键盘 */
  document.addEventListener('keydown', e => {
    const t = e.target;
    if (t && /^(INPUT|TEXTAREA|BUTTON|SELECT)$/.test(t.tagName)) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault(); go(idx + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault(); go(idx - 1);
    } else if (e.key === 'Home') {
      e.preventDefault(); go(0);
    } else if (e.key === 'End') {
      e.preventDefault(); go(pages.length - 1);
    }
  });

  /* 页码点击 */
  dots.forEach(d => d.addEventListener('click', () => go(Number(d.dataset.page))));

  /* 原生滚动兜底：以「最靠近视口中线的页」判定当前页 */
  let raf = 0;
  scroller.addEventListener('scroll', () => {
    if (raf) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      const mid = scroller.clientHeight / 2;
      let best = 0, bestDist = Infinity;
      pages.forEach((p, i) => {
        const r = p.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      if (best !== idx) { idx = best; sync(); }
    });
  }, { passive: true });

  window.addEventListener('resize', () => go(idx));
  sync();
})();
