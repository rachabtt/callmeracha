// La rue : la page défile verticalement, la scène avance horizontalement le long d'une rue dessinée.
// Chaque immeuble porte une bâche : le film du projet en dessin ; la souris (ou le centre de l'écran sur mobile)
// y fait apparaître la couleur. L'accueil est au milieu : à gauche les interfaces et l'à-propos, à droite les images,
// puis le contact. Deux modes, jour et nuit : la rue suit le réglage du navigateur, le mur d'accueil permet de changer.
(() => {
  "use strict";
  const PROJETS = window.PROJETS, RACHA = window.RACHA, INTERFACES = window.INTERFACES;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const piste = $(".piste"), scene = $(".scene"), ciel = $(".ciel"), loin = $(".couche-loin"), rue = $(".couche-rue");
  const interieur = $(".interieur"), liste = $(".liste");
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tactile = matchMedia("(hover: none)").matches;
  const PARALLAXE_LOIN = 0.38, PARALLAXE_CIEL = 0.08;

  let V, H, SOL, total = 0, courant = 0, segments = [], immeubles = [], arrets = [];
  let ancres = {}, survole = false, dernierX = -1, ouvertIdx = -1;
  let saisieActive = false, fige = 0;
  let passant = null, phase = 0, sens = 1, precedent = 0, allure = 0, foulee = 0.08;

  // ---------- outils ----------
  const f = (n) => Math.round(n * 10) / 10;
  const borne = (v, a, b) => Math.min(b, Math.max(a, v));
  const melange = (a, b, t) => a + (b - a) * t;
  function alea(graine) { let s = graine * 7919 + 17; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  const trait = (d, c = "trait") => `<path class="${c}" pathLength="1" d="${d}"/>`;
  const ligne = (x1, y1, x2, y2, c) => trait(`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`, c);
  const cadre = (x, y, w, h, c) => trait(`M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`, c);
  const plein = (x, y, w, h, c = "plein") => `<rect class="${c}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`;
  const svg = (w, h, contenu) => `<svg width="${f(w)}" height="${f(h)}" viewBox="0 0 ${f(w)} ${f(h)}" aria-hidden="true">${contenu}</svg>`;
  const echapper = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- couleurs du jour à la nuit ----------
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const versHex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

  // ---------- un immeuble haussmannien dessiné ----------
  // Coordonnées SVG : y vers le bas, le sol est en bas (y = T).
  function haussmann(W, Hb, rnd, opt = {}) {
    const R = Hb * (0.1 + rnd() * 0.035), C = Hb * 0.055, T = Hb + R + C;
    const Y = (u) => T - u;
    const g = Hb * 0.165, corniche = Hb * 0.035, haut = Hb - g - corniche;
    const nF = opt.etages || (rnd() < 0.55 ? 5 : 6);
    const poids = [1.2, 1.06, 1, 1, 0.94, 0.86].slice(0, nF);
    const somme = poids.reduce((a, b) => a + b, 0);
    let u = g;
    const etages = poids.map((w) => { const h = (haut * w) / somme; const e = { bas: u, h }; u += h; return e; });
    const B = opt.bache; // { w, h } ou rien
    let bx = 0, bBas = 0, bHaut = 0;
    if (B) { bx = (W - B.w) / 2; bBas = g + (haut - B.h) * 0.45; bHaut = bBas + B.h; }
    const sousBache = (x0, x1, u0, u1) => B && x1 > bx - 10 && x0 < bx + B.w + 10 && u1 > bBas - 12 && u0 < bHaut + 18;
    let fond = "", s = "", lum = "";

    // silhouette opaque (cache ce qui est derrière)
    fond += `<path class="fond" d="M0 ${f(T)}V${f(Y(Hb))}L${f(W * 0.01)} ${f(Y(Hb))}L${f(W * 0.06)} ${f(Y(Hb + R))}H${f(W * 0.94)}L${f(W * 0.99)} ${f(Y(Hb))}H${f(W)}V${f(T)}Z"/>`;
    // murs mitoyens et chaînages d'angle
    s += ligne(0, Y(0), 0, Y(Hb), "trait fort") + ligne(W, Y(0), W, Y(Hb), "trait fort");
    let q = "";
    for (let v = g + 8; v < Hb - corniche - 6; v += Hb * 0.026) q += `M0 ${f(Y(v))}h${f(W * 0.03)}M${f(W)} ${f(Y(v))}h${f(-W * 0.03)}`;
    s += trait(q, "trait fin");
    // corniche haute avec denticules
    s += ligne(0, Y(Hb - corniche), W, Y(Hb - corniche)) + ligne(0, Y(Hb), W, Y(Hb), "trait fort");
    let den = "";
    for (let x = 6; x < W - 4; x += 7) den += `M${f(x)} ${f(Y(Hb - corniche))}v${f(-corniche * 0.45)}`;
    s += trait(den, "trait fin");
    // planchers et balcons filants (2e et 5e étages)
    const nT = W > 420 ? 5 : 4;
    const pas = (W * 0.82) / nT;
    const colonnes = Array.from({ length: nT }, (_, k) => W * 0.09 + pas * (k + 0.5));
    const ww = pas * 0.46;
    etages.forEach((e, k) => {
      if (k > 0) s += ligne(W * 0.03, Y(e.bas), W * 0.97, Y(e.bas), "trait fin");
      const balcon = k === 1 || k === 4;
      if (balcon) {
        const yb = e.bas, hb = e.h * 0.22;
        let segs = [];
        let x0 = W * 0.04;
        if (sousBache(W * 0.04, W * 0.96, yb, yb + hb)) segs = [[W * 0.04, bx - 12], [bx + B.w + 12, W * 0.96]];
        else segs = [[x0, W * 0.96]];
        segs.forEach(([a, b]) => {
          if (b - a < 8) return;
          s += ligne(a - 3, Y(yb), b + 3, Y(yb), "trait") + ligne(a, Y(yb + hb), b, Y(yb + hb), "trait");
          let bal = "";
          for (let x = a + 3; x < b - 1; x += 4.5) bal += `M${f(x)} ${f(Y(yb))}V${f(Y(yb + hb))}`;
          s += trait(bal, "trait fin");
        });
      }
      // fenêtres
      colonnes.forEach((cx) => {
        const wh = e.h * (k === 0 ? 0.66 : 0.6), wb = e.bas + e.h * (balcon ? 0.14 : 0.16);
        const x0 = cx - ww / 2;
        if (sousBache(x0, x0 + ww, wb - 6, wb + wh + 10)) return;
        if (rnd() < 0.42) lum += `<rect class="vitre-allumee" x="${f(x0 + 2)}" y="${f(Y(wb + wh - 2))}" width="${f(ww - 4)}" height="${f(wh - 4)}"/>`;
        s += cadre(x0, Y(wb + wh), ww, wh);
        s += ligne(cx, Y(wb + wh), cx, Y(wb), "trait fin") + ligne(x0, Y(wb + wh * 0.72), x0 + ww, Y(wb + wh * 0.72), "trait fin");
        s += ligne(x0 - 4, Y(wb - 2), x0 + ww + 4, Y(wb - 2));
        if (!balcon) {
          let gc = `M${f(x0)} ${f(Y(wb + wh * 0.26))}H${f(x0 + ww)}`;
          for (let x = x0 + 3; x < x0 + ww - 1; x += 4) gc += `M${f(x)} ${f(Y(wb + wh * 0.26))}V${f(Y(wb))}`;
          s += trait(gc, "trait fin");
        }
        if (k === 0) { // frontons de l'étage noble
          s += rnd() < 0.5
            ? trait(`M${f(x0 - 5)} ${f(Y(wb + wh + 4))}L${f(cx)} ${f(Y(wb + wh + 4 + e.h * 0.11))}L${f(x0 + ww + 5)} ${f(Y(wb + wh + 4))}Z`)
            : trait(`M${f(x0 - 5)} ${f(Y(wb + wh + 4))}Q${f(cx)} ${f(Y(wb + wh + 4 + e.h * 0.2))} ${f(x0 + ww + 5)} ${f(Y(wb + wh + 4))}Z`);
        }
      });
    });
    // toit mansardé, joints de zinc, lucarnes, cheminées
    s += trait(`M${f(W * 0.01)} ${f(Y(Hb))}L${f(W * 0.06)} ${f(Y(Hb + R))}H${f(W * 0.94)}L${f(W * 0.99)} ${f(Y(Hb))}`, "trait fort");
    let zinc = "";
    for (let x = W * 0.08; x < W * 0.92; x += 8) zinc += `M${f(x)} ${f(Y(Hb + R - 2))}V${f(Y(Hb + 2))}`;
    s += trait(zinc, "trait loin");
    const arrondie = rnd() < 0.5;
    colonnes.forEach((cx, k) => {
      if (nT === 5 && (k === 1 || k === 3)) return;
      const lw = ww * 0.78, lh = R * 0.52, lb = Hb + R * 0.12, x0 = cx - lw / 2;
      s += arrondie
        ? `<path class="fond" d="M${f(x0)} ${f(Y(lb))}V${f(Y(lb + lh - lw / 2))}A${f(lw / 2)} ${f(lw / 2)} 0 0 1 ${f(x0 + lw)} ${f(Y(lb + lh - lw / 2))}V${f(Y(lb))}Z"/>`
        : `<path class="fond" d="M${f(x0)} ${f(Y(lb))}V${f(Y(lb + lh * 0.72))}L${f(cx)} ${f(Y(lb + lh * 1.05))}L${f(x0 + lw)} ${f(Y(lb + lh * 0.72))}V${f(Y(lb))}Z"/>`;
      s += arrondie
        ? trait(`M${f(x0)} ${f(Y(lb))}V${f(Y(lb + lh - lw / 2))}A${f(lw / 2)} ${f(lw / 2)} 0 0 1 ${f(x0 + lw)} ${f(Y(lb + lh - lw / 2))}V${f(Y(lb))}Z`)
        : trait(`M${f(x0)} ${f(Y(lb))}V${f(Y(lb + lh * 0.72))}L${f(cx)} ${f(Y(lb + lh * 1.05))}L${f(x0 + lw)} ${f(Y(lb + lh * 0.72))}V${f(Y(lb))}Z`);
      s += cadre(x0 + lw * 0.2, Y(lb + lh * 0.62), lw * 0.6, lh * 0.5, "trait fin");
    });
    [0.2 + rnd() * 0.08, 0.68 + rnd() * 0.1].forEach((cx) => {
      const cw = W * 0.085, x0 = W * cx;
      s += `<rect class="fond" x="${f(x0)}" y="${f(Y(Hb + R + C))}" width="${f(cw)}" height="${f(C)}"/>`;
      s += trait(`M${f(x0)} ${f(Y(Hb + R))}V${f(Y(Hb + R + C))}H${f(x0 + cw)}V${f(Y(Hb + R))}`);
      for (let k = 0; k < 3; k++) s += cadre(x0 + cw * (0.12 + k * 0.28), Y(Hb + R + C + C * 0.32), cw * 0.18, C * 0.32, "trait fin");
    });
    // rez-de-chaussée : devanture peinte, vitrines, porte
    if (!opt.sansDevanture) {
      const dx = W * 0.03, dw = W * 0.94, dh = g * 0.93;
      s += plein(dx, Y(dh), dw, dh);
      const bandeau = dh * 0.27;
      let v = `M${f(dx + 6)} ${f(Y(dh - bandeau))}H${f(dx + dw - 6)}`;
      const porte = dx + dw * 0.72;
      [0.24, 0.48].forEach((t) => (v += `M${f(dx + dw * t)} ${f(Y(dh - bandeau))}V${f(Y(4))}`));
      v += `M${f(porte)} ${f(Y(dh - bandeau))}V${f(Y(0))}M${f(porte + dw * 0.17)} ${f(Y(dh - bandeau))}V${f(Y(0))}`;
      v += `M${f(dx + 6)} ${f(Y(dh * 0.18))}H${f(porte - 4)}`;
      s += trait(v, "trait-papier");
      if (opt.enseigne) {
        const fs = Math.min(bandeau * 0.62, (dw * 0.86) / (opt.enseigne.length * 1.0));
        s += `<text class="texte-papier" x="${f(W / 2)}" y="${f(Y(dh - bandeau / 2) + fs * 0.36)}" font-size="${f(fs)}" text-anchor="middle">${echapper(opt.enseigne.toUpperCase())}</text>`;
      }
      if (opt.numero != null) {
        const pw = Math.max(26, W * 0.07), ph = Math.max(16, Hb * 0.03), px = W * 0.06, py = Y(g + Hb * 0.04 + ph);
        s += `<rect class="plein" x="${f(px)}" y="${f(py)}" width="${f(pw)}" height="${f(ph)}" rx="3"/>`;
        s += `<text class="texte-papier" x="${f(px + pw / 2)}" y="${f(py + ph * 0.72)}" font-size="${f(ph * 0.62)}" text-anchor="middle">${opt.numero}</text>`;
      }
    }
    // cordes de la bâche
    if (B) {
      const yh = Y(bHaut), yb = Y(bBas);
      s += ligne(bx, yh, bx - 14, yh - 22, "trait fin") + ligne(bx + B.w, yh, bx + B.w + 14, yh - 22, "trait fin");
      s += ligne(bx, yb, bx - 10, yb + 14, "trait fin") + ligne(bx + B.w, yb, bx + B.w + 10, yb + 14, "trait fin");
    }
    return { T, contenu: fond + lum + s, bache: B ? { x: bx, y: Y(bHaut), w: B.w, h: B.h } : null, Y, g, Hb, etages };
  }

  // ---------- mobilier urbain ----------
  function lampadaire(x, h) {
    const y0 = SOL, top = SOL - h;
    let s = `<circle class="halo" cx="${f(x)}" cy="${f(top + h * 0.06)}" r="${f(h * 0.32)}"/>`;
    // silhouette opaque : le lampadaire masque ce qui est derrière lui (murs, chaînages, toits lointains)
    s += `<path class="fond" d="M${f(x - 11)} ${f(y0)}L${f(x - 7)} ${f(y0 - h * 0.13)}H${f(x - 4.5)}V${f(top + h * 0.13)}H${f(x - 10)}L${f(x - 14)} ${f(top + h * 0.02)}H${f(x - 16)}L${f(x)} ${f(top - h * 0.045)}L${f(x + 16)} ${f(top + h * 0.02)}H${f(x + 14)}L${f(x + 10)} ${f(top + h * 0.13)}H${f(x + 4.5)}V${f(y0 - h * 0.13)}H${f(x + 7)}L${f(x + 11)} ${f(y0)}Z"/>`;
    s += `<path class="vitre-allumee" d="M${f(x - 7)} ${f(top + h * 0.11)}H${f(x + 7)}L${f(x + 10.5)} ${f(top + h * 0.03)}H${f(x - 10.5)}Z"/>`;
    s += trait(`M${f(x - 9)} ${f(y0)}L${f(x - 5)} ${f(y0 - h * 0.12)}H${f(x + 5)}L${f(x + 9)} ${f(y0)}Z`);
    s += trait(`M${f(x - 2.5)} ${f(y0 - h * 0.12)}V${f(top + h * 0.12)}M${f(x + 2.5)} ${f(y0 - h * 0.12)}V${f(top + h * 0.12)}`);
    [0.3, 0.62, 0.86].forEach((t) => (s += ligne(x - 5, y0 - h * t, x + 5, y0 - h * t, "trait fin")));
    s += trait(`M${f(x - 8)} ${f(top + h * 0.12)}H${f(x + 8)}L${f(x + 12)} ${f(top + h * 0.02)}H${f(x - 12)}Z`);
    s += trait(`M${f(x - 14)} ${f(top + h * 0.02)}L${f(x)} ${f(top - h * 0.035)}L${f(x + 14)} ${f(top + h * 0.02)}M${f(x)} ${f(top - h * 0.035)}V${f(top - h * 0.06)}`);
    return s;
  }
  function arbre(x, h, rnd, rxMax = Infinity) {
    const rx = Math.min(h * 0.3, rxMax), ry = rx * 0.92, y0 = SOL, cy = SOL - h + ry;
    let s = `<path class="fond" d="M${f(x - 7)} ${f(y0)}C${f(x - 6)} ${f(y0 - h * 0.25)} ${f(x - 11)} ${f(y0 - h * 0.4)} ${f(x - 5)} ${f(cy + ry * 0.4)}L${f(x + 11)} ${f(cy + ry * 0.5)}C${f(x + 4)} ${f(y0 - h * 0.42)} ${f(x + 8)} ${f(y0 - h * 0.25)} ${f(x + 7)} ${f(y0)}Z"/>`;
    s += trait(`M${f(x - 5)} ${f(y0)}C${f(x - 4)} ${f(y0 - h * 0.25)} ${f(x - 9)} ${f(y0 - h * 0.4)} ${f(x - 3)} ${f(cy + ry * 0.4)}M${f(x + 5)} ${f(y0)}C${f(x + 6)} ${f(y0 - h * 0.25)} ${f(x + 2)} ${f(y0 - h * 0.42)} ${f(x + 9)} ${f(cy + ry * 0.5)}`);
    s += trait(`M${f(x - 3)} ${f(cy + ry * 0.4)}L${f(x - rx * 0.45)} ${f(cy)}M${f(x + 6)} ${f(cy + ry * 0.45)}L${f(x + rx * 0.5)} ${f(cy - ry * 0.1)}M${f(x)} ${f(cy + ry * 0.3)}V${f(cy - ry * 0.35)}`, "trait fin");
    let d = "";
    const n = 15;
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * Math.PI * 2, px = x + Math.cos(a) * rx * (0.92 + rnd() * 0.14), py = cy + Math.sin(a) * ry * (0.9 + rnd() * 0.16);
      if (k === 0) d += `M${f(px)} ${f(py)}`;
      else {
        const am = ((k - 0.5) / n) * Math.PI * 2, b = 1.22 + rnd() * 0.1;
        d += `Q${f(x + Math.cos(am) * rx * b)} ${f(cy + Math.sin(am) * ry * b)} ${f(px)} ${f(py)}`;
      }
    }
    s += `<path class="fond" d="${d}Z"/>` + trait(d + "Z");
    s += trait(`M${f(x - 16)} ${f(y0)}h32`, "trait fort");
    return s;
  }
  const potelet = (x) => `<path class="fond" d="M${f(x - 5)} ${f(SOL)}V${f(SOL - H * 0.045)}Q${f(x)} ${f(SOL - H * 0.062)} ${f(x + 5)} ${f(SOL - H * 0.045)}V${f(SOL)}Z"/>` + trait(`M${f(x - 3.5)} ${f(SOL)}V${f(SOL - H * 0.045)}Q${f(x)} ${f(SOL - H * 0.058)} ${f(x + 3.5)} ${f(SOL - H * 0.045)}V${f(SOL)}`) + ligne(x - 4.5, SOL - H * 0.035, x + 4.5, SOL - H * 0.035, "trait fin");
  function fontaineWallace(x, h) {
    const y0 = SOL, w = h * 0.34;
    let s = `<path class="fond" d="M${f(x - w / 2)} ${f(y0)}V${f(y0 - h * 0.86)}H${f(x + w / 2)}V${f(y0)}Z"/>`;
    s += trait(`M${f(x - w / 2)} ${f(y0)}V${f(y0 - h * 0.08)}H${f(x + w / 2)}V${f(y0)}M${f(x - w * 0.42)} ${f(y0 - h * 0.08)}V${f(y0 - h * 0.3)}H${f(x + w * 0.42)}V${f(y0 - h * 0.08)}`);
    s += ligne(x - w * 0.5, y0 - h * 0.3, x + w * 0.5, y0 - h * 0.3, "trait fort");
    [-0.3, -0.1, 0.1, 0.3].forEach((k) => {
      const cx = x + w * k;
      s += trait(`M${f(cx)} ${f(y0 - h * 0.3)}V${f(y0 - h * 0.62)}M${f(cx - 3)} ${f(y0 - h * 0.42)}h6`, "trait fin");
      s += `<circle class="trait fin" pathLength="1" cx="${f(cx)}" cy="${f(y0 - h * 0.65)}" r="${f(h * 0.025)}"/>`;
    });
    s += trait(`M${f(x - w * 0.46)} ${f(y0 - h * 0.69)}H${f(x + w * 0.46)}M${f(x - w * 0.4)} ${f(y0 - h * 0.69)}Q${f(x)} ${f(y0 - h * 1.0)} ${f(x + w * 0.4)} ${f(y0 - h * 0.69)}M${f(x)} ${f(y0 - h * 0.86)}V${f(y0 - h * 0.95)}`);
    for (let k = -2; k <= 2; k++) s += ligne(x + k * 4, y0 - h * 0.28, x + k * 6, y0 - h * 0.1, "trait loin");
    return s;
  }
  function terrasse(x) {
    const y = SOL, th = H * 0.06;
    let s = "";
    [0, 1].forEach((k) => {
      const cx = x + k * 120;
      s += trait(`M${f(cx - 22)} ${f(y - th)}h44M${f(cx)} ${f(y - th)}V${f(y - 3)}M${f(cx - 12)} ${f(y)}h24`);
      [-1, 1].forEach((d) => {
        const c = cx + d * 40;
        s += trait(`M${f(c - d * 9)} ${f(y)}V${f(y - th * 0.7)}H${f(c + d * 9)}V${f(y)}M${f(c + d * 9)} ${f(y - th * 0.7)}V${f(y - th * 1.45)}Q${f(c + d * 6)} ${f(y - th * 1.6)} ${f(c + d * 3)} ${f(y - th * 1.45)}`, "trait fin");
      });
      s += trait(`M${f(cx - 6)} ${f(y - th - 9)}h5v9h-5ZM${f(cx + 4)} ${f(y - th - 7)}q3 0 3 3t-3 4`, "trait fin");
    });
    return s;
  }
  function banc(x) {
    const y = SOL, w = 70, hs = H * 0.03;
    const fondBanc = `<path class="fond" d="M${f(x)} ${f(y - hs * 2.2 - 2)}h${w}v${f(hs * 1.2)}h6v5h-${w + 12}v-5h6Z"/>` +
      `<rect class="fond" x="${f(x - 2)}" y="${f(y - hs)}" width="5" height="${f(hs)}"/><rect class="fond" x="${f(x + w - 3)}" y="${f(y - hs)}" width="5" height="${f(hs)}"/>`;
    return fondBanc + trait(`M${f(x)} ${f(y)}v${f(-hs)}h${w}v${f(hs)}M${f(x - 4)} ${f(y - hs)}h${w + 8}M${f(x + 2)} ${f(y - hs - 4)}V${f(y - hs * 2.2)}h${w - 4}V${f(y - hs - 4)}M${f(x + 2)} ${f(y - hs * 1.65)}h${w - 4}`);
  }
  function colonneMorris(x, h) {
    const w = h * 0.22, y0 = SOL;
    let s = `<path class="fond" d="M${f(x - w / 2 - 6)} ${f(y0)}V${f(y0 - h * 0.06)}H${f(x - w / 2 - 2)}V${f(y0 - h * 0.79)}H${f(x - w / 2 - 8)}V${f(y0 - h * 0.85)}H${f(x - w / 2 + 1)}Q${f(x)} ${f(y0 - h * 1.04)} ${f(x + w / 2 - 1)} ${f(y0 - h * 0.85)}H${f(x + w / 2 + 8)}V${f(y0 - h * 0.79)}H${f(x + w / 2 + 2)}V${f(y0 - h * 0.06)}H${f(x + w / 2 + 6)}V${f(y0)}Z"/>`;
    s += `<rect class="fond" x="${f(x - 3)}" y="${f(y0 - h * 1.01)}" width="6" height="${f(h * 0.1)}"/>`;
    s += trait(`M${f(x - w / 2 - 4)} ${f(y0)}V${f(y0 - h * 0.06)}H${f(x + w / 2 + 4)}V${f(y0)}`);
    s += trait(`M${f(x - w / 2)} ${f(y0 - h * 0.06)}V${f(y0 - h * 0.8)}M${f(x + w / 2)} ${f(y0 - h * 0.06)}V${f(y0 - h * 0.8)}`);
    s += trait(`M${f(x - w / 2 - 6)} ${f(y0 - h * 0.8)}H${f(x + w / 2 + 6)}V${f(y0 - h * 0.84)}H${f(x - w / 2 - 6)}Z`);
    s += trait(`M${f(x - w / 2)} ${f(y0 - h * 0.84)}Q${f(x)} ${f(y0 - h * 1.02)} ${f(x + w / 2)} ${f(y0 - h * 0.84)}M${f(x)} ${f(y0 - h * 0.93)}V${f(y0 - h * 1.0)}`);
    for (let k = 0; k < 4; k++) s += cadre(x - w * 0.38, y0 - h * (0.74 - k * 0.16), w * 0.76, h * 0.13, "trait fin");
    return s;
  }
  // les deux panneaux du mur d'accueil : des plaques émaillées en forme de flèche, qui débordent du mur
  function panneauDirection(cle, nom, sens) {
    const plaque = `<svg viewBox="0 0 300 70" aria-hidden="true"${sens < 0 ? ' style="transform:scaleX(-1)"' : ""}>
      <path class="plaque" d="M2 2H258L297 35L258 68H2Z"/><path class="filet" d="M9 9H255L287 35L255 61H9Z"/></svg>`;
    return `<button type="button" class="panneau-direction ${sens < 0 ? "vers-gauche" : "vers-droite"}" data-aller="${cle}">${plaque}<span>${nom}</span></button>`;
  }
  function plaqueDirection(x, h) {
    const top = SOL - h;
    let s = trait(`M${f(x)} ${f(SOL)}V${f(top)}`, "trait fort");
    [["IMAGES 3D", 1], ["INTERFACES", -1], ["CONTACT", 1], ["À PROPOS", -1]].forEach(([nom, d], k) => {
      const y = top + 8 + k * 34;
      s += d > 0
        ? `<path class="plein" d="M${f(x + 4)} ${f(y)}h112l13 13l-13 13h-112Z"/><text class="texte-papier" x="${f(x + 12)}" y="${f(y + 17)}" font-size="9.5">${nom}</text>`
        : `<path class="plein" d="M${f(x - 4)} ${f(y)}h-112l-13 13l13 13h112Z"/><text class="texte-papier" x="${f(x - 12)}" y="${f(y + 17)}" font-size="9.5" text-anchor="end">${nom}</text>`;
    });
    return s;
  }

  // ---------- les toits lointains ----------
  function toitsLointains(largeur, rnd) {
    let d = "", x = -40, s = "";
    const base = SOL - H * 0.3;
    while (x < largeur) {
      const w = 90 + rnd() * 160, h = H * (0.12 + rnd() * 0.22), r = h * 0.18;
      d += `M${f(x)} ${f(base)}V${f(base - h)}L${f(x + w * 0.08)} ${f(base - h - r)}H${f(x + w * 0.92)}L${f(x + w)} ${f(base - h)}V${f(base)}`;
      if (rnd() < 0.7) { const cx = x + w * (0.2 + rnd() * 0.6); d += `M${f(cx)} ${f(base - h - r)}v${f(-H * 0.03)}h12v${f(H * 0.03)}`; }
      x += w + (rnd() < 0.25 ? 30 + rnd() * 60 : 0);
    }
    // la tour Eiffel, une seule fois, au loin : dessinée d'abord, les toits passent devant
    const ex = largeur * 0.62, eh = H * 0.46, eb = base + 4;
    let tour = trait(`M${f(ex - eh * 0.2)} ${f(eb)}Q${f(ex - eh * 0.06)} ${f(eb - eh * 0.35)} ${f(ex - eh * 0.015)} ${f(eb - eh * 0.86)}L${f(ex)} ${f(eb - eh)}L${f(ex + eh * 0.015)} ${f(eb - eh * 0.86)}Q${f(ex + eh * 0.06)} ${f(eb - eh * 0.35)} ${f(ex + eh * 0.2)} ${f(eb)}M${f(ex - eh * 0.1)} ${f(eb)}Q${f(ex)} ${f(eb - eh * 0.13)} ${f(ex + eh * 0.1)} ${f(eb)}M${f(ex - eh * 0.13)} ${f(eb - eh * 0.2)}H${f(ex + eh * 0.13)}M${f(ex - eh * 0.06)} ${f(eb - eh * 0.48)}H${f(ex + eh * 0.06)}`, "trait loin");
    // Les silhouettes restent opaques jusqu'en bas (le soleil passe derrière), seuls les traits s'estompent.
    const calque = (classe, contenu) => svg(largeur, H, contenu).replace("<svg ", `<svg class="${classe}" `);
    return calque("estompe", tour) + calque("", `<path class="fond" d="${d}"/>`) + calque("estompe", s + trait(d, "trait loin"));
  }

  // ---------- construction de la rue ----------
  // De gauche à droite : l'immeuble « À propos » au bout, l'atelier des interfaces et son panneau, le carrefour,
  // l'accueil au milieu, les douze immeubles des projets (la nuit tombe sur les derniers), puis le contact au bout.
  // La page s'ouvre sur l'accueil : on remonte la rue vers la gauche, on la descend vers la droite.
  function construire() {
    const ancienForm = $(".formulaire", rue);
    const saisie = ancienForm ? [...ancienForm.elements].map((e) => e.value) : null;
    V = innerWidth; H = innerHeight; SOL = Math.round(H * 0.86);
    const mobile = V < 760;
    rue.innerHTML = ""; loin.innerHTML = ""; ciel.innerHTML = "";
    segments = []; immeubles = []; arrets = []; ancres = {};
    const rnd = alea(7);
    let x = 0, decor = "", arriere = "";
    const element = (classe, css, html, balise = "div") => {
      const e = document.createElement(balise);
      e.className = classe; e.style.cssText = css; e.innerHTML = html;
      rue.append(e);
      return e;
    };

    // 1. au bout à gauche : l'immeuble où travaille Racha ; il ouvre la page « À propos de moi »
    ancres.apropos = 0;
    const apW = mobile ? V * 0.9 : Math.min(560, V * 0.42), apX = (V - apW) / 2;
    if (!mobile) {
      const voisin = haussmann(apX + 40, H * 0.5, alea(4), { etages: 5 });
      element("immeuble", `left:-40px;top:${f(SOL - voisin.T)}px;width:${f(apX + 40)}px;height:${f(voisin.T)}px;cursor:default`, svg(apX + 40, voisin.T, voisin.contenu));
    }
    const ap = haussmann(apW, H * 0.62, alea(99), { enseigne: "Racha", etages: 5 });
    const elA = element("immeuble immeuble-apropos", `left:${f(apX)}px;top:${f(SOL - ap.T)}px;width:${f(apW)}px;height:${f(ap.T)}px`, svg(apW, ap.T, ap.contenu), "a");
    elA.href = "#a-propos";
    elA.dataset.apropos = "";
    elA.setAttribute("aria-label", "À propos de moi : entrer");
    const plW = mobile ? apW * 0.84 : Math.min(360, apW * 0.78);
    element("plaque-memoire", `left:${f(apX + (apW - plW) / 2)}px;width:${f(plW)}px;top:${f(SOL - ap.T + ap.T * 0.27)}px`,
      `<p class="ici">Ici travaille Racha</p><p>Sacha Buttet, motion designer 3D et développeur d'interfaces, autodidacte, ancien étudiant en droit,</p><p>qui transforme des rues parisiennes en décors, fait courir des robots et tomber des citrons.</p><button type="button" class="bouton" data-apropos>Entrer · À propos de moi</button>`);
    arrets.push({ x: V / 2, nom: "À propos" });
    x = apX + apW;
    decor += lampadaire(x + (mobile ? V * 0.05 : 40), H * 0.5);
    x += mobile ? V * 0.1 : 110;

    // 2. l'atelier des interfaces : une enseigne peinte, puis six écrans en vitrine
    ancres.interfaces = x;
    const ah = Math.min(H * 0.7, SOL - 70), haut = SOL - ah;
    const bandeau = borne(ah * 0.13, 44, 74), vitrine = ah - bandeau - 14;
    const nI = INTERFACES.length, parRang = mobile ? nI : Math.ceil(nI / 2), rangs = Math.ceil(nI / parRang);
    const sw = mobile ? V * 0.7 : Math.min(V * 0.19, 270, (vitrine - 48) / rangs / 0.66), sh = sw * 0.66;
    const gap = mobile ? V * 0.12 : sw * 0.2, rgap = mobile ? 0 : Math.max(14, (vitrine - rangs * sh) / (rangs + 1));
    const aw = sw * parRang + gap * (parRang + 1);
    let at = `<path class="fond" d="M${f(x)} ${f(SOL)}V${f(haut)}H${f(x + aw)}V${f(SOL)}Z"/>`;
    at += cadre(x, haut, aw, ah, "trait fort") + ligne(x - 6, haut, x + aw + 6, haut, "trait fort");
    let grille = `M${f(x)} ${f(haut + bandeau + 6)}H${f(x + aw)}`;
    for (let k = 1; k < parRang; k++) { const gx = x + gap / 2 + k * (sw + gap); grille += `M${f(gx)} ${f(haut + bandeau + 6)}V${f(SOL)}`; }
    if (rangs > 1) { const gy = SOL - vitrine + rgap + sh + rgap / 2; grille += `M${f(x)} ${f(gy)}H${f(x + aw)}`; }
    at += trait(grille, "trait fin");
    decor += at;
    // sur téléphone l'atelier est plus large que l'écran : l'enseigne se lit au-dessus du premier écran
    element("enseigne-atelier", `left:${f(x + 10)}px;width:${f(aw - 20)}px;top:${f(haut + 8)}px;height:${f(bandeau - 8)}px;font-size:${f(Math.min((bandeau - 8) * 0.56, mobile ? V * 0.058 : (aw - 80) / 11.5))}px`,
      mobile ? `<span style="position:absolute;left:${f(gap + sw / 2 - 10)}px;top:50%;transform:translate(-50%,-50%)">Interfaces</span>` : "Interfaces");
    const ecrans = [];
    INTERFACES.forEach((it, k) => {
      const col = k % parRang, rang = Math.floor(k / parRang);
      const ex = x + gap + col * (sw + gap);
      const ey = mobile ? SOL - vitrine + (vitrine - sh) / 2 : SOL - vitrine + rgap + rang * (sh + rgap);
      const une = it.images[0];
      const e = element("ecran", `left:${f(ex)}px;top:${f(ey)}px;width:${f(sw)}px;height:${f(sh)}px`,
        `<div class="barre"><i></i><i></i><i></i><span>${echapper(it.barre)}</span></div><div class="corps"><img src="${imageInterface(une.src)}" alt="" loading="lazy" decoding="async" class="${une.format}"></div><div class="legende"><span>${echapper(it.titre)}</span><span>${String(it.annee).slice(-4)}</span></div>`, "button");
      e.type = "button";
      e.dataset.interface = k;
      e.setAttribute("aria-label", `${it.titre} : ${it.type}`);
      e.style.setProperty("--fond-ecran", it.fond);
      ecrans.push(e);
    });
    segments.push({ type: "atelier", x, w: aw, ecrans });
    // sur téléphone, la rue s'arrête devant chaque écran ; « Interfaces » mène au premier
    const centreEcran = (k) => x + gap + k * (sw + gap) + sw / 2;
    arrets.push({ x: mobile ? centreEcran(0) : x + aw / 2, nom: "Interfaces" });
    if (mobile) INTERFACES.slice(1).forEach((it, k) => arrets.push({ x: centreEcran(k + 1), nom: `Interfaces · ${it.titre}`, horsPlan: true }));
    x += aw;

    // 3. le panneau qui présente les interfaces
    const pw = mobile ? V * 0.84 : Math.min(380, V * 0.28), px = x + (mobile ? V * 0.08 : 80);
    element("panneau", `left:${f(px)}px;width:${f(pw)}px;bottom:${f(H - SOL + H * 0.13)}px`,
      `<h2>Le design d'abord</h2><p>Je conçois et développe des sites et des applications. Ma démarche est d'abord front-end : une interface soignée, pensée comme une image, qui sert le propos et met l'information en avant avec cohérence et élégance.</p><p>Le site que tu parcours en est la preuve : dessiné, animé et codé à la main.</p>`);
    decor += trait(`M${f(px + pw / 2)} ${f(SOL)}V${f(SOL - H * 0.13)}`, "trait fort");
    x += mobile ? V : pw + 160;

    // 4. le carrefour : la plaque indique les quatre directions
    ancres.carrefour = x;
    const cw = mobile ? V * 0.7 : Math.max(380, V * 0.26);
    if (!mobile) decor += fontaineWallace(x + cw * 0.12, H * 0.3);
    decor += plaqueDirection(x + cw * (mobile ? 0.5 : 0.52), H * 0.42);
    x += cw;

    // 5. l'accueil, au milieu de la rue : le mur peint
    ancres.accueil = x;
    const murW = mobile ? V * 0.84 : Math.min(V * 0.5, 760), murH = Math.min(H * 0.66, SOL - 90);
    const murX = x + (mobile ? V * 0.08 : V * 0.25);
    const gW = murX - x + 40, gauche = haussmann(gW, H * 0.5, alea(3), { etages: 5 });
    element("immeuble", `left:${f(x - 40)}px;top:${f(SOL - gauche.T)}px;width:${f(gW)}px;height:${f(gauche.T)}px;cursor:default`, svg(gW, gauche.T, gauche.contenu));
    arriere += `<path class="plein" d="M${f(murX)} ${f(SOL)}V${f(SOL - murH)}h${f(murW * 0.62)}l${f(murW * 0.18)} ${f(-H * 0.05)}h${f(murW * 0.2)}V${f(SOL)}Z"/>`;
    const mur = element("mur", `left:${f(murX)}px;top:${f(SOL - murH)}px;width:${f(murW)}px;height:${f(murH)}px`,
      `<h1>Racha</h1><p class="devise">fait apparaître des choses.</p><p class="metier">Images 3D · Interfaces · Paris</p>
      ${panneauDirection("interfaces", "Interfaces", -1)}${panneauDirection("images", "Images 3D", 1)}`);
    $("h1", mur).style.fontSize = `${f((murW * 0.8) / 5.5)}px`;
    if (!mobile) decor += colonneMorris(murX + murW + V * 0.09, H * 0.42);
    decor += lampadaire(x + V * 0.95, H * 0.5);
    arrets.push({ x: x + V / 2, nom: "Accueil" });
    x += V;

    // 6. les immeubles des projets
    const bacheH0 = mobile ? Math.min(H * 0.46, (V * 0.84 * 0.58 * 16) / 9) : Math.min(H * 0.45, 500);
    ancres.images = x;
    PROJETS.forEach((p, i) => {
      const carre = p.format === "carre";
      const bh = carre ? bacheH0 * 0.62 : bacheH0, bw = carre ? bh : (bh * 9) / 16;
      const Hb = (bacheH0 / 0.68) * (0.96 + rnd() * 0.1);
      const W = Math.max(bw / 0.58, carre ? bw / 0.7 : 0);
      const im = haussmann(W, Hb, alea(i + 11), { bache: { w: bw, h: bh }, enseigne: p.titre, numero: i + 1 });
      const b = im.bache;
      const el = element("immeuble", `left:${f(x)}px;top:${f(SOL - im.T)}px;width:${f(W)}px;height:${f(im.T)}px`,
        svg(W, im.T, im.contenu) +
        `<span class="bache" style="left:${f(b.x)}px;top:${f(b.y)}px;width:${f(b.w)}px;height:${f(b.h)}px">
          <img src="${media("dessins", p.slug, "jpg")}" alt="" loading="lazy" decoding="async">
          <video class="dessin" muted loop playsinline preload="none" data-src="${media("dessins", p.slug)}"></video>
          <video class="couleur vide" muted loop playsinline preload="none" data-src="${media("films", p.slug)}" poster="${media("affiches", p.slug, "jpg")}"></video>
          <span class="etiquette"><span>${echapper(p.client.split(",")[0])}</span><span>${p.annee || ""}</span></span>
        </span>`, "a");
      el.href = `#projet/${p.slug}`;
      el.dataset.i = i;
      el.setAttribute("aria-label", `N° ${i + 1}, ${p.titre} : ouvrir le projet`);
      const it = { el, i, x, W, T: im.T, b, p, lampe: nouvelleLampe(b), charge: false, joue: false, trace: -1 };
      it.bacheEl = $(".bache", el); it.couleur = $(".couleur", el); it.dessin = $(".dessin", el);
      brancherLampe(it);
      immeubles.push(it);
      arrets.push({ x: x + W / 2, nom: `N° ${i + 1} · ${p.titre}`, projet: i });
      if (i % 2 === 1) decor += lampadaire(x + W, H * 0.5);
      else if (!mobile && i % 4 === 0) decor += arbre(x + W, H * 0.42, rnd, (W - bw) * 0.4);
      else { decor += potelet(x + W - 14) + potelet(x + W + 14); }
      if (i === 5 && !mobile) decor += banc(x + W * 0.2);
      x += W;
    });

    // 7. au bout à droite, la nuit : le formulaire de contact et les liens
    ancres.contact = x;
    const insta = (RACHA.instagram.match(/instagram\.com\/([^/?#]+)/) || [])[1] || "Instagram";
    const cpw = mobile ? V * 0.9 : Math.min(860, V * 0.64), cpx = x + (V - cpw) / 2, bas = H * (mobile ? 0.06 : 0.08);
    const ct = element("panneau contact", `left:${f(cpx)}px;width:${f(cpw)}px;bottom:${f(H - SOL + bas)}px;max-height:${f(SOL - bas - (mobile ? 64 : 84))}px`,
      `<div class="ct-texte">
        <h2>On en parle ?</h2>
        <p class="ct-intro">Envie de créer quelque chose de beau ? Écris-moi, qu'il s'agisse d'un projet, d'un test créatif ou juste de discuter 3D et interfaces. Je réponds toujours.</p>
        <ul class="liens">
          <li><span>E-mail</span><a href="mailto:${RACHA.email}">${echapper(RACHA.email)}</a></li>
          <li><span>Instagram</span><a href="${RACHA.instagram}" target="_blank" rel="noopener">@${echapper(insta)}</a></li>
        </ul>
        <button type="button" class="bouton creux retour" data-aller="accueil">← Revenir à l'accueil</button>
      </div>
      <form class="formulaire">
        <div class="rang"><label>Nom<input name="nom" autocomplete="name" required></label><label>E-mail<input name="email" type="email" autocomplete="email" required></label></div>
        <label>Objet<input name="objet"></label>
        <label>Message<textarea name="message" rows="4" required></textarea></label>
        <div class="envoi"><button class="bouton" type="submit">Envoyer</button><p class="etat" aria-live="polite"></p></div>
      </form>`);
    if (!mobile) [0.2, 0.8].forEach((t) => (decor += trait(`M${f(cpx + cpw * t)} ${f(SOL)}V${f(SOL - bas)}`, "trait fort")));
    if (!mobile && (V - cpw) / 2 > 260) { decor += terrasse(x + 70); decor += lampadaire(x + V - 50, H * 0.5); }
    const form = $("form", ct);
    if (saisie) [...form.elements].forEach((e, k) => { if (e.type !== "submit" && saisie[k] != null) e.value = saisie[k]; });
    form.addEventListener("submit", envoyer);
    arrets.push({ x: x + V / 2, nom: "Contact" });
    x += V;
    total = x;

    // trottoir, bordure, chaussée
    let sol = ligne(-60, SOL, total + 60, SOL, "trait fort");
    sol += ligne(-60, SOL + H * 0.055, total + 60, SOL + H * 0.055) + ligne(-60, SOL + H * 0.062, total + 60, SOL + H * 0.062, "trait fin");
    let joints = "";
    for (let jx = 20; jx < total; jx += 64) joints += `M${f(jx)} ${f(SOL + 3)}V${f(SOL + H * 0.052)}`;
    sol += trait(joints, "trait loin");
    decor = sol + decor;
    const dessous = document.createElement("div");
    dessous.style.cssText = "position:absolute;left:0;top:0;pointer-events:none";
    dessous.innerHTML = svg(total + 60, H, arriere);
    rue.prepend(dessous);
    const dessus = document.createElement("div");
    dessus.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;z-index:1";
    dessus.innerHTML = svg(total + 60, H, decor);
    rue.append(dessus);

    // lointain et ciel
    loin.innerHTML = toitsLointains(total * PARALLAXE_LOIN + V + 80, alea(5));
    const rc = alea(21);
    let c = `<div class="astre soleil"></div><div class="astre lune"><svg viewBox="0 0 52 52" width="52" height="52"><defs><mask id="croissant"><rect width="52" height="52" fill="#fff"/><circle cx="34.5" cy="19.5" r="18.5" fill="#000"/></mask></defs><circle class="lune-ombre" cx="26" cy="26" r="20.5"/><circle class="lune-clair" cx="26" cy="26" r="20.5" mask="url(#croissant)"/></svg></div>`;
    for (let k = 0; k < 60; k++) c += `<i class="etoile" style="left:${f(rc() * 100)}%;top:${f(rc() * 48)}%"></i>`;
    [[0.12, 0.12, 120, 55], [0.42, 0.2, 90, 70], [0.6, 0.08, 140, 48], [1.1, 0.16, 110, 60]].forEach(([cx, cy, w, d]) => {
      const dn = `M4 ${f(w * 0.36)}Q${f(w * 0.1)} ${f(w * 0.16)} ${f(w * 0.28)} ${f(w * 0.22)}Q${f(w * 0.38)} ${f(w * 0.02)} ${f(w * 0.58)} ${f(w * 0.14)}Q${f(w * 0.82)} ${f(w * 0.06)} ${f(w * 0.86)} ${f(w * 0.26)}Q${f(w * 0.99)} ${f(w * 0.3)} ${f(w * 0.96)} ${f(w * 0.36)}Z`;
      c += `<div class="nuage" style="left:${cx * V}px;top:${cy * H}px;animation-duration:${d}s">${svg(w, w * 0.4, `<path class="fond" d="${dn}"/>` + trait(dn))}</div>`;
    });
    for (let k = 0; k < 4; k++) c += `<div class="oiseau" style="top:${f(H * (0.12 + rc() * 0.2))}px;animation-delay:${f(-rc() * 50)}s;animation-duration:${f(38 + rc() * 20)}s"><svg width="16" height="8" viewBox="0 0 16 8"><path d="M1 6Q4 1 8 5Q12 1 15 6"/></svg></div>`;
    ciel.innerHTML = c;

    piste.style.height = `${Math.round(total - V + H)}px`;
    construirePlan();
    construirePassant();
    appliquerMode();
  }

  // ---------- deux modes : jour et nuit ----------
  // Au départ, la rue suit le réglage clair ou sombre du navigateur ; le bouton du coin, en haut à droite, change de mode. Le choix
  // est gardé ; s'il redevient celui du navigateur, il est oublié et la rue suit de nouveau le navigateur.
  const MODES = { jour: { papier: "#f3f1ec", encre: "#002fa7", nuit: 0 }, nuit: { papier: "#002fa7", encre: "#f3f1ec", nuit: 1 } };
  const CLE_MODE = "rue-racha-mode", sombre = matchMedia("(prefers-color-scheme: dark)");
  const lireChoix = () => { try { return localStorage.getItem(CLE_MODE); } catch { return null; } };
  let mode = MODES[lireChoix()] ? lireChoix() : sombre.matches ? "nuit" : "jour";
  function appliquerMode() {
    const m = MODES[mode], r = document.documentElement;
    r.style.setProperty("--papier", m.papier); r.style.setProperty("--encre", m.encre); r.style.setProperty("--nuit", m.nuit);
    r.dataset.mode = mode;
    $$(".bascule-mode [data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
    if (mode === "nuit") masquerIndice();
    dernierX = -1;
  }
  function changerMode(nouveau, depuis) {
    if (!MODES[nouveau] || nouveau === mode) return;
    try {
      if (nouveau === (sombre.matches ? "nuit" : "jour")) localStorage.removeItem(CLE_MODE);
      else localStorage.setItem(CLE_MODE, nouveau);
    } catch {}
    const basculer = () => { mode = nouveau; appliquerMode(); };
    if (!document.startViewTransition || reduit || !depuis) { basculer(); return; }
    // le nouveau mode s'ouvre en cercle depuis le bouton : pas de fondu, donc pas de couleur intermédiaire
    const r = depuis.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const rayon = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    document.startViewTransition(basculer).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${f(cx)}px ${f(cy)}px)`, `circle(${f(rayon)}px at ${f(cx)}px ${f(cy)}px)`] },
        { duration: 750, easing: "cubic-bezier(0.65, 0, 0.25, 1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(() => {});
  }
  sombre.addEventListener("change", () => { if (!MODES[lireChoix()]) { mode = sombre.matches ? "nuit" : "jour"; appliquerMode(); } });

  function envoyer(e) {
    e.preventDefault();
    const form = e.currentTarget, d = new FormData(form);
    const champ = (k) => String(d.get(k) || "").trim();
    const sujet = champ("objet") || "Prise de contact depuis le site";
    const corps = `${champ("message")}\n\n${champ("nom")} · ${champ("email")}`;
    location.href = `mailto:${RACHA.email}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
    $(".etat", form).textContent = "Ton logiciel de mail s'ouvre avec le message prêt : il ne reste qu'à l'envoyer.";
  }

  // ---------- le passant : Racha, rendu en 3D, marche quand la rue avance ----------
  // Deux bandes de 19 images (medias/passant, outils/avatar/marcher_mixamo.py) : l'image 0 debout (l'attente de Mixamo),
  // puis le cycle de marche de Mixamo en 18 images, vers la droite (racha-d) ou vers la gauche (racha-g), vu 16° au-dessus
  // de l'horizontale. Un cycle (deux pas) couvre 0,7471 fois la hauteur d'une image : la phase avance d'autant que la rue
  // défile, les pieds ne glissent pas. Ses pieds sont à 6,74 % du bas ; l'ombre est dans les images.
  // Quand la rue file vite, il court : la course « Fast Run » de Mixamo en 12 images (racha-course-d/-g), même
  // cadrage, image carrée pour ses jambes tendues ; un cycle couvre 1,4291 hauteur d'image.
  const PASSANT = { images: 18, ratio: 202 / 280, cycle: 0.7471, sol: 0.0674 };
  const COURSE = { images: 12, ratio: 1, cycle: 1.4291 };
  // vitesse de la rue, en hauteurs de Racha par seconde, lissée sur un quart de seconde : il se met à courir au-dessus
  // de COURIR, se remet à marcher sous MARCHER (l'écart évite qu'il hésite entre les deux)
  const COURIR = 7, MARCHER = 4;
  let vuePassant = -1, hPassant = 1, fouleeCourse = 0.04, vitessePassant = 0, court = false, avantPassant = 0;
  function construirePassant() {
    if (passant) passant.remove();
    const h = Math.round(H * 0.13), w = Math.round(h * PASSANT.ratio), wc = Math.round(h * COURSE.ratio), marge = Math.round((wc - w) / 2);
    foulee = (2 * Math.PI) / (PASSANT.cycle * h);
    fouleeCourse = (2 * Math.PI) / (COURSE.cycle * h);
    hPassant = h;
    passant = document.createElement("div");
    passant.className = "passant";
    passant.setAttribute("aria-hidden", "true");
    // ses pieds au milieu du trottoir, qui va de SOL à SOL + 5,5 % de la hauteur
    passant.style.cssText = `left:${Math.round(V * (V < 760 ? 0.08 : 0.15))}px;top:${SOL + Math.round(H * 0.028) - Math.round(h * (1 - PASSANT.sol))}px;width:${w}px;height:${h}px;--l:${w}px;--n:${PASSANT.images + 1}`;
    const course = `left:${-marge}px;right:${-marge}px;--l:${wc}px;--n:${COURSE.images}`;
    passant.innerHTML = `<span class="vue-passant marche vers-d" style="background-image:url(medias/passant/racha-d.webp)"></span>
      <span class="vue-passant marche vers-g" style="background-image:url(medias/passant/racha-g.webp)"></span>
      <span class="vue-passant course vers-d" style="background-image:url(medias/passant/racha-course-d.webp);${course}"></span>
      <span class="vue-passant course vers-g" style="background-image:url(medias/passant/racha-course-g.webp);${course}"></span>`;
    scene.append(passant);
    ["d", "g", "course-d", "course-g"].forEach((s) => { new Image().src = `medias/passant/racha-${s}.webp`; });
    vuePassant = -1;
    animerPassant(0);
  }
  function animerPassant(dx) {
    if (!passant) return;
    // la phase avance toujours ; c'est la bande (vers la droite ou vers la gauche) qui donne le sens
    const bouge = Math.abs(dx) > 0.15;
    const maintenant = performance.now(), dt = borne(maintenant - (avantPassant || maintenant - 16.7), 4, 50) / 1000;
    avantPassant = maintenant;
    vitessePassant += (Math.abs(dx) / hPassant / dt - vitessePassant) * (1 - Math.exp(-dt / 0.25));
    if (!court && !reduit && vitessePassant > COURIR) court = true;
    else if (court && vitessePassant < MARCHER) court = false;
    // au plus deux cycles de marche par seconde (au-delà il garderait un pas de marche plutôt que de trottiner), au plus
    // 2,4 cycles de course
    if (bouge) {
      phase += court ? Math.min(Math.abs(dx) * fouleeCourse, 2 * Math.PI * 2.4 * dt) : Math.min(Math.abs(dx) * foulee, 2 * Math.PI * 2 * dt);
      sens = dx > 0 ? 1 : -1;
    }
    allure += ((bouge ? 1 : 0) - allure) * 0.14;
    const enCourse = court && allure >= 0.35, n = enCourse ? COURSE.images : PASSANT.images;
    const k = allure < 0.35 ? 0 : (enCourse ? 0 : 1) + (Math.floor((phase / (2 * Math.PI)) * n) % n);
    const vue = (k * 2 + (sens > 0 ? 0 : 1)) * 2 + (enCourse ? 1 : 0);
    if (vue === vuePassant) return;
    vuePassant = vue;
    passant.dataset.sens = sens > 0 ? "d" : "g";
    passant.dataset.allure = enCourse ? "course" : "marche";
    passant.style.setProperty("--k", k);
  }

  // ---------- la lampe : la couleur apparaît là où l'on éclaire ----------
  function nouvelleLampe(b) {
    return { pts: Array.from({ length: 6 }, () => ({ x: b.w / 2, y: b.h / 2 })), cible: { x: b.w / 2, y: b.h / 2 }, r: 0, dedans: false, entree: 0, allumee: false, fantome: false, t: 0 };
  }
  function brancherLampe(it) {
    const zone = it.bacheEl;
    const pos = (e) => { const r = zone.getBoundingClientRect(); const k = it.b.w / r.width; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
    zone.addEventListener("pointerenter", (e) => { it.lampe.dedans = true; it.lampe.entree = performance.now(); survole = true; const p = pos(e); it.lampe.cible = p; it.lampe.pts.forEach((q) => Object.assign(q, p)); masquerIndice(); });
    zone.addEventListener("pointermove", (e) => { it.lampe.cible = pos(e); });
    zone.addEventListener("pointerleave", () => { it.lampe.dedans = false; });
  }
  function dessinerLampe(it) {
    const L = it.lampe, b = it.b;
    if (mode === "nuit") { // la nuit : toute la couleur, tout de suite, sans masque ni animation
      if (it.couleur.classList.contains("vide") || it.couleur.style.maskImage) {
        it.couleur.classList.remove("vide"); it.couleur.style.maskImage = it.couleur.style.webkitMaskImage = "";
      }
      L.r = 0;
      return;
    }
    const rayon = Math.max(b.w, b.h) * 0.24;
    let but = 0;
    if (L.allumee) but = Math.hypot(b.w, b.h) * 2; // le cercle doit couvrir la bâche depuis n'importe quel point
    else if (L.dedans) but = rayon;
    else if (L.fantome) {
      L.t += 0.016;
      L.cible = { x: b.w * (0.5 + 0.28 * Math.sin(L.t * 1.3)), y: b.h * (0.5 + 0.3 * Math.sin(L.t * 0.9 + 1)) };
      but = rayon * 0.85;
    }
    L.r += (but - L.r) * (L.allumee ? 0.06 : 0.14);
    if (L.allumee && !L.dedans) L.cible = { x: b.w / 2, y: b.h / 2 }; // sous la souris, la couleur part de la bulle
    L.pts[0].x += (L.cible.x - L.pts[0].x) * 0.38; L.pts[0].y += (L.cible.y - L.pts[0].y) * 0.38;
    for (let k = 1; k < L.pts.length; k++) { L.pts[k].x += (L.pts[k - 1].x - L.pts[k].x) * 0.3; L.pts[k].y += (L.pts[k - 1].y - L.pts[k].y) * 0.3; }
    if (L.r < 0.6) { if (!it.couleur.classList.contains("vide")) { it.couleur.classList.add("vide"); it.couleur.style.maskImage = it.couleur.style.webkitMaskImage = ""; } return; }
    it.couleur.classList.remove("vide");
    const g = L.pts.map((q, k) => {
      const r = L.r * (1 - k * 0.13);
      return `radial-gradient(circle ${f(r)}px at ${f(q.x)}px ${f(q.y)}px, #000 ${f(r * 0.55)}px, transparent ${f(r)}px)`;
    }).join(",");
    it.couleur.style.webkitMaskImage = g; it.couleur.style.maskImage = g;
  }

  // ---------- le reflet fantôme de la lampe sur le premier immeuble, jusqu'au premier survol ----------
  function masquerIndice() {
    immeubles.forEach((it) => (it.lampe.fantome = false));
  }

  // ---------- le plan de la rue ----------
  function construirePlan() {
    const l = $(".plan .ligne");
    l.querySelectorAll(".num").forEach((n) => n.remove());
    arrets.forEach((a, k) => {
      if (a.horsPlan) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "num" + (a.projet == null ? " section" : "");
      b.style.left = `${(scrollPour(a.x) / (total - V)) * 100}%`;
      b.textContent = a.projet == null ? a.nom : a.projet + 1;
      b.setAttribute("aria-label", `Aller à ${a.nom}`);
      b.addEventListener("click", () => allerA(a.x));
      a.bouton = b;
      l.append(b);
    });
  }
  const scrollPour = (xCentre) => borne(xCentre - V / 2, 0, total - V);
  function allerA(xCentre) { window.scrollTo({ top: scrollPour(xCentre), behavior: reduit ? "auto" : "instant" }); }
  // la molette ou le pavé tactile glissés de côté font aussi avancer la rue
  addEventListener("wheel", (e) => {
    if (ouvertIdx >= 0 || liste.classList.contains("ouvert")) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); window.scrollBy(0, e.deltaX); return; }
    // au-dessus du panneau de contact, la molette fait avancer la rue comme partout ailleurs, sauf quand le champ de
    // message ou le panneau ont encore de quoi défiler dans ce sens (le panneau retient la molette : overscroll contain)
    const panneau = e.target.closest?.(".panneau.contact");
    if (!panneau) return;
    const peutDefiler = (el) => el && (e.deltaY > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0);
    if (peutDefiler(e.target.closest("textarea")) || peutDefiler(panneau)) return;
    e.preventDefault();
    window.scrollBy(0, e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? V : 1));
  }, { passive: false });
  // pendant la saisie du formulaire sur un téléphone, la rue ne bouge pas (le téléphone fait défiler la page vers le
  // champ) ; à la souris, elle reste libre
  document.addEventListener("focusin", (e) => { if (tactile && e.target.closest(".formulaire")) { saisieActive = true; fige = window.scrollY; } });
  document.addEventListener("focusout", (e) => {
    if (!tactile || !e.target.closest(".formulaire")) return;
    saisieActive = false;
    if (Math.abs(window.scrollY - fige) > 2) window.scrollTo(0, fige);
  });

  // ---------- la boucle ----------
  let rueEnPause = false;
  function boucle() {
    // une page ouverte cache la rue : ses vidéos s'arrêtent et la boucle ne calcule plus rien, jusqu'à la fermeture
    if (ouvertIdx >= 0 || liste.classList.contains("ouvert")) {
      if (!rueEnPause) {
        rueEnPause = true;
        immeubles.forEach((it) => { if (it.joue) { it.joue = false; it.dessin.pause(); it.couleur.pause(); } });
      }
      requestAnimationFrame(boucle);
      return;
    }
    rueEnPause = false;
    const cible = saisieActive ? fige : window.scrollY;
    courant += (cible - courant) * (reduit ? 1 : 0.11);
    if (Math.abs(cible - courant) < 0.3) courant = cible;
    const x = courant;
    animerPassant(x - precedent);
    precedent = x;
    rue.style.transform = `translate3d(${f(-x)}px,0,0)`;
    loin.style.transform = `translate3d(${f(-x * PARALLAXE_LOIN)}px,0,0)`;

    if (Math.abs(x - dernierX) > 0.5) {
      dernierX = x;
      const cx = x + V / 2, pr = total > V ? borne(x / (total - V), 0, 1) : 0;
      // le soleil traverse le ciel le long de la rue ; la nuit, la lune reste en haut à droite
      const soleil = $(".soleil", ciel), lune = $(".lune", ciel);
      if (soleil) {
        soleil.style.left = `${f(V * (0.86 - pr * 0.7))}px`;
        soleil.style.top = `${f(H * (0.2 - Math.sin(pr * Math.PI) * 0.08))}px`;
        lune.style.left = `${f(Math.min(V * 0.88, V - 76))}px`; lune.style.top = `${f(H * 0.09)}px`;
      }
      $(".plan .rempli").style.width = `${(total > V ? borne(x / (total - V), 0, 1) : 0) * 100}%`;
      // l'arrêt le plus proche
      let proche = null, dmin = Infinity;
      arrets.forEach((s) => { const d = Math.abs(s.x - cx); if (d < dmin) { dmin = d; proche = s; } });
      arrets.forEach((s) => s.bouton && s.bouton.classList.toggle("ici", s === proche && dmin < V * 0.4));
      // menu actif
      const section = cx < ancres.interfaces - 40 ? "apropos" : cx < ancres.carrefour ? "interfaces" : cx < ancres.images ? "" : cx < ancres.contact ? "images" : "contact";
      $$(".menu [data-aller]").forEach((m) => m.classList.toggle("actif", m.dataset.aller === section));
    }

    // tracé des immeubles, vidéos, lampes ; au plus une nouvelle vidéo par image, pour ne pas saccader le défilement
    let nouveauxChargements = 0;
    if (!chargementAvatar && ancres.interfaces && x < ancres.interfaces) prechargerAvatar();
    immeubles.forEach((it) => {
      const gauche = it.x - x;
      const trace = reduit ? 1 : borne((V - gauche) / (V * 0.42), 0, 1);
      if (Math.abs(trace - it.trace) > 0.004) { it.trace = trace; it.el.style.setProperty("--trace", trace.toFixed(3)); }
      const visible = gauche < V * 1.15 && gauche + it.W > -V * 0.15;
      if (visible && !it.charge && nouveauxChargements < 1) {
        it.dessin.src = it.dessin.dataset.src; it.couleur.src = it.couleur.dataset.src;
        it.dessin.preload = it.couleur.preload = "auto"; it.charge = true; nouveauxChargements++;
      } else if (it.charge && !it.joue && (gauche > V * 4 || gauche + it.W < -V * 3)) {
        // loin de l'écran : la vidéo rend sa mémoire, elle se rechargera (depuis le cache) au retour
        it.dessin.removeAttribute("src"); it.couleur.removeAttribute("src"); it.dessin.load(); it.couleur.load(); it.charge = false;
      }
      if (visible && trace > 0.5 && !it.joue && it.charge) { it.joue = true; jouer(it); }
      else if ((!visible || trace <= 0.5) && it.joue) { it.joue = false; it.dessin.pause(); it.couleur.pause(); }
      const centreEcran = gauche + it.W / 2 - V / 2;
      // de jour : la bulle suit la souris, puis la couleur remplit la bâche si la souris s'y attarde ;
      // sur téléphone, la bâche s'allume quand l'immeuble passe au centre. La nuit, la couleur est toujours là.
      const L = it.lampe;
      L.allumee = (tactile && Math.abs(centreEcran) < V * 0.22 && trace > 0.95) || (L.dedans && performance.now() - L.entree > 1100);
      it.el.classList.toggle("allumee", mode === "nuit" || L.allumee);
      if (visible) dessinerLampe(it);
    });
    segments.forEach((s) => {
      if (s.type === "atelier") {
        const trace = reduit ? 1 : borne((V - (s.x - x)) / (V * 0.5), 0, 1);
        s.ecrans.forEach((e) => e.style.setProperty("--trace", trace.toFixed(3)));
      }
    });
    requestAnimationFrame(boucle);
  }
  function jouer(it) {
    const a = it.dessin, b = it.couleur;
    const go = () => { b.currentTime = a.currentTime; a.play().catch(() => {}); b.play().catch(() => {}); };
    if (a.readyState >= 2) go(); else a.addEventListener("loadeddata", go, { once: true });
  }
  setInterval(() => { // garder le dessin et la couleur synchronisés
    immeubles.forEach((it) => { if (it.joue && Math.abs(it.dessin.currentTime - it.couleur.currentTime) > 0.12) it.couleur.currentTime = it.dessin.currentTime; });
  }, 1500);

  // ---------- l'intérieur d'un projet ----------
  function ouvrir(i, depuis) {
    const p = PROJETS[i];
    ouvertIdx = i;
    const fiche = [
      ["Client", p.client], ["Lieu", p.lieu], ["Année", p.annee || `<span class="a-completer">à compléter</span>`],
      ["Durée", formatDuree(p.duree)], ["Format", { vertical: "Vertical, 9:16", carre: "Carré, 1:1" }[p.format]],
    ].filter(([, v]) => v);
    const prec = PROJETS[(i - 1 + PROJETS.length) % PROJETS.length], suiv = PROJETS[(i + 1) % PROJETS.length];
    interieur.innerHTML = `
      <div class="haut">
        <button type="button" class="fermer" data-fermer>Retour <kbd>Échap</kbd></button>
      </div>
      <div class="grille">
        <div class="film">
          <div class="cadre ${p.format === "carre" ? "carre" : ""}"><video data-src="${media("films-son", p.slug)}" poster="${media("affiches", p.slug, "jpg")}" playsinline loop muted preload="none"></video></div>
          <div class="commandes">
            <button type="button" data-lecture aria-label="Pause">${icone("pause")}</button>
            <div class="avance" data-avance aria-label="Avancer dans le film"><i></i></div>
            <button type="button" data-son aria-label="Activer le son">${icone("muet")}</button>
          </div>
          ${p.paysage ? `<div class="versions" role="group" aria-label="Version du film"><button type="button" aria-pressed="true" data-version="${p.slug}">Verticale</button><button type="button" aria-pressed="false" data-version="${p.paysage}">Horizontale</button></div>` : ""}
        </div>
        <article class="recit defile">
          <p class="accroche">${echapper(p.accroche)}</p>
          <h2>${echapper(p.titre)}</h2>
          <p class="phrase">${echapper(p.phrase)}</p>
          <p class="texte">${echapper(p.texte)}</p>
          <dl class="fiche">${fiche.map(([k, v]) => `<dt>${k}</dt><dd>${typeof v === "string" && !v.startsWith("<") ? echapper(v) : v}</dd>`).join("")}
            <dt>Outils</dt><dd class="pastilles">${p.outils.map((o) => `<span>${o}</span>`).join("")}</dd></dl>
          <p class="credits">${echapper(p.credits)}</p>
          ${p.comparaison ? `<section class="comparaison"><h3>Le décor, puis la 3D</h3><div class="zone"><img decoding="async" src="medias/comparaisons/${p.slug}-avant.jpg" alt="${echapper(p.avantAlt)}"><img class="apres" src="medias/comparaisons/${p.slug}-apres.jpg" alt="${echapper(p.apresAlt)}"></div><p>${tactile ? "Fais glisser ton doigt" : "Passe la souris"} : ${echapper(p.consigne)}</p></section>` : ""}
          ${p.extra ? `<section class="supplement"><h3>L'apparition de Roger</h3><video data-differee data-src="${media("films", p.extra)}" muted loop playsinline preload="none"></video></section>` : ""}
          <nav class="suite" aria-label="Projets voisins">
            <button type="button" data-voisin="${(i - 1 + PROJETS.length) % PROJETS.length}"><span>← N° ${((i - 1 + PROJETS.length) % PROJETS.length) + 1}</span><strong>${echapper(prec.titre)}</strong></button>
            <button type="button" data-voisin="${(i + 1) % PROJETS.length}"><span>N° ${((i + 1) % PROJETS.length) + 1} →</span><strong>${echapper(suiv.titre)}</strong></button>
          </nav>
        </article>
      </div>`;
    brancherFilm();
    differer(interieur);
    if (p.comparaison) brancherComparaison($(".comparaison .zone", interieur), p.lampe);
    if (depuis && !reduit) {
      const r = depuis.getBoundingClientRect();
      scene.style.transformOrigin = `${f(r.left + r.width / 2)}px ${f(r.top + r.height / 2)}px`;
      scene.classList.add("zoom");
    }
    interieur.classList.add("ouvert");
    document.body.style.overflow = "hidden";
    setTimeout(() => interieur.focus({ preventScroll: true }), 50);
    if (location.hash !== `#projet/${p.slug}`) history.pushState({ projet: i }, "", `#projet/${p.slug}`);
  }
  // les vidéos plus bas dans une page ne se chargent qu'en arrivant à l'écran, et s'arrêtent en le quittant
  let observateurPage = null;
  function differer(racine) {
    observateurPage?.disconnect();
    observateurPage = new IntersectionObserver((entrees) => entrees.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) { if (!v.getAttribute("src")) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
    }), { rootMargin: "200px" });
    $$("video[data-differee]", racine).forEach((v) => observateurPage.observe(v));
  }
  function fermer(depuisHistorique) {
    if (ouvertIdx < 0) return;
    observateurPage?.disconnect();
    observateurAtelier?.disconnect();
    const i = ouvertIdx;
    ouvertIdx = -1;
    interieur.classList.remove("ouvert");
    scene.classList.remove("zoom");
    document.body.style.overflow = "";
    $$("video", interieur).forEach((v) => v.pause());
    setTimeout(() => { if (ouvertIdx < 0) interieur.innerHTML = ""; }, 500);
    if (!depuisHistorique && (location.hash.startsWith("#projet/") || location.hash === "#a-propos")) history.pushState({}, "", location.pathname);
    const it = immeubles[i];
    if (it) it.el.focus({ preventScroll: true });
  }
  function icone(n) {
    const d = { pause: "M4 3h3v10H4zM9 3h3v10H9z", lecture: "M4 2.5l9 5.5-9 5.5z", muet: "M2 6h3l4-3v10l-4-3H2zM11 6l4 4M15 6l-4 4", son: "M2 6h3l4-3v10l-4-3H2zM11.5 5.5a3.5 3.5 0 0 1 0 5M13 3.5a6 6 0 0 1 0 9" }[n];
    return `<svg width="16" height="16" viewBox="0 0 16 16" fill="${n === "pause" || n === "lecture" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="${d}"/></svg>`;
  }
  function brancherFilm() {
    const v = $(".film video", interieur), bL = $("[data-lecture]", interieur), bS = $("[data-son]", interieur), av = $("[data-avance]", interieur);
    // le film se charge une fois la page ouverte (ou tout de suite si l'on passe d'un projet à l'autre)
    const lancer = () => { if (!v.isConnected) return; v.src = v.dataset.src; v.play().catch(() => {}); };
    setTimeout(lancer, interieur.classList.contains("ouvert") || reduit ? 0 : 850);
    bL.addEventListener("click", () => { if (v.paused) v.play(); else v.pause(); });
    v.addEventListener("play", () => { bL.innerHTML = icone("pause"); bL.setAttribute("aria-label", "Pause"); });
    v.addEventListener("pause", () => { bL.innerHTML = icone("lecture"); bL.setAttribute("aria-label", "Lecture"); });
    bS.addEventListener("click", () => { v.muted = !v.muted; bS.innerHTML = icone(v.muted ? "muet" : "son"); bS.setAttribute("aria-label", v.muted ? "Activer le son" : "Couper le son"); });
    v.addEventListener("timeupdate", () => { if (v.duration) $("i", av).style.width = `${(v.currentTime / v.duration) * 100}%`; });
    av.addEventListener("click", (e) => { const r = av.getBoundingClientRect(); if (v.duration) v.currentTime = ((e.clientX - r.left) / r.width) * v.duration; });
    $$("[data-version]", interieur).forEach((b) => b.addEventListener("click", () => {
      $$("[data-version]", interieur).forEach((o) => o.setAttribute("aria-pressed", o === b));
      const paysage = b.dataset.version.endsWith("paysage");
      $(".film .cadre", interieur).classList.toggle("paysage", paysage);
      v.src = media("films-son", b.dataset.version); v.play().catch(() => {});
    }));
  }
  function brancherComparaison(zone, [cx, cy] = [0.5, 0.62]) { // cx, cy : centre du trajet de la lampe automatique, en part de l'image
    const apres = $(".apres", zone);
    const pts = Array.from({ length: 6 }, () => ({ x: -999, y: -999 }));
    let cible = { x: -999, y: -999 }, r = 0, dedans = false, actif = true, fantome = true, t = 0;
    const pos = (e) => { const b = zone.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    zone.addEventListener("pointerenter", (e) => { fantome = false; dedans = true; cible = pos(e); pts.forEach((q) => Object.assign(q, cible)); });
    zone.addEventListener("pointerdown", (e) => { fantome = false; dedans = true; cible = pos(e); pts.forEach((q) => Object.assign(q, cible)); });
    zone.addEventListener("pointermove", (e) => { cible = pos(e); });
    zone.addEventListener("pointerleave", () => { dedans = false; });
    zone.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") dedans = false; });
    const tour = () => {
      if (!actif || !zone.isConnected) return;
      const R = zone.clientWidth * 0.4;
      if (fantome) {
        t += 0.016;
        cible = { x: zone.clientWidth * (cx + 0.22 * Math.sin(t * 1.1)), y: zone.clientHeight * (cy + 0.12 * Math.sin(t * 0.8 + 1)) };
        if (pts[0].x < -900) pts.forEach((q) => Object.assign(q, cible));
      }
      r += ((dedans || fantome ? R : 0) - r) * 0.14;
      pts[0].x += (cible.x - pts[0].x) * 0.38; pts[0].y += (cible.y - pts[0].y) * 0.38;
      for (let k = 1; k < pts.length; k++) { pts[k].x += (pts[k - 1].x - pts[k].x) * 0.3; pts[k].y += (pts[k - 1].y - pts[k].y) * 0.3; }
      const g = r < 0.6 ? "linear-gradient(transparent,transparent)" : pts.map((q, k) => { const rr = r * (1 - k * 0.13); return `radial-gradient(circle ${f(rr)}px at ${f(q.x)}px ${f(q.y)}px, #000 ${f(rr * 0.55)}px, transparent ${f(rr)}px)`; }).join(",");
      apres.style.webkitMaskImage = g; apres.style.maskImage = g;
      requestAnimationFrame(tour);
    };
    tour();
  }

  // ---------- la liste ----------
  function construireListe() {
    const ol = $("ol", liste), ap = $(".apercu-liste");
    ol.innerHTML = PROJETS.map((p, i) => `<li><button type="button" data-ouvrir="${i}"><span class="n">N° ${i + 1}</span><span class="t">${echapper(p.titre)}</span><span class="c">${echapper(p.client)}</span><span class="a">${p.annee || "—"}</span></button></li>`).join("");
    $$("button", ol).forEach((b) => {
      b.addEventListener("pointerenter", () => { ap.src = media("affiches", PROJETS[b.dataset.ouvrir].slug, "jpg"); ap.style.opacity = 1; });
      b.addEventListener("pointerleave", () => (ap.style.opacity = 0));
    });
    liste.addEventListener("pointermove", (e) => { ap.style.left = `${e.clientX + 24}px`; ap.style.top = `${Math.min(e.clientY - 60, innerHeight - 280)}px`; });
  }
  const ouvrirListe = () => { liste.classList.add("ouvert"); document.body.style.overflow = "hidden"; liste.focus({ preventScroll: true }); };
  const fermerListe = () => { liste.classList.remove("ouvert"); document.body.style.overflow = ""; $(".apercu-liste").style.opacity = 0; };

  // ---------- événements ----------
  const versAPropos = (e) => { if (e.target.closest?.('[data-aller="apropos"], [data-apropos]')) prechargerAvatar().catch(() => {}); };
  document.addEventListener("pointerover", versAPropos, { passive: true });
  document.addEventListener("focusin", versAPropos);
  document.addEventListener("click", (e) => {
    const bm = e.target.closest(".bascule-mode [data-mode]");
    if (bm) { changerMode(bm.dataset.mode, bm); return; }
    if (e.target.closest("[data-apropos]")) { e.preventDefault(); ouvrirAPropos(); return; }
    if (e.target.closest("[data-vers-contact]")) { fermer(); window.scrollTo({ top: total - V, behavior: "instant" }); return; }
    const im = e.target.closest(".immeuble[data-i]");
    if (im) { e.preventDefault(); ouvrir(+im.dataset.i, $(".bache", im)); return; }
    const al = e.target.closest("[data-aller]");
    if (al) {
      e.preventDefault(); fermerListe();
      const k = al.dataset.aller;
      if (k === "accueil") allerA(ancres.accueil + V / 2);
      else if (k === "images") allerA(immeubles[0].x + immeubles[0].W / 2);
      else if (k === "interfaces") allerA(arrets.find((a) => a.nom === "Interfaces").x);
      else if (k === "apropos") window.scrollTo({ top: 0, behavior: "instant" });
      else if (k === "contact") window.scrollTo({ top: total - V, behavior: "instant" });
      return;
    }
    if (e.target.closest("[data-fermer]")) { fermer(); return; }
    const vs = e.target.closest("[data-voisin]");
    if (vs) { const i = +vs.dataset.voisin; allerA(immeubles[i].x + immeubles[i].W / 2); ouvrir(i); return; }
    if (e.target.closest(".ouvrir-liste")) { ouvrirListe(); return; }
    if (e.target.closest(".fermer-liste")) { fermerListe(); return; }
    const ol = e.target.closest("[data-ouvrir]");
    if (ol) { const i = +ol.dataset.ouvrir; fermerListe(); allerA(immeubles[i].x + immeubles[i].W / 2); ouvrir(i); return; }
    const ec = e.target.closest(".ecran");
    if (ec) { ouvrirInterface(+ec.dataset.interface); return; }
    const sv = e.target.closest("[data-interface-suivante]");
    if (sv) ouvrirInterface(+sv.dataset.interfaceSuivante);
  });
  // ---------- l'atelier de Racha : le décor dessiné de la page « À propos de moi » ----------
  // On entre dans l'immeuble « Ici travaille Racha » : un atelier sous les toits, une verrière sur Paris, deux de ses
  // affiches au mur, une suspension qui s'allume la nuit. Les repères viennent du cadrage de l'avatar
  // (outils/avatar/avatar3d-source.js : caméra à 52 % de sa taille, champ de 24°) : dans le cadre 3D, l'horizon est à
  // 48,2 % de la hauteur ; le mur du fond, posé 1,40 m derrière lui, rejoint le sol à 84 %, et 1 m sur ce mur y mesure
  // 38,3 % de la hauteur du cadre.
  let observateurAtelier = null;
  function dessinerAtelier(fig) {
    const zone = $(".decor-atelier", fig), boite = $(".scene3d", fig);
    if (!zone || !boite) return;
    const rz = zone.getBoundingClientRect(), rb = boite.getBoundingClientRect();
    const W = rz.width, Hz = rz.height;
    if (!W || !Hz || !rb.height) return;
    const bx = rb.left - rz.left, by = rb.top - rz.top, bw = rb.width, bh = rb.height;
    const cx = bx + bw / 2, horizon = by + bh * 0.482, raccord = by + bh * 0.84, m = bh * 0.383;
    const rnd = alea(11);
    let s = "";

    // mur et sol, à peine teintés ; plinthe ; lames du parquet vers le point de fuite
    s += `<rect class="teinte teinte-mur" x="0" y="0" width="${f(W)}" height="${f(raccord)}"/>`;
    s += `<rect class="teinte teinte-sol" x="0" y="${f(raccord)}" width="${f(W)}" height="${f(Hz - raccord)}"/>`;
    let lames = "";
    const pasLame = m * 0.17, t = (Hz - horizon) / (raccord - horizon);
    for (let k = -80; k <= 80; k++) {
      const xr = cx + k * pasLame, xb = cx + (xr - cx) * t;
      if (Math.max(xr, xb) < -20 || Math.min(xr, xb) > W + 20) continue;
      lames += `M${f(xr)} ${f(raccord)}L${f(xb)} ${f(Hz)}`;
    }
    s += trait(lames, "trait loin");

    // la verrière, à sa droite : vitres, toits de Paris au loin, lune et fenêtres allumées la nuit
    const x0 = cx + m * 0.08, x1 = Math.min(W - m * 0.22, cx + m * 1.4), appui = raccord - m * 0.82, linteau = Math.max(22, raccord - m * 3.1);
    if (x1 - x0 > m * 0.5) {
      s += `<defs><clipPath id="vitre-atelier"><rect x="${f(x0)}" y="${f(linteau)}" width="${f(x1 - x0)}" height="${f(appui - linteau)}"/></clipPath></defs>`;
      s += `<rect class="fond" x="${f(x0)}" y="${f(linteau)}" width="${f(x1 - x0)}" height="${f(appui - linteau)}"/>`;
      let dehors = "", toits = "", allumees = "";
      const base = appui - m * 0.02;
      for (let x = x0 - m * 0.1; x < x1 + m * 0.1;) {
        const l = m * (0.18 + rnd() * 0.2), haut = m * (0.14 + rnd() * 0.2), toit = m * (0.07 + rnd() * 0.06), retrait = l * 0.12;
        toits += `M${f(x)} ${f(base)}V${f(base - haut)}L${f(x + retrait)} ${f(base - haut - toit)}H${f(x + l - retrait)}L${f(x + l)} ${f(base - haut)}V${f(base)}`;
        toits += `M${f(x)} ${f(base - haut)}H${f(x + l)}`;
        if (rnd() < 0.7) { const c = x + l * (0.25 + rnd() * 0.45), ch = m * 0.06; toits += `M${f(c)} ${f(base - haut - toit)}v${f(-ch)}h${f(m * 0.04)}v${f(ch)}`; }
        for (let e = 0; e < 2; e++) for (let k = 0; k < 3; k++) {
          const fx = x + l * (0.16 + k * 0.27), fy = base - haut + m * (0.035 + e * 0.075);
          if (fy > base - m * 0.05) continue;
          dehors += cadre(fx, fy, l * 0.12, m * 0.045, "trait fin");
          if (rnd() < 0.35) allumees += `<rect class="vitre-allumee" x="${f(fx)}" y="${f(fy)}" width="${f(l * 0.12)}" height="${f(m * 0.045)}"/>`;
        }
        x += l + m * (0.01 + rnd() * 0.05);
      }
      const nx = x0 + (x1 - x0) * 0.68, ny = linteau + (appui - linteau) * 0.3, nr = m * 0.075;  // nuage le jour, lune la nuit
      dehors += `<g class="jour-seulement"><path class="trait fin" d="M${f(nx - nr * 2.4)} ${f(ny)}a${f(nr)} ${f(nr)} 0 0 1 ${f(nr * 1.4)} ${f(-nr * 0.9)}a${f(nr * 1.3)} ${f(nr * 1.3)} 0 0 1 ${f(nr * 2.3)} ${f(-nr * 0.3)}a${f(nr)} ${f(nr)} 0 0 1 ${f(nr * 1.3)} ${f(nr * 1.2)}Z"/></g>`;
      dehors += `<circle class="lune-atelier" cx="${f(nx)}" cy="${f(ny - nr)}" r="${f(nr * 0.85)}"/>`;
      for (let k = 0; k < 9; k++) dehors += `<circle class="etoile-atelier" cx="${f(x0 + (x1 - x0) * rnd())}" cy="${f(linteau + (appui - linteau) * rnd() * 0.5)}" r="1"/>`;
      s += `<g clip-path="url(#vitre-atelier)">${dehors}${trait(toits, "trait fin")}${allumees}</g>`;
      // l'ossature d'acier de la verrière : trois travées, des traverses régulières
      let acier = "";
      for (let k = 1; k < 3; k++) acier += `M${f(x0 + ((x1 - x0) * k) / 3)} ${f(linteau)}V${f(appui)}`;
      const rangs = Math.max(2, Math.round((appui - linteau) / (m * 0.42)));
      for (let k = 1; k < rangs; k++) acier += `M${f(x0)} ${f(linteau + ((appui - linteau) * k) / rangs)}H${f(x1)}`;
      s += trait(acier) + cadre(x0, linteau, x1 - x0, appui - linteau, "trait fort");
      s += ligne(x0 - m * 0.06, appui, x1 + m * 0.06, appui, "trait fort") + ligne(x0 - m * 0.04, appui + m * 0.05, x1 + m * 0.04, appui + m * 0.05, "trait fin");
    }

    // deux affiches de ses projets, accrochées au mur libre à sa gauche
    const libre = cx - m * 0.36, cadres = [];
    const accrocher = (p, xc, yc, w, ratio) => {
      if (!p || xc - w / 2 < 6) return "";
      const h = w * ratio, x = xc - w / 2, y = yc - h / 2, marge = w * 0.09, clou = y - h * 0.16;
      cadres.push({ g: x, d: x + w, clou });
      return ligne(x + w * 0.2, y, xc, clou, "trait fin") + ligne(x + w * 0.8, y, xc, clou, "trait fin") + `<circle class="plein" cx="${f(xc)}" cy="${f(clou)}" r="1.6"/>`
        + `<rect class="fond" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`
        + `<image href="medias/affiches/${p.slug}.jpg" x="${f(x + marge)}" y="${f(y + marge)}" width="${f(w - 2 * marge)}" height="${f(h - 2 * marge)}" preserveAspectRatio="xMidYMid slice"/>`
        + cadre(x, y, w, h, "trait fort") + cadre(x + marge, y + marge, w - 2 * marge, h - 2 * marge, "trait fin");
    };
    const wa = Math.min(m * 0.4, libre * 0.42);
    s += accrocher(PROJETS[0], libre * 0.62, raccord - m * 1.52, wa, 16 / 9);
    if (libre > m * 0.95) s += accrocher(PROJETS[1], libre * 0.62 - wa * 1.12, raccord - m * 1.72, wa * 0.72, 16 / 9);

    // une suspension au-dessus de son épaule ; la nuit, elle s'allume. Au-dessus d'un cadre, elle remonte plus haut que
    // son clou ; sans la place, elle n'est pas dessinée.
    const lx = Math.max(m * 0.3, cx - m * 0.62), abat = m * 0.15;
    let ly = Math.max(m * 0.5, by + bh * 0.01);
    cadres.forEach((c) => { if (lx + abat > c.g - 4 && lx - abat < c.d + 4) ly = Math.min(ly, c.clou - abat - 8); });
    if (ly > 10) {
      s += `<circle class="halo" cx="${f(lx)}" cy="${f(ly + abat)}" r="${f(m * 0.9)}"/>`;
      s += ligne(lx, 0, lx, ly, "trait fin");
      s += `<path class="vitre-allumee" d="M${f(lx - abat * 0.3)} ${f(ly)}L${f(lx - abat)} ${f(ly + abat)}H${f(lx + abat)}L${f(lx + abat * 0.3)} ${f(ly)}Z"/>`;
      s += trait(`M${f(lx - abat * 0.3)} ${f(ly)}L${f(lx - abat)} ${f(ly + abat)}H${f(lx + abat)}L${f(lx + abat * 0.3)} ${f(ly)}Z`, "trait fort");
    }

    // une plante en pot, au pied de la verrière
    const px = Math.min(W - m * 0.3, x1 - m * 0.05), pb = raccord + (Hz - raccord) * 0.3, pw = m * 0.24, ph = m * 0.2;
    if (px - cx > m * 0.55) {
      s += `<path class="fond" d="M${f(px - pw / 2)} ${f(pb - ph)}H${f(px + pw / 2)}L${f(px + pw * 0.38)} ${f(pb)}H${f(px - pw * 0.38)}Z"/>`;
      s += trait(`M${f(px - pw / 2)} ${f(pb - ph)}H${f(px + pw / 2)}L${f(px + pw * 0.38)} ${f(pb)}H${f(px - pw * 0.38)}Z`, "trait fort");
      let feuilles = "";
      [-0.9, -0.55, -0.2, 0.15, 0.5, 0.85].forEach((a, k) => {
        const hauteur = m * (0.42 + (k % 3) * 0.12), dx = a * m * 0.36;
        feuilles += `M${f(px + a * pw * 0.2)} ${f(pb - ph)}Q${f(px + dx * 0.3)} ${f(pb - ph - hauteur * 0.7)} ${f(px + dx)} ${f(pb - ph - hauteur)}`;
        feuilles += `Q${f(px + dx * 0.8)} ${f(pb - ph - hauteur * 0.55)} ${f(px + a * pw * 0.2)} ${f(pb - ph)}`;
      });
      s += trait(feuilles);
    }

    // la coupe : l'atelier s'arrête net, le texte commence
    if (W < innerWidth * 0.9) s += ligne(W - 0.8, 0, W - 0.8, Hz, "trait fort");
    zone.innerHTML = svg(W, Hz, s);
  }

  // ---------- la page « À propos de moi », au bout de la rue (textes repris du site actuel) ----------
  function ouvrirAPropos() {
    ouvertIdx = 200;
    interieur.innerHTML = `
      <div class="haut"><button type="button" class="fermer" data-fermer>Retour <kbd>Échap</kbd></button></div>
      <div class="grille grille-apropos">
        <figure class="portrait atelier" role="img" aria-label="Racha, l'avatar 3D de Sacha Buttet, dans son atelier">
          <div class="decor-atelier" aria-hidden="true"></div>
          <div class="scene3d"><img class="affiche" src="medias/apropos/racha.webp" alt="" draggable="false"></div>
        </figure>
        <article class="recit defile">
          <p class="accroche">Sacha Buttet</p>
          <h2>Call me Racha</h2>
          <p class="phrase">Je m'appelle Sacha, mais quand je crée, appelle-moi Racha.</p>
          <p class="texte">Racha, c'est mon alter ego visuel. Celui qui modélise, anime, imagine. Celui qui transforme des rues parisiennes en décors de rêve, fait courir des robots ou tomber des citrons. Racha, c'est la version 3D de moi — celle qui parle avec des images.</p>
          <h3>Ce que je fais</h3>
          <p class="texte">Je crée des images fixes ou animées, entièrement en 3D ou en mix avec des prises de vue réelles. Je modélise, j'anime, j'éclaire, je texture. Je fais de la post-prod, je m'occupe du compositing, je donne une vie propre à chaque projet.</p>
          <div class="oeuvres oeuvres-images">${PROJETS.slice(0, 6).map((p, i) => `<button type="button" class="vignette" data-voisin="${i}" aria-label="${echapper(p.titre)}"><img src="medias/affiches/${p.slug}.jpg" alt="" loading="lazy" decoding="async"></button>`).join("")}</div>
          <p class="texte">Blender est ma langue natale, mais je parle aussi très bien After Effects, Premiere, Photoshop — et j'ai quelques astuces IA dans ma manche.</p>
          <p class="texte">Je conçois et développe aussi des sites et des applications, avec une démarche d'abord front-end : une interface soignée, pensée comme une image, qui sert le propos et met l'information en avant.</p>
          <div class="oeuvres oeuvres-ecrans">${INTERFACES.slice(0, 3).map((it, k) => `<button type="button" class="vignette" data-interface-suivante="${k}" aria-label="${echapper(it.titre)}"><img src="${imageInterface(it.images[0].src)}" alt="" loading="lazy" decoding="async"></button>`).join("")}</div>
          <p class="texte">Toujours avec le souci du détail, une touche de magie, et beaucoup de plaisir.</p>
          <h3>Pour qui ?</h3>
          <p class="texte">Pour les marques, les studios, les artistes, les agences, les copains, les copains de copains. Bref : pour tous ceux qui ont besoin d'un univers visuel fort, d'attirer l'œil, de raconter quelque chose.</p>
          <h3>Et sinon ?</h3>
          <p class="texte">Je suis autodidacte, un peu obsessionnel, un peu joueur, très curieux. Avant ça, j'ai étudié le droit. J'y ai appris la rigueur, le cadre, le goût des prémisses bien posées. J'aime les belles pubs, les contraintes techniques, les idées simples bien exécutées.</p>
          <p class="phrase envoi-apropos">Dis-moi ce que tu veux montrer. Racha s'occupe du reste.</p>
          <p class="boutons"><button type="button" class="bouton" data-vers-contact>Écrire à Racha →</button><a class="bouton creux" href="${RACHA.instagram}" target="_blank" rel="noopener">Instagram</a></p>
        </article>
      </div>`;
    brancherAvatar($(".scene3d", interieur));
    const fig = $(".atelier", interieur);
    dessinerAtelier(fig);
    observateurAtelier?.disconnect();
    observateurAtelier = new ResizeObserver(() => dessinerAtelier(fig));
    observateurAtelier.observe(fig);
    interieur.classList.add("ouvert");
    document.body.style.overflow = "hidden";
    setTimeout(() => interieur.focus({ preventScroll: true }), 50);
    if (location.hash !== "#a-propos") history.pushState({ apropos: true }, "", "#a-propos");
  }
  // l'avatar 3D (three.js, commun/avatar3d.js) : il suit le curseur des yeux, de la tête et du buste. Le moteur et le
  // modèle se chargent quand on approche du bout de la rue (ou qu'on vise le lien), puis il s'installe une fois la page
  // ouverte, pour ne pas freiner son apparition. Sans WebGL, ou en ouvrant le fichier sans serveur, l'image fixe reste.
  const MODELE_AVATAR = "medias/apropos/racha.glb";
  let chargementAvatar = null;
  function prechargerAvatar() {
    if (!chargementAvatar) {
      chargementAvatar = location.protocol === "file:" ? Promise.reject(new Error("fichier local")) : new Promise((ok, ko) => {
        const sc = document.createElement("script");
        sc.src = "commun/avatar3d.js";
        sc.onload = ok;
        sc.onerror = ko;
        document.head.appendChild(sc);
      }).then(() => { window.RachaAvatar.precharger(MODELE_AVATAR).catch(() => {}); });
      chargementAvatar.catch(() => {});
    }
    return chargementAvatar;
  }
  function brancherAvatar(boite) {
    const installer = () => prechargerAvatar().then(() => {
      if (!boite.isConnected || !window.RachaAvatar) return;
      window.RachaAvatar.monter(boite, MODELE_AVATAR, {
        reduit,
        pret: () => boite.classList.add("pret3d"),
        erreur: () => boite.querySelector(".toile3d")?.remove(),
      });
    }).catch(() => {});
    setTimeout(installer, reduit ? 0 : 850);   // après le fondu d'ouverture de la page
  }
  function ouvrirInterface(k) {
    const it = INTERFACES[k], suivante = INTERFACES[(k + 1) % INTERFACES.length];
    ouvertIdx = 100 + k;
    const lignes = [["Cadre", it.cadre], ["Année", it.annee], ["Rôle", it.role], ["Outils", `<span class="pastilles">${it.outils.map((o) => `<span>${echapper(o)}</span>`).join("")}</span>`], ["État", it.etat]];
    const figure = (im) => `<figure class="capture ${im.format}"><img src="${imageInterface(im.src)}" alt="${echapper(im.legende)}" loading="lazy" decoding="async"><figcaption>${echapper(im.legende)}</figcaption></figure>`;
    interieur.innerHTML = `
      <div class="haut"><button type="button" class="fermer" data-fermer>Retour <kbd>Échap</kbd></button></div>
      <div class="grille grille-interface" style="--fond-it:${it.fond}">
        <article class="recit fixe">
          <p class="accroche">${echapper(it.type)}</p>
          <h2>${echapper(it.titre)}</h2>
          <p class="phrase">${echapper(it.phrase)}</p>
          <p class="texte">${echapper(it.texte)}</p>
          <dl class="fiche">${lignes.map(([t, d]) => `<dt>${t}</dt><dd>${String(d).startsWith("<") ? d : echapper(d)}</dd>`).join("")}</dl>
          ${it.credits ? `<p class="credits">${echapper(it.credits)}</p>` : ""}
          <div class="actions">
            ${it.lien ? `<a class="bouton" href="${it.lien}" target="_blank" rel="noopener">Voir en ligne ↗</a>` : ""}
            <button type="button" class="suivante" data-interface-suivante="${(k + 1) % INTERFACES.length}"><span>Interface suivante</span><strong>${echapper(suivante.titre)} →</strong></button>
          </div>
        </article>
        <div class="galerie defile">${it.images.map(figure).join("")}</div>
      </div>`;
    interieur.classList.add("ouvert");
    document.body.style.overflow = "hidden";
    setTimeout(() => interieur.focus({ preventScroll: true }), 50);
  }
  addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("input, textarea")) return;
    if (e.key === "Escape") { if (liste.classList.contains("ouvert")) fermerListe(); else fermer(); return; }
    if (ouvertIdx >= 0 || liste.classList.contains("ouvert")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const centre = courant + V / 2;
      const tous = arrets.map((a) => a.x);
      const n = e.key === "ArrowRight" ? tous.find((a) => a > centre + 20) : [...tous].reverse().find((a) => a < centre - 20);
      if (n != null) allerA(n);
    }
  });
  // sur écran tactile, glisser le doigt de côté fait avancer la rue autant que de haut en bas ; au lâcher, elle garde
  // son élan puis ralentit, comme un défilement natif
  if (tactile) {
    let depart = null, axe = null, dernier = 0, instant = 0, vitesse = 0, elan = 0;
    addEventListener("touchstart", (e) => {
      cancelAnimationFrame(elan);
      depart = null; axe = null;
      if (ouvertIdx >= 0 || liste.classList.contains("ouvert") || saisieActive || e.touches.length > 1) return;
      const t = e.touches[0];
      depart = { x: t.clientX, y: t.clientY }; dernier = t.clientX; instant = e.timeStamp; vitesse = 0;
    }, { passive: true });
    addEventListener("touchmove", (e) => {
      if (!depart) return;
      const t = e.touches[0], dx = t.clientX - depart.x, dy = t.clientY - depart.y;
      if (!axe && Math.hypot(dx, dy) > 8) axe = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (axe !== "x") return;
      e.preventDefault();
      const pas = t.clientX - dernier, dt = Math.max(1, e.timeStamp - instant);
      window.scrollBy(0, -pas);
      vitesse = vitesse * 0.6 + (-pas / dt) * 0.4;   // px par milliseconde, lissée
      dernier = t.clientX; instant = e.timeStamp;
    }, { passive: false });
    addEventListener("touchend", () => {
      if (axe !== "x") { depart = null; return; }
      depart = null; axe = null;
      let v = vitesse * 16, avant = performance.now();
      const glisser = (maintenant) => {
        const k = Math.min(3, (maintenant - avant) / 16); avant = maintenant;
        window.scrollBy(0, v * k);
        v *= Math.pow(0.94, k);
        if (Math.abs(v) > 0.4) elan = requestAnimationFrame(glisser);
      };
      elan = requestAnimationFrame(glisser);
    }, { passive: true });
  }
  // sur écran tactile, la rue s'arrête devant l'immeuble le plus proche quand on lâche
  let aimant;
  if (tactile) addEventListener("scroll", () => {
    clearTimeout(aimant);
    aimant = setTimeout(() => {
      if (ouvertIdx >= 0 || saisieActive) return;
      const centre = window.scrollY + V / 2;
      let best = null, d = Infinity;
      arrets.forEach((a) => { const e = Math.abs(a.x - centre); if (e < d) { d = e; best = a; } });
      if (best && d > 4 && d < V * 0.45) allerA(best.x);
    }, 220);
  }, { passive: true });
  addEventListener("popstate", () => { if (!location.hash.startsWith("#projet/") && location.hash !== "#a-propos") fermer(true); });
  let attente, largeur = innerWidth;
  addEventListener("resize", () => {
    // sur téléphone, la barre d'adresse et le clavier changent la hauteur : on ne redessine pas toute la rue pour ça
    if (saisieActive || (tactile && innerWidth === largeur)) return;
    clearTimeout(attente);
    attente = setTimeout(() => {
      const p = total > V ? window.scrollY / (total - V) : 0;
      largeur = innerWidth;
      construire();
      window.scrollTo(0, p * (total - V)); courant = precedent = window.scrollY;
    }, 200);
  });

  // ---------- départ ----------
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  appliquerMode();
  construire();
  construireListe();
  window.scrollTo(0, ancres.accueil); // la promenade commence au milieu de la rue, devant le mur peint
  courant = precedent = window.scrollY;
  if (!tactile && immeubles[0]) setTimeout(() => { if (!survole && mode === "jour") immeubles[0].lampe.fantome = true; }, 400);
  const depart = location.hash.match(/^#projet\/(.+)$/);
  if (depart) { const i = PROJETS.findIndex((p) => p.slug === depart[1]); if (i >= 0) { allerA(immeubles[i].x + immeubles[i].W / 2); courant = precedent = window.scrollY; ouvrir(i); } }
  else if (location.hash === "#a-propos") { window.scrollTo(0, 0); courant = precedent = 0; ouvrirAPropos(); }
  requestAnimationFrame(boucle);
})();
