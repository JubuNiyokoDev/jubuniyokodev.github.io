// Compte les joueurs et contrôle les bons, sans compte et sans donnée personnelle : seulement des nombres et des codes au hasard.
// Service gratuit abacus.jasoncameron.dev (une clé non lue s'efface après 168 jours). Pour un vrai client : notre propre serveur.
// Clés : affiche, joueurs, gagnes, valides ; code-XXXX (valeur = jour de fin) ; use-XXXX (1 = premier passage au comptoir).
(function () {
  'use strict';
  const M = window.MARQUE, vrai = location.hostname === 'jubuniyokodev.github.io' && !/[?&]debug/.test(location.search);
  const U = 'https://abacus.jasoncameron.dev/', NS = 'bons-' + M.id + (vrai ? '' : '-essai');
  // renvoie { s: statut, v: valeur } ; s = 0 si le réseau manque
  async function un(quoi, cle, suite, methode) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
    try {
      const r = await fetch(U + quoi + '/' + NS + '/' + cle + (suite || ''), { method: methode || 'GET', cache: 'no-store', signal: c.signal });
      const j = await r.json().catch(() => ({})); return { s: r.status, v: j.value };
    } catch (e) { return { s: 0 }; } finally { clearTimeout(t); }
  }
  // Le service accepte 30 demandes par 10 s et par connexion (429 au-delà) : on attend et on réessaie. Après une coupure, on ne
  // réessaie que les lectures : une écriture a pu passer, et la refaire marquerait le bon « déjà utilisé ».
  async function va(quoi, cle, suite, methode) {
    let r; for (let i = 0; i < 4; i++) {
      r = await un(quoi, cle, suite, methode); if (r.s !== 429 && !(quoi === 'get' && (r.s === 0 || r.s >= 500) && i < 1)) return r;
      await new Promise((f) => setTimeout(f, r.s === 429 ? 3500 : 800));
    } return r;
  }
  const fait = {};
  window.Compteur = {
    plus: (cle) => va('hit', cle), lire: (cle) => va('get', cle), cree: (cle, v) => va('create', cle, '?initializer=' + v, 'POST'),
    // une seule fois par téléphone
    async unefois(cle) {
      const k = 'demo_vu_' + M.id + '_' + cle; if (fait[k]) return; fait[k] = 1;
      try { if (localStorage.getItem(k)) return; } catch (e) {}
      const r = await va('hit', cle); if (r.s === 200) try { localStorage.setItem(k, '1'); } catch (e) {}
    },
  };
})();
