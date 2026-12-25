// Couche « marque » posée sur Tumble Togs : couleurs, nom, bons à gagner. Tout vient de window.MARQUE.
(function () {
  'use strict';
  const M = window.MARQUE, C = M.couleurs, EN = M.langue === 'en', K = window.Compteur, $ = (h) => { const e = document.createElement('div'); e.innerHTML = h; return e.firstElementChild; };
  const T = EN ? {
    titre: 'Your coupon', ami: 'Send to a friend', demo: 'Demo: sample coupon, no real value.', le: 'Coupon used on ', deja: 'This coupon has already been used.', mort: 'This coupon has expired.',
    montre: 'Show this screen at the counter.', jusqu: 'Valid until ', fois: ', one time only.', sur: 'Confirm: coupon used', valide: 'Counter staff: tap to redeem', attend: 'Checking...', copie: 'Link copied: send it to your friend',
    encore: (n, b) => `${n} more load${n > 1 ? 's' : ''} for ${b}`, suite: 'Keep playing', mon: 'MY COUPON: ', gagne: 'WON', lessive: (n) => n + (n > 1 ? ' LOADS' : ' LOAD'), dans: (b, n) => `${M.nom}: ${b} IN ${n}`, inviter: 'INVITE A FRIEND', nom: `${M.nom} ${M.sorte}`,
  } : {
    titre: 'Ton bon', ami: 'Envoyer à un ami', demo: 'Démonstration : bon d’exemple, sans valeur.', le: 'Bon utilisé le ', deja: 'Ce bon a déjà été utilisé.', mort: 'Ce bon est expiré.',
    montre: 'Montre cet écran au comptoir.', jusqu: 'Valable jusqu’au ', fois: ', une seule fois.', sur: 'Confirmer : bon utilisé', valide: 'Le comptoir valide ici', attend: 'Vérification...', copie: 'Lien copié : colle-le à ton ami',
    encore: (n, b) => `Encore ${n} lessive${n > 1 ? 's' : ''} pour ${b}`, suite: 'Continuer à jouer', mon: 'MON BON : ', gagne: 'GAGNÉ', lessive: (n) => n + (n > 1 ? ' LESSIVES' : ' LESSIVE'), dans: (b, n) => `${M.nom} : ${b} DANS ${n}`, inviter: 'INVITER UN AMI', nom: `${M.sorte} ${M.nom}`,
  };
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
  const box = $(`<div id="bon" role="dialog" aria-modal="true" aria-label="${T.titre}"><section><header><span></span><b></b></header><main><h2></h2><p class="o"></p><code></code><p class="c"></p><p class="d"></p><p class="d ou"></p><button class="u"></button><button class="a"></button><button class="b">${T.ami}</button><small>${T.demo}</small></main></section></div>`);
  document.body.appendChild(box);
  const q = (s) => box.querySelector(s); let suite = null;
  q('header span').textContent = M.sorte; q('header b').textContent = M.nom;
  q('.a').onclick = () => { box.classList.remove('vu'); const f = suite; suite = null; if (f) f(); };
  // Un bon par palier et par téléphone : code propre à ce joueur, date limite, et « utilisé » une seule fois.
  const CLE = 'demo_bons_' + M.id; let bons = {}, vu = 0, sur = false;
  try { bons = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {}
  // validé sans réseau : on le signale au prochain passage
  setTimeout(async () => { for (const k in bons) { const b = bons[k]; if (!b.att) continue; const r = await K.plus('use-' + b.c); if (r.v) { delete b.att; garde(); if (r.v === 1) K.plus('valides'); } } }, 4000);
  const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(bons)); } catch (e) {} };
  const jour = (ms) => new Date(ms).toLocaleDateString(EN ? 'en-CA' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const colle = (s) => s.replace(/ (?=[%!?:])/g, '\u00a0');
  function bonDe(k) {
    if (!bons[k]) {
      const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c = '';
      for (let i = 0; i < 4; i++) c += L[Math.floor(Math.random() * L.length)];
      bons[k] = { c: M.code + k + '-' + c, fin: Date.now() + (M.jours || 30) * 864e5, pris: 0 }; garde();
    }
    envoie(bons[k]); return bons[k];
  }
  // Le bon est inscrit en ligne pour que le comptoir puisse le contrôler. Sans réseau, le bon marche quand même et part plus tard.
  const encours = {};
  async function envoie(b) {
    if (b.env || encours[b.c]) return; encours[b.c] = 1;
    const r = await K.cree('code-' + b.c, Math.floor(b.fin / 864e5));
    if (r.s === 201) K.plus('gagnes');
    if (r.s === 201 || r.s === 409) { b.env = 1; garde(); }
    delete encours[b.c];
  }
  // Le comptoir peut aussi valider depuis sa page : ce téléphone regarde de temps en temps.
  async function regarde(tours) {
    const n = vu, b = bons[n]; if (!b || b.pris || !b.env && tours < 1 || !box.classList.contains('vu')) return;
    const r = await K.lire('use-' + b.c); if (r.s === 200 && !b.pris && !sur) { b.pris = Date.now(); garde(); if (vu === n) etat(); return; }
    if (tours > 0) setTimeout(() => { if (vu === n) regarde(tours - 1); }, 5000);
  }
  function message(n) { const p = palier(n); return p ? M.message.replace('{bon}', p[1]) : M.phrase; }
  function etat() {
    const b = bonDe(vu), mort = !b.pris && Date.now() > b.fin;
    box.classList.toggle('use', !!b.pris || mort); q('code').textContent = b.c;
    q('.c').textContent = b.deja ? T.deja : b.pris ? T.le + jour(b.pris) + '.' : mort ? T.mort : T.montre;
    q('.d').textContent = b.pris || mort ? '' : T.jusqu + jour(b.fin) + T.fois;
    q('.u').hidden = !!suite || !!b.pris || mort; q('.u').disabled = false; q('.u').textContent = sur ? T.sur : T.valide;
  }
  q('.ou').textContent = [M.adresse, M.horaires].filter(Boolean).join(' · ');
  q('.u').onclick = async () => {
    if (!sur) { sur = true; return etat(); }
    const n = vu, b = bonDe(n); q('.u').disabled = true; q('.u').textContent = T.attend;
    const r = await K.plus('use-' + b.c); if (r.v > 1) b.deja = 1; else if (r.v === 1) K.plus('valides'); else b.att = 1;
    b.pris = b.pris || Date.now(); garde(); sur = false; if (vu === n) etat();
  };
  q('.b').onclick = () => {
    const avant = Platform.onCopied; Platform.onCopied = () => { if (avant) avant(); q('.b').textContent = T.copie; };
    Platform.share(message(vu), '');
  };
  // Le jeu écoute aussi le clavier : il ne doit rien recevoir tant que le bon est ouvert.
  window.addEventListener('keydown', (e) => { if (!box.classList.contains('vu')) return; e.stopImmediatePropagation(); if (e.code === 'Escape') q('.a').click(); }, true);
  const palier = (n) => M.paliers.filter((p) => p[0] <= n).pop(), prochain = (n) => M.paliers.find((p) => p[0] > n);
  function montre(n, f) {
    const p = palier(n), s = prochain(n); if (!p) return;
    vu = p[0]; sur = false; suite = f || null; q('h2').textContent = colle(p[1]); q('.o').textContent = p[2]; q('.b').textContent = T.ami; etat();
    q('.a').textContent = s ? colle(T.encore(s[0] - n, s[1])) : T.suite;
    box.scrollTop = 0; box.classList.add('vu'); q('.a').focus({ preventScroll: true }); setTimeout(() => regarde(24), 2500);
  }
  if (/[?&]affiche/.test(location.search)) K.unefois('affiche');
  window.Marque = { T, joue: () => K.unefois('joueurs'), message, palier, prochain, montre, nouveau: (n) => M.paliers.some((p) => p[0] === n), ouvert: () => box.classList.contains('vu') };
})();
