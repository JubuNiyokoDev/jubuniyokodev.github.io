// Couche « marque » posée sur Tumble Togs : couleurs, nom, bons à gagner. Tout vient de window.MARQUE.
(function () {
  'use strict';
  const M = window.MARQUE, C = M.couleurs, $ = (h) => { const e = document.createElement('div'); e.innerHTML = h; return e.firstElementChild; };
  const css = document.createElement('style');
  css.textContent = `
  #bon{position:fixed;inset:0;display:none;overflow:auto;padding:16px;box-sizing:border-box;background:${C.fonce}cc;font:600 17px/1.4 ui-rounded,"Nunito","Trebuchet MS",system-ui,sans-serif;color:${C.fonce};touch-action:auto;user-select:none}
  #bon.vu{display:flex}
  #bon section{margin:auto;flex:none;width:min(100%,370px);background:#fff;border-radius:26px;overflow:hidden;animation:p .35s cubic-bezier(.2,1.3,.5,1)}
  @keyframes p{from{transform:translateY(30px) scale(.94);opacity:0}}
  @media (prefers-reduced-motion:reduce){#bon section{animation:none}}
  #bon header{background:${C.vif};color:#fff;padding:18px 22px 20px;font-size:15px}
  #bon header b{display:block;font-size:26px;letter-spacing:.04em;line-height:1.1}
  #bon main{padding:14px 22px 18px;text-align:center;border-top:4px dashed ${C.mur};position:relative}
  #bon main:before,#bon main:after{content:"";position:absolute;top:-14px;width:24px;height:24px;border-radius:50%;background:${C.fonce}}
  #bon main:before{left:-13px}#bon main:after{right:-13px}
  #bon h2{margin:0;font-size:50px;line-height:1.05;color:${C.fonce};font-weight:800}
  #bon p{margin:4px 0 0}
  #bon code{display:inline-block;margin:12px 0 2px;padding:9px 16px;white-space:nowrap;border-radius:12px;background:${C.accent};color:${C.fonce};font:800 min(24px,6.2vw)/1.2 ui-monospace,monospace;letter-spacing:.08em}
  #bon button{display:block;width:100%;min-height:50px;margin-top:10px;border:0;border-radius:16px;font:inherit;font-weight:800;cursor:pointer;background:${C.vif};color:#fff}
  #bon .d{font-size:14px}
  #bon.use code{text-decoration:line-through;opacity:.55}
  #bon button.u{background:${C.accent};color:${C.fonce}}
  #bon button[hidden]{display:none}
  #bon button.b{background:${C.mur};color:${C.fonce}}
  #bon button:focus-visible{outline:4px solid ${C.accent};outline-offset:2px}
  #bon small{display:block;margin-top:14px;font-size:13px;font-weight:600;color:${C.fonce}}`;
  document.head.appendChild(css);
  const box = $(`<div id="bon" role="dialog" aria-modal="true" aria-label="Ton bon"><section><header><span></span><b></b></header><main><h2></h2><p class="o"></p><code></code><p class="c"></p><p class="d"></p><p class="d ou"></p><button class="u"></button><button class="a"></button><button class="b">Envoyer à un ami</button><small>Démonstration : bon d’exemple, sans valeur.</small></main></section></div>`);
  document.body.appendChild(box);
  const q = (s) => box.querySelector(s); let suite = null;
  q('header span').textContent = M.sorte; q('header b').textContent = M.nom;
  q('.a').onclick = () => { box.classList.remove('vu'); const f = suite; suite = null; if (f) f(); };
  // Un bon par palier et par téléphone : code propre à ce joueur, date limite, et « utilisé » une seule fois.
  const CLE = 'demo_bons_' + M.id; let bons = {}, vu = 0, sur = false;
  try { bons = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {}
  const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(bons)); } catch (e) {} };
  const jour = (ms) => new Date(ms).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const colle = (s) => s.replace(/ (?=[%!?:])/g, '\u00a0');
  function bonDe(k) {
    if (!bons[k]) {
      const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c = '';
      for (let i = 0; i < 4; i++) c += L[Math.floor(Math.random() * L.length)];
      bons[k] = { c: M.code + k + '-' + c, fin: Date.now() + (M.jours || 30) * 864e5, pris: 0 }; garde();
    }
    return bons[k];
  }
  function message(n) { const p = palier(n); return p ? M.message.replace('{bon}', p[1]) : M.phrase; }
  function etat() {
    const b = bonDe(vu), mort = !b.pris && Date.now() > b.fin;
    box.classList.toggle('use', !!b.pris || mort); q('code').textContent = b.c;
    q('.c').textContent = b.pris ? 'Bon utilisé le ' + jour(b.pris) + '.' : mort ? 'Ce bon est expiré.' : 'Montre cet écran au comptoir.';
    q('.d').textContent = b.pris || mort ? '' : 'Valable jusqu’au ' + jour(b.fin) + ', une seule fois.';
    q('.u').hidden = !!suite || !!b.pris || mort; q('.u').textContent = sur ? 'Confirmer : bon utilisé' : 'Le comptoir valide ici';
  }
  q('.ou').textContent = [M.adresse, M.horaires].filter(Boolean).join(' · ');
  q('.u').onclick = () => { if (sur) { bonDe(vu).pris = Date.now(); garde(); } sur = !sur; etat(); };
  q('.b').onclick = () => {
    const avant = Platform.onCopied; Platform.onCopied = () => { if (avant) avant(); q('.b').textContent = 'Lien copié : colle-le à ton ami'; };
    Platform.share(message(vu), '');
  };
  // Le jeu écoute aussi le clavier : il ne doit rien recevoir tant que le bon est ouvert.
  window.addEventListener('keydown', (e) => { if (!box.classList.contains('vu')) return; e.stopImmediatePropagation(); if (e.code === 'Escape') q('.a').click(); }, true);
  const palier = (n) => M.paliers.filter((p) => p[0] <= n).pop(), prochain = (n) => M.paliers.find((p) => p[0] > n);
  function montre(n, f) {
    const p = palier(n), s = prochain(n); if (!p) return;
    vu = p[0]; sur = false; suite = f || null; q('h2').textContent = colle(p[1]); q('.o').textContent = p[2]; q('.b').textContent = 'Envoyer à un ami'; etat();
    q('.a').textContent = s ? colle(`Encore ${s[0] - n} lessive${s[0] - n > 1 ? 's' : ''} pour ${s[1]}`) : 'Continuer à jouer';
    box.scrollTop = 0; box.classList.add('vu'); q('.a').focus({ preventScroll: true });
  }
  window.Marque = { message, palier, prochain, montre, nouveau: (n) => M.paliers.some((p) => p[0] === n), ouvert: () => box.classList.contains('vu') };
})();
