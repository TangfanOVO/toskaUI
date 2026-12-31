/* ================= 悬浮卡片：悬停或聚焦名字时预览，点击可留住名片，再点收起 ================= */
(() => {
  const wrap = $('#hovWrap'), link = $('#hovLink'), card = $('#hovCard'), cv = setup(wrap.querySelector('.hovfx')), M = makeSmoke();
  const center = () => { const r = link.getBoundingClientRect(), c = cv.cv.getBoundingClientRect(); return [r.left - c.left + r.width / 2, r.bottom - c.top + 12 + 71]; };
  const bl = makeBloom({ w: 270, h: 142, r: 16, n: 120, M, el: card, center, base: '' });
  const hint = card.querySelector('.hvstat'), prompt = hint.textContent;
  let openT = 0, closeT = 0, pinned = false;
  function cancel() { clearTimeout(openT); clearTimeout(closeT); }
  function pin(on) {
    cancel();
    pinned = on;
    link.setAttribute('aria-pressed', String(on));
    hint.textContent = on ? '再点一次名字，收起名片' : prompt;
    if (on) bl.show(); else bl.hide();
  }
  function wantOpen(e) {
    if (e.pointerType === 'touch') return;
    cancel();
    if (!bl.open) openT = setTimeout(bl.show, reduced ? 0 : 450);
  }
  function wantClose() {
    cancel();
    if (!pinned && !link.matches(':focus-visible')) closeT = setTimeout(bl.hide, reduced ? 0 : 260);
  }
  link.addEventListener('pointerenter', wantOpen);
  link.addEventListener('pointerleave', wantClose);
  link.addEventListener('focus', wantOpen);
  link.addEventListener('blur', () => pin(false));
  link.addEventListener('click', () => pin(!pinned));
  card.addEventListener('pointerenter', cancel);
  card.addEventListener('pointerleave', wantClose);
  document.addEventListener('pointerdown', e => { if (!wrap.contains(e.target)) pin(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') pin(false); });
  comps.push({
    step(dt) { bl.step(dt); smokeStep(M, dt); },
    draw() { if (!clear(cv)) return; smokeDraw(M, cv.ctx, cv.k); bl.draw(cv.ctx, cv.k); },
  });
})();
