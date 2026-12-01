/* Dans l'espace de Charlie : le double du carnet papier s'ouvre jour après jour (à minuit),
   la double page où l'on s'est arrêté est retenue, et seule la couverture choisie reste.
   engine.js appelle OSB.start / before / after (trois lignes ajoutées à la copie embarquée). */
window.OSB = (() => {
  const T = (() => { try { return window.top.TravelKids || null; } catch (e) { return null; } })();
  const SP = () => window.BOOK.SPREADS, N = () => SP().length;
  const day = ch => { const m = /^Jour (\d+)$/.exec(ch); return m ? +m[1] : ch === 'Fin' ? 13 : 0; };
  const ok = i => !T || T.dayOpen(day(SP()[i].ch));
  const skip = i => SP()[i].cover === 'COL'; // la collection sur l'étagère : un outil de l'atelier, pas une page du livre
  const KEY = 'livre-charlie-dp';
  let last = 0, hintT, half = 0, prevHalf = 0;
  const single = () => matchMedia('(orientation: portrait)').matches;   // portrait : une page à la fois ; paysage : la double page
  const blank = (el) => !el || el.classList.contains('blankpg');
  const hint = i => { let t = document.getElementById('xlh'); if (!t) { t = document.createElement('div'); t.id = 'xlh'; document.body.appendChild(t); }
    t.textContent = 'La suite arrive ' + ((T && T.doorText(day(SP()[i].ch))) || 'bientôt'); t.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => t.classList.remove('on'), 2200); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#sps [data-c]'); if (b && b.classList.contains('lk')) { e.stopPropagation(); hint(SP().findIndex(s => s.ch === b.dataset.c)); } }, true);
  return {
    start(cur, fromHash) {
      if (!fromHash) { try { cur = +localStorage.getItem(KEY) || 0; } catch (e) {} }
      if (cur >= N()) cur = 0;
      while (cur > 0 && (!ok(cur) || skip(cur))) cur--;
      last = cur; return cur;
    },
    before(cur) {
      if (skip(cur)) cur = cur >= last ? cur + 1 : cur - 1;
      if (cur < 0 || cur >= N()) cur = 0;
      if (!ok(cur)) { if (!(last === 0 && cur === N() - 1)) hint(cur); cur = last; }
      last = cur; try { localStorage.setItem(KEY, cur); } catch (e) {}
      return cur;
    },
    // Portrait : on tourne d'abord la page de gauche, puis celle de droite.
    half(d, S) {
      if (!single() || S.cover) return false;
      const h = window.BOOK.HTML, ok = i => h[i] && !h[i].blank;
      if (d > 0 && half === 0 && ok(S.b)) { prevHalf = half; half = 1; return true; }
      if (d < 0 && half === 1 && ok(S.a)) { prevHalf = half; half = 0; return true; }
      return false;
    },
    moved(d) { prevHalf = half; half = d > 0 ? 0 : 1; },
    restore() { half = prevHalf; },
    fit(h, st, S) {
      const one = single(), w = one ? 444 : (S.cover ? 915 : 888), top = 56;
      const W = st.clientWidth - 16, H = st.clientHeight - top - 12;
      const k = Math.max(.3, Math.min(W / w, H / 630, 2.4));
      h.style.transform = `scale(${k})`;
      h.style.marginTop = (top + Math.max(0, (H - 630 * k) / 2)) + 'px';
    },
    after(cur) {
      const S = SP()[cur], hold = document.getElementById('holder');
      const one = single(); hold.classList.toggle('single', one);
      const sp = hold.querySelector('.spread');
      if (one && sp) {
        const pgs = [...sp.querySelectorAll('.pg')]; let k = Math.min(half, pgs.length - 1);
        if (blank(pgs[k]) && pgs.length > 1) k = 1 - k;
        half = k; pgs.forEach((p, i) => { if (i !== k) p.remove(); }); sp.classList.add('one');
      }
      if (typeof fit === 'function') { fit(); if (typeof autofit === 'function') autofit(hold); }
      document.getElementById('where').textContent = S.cover ? 'Couverture' : S.ch;
      document.querySelectorAll('#sps [data-c]').forEach(b => { if (!ok(SP().findIndex(s => s.ch === b.dataset.c))) b.classList.add('lk'); });
    },
  };
})();
/* Glisser le doigt : page suivante / précédente. */
(() => { let x0 = null, y0 = 0;
  const st = () => document.getElementById('stage');
  document.addEventListener('pointerdown', e => { if (e.target.closest('#stage')) { x0 = e.clientX; y0 = e.clientY; } });
  document.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 1.6 * Math.abs(dy) && window.BOOK && BOOK.step) BOOK.step(dx < 0 ? 1 : -1); });
  let rt; let was = matchMedia('(orientation: portrait)').matches;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const now = matchMedia('(orientation: portrait)').matches; if (typeof render === 'function') { if (now !== was) { was = now; render(); } else if (typeof fit === 'function') fit(); } }, 120); });
})();
