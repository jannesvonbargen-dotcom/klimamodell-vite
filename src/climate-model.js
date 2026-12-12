import { stripeColor } from './stripes.js';

// Interaktives Klimamodell – reale Keeling-Daten + Faktor-Prognose.
// initClimateModel(root) verdrahtet das Widget innerhalb des übergebenen Elements.

export function initClimateModel(root) {
  if (!root || root.dataset.init) return;
  root.dataset.init = '1';

  // Physik: dT = S · log2(ppm / ppm_vorindustriell); S kalibriert auf 1,1 °C bei 415 ppm (2020)
  const PPM_PI = 278, ANKER_PPM = 415, ANKER_WARMING = 1.1;
  const KLIMASENS = ANKER_WARMING / Math.log2(ANKER_PPM / PPM_PI);
  const KEELING = 1.0031, PARIS_15 = 1.5, PARIS_20 = 2.0, ENDJAHR = 2100;
  const warmingOf = ppm => KLIMASENS * Math.log2(ppm / PPM_PI);

  // Reale Keeling-Daten (Mauna Loa, NOAA/Scripps Jahresmittel in ppm)
  const KEELING_DATA = {
    1958: 315.33, 1959: 315.98, 1960: 316.91, 1961: 317.64, 1962: 318.45, 1963: 318.99, 1964: 319.62,
    1965: 320.04, 1966: 321.38, 1967: 322.16, 1968: 323.04, 1969: 324.62, 1970: 325.68, 1971: 326.32,
    1972: 327.45, 1973: 329.68, 1974: 330.18, 1975: 331.11, 1976: 332.04, 1977: 333.83, 1978: 335.40,
    1979: 336.84, 1980: 338.75, 1981: 340.11, 1982: 341.45, 1983: 343.05, 1984: 344.65, 1985: 346.12,
    1986: 347.42, 1987: 349.19, 1988: 351.57, 1989: 353.12, 1990: 354.39, 1991: 355.61, 1992: 356.45,
    1993: 357.10, 1994: 358.83, 1995: 360.82, 1996: 362.61, 1997: 363.73, 1998: 366.70, 1999: 368.38,
    2000: 369.55, 2001: 371.14, 2002: 373.28, 2003: 375.80, 2004: 377.52, 2005: 379.80, 2006: 381.90,
    2007: 383.79, 2008: 385.60, 2009: 387.43, 2010: 389.90, 2011: 391.65, 2012: 393.85, 2013: 396.52,
    2014: 398.65, 2015: 400.83, 2016: 404.24, 2017: 406.55, 2018: 408.52, 2019: 411.44, 2020: 414.24,
    2021: 416.45, 2022: 418.56, 2023: 421.08, 2024: 424.61, 2025: 426.90
  };
  const HIST_START = 1958, LAST_REAL = 2025;
  const INCR0 = (KEELING_DATA[LAST_REAL] - KEELING_DATA[LAST_REAL - 10]) / 10;

  function simuliere(faktor, massnahmenJahr) {
    const jahre = [], ppm = [], warming = [];
    for (let y = HIST_START; y <= LAST_REAL; y++) {
      jahre.push(y); ppm.push(KEELING_DATA[y]); warming.push(warmingOf(KEELING_DATA[y]));
    }
    let konz = KEELING_DATA[LAST_REAL], incr = INCR0;
    for (let y = LAST_REAL + 1; y <= ENDJAHR; y++) {
      konz += Math.max(0, incr); // CO2 kann nur dazukommen, nie entfernt werden
      jahre.push(y); ppm.push(konz); warming.push(warmingOf(konz));
      const f = (y < massnahmenJahr) ? KEELING : faktor;
      incr = incr * f;
    }
    return { jahre, ppm, warming };
  }
  function jahrDerSchwelle(res, s) {
    for (let i = 0; i < res.jahre.length; i++) if (res.warming[i] >= s) return res.jahre[i];
    return null;
  }

  // ===== Darstellung (ab hier nur Aussehen, keine Rechnung) =====
  const canvas = root.querySelector('.km-chart');
  const ctx = canvas.getContext('2d');
  const stripesCanvas = root.querySelector('.km-stripes');
  const FONT = '"IBM Plex Sans", -apple-system, "Helvetica Neue", Arial, sans-serif';
  const FONT_C = '"IBM Plex Sans Condensed", "IBM Plex Sans", -apple-system, Arial, sans-serif';
  const C = {
    ink: '#13302c', muted: '#64756f', grid: '#e3e9e7', axis: '#b7c4c0',
    hist: '#13302c', paris: '#b9652f', teal: '#0b6b5f',
  };
  function farbeFuer(f) {
    if (f <= 0.99) return { c: '#2f7d4f', name: 'Prognose niedrig' };
    if (f < KEELING) return { c: '#0b6b5f', name: 'Prognose mittel' };
    if (f <= 1.004) return { c: '#c27c12', name: 'Prognose mittelhoch' };
    return { c: '#b3322b', name: 'Prognose hoch' };
  }
  const fmt = (v, d) => v.toFixed(d).replace('.', ',');

  // gemeinsame Geometrie, damit Diagramm und Streifen exakt übereinander stehen
  let geo = null;

  function zeichne(res, faktor, massnahmenJahr) {
    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.parentElement.clientWidth;
    const cssH = Math.max(280, Math.min(460, cssW * 0.56));
    canvas.width = cssW * dpr; canvas.height = cssH * dpr;
    canvas.style.height = cssH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const padL = 40, padR = 22, padT = 18, padB = 30;
    const x0 = padL, x1 = cssW - padR, y0 = cssH - padB, y1 = padT;
    const jahrMin = HIST_START, jahrMax = ENDJAHR, tMin = 0;
    const tMax = Math.ceil(Math.max(...res.warming, PARIS_20) * 2) / 2 + 0.25;
    const sx = j => x0 + (j - jahrMin) / (jahrMax - jahrMin) * (x1 - x0);
    const sy = v => y0 - (v - tMin) / (tMax - tMin) * (y0 - y1);
    geo = { x0, x1, step: (x1 - x0) / (jahrMax - jahrMin) };

    // Hintergrund des Prognosebereichs, ganz zart
    ctx.fillStyle = '#f3f6f5';
    ctx.fillRect(sx(LAST_REAL), y1, x1 - sx(LAST_REAL), y0 - y1);

    // horizontale Gitterlinien + Werte
    ctx.font = `500 12px ${FONT_C}`;
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    const yStep = (tMax - tMin) > 6 ? 1 : 0.5;
    for (let v = 0; v <= tMax + 1e-9; v += yStep) {
      const y = Math.round(sy(v)) + 0.5;
      ctx.strokeStyle = v === 0 ? C.axis : C.grid; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      ctx.fillStyle = C.muted; ctx.fillText(fmt(v, 1), x0 - 8, y);
    }
    // Jahreszahlen
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let j = 1960; j <= jahrMax; j += 20) {
      const x = Math.round(sx(j)) + 0.5;
      ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + 4); ctx.stroke();
      ctx.fillStyle = C.muted; ctx.fillText(j, x, y0 + 8);
    }

    // Pariser Schwellen
    [[PARIS_15, '1,5 °C Paris-Ziel'], [PARIS_20, '2 °C']].forEach(([v, label]) => {
      const y = Math.round(sy(v)) + 0.5;
      ctx.strokeStyle = C.paris; ctx.lineWidth = 1; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.paris; ctx.font = `600 12px ${FONT_C}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText(label, x0 + 8, y - 3);
    });

    function vMarker(jahr, label, color) {
      const x = Math.round(sx(jahr)) + 0.5;
      ctx.strokeStyle = color; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y0); ctx.stroke();
      ctx.fillStyle = color; ctx.font = `500 12px ${FONT_C}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(label, x + 5, y1 + 2);
    }
    vMarker(LAST_REAL, 'Prognose', C.axis);
    if (massnahmenJahr > LAST_REAL + 1) vMarker(massnahmenJahr, 'Maßnahmen ab ' + massnahmenJahr, C.teal);

    function segment(a, b, color, width) {
      ctx.strokeStyle = color; ctx.lineWidth = width;
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = a; i <= b; i++) { const x = sx(res.jahre[i]), y = sy(res.warming[i]); i === a ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
    }
    const splitIdx = LAST_REAL - HIST_START;
    const sz = farbeFuer(faktor);
    segment(0, splitIdx, C.hist, 2.5);
    segment(splitIdx, res.jahre.length - 1, sz.c, 3);

    // Endpunkt 2100 mit Wert
    const last = res.jahre.length - 1;
    const ex = sx(res.jahre[last]), ey = sy(res.warming[last]);
    ctx.fillStyle = sz.c;
    ctx.beginPath(); ctx.arc(ex, ey, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = `600 13px ${FONT}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    const lbl = fmt(res.warming[last], 1) + ' °C';
    const ly = Math.max(y1 + 16, ey - 8);
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(lbl, ex - 8, ly);
    ctx.fillText(lbl, ex - 8, ly);

    return sz;
  }

  function zeichneStreifen(res) {
    if (!stripesCanvas || !geo) return;
    // eine Spalte je Jahr, ausgerichtet an der Jahresachse des Diagramms
    const vals = res.warming;
    const dpr = window.devicePixelRatio || 1;
    const w = stripesCanvas.parentElement.clientWidth, h = 30;
    stripesCanvas.width = w * dpr; stripesCanvas.height = h * dpr;
    stripesCanvas.style.height = h + 'px';
    const sctx = stripesCanvas.getContext('2d');
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, w, h);
    const step = (geo.x1 - geo.x0) / (vals.length - 1);
    vals.forEach((v, i) => {
      sctx.fillStyle = stripeColor(v);
      const x = geo.x0 + (i - 0.5) * step;
      sctx.fillRect(Math.max(geo.x0, x), 0, step + 0.6, h);
    });
  }

  const slider = root.querySelector('.km-slider');
  const numFactor = root.querySelector('.km-numFactor');
  const factorVal = root.querySelector('.km-factorVal');
  const yearSlider = root.querySelector('.km-year');
  const yearVal = root.querySelector('.km-yearVal');
  const readout = root.querySelector('.km-readout');
  const legendSwatch = root.querySelector('.km-legend-prog i');
  const legendText = root.querySelector('.km-legend-prog span');
  const out2100 = root.querySelector('.km-out-2100');
  const outPpm = root.querySelector('.km-out-ppm');
  const out15 = root.querySelector('.km-out-15');
  let aktFaktor = KEELING, aktJahr = 2026;

  function aktualisiere() {
    let faktor = Math.round(parseFloat(slider.value) * 1e6) / 1e6;
    aktFaktor = faktor; aktJahr = parseInt(yearSlider.value, 10);
    factorVal.textContent = fmt(faktor, 4);
    numFactor.value = faktor.toFixed(4);
    yearVal.textContent = aktJahr;

    const res = simuliere(faktor, aktJahr);
    const sz = zeichne(res, faktor, aktJahr);
    zeichneStreifen(res);

    const pct = (faktor - 1) * 100;
    let zustand = 'Keeling-Trend';
    if (faktor < KEELING) zustand = 'Einsparung'; else if (faktor > KEELING) zustand = 'stärkerer Anstieg';
    const j15 = jahrDerSchwelle(res, PARIS_15);
    const erw2100 = res.warming[res.warming.length - 1];
    const ppm2100 = res.ppm[res.ppm.length - 1];
    const massnahmeTxt = aktJahr <= LAST_REAL + 1 ? 'ab sofort' : 'ab ' + aktJahr;

    out2100.textContent = fmt(erw2100, 2) + ' °C';
    out2100.style.color = sz.c;
    outPpm.textContent = Math.round(ppm2100) + ' ppm';
    out15.textContent = j15 ? String(j15) : 'nicht bis 2100';
    legendSwatch.style.background = sz.c;
    legendText.textContent = sz.name + ', Faktor ' + fmt(faktor, 4);
    readout.textContent =
      (pct >= 0 ? '+' : '') + fmt(pct, 2) + ' % pro Jahr (' + zustand + '), wirksam ' + massnahmeTxt + '.';
    canvas.setAttribute('aria-label',
      'Diagramm der Erwärmung 1958 bis 2100. Faktor ' + fmt(faktor, 4) + ', wirksam ' + massnahmeTxt +
      '. Erwärmung 2100: ' + fmt(erw2100, 2) + ' Grad, CO₂ etwa ' + Math.round(ppm2100) + ' ppm. ' +
      (j15 ? '1,5 Grad erreicht ' + j15 + '.' : '1,5 Grad werden bis 2100 nicht erreicht.'));
  }

  slider.addEventListener('input', aktualisiere);
  yearSlider.addEventListener('input', aktualisiere);
  numFactor.addEventListener('change', e => {
    const v = parseFloat(e.target.value.replace(',', '.'));
    if (!isNaN(v)) { slider.value = Math.min(slider.max, Math.max(slider.min, v)); aktualisiere(); }
  });
  root.querySelector('.km-keelingBtn').addEventListener('click', () => { slider.value = KEELING; aktualisiere(); });
  let rz = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(rz);
    rz = requestAnimationFrame(() => { const r = simuliere(aktFaktor, aktJahr); zeichne(r, aktFaktor, aktJahr); zeichneStreifen(r); });
  });

  aktualisiere();
  // Schriften können nach dem ersten Zeichnen nachladen: dann einmal neu zeichnen
  if (document.fonts) document.fonts.ready.then(aktualisiere);
}
