// Erwärmungsstreifen: je Jahr eine Spalte, Farbe nach Erwärmung in °C.
// Feste Skala, damit verschiedene Szenarien direkt vergleichbar sind.

const STOPS = [
  [0.3, [47, 95, 143]],
  [0.6, [111, 156, 196]],
  [0.9, [201, 219, 232]],
  [1.15, [238, 240, 240]],
  [1.5, [241, 180, 154]],
  [2.0, [217, 105, 74]],
  [2.5, [179, 50, 43]],
  [3.2, [110, 20, 32]],
];

export function stripeColor(t) {
  if (t <= STOPS[0][0]) return `rgb(${STOPS[0][1]})`;
  for (let i = 1; i < STOPS.length; i++) {
    const [t1, c1] = STOPS[i];
    if (t <= t1) {
      const [t0, c0] = STOPS[i - 1];
      const k = (t - t0) / (t1 - t0);
      const c = c0.map((v, j) => Math.round(v + (c1[j] - v) * k));
      return `rgb(${c})`;
    }
  }
  return `rgb(${STOPS[STOPS.length - 1][1]})`;
}

// Zeichnet die Streifen in ein Canvas. x0/x1 in CSS-Pixeln (Standard: volle Breite).
export function drawStripes(canvas, values, { height, x0 = 0, x1 = null } = {}) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.parentElement.clientWidth;
  const h = height ?? canvas.parentElement.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const right = x1 ?? w;
  const step = (right - x0) / values.length;
  values.forEach((v, i) => {
    ctx.fillStyle = stripeColor(v);
    // +0.6 px Überlappung verhindert feine Lücken zwischen den Spalten
    ctx.fillRect(x0 + i * step, 0, step + 0.6, h);
  });
  return { step, x0, right };
}
