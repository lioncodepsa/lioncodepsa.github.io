/* LionCode — "Por dentro": film de despiece controlado por el scroll.
 * 173 fotogramas WebP renderizados desde el visor 3D (/3d/). Escritorio: /images/despiece/d/, móvil: /images/despiece/m/.
 * Técnica: fotogramas pintados en <canvas> (no <video>), carga de gruesa a fina, pausas en los momentos clave.
 */
(function () {
  'use strict';
  var stage = document.getElementById('por-dentro');
  if (!stage) return;
  var canvas = stage.querySelector('.film-canvas');
  var ctx = canvas.getContext('2d');
  var beats = Array.prototype.slice.call(stage.querySelectorAll('.film-beat'));
  var bar = stage.querySelector('.film-progress span');

  var COUNT = 173, FPS = 20;
  var BASE = '/images/despiece/';
  // [progreso del scroll, segundo del film]: tramos planos = pausa con su texto.
  var BEATS = [[0, 0], [0.1, 0], [0.36, 4.4], [0.5, 4.4], [0.62, 6.2], [0.76, 6.2], [0.92, 8.6], [1, 8.6]];

  // Mismo criterio que la media query móvil de css/style.css (.film-sec).
  var set = matchMedia('(max-width: 760px), (max-aspect-ratio: 4/5)').matches ? 'm' : 'd';
  var FOCUS = set === 'd' ? [0.6, 0.5] : [0.5, 0.42];
  var frames = new Array(COUNT);
  var current = -1, painted = -1, started = false, visible = false, raf = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function url(i) { return BASE + set + '/f' + String(i + 1).padStart(3, '0') + '.webp'; }

  // Interpolación cúbica monótona (Fritsch–Carlson): suaviza las rampas sin hacer retroceder el film.
  var remap = (function (pts) {
    var n = pts.length, xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var d = [], m = new Array(n), i;
    for (i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
      var a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { var t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    return function (u) {
      var x = clamp(u, xs[0], xs[n - 1]), k = 0;
      while (k < n - 2 && x > xs[k + 1]) k++;
      var h = xs[k + 1] - xs[k], t = (x - xs[k]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h * m[k + 1];
    };
  })(BEATS);

  function nearest(i) {
    if (frames[i]) return frames[i];
    for (var d = 1; d < COUNT; d++) {
      if (frames[i - d]) return frames[i - d];
      if (frames[i + d]) return frames[i + d];
    }
    return null;
  }

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    painted = -1;
  }

  function paint(i) {
    var img = nearest(i);
    if (!img) return;
    var w = canvas.width, h = canvas.height;
    // Entre "contain" y "cover": el fondo del render es el mismo #080d17, así que las bandas no se notan
    // y en pantallas 4:3 o ultrapanorámicas la pieza no se agranda hasta tapar el texto.
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var s = Math.min(Math.max(w / iw, h / ih), Math.min(w / iw, h / ih) * 1.1);
    var dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    var dx = clamp(w / 2 - FOCUS[0] * dw, w - dw, 0), dy = clamp(h / 2 - FOCUS[1] * dh, h - dh, 0);
    ctx.fillStyle = '#080d17';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, dx, dy, dw, dh);
    painted = img._i;   // índice realmente pintado (puede ser un vecino mientras carga)
    stage.classList.add('is-ready');
  }

  // Carga de gruesa a fina: primero el fotograma 0, luego cada 32, cada 16... con 6 descargas a la vez.
  function load() {
    if (started) return;
    started = true;
    var seen = {}, order = [];
    var push = function (i) { if (i >= 0 && i < COUNT && !seen[i]) { seen[i] = 1; order.push(i); } };
    push(0);
    for (var stride = 32; stride >= 1; stride /= 2) for (var i = 0; i < COUNT; i += stride) push(i);
    push(COUNT - 1);
    var one = function (i) {
      return new Promise(function (res) {
        var img = new Image();
        img.decoding = 'async';
        img.onload = function () { img._i = i; frames[i] = img; if (painted === -1 || Math.abs(i - current) < Math.abs(painted - current)) paint(Math.max(0, current)); res(); };
        img.onerror = function () { res(); };
        img.src = url(i);
      });
    };
    var worker = function () { var i = order.shift(); return i === undefined ? null : one(i).then(worker); };
    one(order.shift()).then(function () { for (var k = 0; k < 6; k++) worker(); });
  }

  function progress() {
    var r = stage.getBoundingClientRect();
    var run = r.height - innerHeight;
    return run > 0 ? clamp(-r.top / run, 0, 1) : 0;
  }

  function tick() {
    raf = 0;
    var p = progress();
    current = Math.min(COUNT - 1, Math.round(remap(p) * FPS));
    if (current !== painted) paint(current);
    for (var b = 0; b < beats.length; b++) {
      var el = beats[b];
      var on = p >= +el.dataset.from && p <= +el.dataset.to;
      if (el.classList.contains('on') !== on) el.classList.toggle('on', on);
    }
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  function schedule() { if (visible && !raf) raf = requestAnimationFrame(tick); }

  // Empezar a descargar cuando la sección está a ~1,5 pantallas; pintar solo mientras se ve.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) load(); }, { rootMargin: '150% 0px' }).observe(stage);
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; schedule(); }).observe(stage);
  } else { load(); visible = true; }

  addEventListener('scroll', schedule, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(function () { size(); schedule(); }).observe(canvas);
  else addEventListener('resize', function () { size(); schedule(); });
  size();
  tick();
})();
