/* ==========================================================================
   Navigation Inter-Maquettes & Générateur QR SVG
   ========================================================================== */

(function initMockupBar() {
  const current = window.location.pathname.split('/').pop() || 'index.html';

  const pages = [
    { href: 'index.html', label: '01. Accueil & Catalogue' },
    { href: 'film-detail.html', label: '02. Détail Film & Séances' },
    { href: 'login.html', label: '03. Connexion / Inscription' },
    { href: 'reservation.html', label: '04. Plan de Salle & Paiement' },
    { href: 'mes-billets.html', label: '05. Espace Client & E-Billets' },
    { href: 'caissier.html', label: '06. Caissier (POS & Scanner QR)' },
    { href: 'admin.html', label: '07. Admin (Dashboard & CRUD)' }
  ];

  const bar = document.createElement('div');
  bar.className = 'mockup-bar';
  bar.id = 'mockupBar';
  bar.innerHTML = `
    <div class="mockup-bar-left">
      <span class="mockup-badge">Maquette CSI</span>
      <span>CinéVision (React + .NET)</span>
    </div>
    <nav class="mockup-links">
      ${pages.map(p => `<a href="${p.href}" class="${current === p.href ? 'active' : ''}">${p.label}</a>`).join('')}
    </nav>
    <button class="mockup-hide-btn" id="hideMockupBarBtn" title="Masquer cette barre pour prendre des captures propres pour le rapport">
      Mode Capture
    </button>
  `;

  const restoreBtn = document.createElement('button');
  restoreBtn.className = 'mockup-restore-btn';
  restoreBtn.id = 'restoreMockupBarBtn';
  restoreBtn.textContent = 'Afficher Menu Maquettes';

  document.body.prepend(bar);
  document.body.appendChild(restoreBtn);

  document.getElementById('hideMockupBarBtn').addEventListener('click', () => {
    bar.classList.add('hidden');
    restoreBtn.style.display = 'block';
  });

  restoreBtn.addEventListener('click', () => {
    bar.classList.remove('hidden');
    restoreBtn.style.display = 'none';
  });
})();

/**
 * Génère un QR Code SVG visuel déterministe (sans dépendance réseau)
 */
function renderQrSvg(seedText, size = 124) {
  const cells = 21;
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects = [];
  const isFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7);

  const drawFinder = (r0, c0) => {
    rects.push(`<rect x="${c0}" y="${r0}" width="7" height="7" fill="#090b10"/>`);
    rects.push(`<rect x="${c0 + 1}" y="${r0 + 1}" width="5" height="5" fill="#ffffff"/>`);
    rects.push(`<rect x="${c0 + 2}" y="${r0 + 2}" width="3" height="3" fill="#090b10"/>`);
  };

  drawFinder(0, 0);
  drawFinder(0, cells - 7);
  drawFinder(cells - 7, 0);

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      if (isFinder(r, c)) continue;
      hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619);
      if ((hash >>> 0) % 3 === 0) {
        rects.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#090b10"/>`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${cells} ${cells}" shape-rendering="crispEdges">
    <rect width="${cells}" height="${cells}" fill="#ffffff"/>
    ${rects.join('')}
  </svg>`;
}
