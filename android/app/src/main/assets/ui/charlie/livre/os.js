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
  let last = 0, hintT;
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
    after(cur) {
      const S = SP()[cur];
      document.getElementById('where').textContent = S.cover ? 'Couverture' : S.ch;
      document.querySelectorAll('#sps [data-c]').forEach(b => { if (!ok(SP().findIndex(s => s.ch === b.dataset.c))) b.classList.add('lk'); });
    },
  };
})();
