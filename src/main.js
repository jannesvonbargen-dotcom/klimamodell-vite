import './fonts.js';
import './style.css';
import { initNav, initModals } from './ui.js';
import { drawStripes } from './stripes.js';

// Erwärmung 1958–2100 im Keeling-Trend (Faktor 1,0031), mit dem Modell
// vorab berechnet: 1958–2025 aus den Messdaten, danach Prognose.
const KEELING_TREND = [0.346,0.352,0.36,0.366,0.373,0.378,0.383,0.387,0.398,0.405,0.412,0.426,0.435,0.44,0.449,0.468,0.472,0.48,0.488,0.502,0.515,0.527,0.543,0.554,0.564,0.577,0.59,0.602,0.612,0.626,0.645,0.657,0.667,0.676,0.682,0.687,0.701,0.716,0.729,0.738,0.76,0.773,0.782,0.793,0.809,0.828,0.84,0.857,0.872,0.885,0.898,0.911,0.929,0.941,0.956,0.975,0.99,1.005,1.028,1.044,1.057,1.076,1.095,1.11,1.123,1.14,1.163,1.178,1.194,1.211,1.228,1.244,1.261,1.277,1.294,1.31,1.326,1.343,1.359,1.375,1.391,1.407,1.423,1.439,1.455,1.471,1.487,1.503,1.519,1.534,1.55,1.566,1.582,1.597,1.613,1.628,1.644,1.659,1.674,1.69,1.705,1.72,1.736,1.751,1.766,1.781,1.796,1.811,1.826,1.841,1.856,1.871,1.886,1.901,1.916,1.931,1.945,1.96,1.975,1.989,2.004,2.019,2.033,2.048,2.062,2.077,2.091,2.105,2.12,2.134,2.148,2.163,2.177,2.191,2.205,2.219,2.234,2.248,2.262,2.276,2.29,2.304,2.318];

// Startseite: Navigation, Overlays, Erwärmungsstreifen
initNav();
initModals();

const hero = document.getElementById('heroStripes');
const thumb = document.getElementById('thumbStripes');
const paint = () => {
  if (hero) drawStripes(hero, KEELING_TREND);
  if (thumb) drawStripes(thumb, KEELING_TREND);
};
paint();
let raf = 0;
window.addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); });
