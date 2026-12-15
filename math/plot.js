// Inline SVG chart for both the function library and the historical models.
(() => {
  'use strict';

  const left = 64, right = 556, top = 18, bottom = 258;
  const width = right - left, height = bottom - top;
  const ink = '#123934', mint = '#92efd0', amber = '#f5ce85';
  const px = n => +n.toFixed(2);
  const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const between = (v, a, b) => a <= v && v <= b;

  function ticks(lo, hi, count) {
    const ideal = (hi - lo) / count;
    const unit = 10 ** Math.floor(Math.log10(ideal));
    const step = [1, 2, 2.5, 5, 10].find(n => unit * n >= ideal * 0.75) * unit;
    const values = [];
    for (let i = Math.ceil(2 * lo / step); i <= 2 * hi / step; i++) {
      values.push({ value: +(i * step / 2).toPrecision(10), minor: i % 2 !== 0 });
    }
    return values;
  }

  function grid(lesson, X, Y) {
    let lines = '', labels = '';
    for (const horizontal of [false, true]) {
      const [lo, hi] = horizontal ? lesson.y : lesson.x;
      for (const { value, minor } of ticks(lo, hi, horizontal ? 5 : 8)) {
        const pos = px(horizontal ? Y(value) : X(value));
        const d = horizontal ? `M${left} ${pos}H${right}` : `M${pos} ${top}V${bottom}`;
        lines += `<path d="${d}" opacity="${!value ? 0.63 : minor ? 0.075 : 0.19}"/>`;
        if (minor) continue;
        const xy = horizontal ? `x="55" y="${pos + 5}" text-anchor="end"` : `x="${pos}" y="281"`;
        const size = horizontal && Math.abs(value) >= 1000 ? 13 : 15;
        labels += `<text ${xy} font-size="${size}">${String(value).replace('-', '−')}</text>`;
      }
    }
    const [xLabel, yLabel] = lesson.axes || ['x', 'y'];
    return `<g stroke="#d4f4ea" fill="none">
      <rect x="${left}" y="${top}" width="${width}" height="${height}" opacity=".24"/>${lines}
    </g><g text-anchor="middle" fill="#c9e4da" font-family="system-ui,sans-serif" font-size="15">
      ${labels}<g font-weight="600" fill="#f2f9ee" font-size="16">
        <text x="310" y="308">${escape(xLabel)}</text>
        <text transform="translate(15 138) rotate(-90)">${escape(yLabel)}</text>
      </g>
    </g>`;
  }

  // Clip each segment against the top and bottom of the graph in data units.
  // No SVG ids are required, even with several charts on one page.
  function trace(points, lo, hi, X, Y) {
    let path = '';
    const point = (x, y) => `${px(X(x))} ${px(Y(y))}`;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1], [u, v] = points[i];
      if (Math.max(y, v) < lo || Math.min(y, v) > hi) continue;
      const edge = z => {
        const target = z < lo ? lo : hi;
        return point(x + (u - x) * ((target - y) / (v - y)), target);
      };
      if (!between(y, lo, hi)) path += 'M' + edge(y);
      else if (!path) path += 'M' + point(x, y);
      path += 'L' + (between(v, lo, hi) ? point(u, v) : edge(v));
    }
    return path;
  }

  function curve(model, params, bounds, X, Y, parent) {
    const { x: [lo, hi], y: [low, high] } = bounds;
    const color = parent ? amber : mint;
    const read = value => typeof value === 'function' ? value(params) : value;
    const f = x => model.f(x, params);
    const breaks = new Set((read(model.breaks) || []).filter(x => between(x, lo, hi)));
    const holes = new Map((read(model.holes) || []).filter(([x]) => between(x, lo, hi)));
    const cuts = Array.from(new Set([lo, hi, ...breaks, ...holes.keys()])).sort((a, b) => a - b);
    const side = read(model.side);
    let marks = '', guides = '', path = '';

    function mark(x, y, closed) {
      if (!between(y, low, high)) return;
      marks += `<circle cx="${px(X(x))}" cy="${px(Y(y))}" r="${parent ? 3.6 : 4.2}" fill="${closed ? color : ink}" stroke="${color}" stroke-width="2"/>`;
    }
    for (const [x, y] of holes) mark(x, y, false);
    for (const x of breaks) {
      if (side) mark(x, f(x), true);
      else guides += `<path d="M${px(X(x))} ${top}V${bottom}" stroke="${color}" stroke-width="1.5" stroke-dasharray="2 5" opacity=".55"/>`;
    }

    // At a jump, only the included branch can use f(x). Extend the other
    // branch to its open endpoint using its one-sided values.
    function end(x, delta) {
      if (holes.has(x)) return holes.get(x);
      if (!breaks.has(x)) return f(x);
      // Near a pole even a tiny horizontal gap can hide a large portion
      // of a logarithm after vertical compression.
      if (!side) return f(x + Math.sign(delta) * (hi - lo) * Number.EPSILON);
      if (side === (delta < 0 ? 'left' : 'right')) return f(x);
      const limit = 2 * f(x + delta) - f(x + 2 * delta);
      mark(x, limit, false);
      return limit;
    }

    for (let i = 1; i < cuts.length; i++) {
      const a = cuts[i - 1], b = cuts[i], span = b - a;
      const samples = Math.max(1, Math.ceil(width * span / (2 * (hi - lo))));
      const step = span / samples;
      let points = [];

      // Refine steep bends and domain boundaries, especially square roots
      // and inverse trig endpoints that fall between regular samples.
      function append(x, y, u, v, depth = 0) {
        const good = Number.isFinite(y), next = Number.isFinite(v);
        if (!good && !next) return;
        if (good !== next) {
          let inside = good ? x : u, outside = good ? u : x;
          for (let j = 0; j < 42; j++) {
            const mid = (inside + outside) / 2;
            if (Number.isFinite(f(mid))) inside = mid;
            else outside = mid;
          }
          const limit = f(inside);
          const closed = outside !== lo && outside !== hi;
          mark(inside, limit, closed);
          if (good) {
            append(x, y, inside, limit);
            path += trace(points, low, high, X, Y);
            points = [];
          } else {
            points.push([inside, limit]);
            append(inside, limit, u, v);
          }
          return;
        }
        if (depth < 11 && Math.min(y, v) <= high && Math.max(y, v) >= low) {
          const mid = (x + u) / 2, z = f(mid);
          if (Number.isFinite(z) && Math.abs(Y(z) - Y((y + v) / 2)) > 0.25) {
            append(x, y, mid, z, depth + 1);
            append(mid, z, u, v, depth + 1);
            return;
          }
        }
        points.push([u, v]);
      }

      let x = a, y = end(a, step * 1e-5);
      if (Number.isFinite(y)) points.push([x, y]);
      for (let j = 1; j <= samples; j++) {
        const u = j === samples ? b : a + j * step;
        const v = j === samples ? end(b, -step * 1e-5) : f(u);
        append(x, y, u, v);
        x = u;
        y = v;
      }
      path += trace(points, low, high, X, Y);
    }

    const style = parent ? 'stroke-width="2.2" stroke-dasharray="7 6"' : 'stroke-width="3.4"';
    return `<g class="${parent ? 'plot-parent' : 'plot-curve'}">${guides}<path d="${path}" stroke="${color}" ${style} stroke-linecap="round" stroke-linejoin="round" fill="none"/>${marks}</g>`;
  }

  window.mathPlot = (lesson, params, probeX, showParent = true) => {
    const { x: [lo, hi], y: [low, high] } = lesson;
    const X = x => left + width * (x - lo) / (hi - lo);
    const Y = y => bottom - height * (y - low) / (high - low);
    const value = lesson.f(probeX, params);
    let svg = grid(lesson, X, Y);
    if (between(probeX, lo, hi)) {
      svg += `<path d="M${px(X(probeX))} ${top}V${bottom}" stroke="#f2f9ee" stroke-width="1.6" stroke-dasharray="5 4" opacity=".78"/>`;
    }
    if (showParent && lesson.parent) svg += curve(lesson.parent, params, lesson, X, Y, true);
    svg += curve(lesson, params, lesson, X, Y, false);
    for (const [x, y] of lesson.points || []) {
      if (!between(x, lo, hi) || !between(y, low, high)) continue;
      svg += `<circle cx="${px(X(x))}" cy="${px(Y(y))}" r="4.6" fill="#ffce8a" stroke="${ink}" stroke-width="1.5"/>`;
    }
    if (between(probeX, lo, hi)) {
      const x = px(X(probeX));
      svg += `<g class="plot-probe" transform="translate(${x} 0)">`;
      if (between(value, low, high)) {
        const y = px(Y(value));
        svg += `<circle cy="${y}" r="12" fill="${mint}" opacity=".25"/><circle cy="${y}" r="6.4" fill="#fff" stroke="${ink}" stroke-width="2.4"/>`;
      } else if (Number.isFinite(value)) {
        svg += `<path d="${value > high ? 'M0 12l6 10h-12Z' : 'M0 264l6 -10h-12Z'}" fill="#fff"/>`;
      }
      svg += '</g>';
    }
    return { svg, ...lesson.describe(params), value };
  };
})();
