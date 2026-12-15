// Each plate uses modern examples and notation. Historical methods and the
// classroom reconstructions are distinguished in the accompanying notes.
(() => {
  'use strict';

  const ink = '#462b19', copper = '#954424', gold = '#c38739', cream = '#ffefc9';
  const hatch = 'url(#hist-hatch)', bronze = 'url(#hist-bronze)';
  const repeat = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('');
  const path = (d, fill = 'none', stroke = ink, width = 1.6) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const circle = (x, y, r, fill = 'none', stroke = ink, width = 1.6) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const dot = (x, y) => circle(x, y, 5.4, copper, cream, 1.5);
  const label = (x, y, text, size = 21, fill = ink) =>
    `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${size}" text-anchor="middle" fill="${fill}">${text}</text>`;
  const move = (x, y, svg) => `<g transform="translate(${x} ${y})">${svg}</g>`;
  const rule = (x, y, w) => path(`M${x - w / 2} ${y}h${w}m0 4h-${w}`, 'none', copper, 0.9)
    + path(`M${x - 7} ${y + 2}l7 -5 7 5 -7 5Z`, bronze, copper, 1);
  const round = n => Number(n.toFixed(3));
  const range = (label, min, max, value, step = 1, unit = '') => ({ label, min, max, value, step, unit });
  const topic = (name, slug) => [`MacTutor · ${name}`, `https://mathshistory.st-andrews.ac.uk/HistTopics/${slug}/`];
  const bio = (name, slug) => [`MacTutor · ${name}`, `https://mathshistory.st-andrews.ac.uk/Biographies/${slug}/`];
  const egypt = topic('Egyptian numerals', 'Egyptian_numerals');
  const calculus = topic('A history of calculus', 'The_rise_of_calculus');

  function plate(art, formula, note) {
    const svg = `<defs>
      <linearGradient id="hist-bronze">
        <stop stop-color="#a3622d"/><stop offset=".25" stop-color="#e9b566"/>
        <stop offset=".42" stop-color="#ffde93"/><stop offset=".72" stop-color="#d48b40"/>
        <stop offset="1" stop-color="#8f4624"/>
      </linearGradient>
      <pattern id="hist-hatch" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M-1 1L1 -1M0 6L6 0M5 7L7 5" stroke="${copper}" opacity=".65" stroke-width="1.2"/>
      </pattern>
    </defs><g stroke-linecap="round" stroke-linejoin="round">${art}</g>`;
    return { svg, formula, note };
  }

  function harvest([n]) {
    const tens = Math.floor(n / 10), ones = n % 10;
    const urn = path('M-5 3Q-4 8 -10 13C-17 22 -9 37 -5 40H5C9 37 17 22 10 13Q4 8 5 3Z', bronze, ink, 1.25)
      + path('M-12 18Q0 22 12 18L12 23Q0 27 -12 23Z', copper, ink, 0.9)
      + path('M-6 10Q0 12 6 10M-9 32Q0 35 9 32M-8 35Q0 38 8 35M-6 3H6V0H-6Z', gold, ink, 1)
      + path('M-8 16L-5 13M-8 26L-6 30', 'none', cream, 1.8);
    const pyramid = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size})">` +
      path('M0 0L53 -62L116 0Z', '#e7b765') + path('M53 -62L74 0H116Z', hatch)
      + path('M9 -10H71M19 -22H67M29 -34H63M40 -47H58M22 -22V-10M39 -34V-22M48 -47V-34', 'none', copper, 0.8)
      + '</g>';
    const horizon = circle(115, 44, 25, bronze, copper, 1)
      + repeat(16, i => `<path transform="rotate(${i * 22.5} 115 44)" d="M115 15V10" stroke="${copper}"/>`)
      + path('M17 81Q67 53 102 67T199 62T340 71V88H17Z', '#dfb773', copper, 1)
      + pyramid(197, 81, 0.76) + pyramid(105, 86, 1.14) + pyramid(26, 84, 0.63)
      + path('M38 25Q45 22 50 29Q57 21 65 23M67 37Q72 35 76 38Q78 32 85 32M257 34Q266 30 271 37Q277 29 285 30')
      + path('M306 88Q316 59 302 36Q305 69 301 88ZM302 36Q291 18 273 45Q291 33 302 36Q281 36 288 63Q292 44 302 36Q326 39 334 59Q332 33 302 36Q321 25 334 33Q322 16 302 36Q302 16 285 12Q300 24 302 36Z', ink)
      + path('M15 88H338M28 91H289M314 91H332', 'none', copper, 1);
    const jars = repeat(3, i => path(`M16 ${257 - i * 54}h322l-5 5H21Z`, hatch, ink, 1))
      + repeat(n, i => move(33 + (i % 10) * 32, 216 - 54 * Math.floor(i / 10), urn));
    // The tablet carries additive hieroglyphs, with no sign for an empty group.
    const tablet = path('M362 17L373 12H514L523 22V253L512 264H365L354 253V30Z', '#e9c898')
      + path('M362 17H514V255H362ZM354 253L362 246M514 255L518 258M514 17L521 24', 'none', copper, 1)
      + path('M362 255H514V17L523 22V253L512 264H365Z', hatch, ink, 0.8)
      + label(438, 54, 'Tens') + rule(438, 127, 123) + label(438, 164, 'Ones')
      + repeat(tens, i => move(438 + (i - (tens - 1) / 2) * 39, 108,
        path('M-14 0V-24C-14 -47 14 -47 14 -24V0H9V-24C9 -40 -9 -40 -9 -24V0Z', copper, ink, 1.4)))
      + repeat(ones, i => move(438 + (i - (ones - 1) / 2) * 14, 187,
        path('M-2 0H2L3 40H-3Z', ink, ink, 0.8)));
    return plate(horizon + jars + tablet, `${n} = ${tens} × 10 + ${ones} × 1`,
      ones ? 'Each full shelf earns one arch. Each jar on a partial shelf earns one stroke.'
        : 'The shelf is full. One arch replaces ten strokes, leaving the ones space empty.');
  }

  function fractions([n]) {
    const sector = (x, parts, shaded) => {
      const angle = 2 * Math.PI / parts, r = 69;
      return circle(x, 123, 74, bronze) + circle(x, 123, r, cream, ink, 1)
        + repeat(parts, i => `<g transform="rotate(${i * 360 / parts} ${x} 123)">`
          + path(`M${x} 123V54A69 69 0 0 1 ${x + r * Math.sin(angle)} ${123 - r * Math.cos(angle)}Z`,
            i < shaded ? hatch : 'none', ink, 1) + '</g>');
    };
    const denominator = n % 2 ? 2 * n : n;
    const numerator = denominator / 2 + denominator / n;
    return plate(sector(89, 2, 1) + label(89, 235, '1 / 2') + label(179, 133, '+', 29)
      + sector(269, n, 1) + label(269, 235, `1 / ${n}`) + label(359, 133, '=', 29)
      + sector(449, denominator, numerator) + label(449, 235, `${numerator} / ${denominator}`),
    `1/2 + 1/${n} = ${denominator / 2}/${denominator} + ${denominator / n}/${denominator} = ${numerator}/${denominator}`,
    'The hatched portions add up to the same share when cut into equal pieces.');
  }

  function wedges([a, b]) {
    const marks = (x, value) => {
      const tens = Math.floor(value / 10), ones = value % 10;
      return repeat(tens, i => move(x - 69 + 21 * (i % 2), 90 + 39 * Math.floor(i / 2),
        path('M14 -17L-9 0L14 17L4 0Z', copper) + path('M-9 0H4', 'none', ink, 1)))
        + repeat(ones, i => move(x + 5 + (i % 3) * 30, 76 + 39 * Math.floor(i / 3),
          path('M-11 0H11L4 9L0 32L-4 9Z', ink) + path('M-8 2L0 7L8 2Z', gold, gold, 0.5)));
    };
    return plate(path('M38 37Q270 18 502 37Q530 123 503 214Q270 228 37 214Q10 122 38 37Z', '#e7bc86')
      + path('M38 37Q22 132 44 207Q274 217 505 207L503 214Q270 228 37 214Q10 122 38 37Z', hatch)
      + path('M270 53V197M274 53V197', 'none', copper, 1)
      + marks(147, a) + marks(393, b) + label(147, 254, `${a} × 60`) + label(393, 254, `${b} × 1`),
    `(${a} × 60) + ${b} = ${a * 60 + b}`, 'A left-pointing wedge counts ten and a downward wedge counts one within each place.');
  }

  // A small calculation opposite a construction, like a facing page.
  const reading = (heading, value, footer) => label(401, 80, heading)
    + rule(401, 103, 182) + label(401, 154, value, 28, copper) + label(401, 206, footer);

  function squares([a]) {
    const b = 4, side = 222, split = side * a / (a + b);
    const triangles = repeat(4, i => `<g transform="rotate(${90 * i} 111 111)">`
      + path(`M0 0H${split}L0 ${side - split}Z`, hatch)
      + path('M12 0V12H0') + '</g>');
    const diagram = move(27, 28, triangles
      + label(111, 107, 'c²', 26, copper) + label(111, 135, a * a + 16, 24)
      + label(split / 2, -7, a, 18) + label((split + side) / 2, -7, b, 18));
    return plate(diagram + reading('Whole square', `${(a + b) ** 2} − ${2 * a * b} = ${a * a + 16}`, 'minus 4 triangles'),
      `c² = (${a} + 4)² − 4 × (${a} × 4 ÷ 2) = ${a * a + 16}`,
      'Each sloping edge is a hypotenuse. The four edges enclose a square.');
  }

  function polygons([n]) {
    const angle = Math.PI / n;
    const polygon = (r, offset, color) => path('M' + repeat(n, i => {
      const t = (2 * i + offset) * angle;
      return `${round(143 + r * Math.cos(t))} ${round(139 + r * Math.sin(t))} `;
    }) + 'Z', 'none', color, 2.3);
    const inner = n * Math.sin(angle), outer = n * Math.tan(angle);
    // Round bounds outward to keep the displayed inequalities strict.
    const low = Math.floor(inner * 10000 + 1e-8) / 10000;
    const high = Math.ceil(outer * 10000 - 1e-8) / 10000;
    return plate(polygon(106 / Math.cos(angle), 1, copper) + circle(143, 139, 106, cream, ink, 1.8)
      + polygon(106, 0, '#315857') + path('M37 139H249', 'none', ink, 1) + dot(143, 139)
      + reading(`Inner ≥ ${low}`, 'π', `Outer ≤ ${high}`), `${low} < π < ${high}`,
    'The two perimeters, divided by the diameter, trap π in a shrinking interval.');
  }

  function chord([degrees]) {
    const angle = Math.PI * degrees / 360, x = 146 + 107 * Math.cos(angle), y = 107 * Math.sin(angle);
    const length = round(120 * Math.sin(angle));
    return plate(circle(146, 139, 114, hatch) + circle(146, 139, 107, cream)
      + path(`M${x} ${139 - y}L146 139L${x} ${139 + y}Z`, hatch)
      + path(`M146 139H${x}`, 'none', ink, 1)
      + path(`M${x} ${139 - y}v${2 * y}`, 'none', copper, 4)
      + dot(146, 139) + dot(x, 139 - y) + dot(x, 139 + y)
      + reading(`Arc of ${degrees}°`, `${length} units`, 'Radius 60'),
    `Chord = 120 sin(${degrees / 2}°) ${[60, 180].includes(degrees) ? '=' : '≈'} ${length}`,
    degrees === 180 ? 'The endpoints lie opposite one another, so the chord is a diameter.'
      : 'The line from the center to the chord’s midpoint splits the triangle into two right triangles.');
  }

  function grain([x, y]) {
    const pile = (count, filled) => repeat(count, i => move(22 * i, 0,
      path('M-6 -17H6L3 -12Q17 16 0 16Q-17 16 -3 -12Z', filled ? bronze : hatch)
      + path('M-5 -12H5')));
    const row = (top, a, b, sum) => move(0, top, pile(a, true) + move(99, 0, pile(b, false))
      + (b ? label(66, 7, '+') : '') + label(157, 7, '=') + label(201, 7, sum, 24, copper));
    return plate(move(42, 0, row(66, 2, 1, 2 * x + y) + label(-22, 145, '−', 24)
      + row(136, 1, 1, x + y) + path('M-24 174H232') + row(211, 1, 0, x))
      + reading('Subtract rows', `x = ${x}`, `y = ${x + y} − ${x} = ${y}`),
    `(2x + y) − (x + y) = ${2 * x + y} − ${x + y} = ${x}`,
    'Both rows contain one striped sack. Subtracting cancels its weight.');
  }

  function ledger([d]) {
    const net = 5 - d;
    const coin = i => move(58 + 39 * i, 0, circle(0, 0, 16, bronze)
      + circle(0, 0, 12, 'none', copper, 1) + path('M-4 0H4M0 -4V4', 'none', ink, 2));
    return plate(move(0, 53, repeat(5, coin)) + label(395, 61, '5 held')
      + move(0, 114, repeat(d, i => circle(58 + 39 * i, 0, 16, hatch)
        + path(`M${53 + 39 * i} 0h10`, 'none', ink, 3)))
      + label(442, 122, `${d} owed`) + path('M42 211H498')
      + repeat(11, i => move(60 + 42 * i, 211, path('M0 -7V7') + label(0, 34, i - 5, 18)))
      + path(`M270 184h${42 * net}v27`, 'none', copper, 3) + dot(270 + 42 * net, 211),
    `5 − ${d} = ${net}`, net === 0 ? 'Each debt has a matching coin. The balance is zero.'
      : net < 0 ? 'The debt exceeds the coins held, so the balance lies left of zero.'
        : 'The remaining coins put the balance to the right of zero.');
  }

  function completeSquare([half]) {
    const x = 3, side = 218, split = side * x / (x + half), middle = (side + split) / 2;
    const old = x * x + 2 * x * half, extra = half * half;
    return plate(move(30, 31, path(`M0 0H218V218H0Z`, hatch)
      + path(`M0 0H${split}V${split}H0Z`, cream)
      + path(`M${split} ${split}H218V218H${split}Z`, bronze)
      + label(split / 2, split / 2 + 6, 'x²') + label(middle, split / 2 + 6, `${half}x`)
      + label(split / 2, middle + 6, `${half}x`) + label(middle, middle + 6, extra))
      + reading(`x² + ${2 * half}x = ${old}`, `${old} + ${extra} = ${old + extra}`, `New side ${x + half}`),
    `(x + ${half})² = ${old + extra}   →   x = ${x + half} − ${half} = 3`,
    'Two equal strips fit beside the original square. The gold corner completes the larger one.');
  }

  function speed([end]) {
    const y = 218 - 17 * end, mean = (218 + y) / 2;
    return plate(path('M59 30V218H494') + path(`M59 218H476V${mean}H267.5Z`, '#e8bd75')
      + path(`M59 ${mean}H267.5L59 218ZM267.5 ${mean}H476V${y}Z`, hatch, copper)
      + path(`M59 218L476 ${y}`, 'none', ink, 3)
      + path(`M59 ${mean}H476`, 'none', copper, 2.5)
      + label(36, y + 6, end) + label(36, mean + 6, end / 2, 18, copper)
      + label(36, 225, '0', 18) + label(274, 256, '4 seconds') + label(110, 35, 'm/s')
      + dot(267.5, mean),
    `Distance = 4 × (0 + ${end}) ÷ 2 = ${2 * end} m`,
    'The upper striped triangle fits the gap on the left. At the mean speed the distance is unchanged.');
  }

  function cord([h, t, u]) {
    const knots = (y, count) => move(137, y - 3.2 * (count - 1), repeat(count, i =>
      move(0, i * 6.4, path('M-8 -4Q18 -1 7 4Q-17 3 -8 -4Z', bronze, ink, 1))));
    const strand = path('M47 19H236V29H47Z', bronze) + path('M135 23V254M139 23V254', 'none', copper, 3)
      + path('M126 15Q143 9 147 20L145 37H129Z', hatch);
    return plate(strand + knots(72, h) + knots(147, t) + knots(222, u)
      + repeat(3, i => move(0, 72 + 75 * i, path('M158 0H245', 'none', copper, 1)
        + label(343, 6, [`${h} × 100`, `${t} × 10`, `${u} × 1`][i], 23))),
    `${h * 100} + ${t * 10} + ${u} = ${100 * h + 10 * t + u}`,
    h && t && u ? 'The same number of marks higher up can stand for ten times as much.'
      : 'The cord keeps an empty space when a digit is zero.');
  }

  function symbols([b, total]) {
    const c = total - b, split = 60 + 420 * b / total;
    return plate(label(270, 42, 'B + A = D', 28)
      + path(`M60 84H${split}V171H60Z`, bronze)
      + path(`M${split} 84H480V171H${split}Z`, hatch)
      + label((60 + split) / 2, 135, `B = ${b}`)
      + label((480 + split) / 2, 135, 'A')
      + path('M60 185V201H480V185M270 201V211')
      + label(270, 240, `D = ${total}`, 23),
    `A = D − B = ${total} − ${b} = ${c}`,
    'Change the lengths. The same symbolic rule still recovers the striped part.');
  }

  function logarithms([n]) {
    const arc = (i, length, height, color) =>
      path(`M${56 + 53 * i} 107q${26.5 * length} ${height} ${53 * length} 0`, 'none', color, 2.4);
    return plate(label(113, 39, 'Exponent') + label(113, 251, 'Power of 2')
      + path('M32 144H508M32 148H508', 'none', copper, 0.9)
      + repeat(9, i => {
        const selected = i === n + 2;
        return move(56 + i * 53, 0, (selected ? path('M-24 96H24V202H-24Z', bronze) : '')
          + label(0, 130, i, 23) + label(0, 187, 2 ** i, 21));
      }) + arc(0, 2, -69, ink) + arc(2, n, -69, copper)
      + label(109, 63, '+2', 18) + label(162 + 26.5 * n, 63, `+${n}`, 18, copper),
    `4 × ${2 ** n} = 2^(2 + ${n}) = ${2 ** (n + 2)}`,
    'Add the exponents in the top row. Read their corresponding product below.');
  }

  const axes = (x, y, xName, yName) => path(`M32 ${y}H278m-7 -5l7 5 -7 5M${x} 245V20m-5 7l5 -7 5 7`)
    + label(281, y + 25, xName) + label(x - 18, 30, yName);

  function curve([x]) {
    const X = 153 + 27 * x, Y = 230 - 12 * x * x;
    return plate(axes(153, 230, 'x', 'y')
      + path('M45 38Q153 422 261 38', 'none', copper, 3)
      + path(`M${X} 230V${Y}H153`, 'none', ink, 1.3)
      + repeat(9, i => path(`M${45 + 27 * i} 227v6`))
      + dot(X, Y) + reading('Point on y = x²', `(${x}, ${x * x})`, 'Input, output'),
    `y = (${x})² = ${x * x}`,
    x === 0 ? 'At the origin the curve reaches its lowest point.' : 'Flipping the sign of x preserves its square and reflects the point across the vertical axis.');
  }

  function tangent([h]) {
    const X = 120 + 77 * h, Y = 230 - 21 * (1 + h) ** 2;
    return plate(axes(43, 230, 'x', 'y') + path('M43 230Q158.5 230 274 41', 'none', ink, 2.4)
      + path('M81.5 230L274 125', 'none', copper, 2)
      + path(`M120 209H${X}V${Y}Z`, hatch, '#315857', 1)
      + path(`M120 209L274 ${209 - 42 * (2 + h)}`, 'none', '#315857', 2.6)
      + dot(120, 209) + dot(X, Y)
      + reading('Secant slope', `2 + ${h}`, 'for a step of h'),
    `[(1 + h)² − 1] / h = 2 + h = ${round(2 + h)}`,
    'Shrink the horizontal step h. The green secant approaches the copper tangent of slope 2.');
  }

  function accumulation([t]) {
    const X = 43 + 36 * t, Y = 230 - 32 * t;
    return plate(axes(43, 230, 't', 'v') + path(`M43 230H${X}V${Y}Z`, hatch)
      + path('M43 230L259 38', 'none', ink, 2)
      + path(`M${X} 230V${Y}`, 'none', copper, 3)
      + dot(X, Y) + label(X, 254, t, 18)
      + reading('Speed v = 2t', `${2 * t} m/s`, `Area = ${t * t} m`),
    `A(${t}) = ½ × ${t} × ${2 * t} = ${t * t} m`,
    `At ${t} seconds the accumulated distance is growing at ${t * 2} meters per second.`);
  }

  const lessons = [
    {
      id: 'counting', title: 'Counting the harvest', era: 'Egypt · c. 2000 BCE', chapter: 'Katz §1.1',
      intro: 'How could a scribe record a harvest without drawing every jar? Egyptian hieroglyphs gave each power of ten its own sign.',
      task: 'Fill a shelf of ten jars. Watch the tally change as the next jar arrives.',
      controls: [range('Grain jars', 1, 30, 23)], draw: harvest,
      principle: 'Count each jar exactly once. Exchanging ten strokes for one arch preserves the count. The values of the signs add together in any order.',
      worked: 'Start with 19 jars, one arch and nine strokes. Add a jar and trade the ten strokes for an arch. Now two signs record all 20 jars.',
      check: {
        q: 'A scribe records two arches and seven strokes. How many jars arrived?',
        options: ['9', '27', '72'], answer: 1,
        hint: 'An arch stands for a full shelf. A stroke stands for one jar.',
        why: 'The two arches cover 20 jars. Seven single jars bring the total to 27.'
      },
      sources: [egypt]
    },
    {
      id: 'fractions', title: 'Sharing the bread', era: 'Egypt · second millennium BCE', chapter: 'Katz §1.1',
      intro: 'Egyptian scribes often wrote a share as a sum of different unit fractions. Imagine preparing a ration from two equal loaves.',
      task: 'Keep half a loaf and change the cut of the second loaf. Make a ration of three quarters.',
      controls: [range('Slices in the second loaf', 3, 8, 3)], draw: fractions,
      principle: 'A unit fraction 1/n is one of n equal parts of a whole. To add different shares, cut both into pieces of the same size.',
      worked: 'A half contains three sixths and a third contains two sixths. Combining the pieces gives 1/2 + 1/3 = 5/6.',
      check: {
        q: 'Which piece added to half a loaf makes five eighths?',
        options: ['1/8', '1/5', '1/4'], answer: 0,
        hint: 'Cut the half into eighths before finding the missing piece.',
        why: 'Half is four eighths. Adding one more eighth gives five eighths.'
      },
      sources: [egypt]
    },
    {
      id: 'wedges', title: 'A place for sixty', era: 'Babylonia · c. 1700 BCE', chapter: 'Katz §1.2',
      intro: 'A Babylonian scribe could press the same wedge into clay twice and give it two values. Position mattered, and context set the scale.',
      task: 'Set both places to one. Increase the left place, then the right, and compare the jumps.',
      controls: [range('Sixties', 1, 9, 2), range('Units', 1, 59, 27)], draw: wedges,
      principle: 'In a base-60 positional system, moving a digit one place left multiplies its value by 60. Here the rightmost place represents whole units.',
      worked: 'The digit pair (2, 27) means 2 × 60 + 27 = 147. The next pair (3, 1) means 181. The labels here fix the scale that early scribes inferred from context.',
      check: {
        q: 'What whole number does the pair (3, 15) represent?',
        options: ['315', '18', '195'], answer: 2,
        hint: 'Convert the three groups of sixty into units first.',
        why: 'Three sixties are 180. With 15 more units the total is 195.'
      },
      sources: [topic('Babylonian numerals', 'Babylonian_numerals')]
    },
    {
      id: 'proof', title: 'A proof in pieces', era: 'Alexandria · c. 300 BCE', chapter: 'Katz §3.2',
      intro: 'Babylonian scribes already used the right-triangle rule. Euclid proved it in Elements I.47. This alternative proof uses four copies of a triangle.',
      task: 'Change one leg. Subtract the four hatched triangles to uncover the area of the central square.',
      controls: [range('First leg', 1, 9, 3)], draw: squares,
      principle: 'The central angles are right angles because the two acute angles of a right triangle sum to 90°. Each central side is the hypotenuse c.',
      worked: 'For legs a and b the outer square has area (a + b)². Remove four triangles of area ab/2 to leave c² = a² + b². With legs 3 and 4, c² = 25 so c = 5.',
      check: {
        q: 'Why does this argument extend to any two positive leg lengths?',
        options: ['The same area subtraction holds for arbitrary a and b.', 'Every triangle has whole-number sides.', 'One example proves the rule.'], answer: 0,
        hint: 'Look at the formula before 3 and 4 are substituted.',
        why: 'The four congruent triangles remove exactly 2ab from the expanded square. The cancellation works at every positive a and b.'
      },
      sources: [['Euclid · Elements I.47', 'https://mathcs.clarku.edu/~djoyce/elements/bookI/propI47.html']]
    },
    {
      id: 'pi', title: 'Trapping the circle', era: 'Syracuse · third century BCE', chapter: 'Katz §4.2',
      intro: 'Archimedes bounded π by doubling the sides of two regular hexagons until each polygon had 96 sides. One lay inside a circle and one surrounded it.',
      task: 'Compare 6, 12, 24, 48 and 96 sides. Track the gap between the bounds.',
      controls: [range('Polygon sides', 6, 96, 6, 6)], draw: polygons,
      principle: 'π is the ratio of circumference to diameter. The inner perimeter falls short and the outer perimeter overshoots. The display uses modern trigonometry and rounds outward.',
      worked: 'For a circle of diameter 1, the inner hexagon has six sides of length 1/2. The outer hexagon has perimeter 2√3. Thus 3 < π < 2√3. Archimedes refined this to 223/71 < π < 22/7.',
      check: {
        q: 'What did the fraction 22/7 give Archimedes?',
        options: ['The exact value of π', 'An upper bound for π', 'A lower bound for π'], answer: 1,
        hint: 'Read the direction of the final inequality.',
        why: 'The circle has a smaller ratio than 22/7. More sides can further reduce the gap.'
      },
      sources: [topic('A history of π', 'Pi_through_the_ages')]
    },
    {
      id: 'chords', title: 'Measuring the sky', era: 'Alexandria · c. 150 CE', chapter: 'Katz §5.2',
      intro: 'Ptolemy’s Almagest tabulated chord lengths for astronomical calculations. He used a circle with diameter 120.',
      task: 'Open the central angle from 60° to 180°. Compare the red chord with the radius.',
      controls: [range('Central angle', 30, 180, 90, 10, '°')], draw: chord,
      principle: 'A chord joins two points on a circle. Bisecting the angle gives two half-chords. In modern notation, half the chord equals the radius times the sine of half the angle.',
      worked: 'At 60°, the two radii and the chord form an equilateral triangle. Equivalently, the chord measures 120 sin(30°) = 60.',
      check: {
        q: 'Which central angle gives the longest chord?',
        options: ['60°', '90°', '180°'], answer: 2,
        hint: 'Find the chord passing through the center.',
        why: 'At 180° the endpoints are diametrically opposite. Their separation is the full diameter, 120.'
      },
      sources: [topic('Early trigonometry', 'Trigonometric_functions')]
    },
    {
      id: 'elimination', title: 'Weighing two grains', era: 'China · 263 CE', chapter: 'Katz §7.4',
      intro: 'Liu Hui commented on the Nine Chapters in 263. Its grain problems use elimination. Try a smaller example with a gold sack of mass x and a striped sack of mass y.',
      task: 'Change the weight of the striped sack. See what remains after subtracting the second weighing.',
      controls: [range('Gold sack', 1, 9, 6), range('Striped sack', 1, 9, 4)], draw: grain,
      principle: 'Equal quantities remain equal when you subtract the same amount from each. With equal coefficients, subtracting two equations eliminates one unknown.',
      worked: 'Suppose 2x + y = 16 and x + y = 10. Subtract to get x = 6. Then 6 + y = 10 gives y = 4. Check both weighings.',
      check: {
        q: 'If 2x + y = 19 and x + y = 12, how heavy is the striped sack y?',
        options: ['5', '7', '12'], answer: 0,
        hint: 'The difference gives x. Return to the lighter weighing to find y.',
        why: 'The gold sack weighs 19 − 12 = 7. That leaves 12 − 7 = 5 for the striped sack.'
      },
      sources: [topic('The Nine Chapters', 'Nine_chapters')]
    },
    {
      id: 'zero', title: 'Fortunes and debts', era: 'India · 628 CE', chapter: 'Katz §8.2',
      intro: 'Brahmagupta explained signed arithmetic using fortunes and debts. His rules included the balance reached when equal amounts cancel.',
      task: 'Start with five coins. Increase the debt until your balance crosses zero on the modern number line.',
      controls: [range('Coins owed', 0, 9, 7)], draw: ledger,
      principle: 'Zero is the additive identity. Adding a number and its opposite produces zero. A negative balance measures how much more is owed than held.',
      worked: 'Holding five coins while owing seven means 5 + (−7). Pair five coins with five debts. Two unmatched debts remain, so the balance is −2.',
      check: {
        q: 'A balance is −4. What happens when a debt of three is forgiven?',
        options: ['−7', '−1', '1'], answer: 1,
        hint: 'Removing a debt moves the balance to the right.',
        why: 'Subtracting a negative adds its opposite. The new balance is −4 − (−3) = −1.'
      },
      sources: [bio('Brahmagupta', 'Brahmagupta')]
    },
    {
      id: 'quadratics', title: 'Completing the square', era: 'Baghdad · ninth century', chapter: 'Katz §9.3',
      intro: 'Al-Khwarizmi explained quadratic equations in words and areas. His example x² + 10x = 39 asks for a positive length. Here two strips help reconstruct the solution.',
      task: 'Set each strip to width 5. Vary the width to generate related equations with the same positive solution.',
      controls: [range('Strip width', 1, 8, 5)], draw: completeSquare,
      principle: 'Split the coefficient of x in half to find the strip width. Add the missing corner area to both sides so the left side becomes a perfect square.',
      worked: 'Add 5² to get x² + 10x + 25 = 64. Then (x + 5)² = 64 and the positive side is 8, so x = 3. Modern algebra also gives x = −13, outside the length model.',
      check: {
        q: 'Which corner area completes x² + 8x?',
        options: ['4', '8', '16'], answer: 2,
        hint: 'Each strip is half of 8 units wide. Multiply the corner’s two side lengths.',
        why: 'Two width-4 strips leave a 4 by 4 gap. Filling it gives x² + 8x + 16 = (x + 4)².'
      },
      sources: [bio('Al-Khwarizmi', 'Al-Khwarizmi')]
    },
    {
      id: 'motion', title: 'Motion becomes area', era: 'France · fourteenth century', chapter: 'Katz §10.5',
      intro: 'Nicole Oresme gave a geometric proof of the mean speed theorem. Our modern diagram shows a four-second trip starting from rest with constant acceleration.',
      task: 'Move the top speed. Compare the striped region above the red line with the gap below it.',
      controls: [range('Final speed', 2, 10, 8, 2, ' m/s')], draw: speed,
      principle: 'Distance is the area under a speed–time graph. When speed increases linearly, the midpoint speed equals the mean speed.',
      worked: 'If speed rises steadily from 0 to 8 m/s in 4 seconds, the triangle measures ½ × 4 × 8 = 16 meters. A constant speed of 4 m/s for 4 seconds covers the same distance.',
      check: {
        q: 'Speed rises linearly from 2 to 10 m/s in 4 seconds. What distance is covered?',
        options: ['24 m', '20 m', '40 m'], answer: 0,
        hint: 'Find the speed halfway between 2 and 10. Multiply by the travel time.',
        why: 'The mean is (2 + 10)/2 = 6 m/s. In 4 seconds that gives 24 meters.'
      },
      sources: [bio('Nicole Oresme', 'Oresme')]
    },
    {
      id: 'khipu', title: 'Numbers in knots', era: 'Andes · fifteenth century', chapter: 'Katz §11.2',
      intro: 'Inka record keepers stored counts on knotted cords called khipus. On many numerical cords, distance from the free end distinguished ones, tens and hundreds.',
      task: 'Make 406 on the cord. Look for the space that holds the tens place.',
      controls: [range('Hundreds', 0, 9, 4), range('Tens', 0, 9, 0), range('Ones', 0, 9, 6)], draw: cord,
      principle: 'An empty position can mean zero when the place spacing stays clear. This simplified model shows one mark per count. Real cords used distinctive knots in the units place.',
      worked: 'Read the groups from top to bottom. Four hundreds, no tens and six ones give 4 × 100 + 0 × 10 + 6 = 406. Removing the gap could make the record look like 46.',
      check: {
        q: 'What change turns 406 into 436?',
        options: ['Add three hundreds.', 'Add three tens.', 'Add three ones.'], answer: 1,
        hint: 'Which place changes between the two numbers?',
        why: 'The difference is 30. Filling the middle place with three marks adds three groups of ten.'
      },
      sources: [topic('Inca mathematics', 'Inca_mathematics')]
    },
    {
      id: 'symbols', title: 'Letters for lengths', era: 'France · 1591', chapter: 'Katz §12.4',
      intro: 'François Viète used vowels for unknown quantities and consonants for given ones. With modern operation signs, a single equation can describe many divided lengths.',
      task: 'Adjust the total length D and the gold segment B. Find the missing length A each time.',
      controls: [range('Known part B', 2, 8, 5), range('Whole length D', 10, 16, 12)], draw: symbols,
      principle: 'A symbol can hold a place for a whole class of possible values. Subtracting B from both sides of B + A = D gives A = D − B.',
      worked: 'For B = 5 and D = 12, A must be 7. If D increases by 3 while B stays fixed, the equation says A also increases by 3.',
      check: {
        q: 'If both B and D double, what happens to A?',
        options: ['It stays fixed.', 'It halves.', 'It doubles.'], answer: 2,
        hint: 'Write the new length as 2D − 2B and factor out 2.',
        why: 'The new difference is 2(D − B). Since D − B = A, the new length equals 2A.'
      },
      sources: [['MacTutor · Variable symbols', 'https://mathshistory.st-andrews.ac.uk/Miller/mathsym/variables/']]
    },
    {
      id: 'logarithms', title: 'Products become sums', era: 'Scotland · 1614', chapter: 'Katz §13.4',
      intro: 'John Napier published logarithms to simplify long calculations. This small base-2 table demonstrates the idea using a modern choice of base.',
      task: 'Start at exponent 2 and choose a second jump. Look below the landing point for the product.',
      controls: [range('Second exponent', 1, 6, 3)], draw: logarithms,
      principle: 'A logarithm tells you the exponent. Since 2ᵃ × 2ᵇ = 2ᵃ⁺ᵇ, multiplying positive numbers adds their base-2 logarithms.',
      worked: 'Find 4 and 8 in the lower row. Their exponents are 2 and 3. Add to get 5, then read below it to recover 2⁵ = 32.',
      check: {
        q: 'A product has factors 8 and 16. What is its base-2 logarithm?',
        options: ['7', '12', '128'], answer: 0,
        hint: 'Find the two exponents in the table. The question asks for the sum of the exponents.',
        why: 'The exponents are 3 and 4, so the logarithm is 7. The product itself is 128.'
      },
      sources: [bio('John Napier', 'Napier')]
    },
    {
      id: 'coordinates', title: 'Drawing a parabola', era: 'France · 1637', chapter: 'Katz §14.2',
      intro: 'Descartes published La Géométrie in 1637. Fermat also linked equations with curves. Use modern coordinate axes to see how one rule traces a parabola.',
      task: 'Trace y = x² from −4 to 4. Compare points equally far from the vertical axis.',
      controls: [range('Horizontal coordinate x', -4, 4, -3, 0.5)], draw: curve,
      principle: 'The graph consists of all ordered pairs satisfying the equation. For y = x², each real x has one output. Two different inputs can share the same output.',
      worked: 'Both (−3, 9) and (3, 9) lie on the curve because (−3)² = 3² = 9. To recover a unique input from y, choose just the half with x ≥ 0.',
      check: {
        q: 'Which point belongs to this parabola?',
        options: ['(−2, −4)', '(−2, 4)', '(4, 2)'], answer: 1,
        hint: 'Square the first coordinate of each pair. It must equal the second.',
        why: 'Multiplying −2 by itself gives 4. The input can be negative while its square is positive.'
      },
      sources: [['MacTutor · 1637 and La Géométrie', 'https://mathshistory.st-andrews.ac.uk/Chronology/10/'], bio('Pierre de Fermat', 'Fermat')]
    },
    {
      id: 'tangents', title: 'From secant to tangent', era: 'France · 1630s', chapter: 'Katz §15.1',
      intro: 'Fermat studied tangents to curves. We can revisit his question with a modern limit. What is the slope of y = x² at the single point (1, 1)?',
      task: 'Shrink the step h toward zero. Compare the line through two points with the tangent at the first point.',
      controls: [range('Horizontal step h', 0.1, 2, 1.5, 0.1)], draw: tangent,
      principle: 'A secant slope is the change in y divided by the change in x. The derivative is the limit of these slopes as the step tends to zero, if the limit exists.',
      worked: 'For h ≠ 0 the quotient [(1 + h)² − 1] / h simplifies to 2 + h. From either side this approaches 2, so the derivative at 1 equals 2.',
      check: {
        q: 'At x = 3 the secant slope simplifies to 6 + h. What is the derivative there?',
        options: ['0', '9', '6'], answer: 2,
        hint: 'Which term goes to zero as the step shrinks?',
        why: 'The h term vanishes in the limit, leaving slope 6. The point’s height is 9.'
      },
      sources: [bio('Pierre de Fermat', 'Fermat'), calculus]
    },
    {
      id: 'calculus', title: 'Calculus unites two questions', era: 'Europe · late seventeenth century', chapter: 'Katz §§15.3, 16.1–16.2',
      intro: 'Newton and Leibniz independently developed calculus. The fundamental theorem connects the tangent problem with Oresme’s area problem. How fast does accumulated distance grow?',
      task: 'Change the upper time t. Compare the speed at the moving edge with the area swept out since time zero.',
      controls: [range('Elapsed time', 1, 6, 3, 0.5, ' s')], draw: accumulation,
      principle: 'For continuous speed v, the accumulated distance A(t) is the integral of v from 0 to t. Its derivative A′(t) equals v(t). The area grows at the rate given by the graph’s height.',
      worked: 'For v(t) = 2t, the area is ½ × t × 2t = t². Divide the new area (t + h)² − t² by h to get 2t + h. The limit is 2t, exactly the speed we started with.',
      check: {
        q: 'After 4 seconds, what are the distance and its instantaneous rate of change?',
        options: ['8 m and 16 m/s', '16 m and 8 m/s', '16 m and 16 m/s'], answer: 1,
        hint: 'Area gives distance. The height at the right edge gives the current speed.',
        why: 'A(4) = 4² = 16 meters. Differentiating gives A′(4) = 2 × 4 = 8 meters per second.'
      },
      sources: [calculus, bio('Gottfried Leibniz', 'Leibniz')]
    }
  ];

  window.mathHistory = {
    reference: 'These original activities follow selected sections of Victor J. Katz’s A History of Mathematics, third edition, chapters 1–16. The examples use modern notation to explore historical questions.',
    sources: [
      ['Pearson · Katz, third edition and contents', 'https://www.pearson.com/en-gb/subject-catalog/p/history-of-mathematics-a-pearson-new-international-edition/P200000004597?view=educator'],
      ['UC Davis · MAT 111 syllabus', 'https://www.math.ucdavis.edu/courses/syllabus_detail?cm_id=100']
    ],
    lessons
  };
})();
