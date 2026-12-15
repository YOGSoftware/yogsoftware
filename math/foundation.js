// Foundation Builder. All diagrams use a 540 × 278 drawing surface.
(() => {
  "use strict";
  const sets = ["Discrete Mathematics, 4e · Sets", "https://discrete.openmathbooks.org/dmoi4/sec_structures-sets.html"];
  const naturals = ["University of Zurich · Construction of number systems, §3.1 (PDF)", "https://www.math.uzh.ch/d.php/nHpMa/13614#page=25"];
  const pairs = ["Lancaster University · MATH111 §6.4", "https://lancaster.ac.uk/~prendivs/accessible/math111/doth6.S4.html"];
  const cuts = ["University of Washington · Construction of the real numbers (PDF)", "https://sites.math.washington.edu/~toro/Courses/14-15/524/construction-reals.pdf"];
  const gold = "#f2ca7e", cream = "#fff2d6", blue = "#a7dbe1", dark = "#212c38";
  const repeat = (count, render) => Array.from({length: count}, (_, i) => render(i)).join("");
  const slider = (label, min, max, value) => ({label, min, max, value, step: 1, unit: ""});
  const check = (q, options, answer, hint, why) => ({q, options, answer, hint, why});
  const signed = n => String(n).replace("-", "−");
  const power = n => [...String(n)].map(c => c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("");
  const counted = (n, word) => n + " " + word + (n === 1 ? "" : "s");
  const label = (x, y, value, size = 21, color = cream) =>
    `<text x="${x}" y="${y}" stroke="none" fill="${color}" font-family="Georgia,serif" font-size="${size}" text-anchor="middle">${value}</text>`;
  const line = (d, color = gold, width = 1.5, opacity = 1) =>
    `<path d="${d}" stroke="${color}" fill="none" stroke-width="${width}" opacity="${opacity}"/>`;
  const ring = (x, y, r, color = gold, fill = "none") =>
    `<circle cx="${x}" cy="${y}" r="${r}" stroke="${color}" stroke-width="1.5" fill="${fill}"/>`;
  const rect = (x, y, w, h, fill = "none", edge = gold, radius = 2) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${edge}"/>`;
  const seal = (x, y, value, size = 19, color = gold) =>
    ring(x, y, size, color, dark) + ring(x, y, size - 4, color) + label(x, y + 7, value, 21, color);

  // Each stone is centred at its middle. Model the beveled edges, mineral
  // veins and inset marks once so larger arrays stay cheap to redraw.
  const materials = `<defs>
    <linearGradient id="fb-ivory" x1="0" y1="0" x2=".8" y2="1">
      <stop stop-color="#fffbee"/><stop offset=".46" stop-color="#e9d5b8"/><stop offset=".7" stop-color="#f7e7c9"/><stop offset="1" stop-color="#ae9478"/>
    </linearGradient>
    <linearGradient id="fb-brass" x1="0" y1="0" x2=".85" y2="1">
      <stop stop-color="#fff7ca"/><stop offset=".32" stop-color="#f9d575"/><stop offset=".49" stop-color="#ffedab"/><stop offset=".74" stop-color="#eab454"/><stop offset="1" stop-color="#af702d"/>
    </linearGradient>
    <g id="fb-block" stroke-linejoin="round" stroke-width="1.3" stroke="#382712">
      <path d="M-34-17 0-34 34-17 34 18 0 35-34 18Z"/>
      <path d="M0 0 34-17V18L0 35Z" fill="#411f10" fill-opacity=".42"/>
      <path d="M-34-17 0 0V35L-34 18Z" fill="#432211" fill-opacity=".12"/>
      <path d="M-31-16 -1-1V31M-29-17 0-31 30-17 0-3ZM2 31V1L31-14" fill="none" stroke="#fffbda" stroke-opacity=".82"/>
      <path d="M-32-8l7 2 5 6 8 4 4 6 4 2m-16-12-2 5-7 4m5 13 6-4 5 1 5-5M7 29l2-12 9-9 4-8 10-5M-19-23l7 2 7-1 10 6 15 2m-1 11 8 1 5 4" fill="none" stroke="#6a4b32" stroke-opacity=".36"/>
      <path d="M4 3 29-10V14L4 27ZM7 5 26-5V12L7 22Z" fill="none" stroke="#3a230f" stroke-opacity=".64"/>
      <path d="M10 12 17 1 23 5 17 16Z" fill="#fff4bc" fill-opacity=".55" stroke-width="1"/>
    </g>
  </defs>`;
  const block = (x, y, width, brass = false) =>
    `<use href="#fb-block" fill="url(#fb-${brass ? "brass" : "ivory"})" transform="translate(${x} ${y}) scale(${width / 68})"/>`;
  const course = (x, y, n, gap, brass = false) =>
    repeat(n, i => block(x + (i - (n - 1) / 2) * gap, y, gap * .89, brass));
  const figure = (art, formula, note) => ({
    svg: materials + `<g stroke-linecap="round" stroke-linejoin="round">${art}</g>`, formula, note
  });

  function compass(x, y, size) {
    return `<g transform="translate(${x} ${y}) scale(${size / 32})">
      ${ring(0, 0, 19)}${ring(0, 0, 16)}
      ${repeat(8, i => `<g transform="rotate(${i * 45}) scale(${i % 2 ? .57 : 1})">
        <path d="M0-32 5-5 0 0-5-5Z" fill="${dark}" stroke="${gold}"/>
        <path d="M0-32 5-5 0 0Z" fill="${gold}"/></g>`)}
      ${ring(0, 0, 3, cream, gold)}
    </g>`;
  }

  function stoneTray(n) {
    const gap = Math.min(88, 448 / Math.max(1, n));
    const frieze = repeat(2, i => `<g transform="translate(270 51) scale(${i ? -1 : 1} 1)">
      ${line("M26 2C52-5 64-23 86-21C102-20 114-4 102 4C94 10 86 1 93-3C98-5 100 0 97 1M38 4Q63-6 74-14M45 0C71 5 76-9 88-10M109-4Q138 14 171 10L216 10")}
      <path fill="${gold}" d="M103-15Q140 6 154-5Q136 12 103-15M52-10Q68-30 83-26Q63-20 52-10M153 10l20-4 10 4-10 4Z"/>
      ${line("M32 10H146M182 10h39", cream, .8)}
    </g>`);
    const tray = `
      ${line("M63 154Q270-114 477 154M90 154Q270-91 450 154", gold, 1, .24)}
      ${frieze}${compass(270, 49, 32)}
      ${line("M47 78V150M493 78V150", gold, 1, .55)}
      ${compass(47, 61, 19)}${compass(493, 61, 19)}
      <path d="M54 149H486L509 170H31Z" fill="#8b7969" stroke="#e2c492"/>
      ${rect(31, 170, 478, 8, "url(#fb-ivory)", "#5c4127")}
      ${rect(39, 178, 462, 13, "#95806b", "#d1af77")}
      ${line("M44 181H496M44 188H496", "#6f5539", 1)}
      ${repeat(28, i => `<path d="M${47 + i * 16} 184.5l7-3.5 7 3.5-7 3.5Z" fill="url(#fb-brass)" stroke="#684a36"/>`)}
      ${rect(35, 191, 470, 5, "url(#fb-brass)", "#63411f")}`;
    if (!n) return tray + label(270, 133, "∅", 40, gold) + label(270, 242, "Empty set", 24);
    return tray + repeat(n, i => {
      const x = 270 + (i - (n - 1) / 2) * gap;
      return `<ellipse cx="${x}" cy="159" rx="${.44 * gap}" ry="8" fill="#362919" opacity=".53"/>`
        + block(x, 166 - gap * .46, .9 * gap, i === n - 1)
        + line(`M${x} 197v16`) + seal(x, 235, i + 1, 21, i === n - 1 ? gold : cream);
    });
  }

  // A square unit can be partitioned along one or both axes.
  function tiles(x, y, size, rows, cols, highlight) {
    return repeat(rows, row => repeat(cols, col => {
      const width = size / cols, height = size / rows;
      return rect(x + col * width, y + row * height, width, height, highlight(row, col), dark);
    }));
  }

  const lessons = [
    {
      id: "counting", title: "Count the stones", era: "Finite sets", chapter: "|A| · Set size",
      intro: "How can you tell that every stone has been counted? Give each one its own number, starting at 1.",
      task: "Change the number of stones. Take the last one away, too.",
      controls: [slider("Stones", 0, 7, 5)],
      draw: ([n]) => figure(stoneTray(n), `|A| = ${n}`,
        n ? `The last number is ${n} because every stone has one matching number.` : "The empty set ∅ has no members, so its size is zero."),
      principle: "A set is a collection of distinct objects. Its size, or cardinality, is written |A|. Two sets have the same size if every member of each has exactly one partner in the other.",
      worked: "A mason lists stone a twice on a delivery slip. The set {a, b, a, c} is just {a, b, c}. Matching a to 1, b to 2 and c to 3 counts each stone once.",
      check: check("How many members does {oak, ash, oak, pine} have?", ["4", "3", "2"], 1,
        "Give the same tree name the same number each time.", "Oak gets one number. Ash and pine each get their own, for three distinct names."),
      sources: [sets]
    },
    {
      id: "overlap", title: "Find the overlap", era: "Finite sets", chapter: "∪ and ∩",
      intro: "Two builders each claim three stones. They may have marked some of the same ones.",
      task: "Move stones into the overlap. Count everything inside either circle once.",
      controls: [slider("Shared stones", 0, 3, 1)],
      draw: ([k]) => {
        const stack = (x, n, shared) => repeat(n, i => block(x, 141 + (i - (n - 1) / 2) * 51, 45, shared));
        return figure(ring(208, 141, 116, cream, "#fff2d60b") + ring(332, 141, 116, gold, "#efc06b10")
          + label(64, 147, "A", 28) + label(476, 147, "B", 28, gold)
          + stack(166, 3 - k) + stack(270, k, true) + stack(374, 3 - k),
        `|A ∪ B| = 3 + 3 − ${k} = ${6 - k}`, `Both builders marked ${counted(k, "stone")}, so |A ∩ B| = ${k}.`);
      },
      principle: "The union A ∪ B means membership in A or B or both. The intersection A ∩ B means membership in both. Adding the two sizes counts each shared member twice.",
      worked: "Take A = {a, b, c} and B = {b, c, d}. Both contain b and c. The union is {a, b, c, d}, with size 3 + 3 − 2 = 4.",
      check: check("If |A| = 5, |B| = 4 and |A ∪ B| = 7, how many members are shared?", ["9", "7", "2"], 2,
        "Compare the count with duplicates to the count without.", "The separate counts add to 9. Each shared member accounts for one extra count, so 9 − 7 = 2 are shared."),
      sources: [sets]
    },
    {
      id: "successor", title: "Build the next number", era: "Finite sets", chapter: "ℕ · Natural numbers",
      intro: "Can you make numbers out of sets alone? Start with 0 = ∅ and let each new number collect every earlier number.",
      task: "Begin at 0. Watch which member appears in gold at each step.",
      controls: [slider("Number n", 0, 5, 2)],
      draw: ([n]) => {
        const row = (k, y, next) => label(90, y + 9, k + " =", 27)
          + (k ? label(146, y + 9, "{", 36, cream)
            + repeat(k, i => seal(176 + i * 53, y, i, 21, next && i === k - 1 ? gold : cream))
            + label(153 + k * 53, y + 9, "}", 36, cream) : label(156, y + 9, "∅", 32));
        return figure(row(n, 61, false) + line("M270 102v73m-8-9 8 9 8-9")
          + label(336, 146, `add {${n}}`, 22, gold) + row(n + 1, 219, true),
        `S(${n}) = ${n} ∪ {${n}} = ${n + 1}`, `The new set has ${counted(n + 1, "member")}, including ${n} itself.`);
      },
      principle: "Here the natural numbers ℕ include 0. The successor S(n) is n ∪ {n}. We keep all members of n and include n itself as one new member.",
      worked: "The empty set has no members, but {∅} has one. So 1 = {0}. Add 1 as a new member to get 2 = {0, 1}.",
      check: check("In this construction, which set is 3?", ["{0, 1, 2}", "{3}", "{1, 2, 3}"], 0,
        "Start at zero and include only the earlier numbers.", "The number 2 is {0, 1}. Its successor adds 2, giving {0, 1, 2}."),
      sources: [naturals]
    },
    {
      id: "addition", title: "Addition by joining sets", era: "Operations", chapter: "+ · Disjoint union",
      intro: "Each delivery comes with its own labels. Tag the stones with their delivery letters so that A1 and B1 stay distinct.",
      task: "Build two rows and match them to one combined row.",
      controls: [slider("Delivery A", 0, 5, 3), slider("Delivery B", 0, 5, 2)],
      draw: ([a, b]) => {
        const tagged = (n, x, tag) => n ? course(x, 54, n, 43, tag === "B") +
          repeat(n, i => label(x + (i - (n - 1) / 2) * 43, 102, tag + (i + 1), 18)) : label(x, 71, "∅", 32);
        const sum = a + b;
        return figure(tagged(a, 137, "A") + tagged(b, 403, "B") + label(270, 67, "+", 31, gold)
          + line("M137 122Q137 146 270 146Q403 146 403 122M270 146v25m-7-8 7 8 7-8")
          + (sum ? course(270 - b * 23, 220, a, 46) + course(270 + a * 23, 220, b, 46, true) : label(270, 229, "∅", 33)),
        `${a} + ${b} = ${sum}`, b ? `Take ${counted(b, "successor step")} from ${a} to reach ${sum}.` : "Joining the empty set leaves the first count unchanged.");
      },
      principle: "Add finite sizes by joining disjoint sets, sets with no members in common. Equivalently, a + 0 = a and a + S(b) = S(a + b).",
      worked: "Start at 4 and add 2. Adding the first stone gives S(4) = 5. Adding the next gives S(5) = 6. Swapping the deliveries changes the order but keeps all six stones.",
      check: check("Why tag each stone with its delivery letter?", ["To double its size", "To keep labels distinct", "To sort by color"], 1,
        "Imagine two stones both labeled 1.", "Without a tag, a set of labels would merge two copies of 1. A1 and B1 are different members."),
      sources: [sets, naturals]
    },
    {
      id: "product", title: "Multiply with ordered pairs", era: "Operations", chapter: "× · Cartesian product",
      intro: "Choose one row and one column to name a square. Every row can use every column, so each row has the same size.",
      task: "Change the grid. Read a square’s letter first and its number second.",
      controls: [slider("Rows", 1, 4, 3), slider("Columns", 1, 6, 4)],
      draw: ([a, b]) => {
        const x = 300 - b * 33, y = 156 - a * 26;
        return figure(repeat(b, col => label(x + col * 66 + 30, y - 16, col + 1, 22, gold))
          + repeat(a, row => {
            const letter = "ABCD"[row];
            return label(x - 31, y + row * 52 + 32, letter, 22, gold) + repeat(b, col =>
              rect(x + col * 66, y + row * 52, 60, 46, row === a - 1 ? "url(#fb-brass)" : "url(#fb-ivory)", dark, 5)
              + label(x + col * 66 + 30, y + row * 52 + 31, `(${letter},${col + 1})`, 20, dark));
          }), `|A × B| = ${a} × ${b} = ${a * b}`, `Each row contributes ${counted(b, "ordered pair")} to the product.`);
      },
      principle: "A × B is the set of ordered pairs (a, b) with a in A and b in B. A choice from an empty set is impossible, so multiplying by zero gives zero.",
      worked: "With rows A and B and columns 1, 2 and 3, there are 3 + 3 = 6 pairs. Swapping coordinates pairs every (row, column) with one (column, row), proving 2 × 3 = 3 × 2.\nSplit three columns into one and two. Each pair lands in exactly one part, so 2 × (1 + 2) = 2 × 1 + 2 × 2. The same split works for any two disjoint column sets. This is the distributive law.",
      check: check("Four stone finishes each come in three shapes. How many finish–shape pairs exist?", ["7", "9", "12"], 2,
        "Each finish gets a full row of shapes.", "Four disjoint rows each contain three pairs. That gives 3 + 3 + 3 + 3 = 12."),
      sources: [pairs, sets]
    },
    {
      id: "induction", title: "Prove a pattern", era: "Operations", chapter: "Induction",
      intro: "One tile, then three more, then five more. Why does adding consecutive odd numbers always build a square?",
      task: "Grow the square. Count the new row and column without counting the corner twice.",
      controls: [slider("Old side n", 1, 7, 3)],
      draw: ([n]) => figure(tiles(39, 32, 214, n + 1, n + 1, (r, c) => r === n || c === n ? "url(#fb-brass)" : "url(#fb-ivory)")
        + label(390, 86, `Old square · ${n * n}`) + label(390, 143, `New edge · ${2 * n + 1}`, 21, gold)
        + line("M306 169h168") + label(390, 212, `${n + 1} × ${n + 1} = ${(n + 1) ** 2}`, 26),
      `${n}² + ${2 * n + 1} = ${n + 1}²`, `One column of ${n} and a row of ${n + 1} add ${2 * n + 1} tiles.`),
      principle: "An induction proof starts with a true first case. Then show that whenever the claim holds at n it holds at n + 1. The two steps cover every positive integer.",
      worked: "Start with 1 = 1². Suppose the first n odd numbers sum to n². The next odd number is 2n + 1. The new edge fits exactly, so n² + 2n + 1 = (n + 1)².",
      check: check("Which step makes this proof work for squares of any size?", ["Checking side 100", "Showing the edge fits for every n", "Drawing three squares"], 1,
        "A list of examples always leaves a larger case unchecked.", "A first square and a rule valid for every next square let the argument continue indefinitely."),
      sources: [["Discrete Mathematics, 4e · Proof by induction", "https://discrete.openmathbooks.org/dmoi4/sec_seq-induction.html"]]
    },
    {
      id: "subtraction", title: "Subtract a subset", era: "Operations", chapter: "− · Set difference",
      intro: "A mason has six stones. Set aside some for an arch. The stones left over and the stones in the arch must still add up to six.",
      task: "Reserve stones for the arch. Try asking for more than six.",
      controls: [slider("Stones requested", 0, 8, 2)],
      draw: ([n]) => {
        const left = 6 - n;
        const top = repeat(6, i => block(120 + 60 * i, 64, 50, i >= left));
        const rows = label(146, 152, "Left") + label(396, 152, "For the arch", 21, gold)
          + line("M270 119v121", gold, 1, .6)
          + (left > 0 ? course(146, 200, left, 37) : label(146, 211, "∅", 29))
          + (n ? course(396, 200, Math.min(n, 6), 37, true) : label(396, 211, "∅", 29, gold))
          + (left < 0 ? label(396, 251, `${-left} still needed`, 20, blue) : "");
        return figure(top + rows, left >= 0 ? `6 − ${n} = ${left}` : `x + ${n} = 6`,
          left >= 0 ? `Putting them back checks the answer, since ${left} + ${n} = 6.`
            : `You need ${-left} more, and no natural number x solves this equation.`);
      },
      principle: "If B is a subset of A, every member of B belongs to A. The difference A ∖ B contains what remains. Its size solves x + |B| = |A|.",
      worked: "From {a, b, c, d} remove {a, c}. The two remaining stones are {b, d}, so 4 − 2 = 2. Removing five different stones would be impossible.",
      check: check("Which subtraction has no answer in ℕ, including zero?", ["3 − 5", "5 − 5", "5 − 0"], 0,
        "A set cannot have fewer than zero members.", "No natural number added to 5 makes 3. We need a way to represent a shortage."),
      sources: [sets, pairs]
    },
    {
      id: "integers", title: "Build negative numbers", era: "Number systems", chapter: "ℤ · Integers",
      intro: "Record stones delivered and stones owed as a pair (a, b). Match one delivery to one debt until only the balance remains.",
      task: "Add a delivery and a debt together. Compare the balance before and after.",
      controls: [slider("Delivered", 0, 6, 2), slider("Owed", 0, 6, 5)],
      draw: ([a, b]) => {
        const k = Math.min(a, b);
        const row = (n, y, debt) => n ? repeat(n, i =>
          block(185 + i * 56, y, 43, debt) + (i < k ? line(`M${164 + i * 56} ${y + 20}l42-40`, dark, 3) : ""))
          : label(185, y + 8, "∅", 26);
        return figure(label(83, 65, "Delivered") + label(83, 178, "Owed", 21, gold)
          + repeat(k, i => line(`M${185 + i * 56} 80v66`, blue, 2))
          + row(a, 58, false) + row(b, 171, true) + line("M49 213h442")
          + label(270, 252, `Balance   ${signed(a - b)}`, 26),
        `(${a}, ${b}) ∼ (${a - k}, ${b - k})`, `Cancel ${counted(k, "pair")} to see that ${a} − ${b} = ${signed(a - b)}.`);
      },
      principle: "Pairs (a, b) and (c, d) represent the same integer exactly when a + d = b + c. This test uses only addition. The set of all equivalent pairs is one integer.",
      worked: "Both (2, 5) and (3, 6) stand for −3 because 2 + 6 = 5 + 3. Add pairs coordinate by coordinate. Swapping coordinates gives the opposite, so we can subtract by adding the opposite.\nFor multiplication, expand (a − b)(c − d). Collecting gains and debts gives the pair (ac + bd, ad + bc). Thus (0, 2) × (0, 3) = (6, 0), so (−2) × (−3) = 6.",
      check: check("Which pair is equivalent to (1, 4)?", ["(4, 1)", "(5, 8)", "(2, 8)"], 1,
        "Try cancelling one from both coordinates until one reaches zero.", "Both reduce to (0, 3). The equality test gives 1 + 8 = 4 + 5."),
      sources: [pairs]
    },
    {
      id: "division", title: "Divide into equal groups", era: "Operations", chapter: "÷ · Remainders",
      intro: "Partition a set into equal groups. Each stone must belong to just one group or stay in the remainder.",
      task: "Change the size of a group. Find a grouping that leaves nothing over.",
      controls: [slider("Stones", 0, 16, 14), slider("Group size", 2, 5, 4)],
      draw: ([n, size]) => {
        const q = Math.floor(n / size), r = n % size;
        const gap = 410 / Math.max(4, q);
        const groups = repeat(q, i => {
          const x = 222 + (i - (q - 1) / 2) * gap;
          return rect(x - 23, 211 - size * 37, 46, size * 37 + 5, "#fff0c10d", gold, 5)
            + repeat(size, j => block(x, 193 - j * 37, 31));
        });
        const empty = `<g stroke-dasharray="5 5">${rect(90, 211 - size * 37, 46, size * 37 + 5)}</g>`
          + label(272, 160, `Need ${size} for one group`);
        return figure((q ? groups : empty)
          + line("M439 25v192", gold, 1, .6)
          + (r ? repeat(r, j => block(484, 193 - j * 37, 31, true)) : label(484, 134, "∅", 27, gold))
          + label(222, 252, counted(q, "full group")) + label(484, 252, `${r} left`, 20, gold),
        `${n} = ${q} × ${size} + ${r}`, r ? `The remaining ${counted(r, "stone")} cannot fill another group of ${size}.`
          : `This division is exact, so ${n} ÷ ${size} = ${q}.`);
      },
      principle: "For n stones and a positive group size b, there is exactly one quotient q and remainder r with n = qb + r and 0 ≤ r < b. Exact division undoes multiplication.",
      worked: "For 17 stones in groups of 5, three groups use 15, leaving 2. A group size of zero cannot work. Zero times any count is zero, so 17 ÷ 0 has no answer and 0 ÷ 0 has no unique answer.",
      check: check("Why is 13 = 2 × 4 + 5 unfinished for groups of four?", ["The equality is false", "A remainder must be zero", "Five can fill another group"], 2,
        "A valid remainder is smaller than a group.", "Regroup the five as four and one. The unique answer is three groups of four with one left."),
      sources: [["Discrete Mathematics, 4e · Division algorithm", "https://discrete.openmathbooks.org/dmoi4/sec_addtops-numbth.html"]]
    },
    {
      id: "rationals", title: "Construct a fraction", era: "Number systems", chapter: "ℚ · Rational numbers",
      intro: "Two slabs shared equally among three people give each person a share that no integer describes. Let a pair record how many parts we take and how many make a whole.",
      task: "Split every third into the same number of pieces. Watch the gold length.",
      controls: [slider("Parts per third", 1, 6, 3)],
      draw: ([k]) => {
        const bar = (n, y) => repeat(3 * n, i => rect(53 + i * 144 / n, y, 144 / n, 51,
          i < 2 * n ? "url(#fb-brass)" : "url(#fb-ivory)", dark));
        return figure(bar(1, 55) + bar(k, 176) + line("M341 107v68", gold, 2)
          + label(197, 39, "2/3", 25, gold) + label(197, 259, `${2 * k}/${3 * k}`, 25, gold)
          + label(160, 148, `${counted(k, "piece")} per third`, 20),
        `2/3 = ${2 * k}/${3 * k}`, `Cross products agree, since 2 × ${3 * k} = 3 × ${2 * k} = ${6 * k}.`);
      },
      principle: "Take integer pairs (a, b) with b ≠ 0. All pairs (c, d) with d ≠ 0 and ad = bc form the same rational number a/b. Each integer n already appears as n/1.",
      worked: "The equation 3x = 2 has solution x = 2/3. The pairs (2, 3) and (4, 6) give the same share because 2 × 6 = 3 × 4. A negative share like −2/3 also belongs to ℚ.",
      check: check("Which fraction is equivalent to 3/5?", ["9/15", "6/8", "5/3"], 0,
        "Try multiplying the top and bottom by the same number.", "Splitting each fifth into three changes three fifths to nine fifteenths. The cross products both equal 45."),
      sources: [pairs]
    },
    {
      id: "fraction-operations", title: "Calculate with shares", era: "Operations", chapter: "Arithmetic in ℚ",
      intro: "What does half of a third mean? Split the same square into rows and columns. The first row of the first column belongs to both shares.",
      task: "Change the partitions. Compare the corner tile to the whole grid.",
      controls: [slider("Rows b", 2, 6, 2), slider("Columns d", 2, 6, 3)],
      draw: ([b, d]) => figure(tiles(42, 29, 220, b, d, (r, c) =>
        !r && !c ? "url(#fb-brass)" : !r ? "url(#fb-ivory)" : !c ? blue : "#455765")
        + label(393, 69, `Row   1/${b}`, 22) + label(393, 117, `Column   1/${d}`, 22, blue)
        + line("M315 147h156") + label(393, 195, `Both   1/${b * d}`, 24, gold),
      `1/${b} × 1/${d} = 1/${b * d}`, `The gold corner is one of ${b * d} equal tiles.`),
      principle: "For a/b and c/d, use a common denominator bd. Addition gives (ad + bc)/(bd) and subtraction gives (ad − bc)/(bd). Multiplication gives ac/(bd), as when a rows and c columns overlap in ac tiles.",
      worked: "In sixths, 1/2 + 1/3 = 3/6 + 2/6 = 5/6, while 1/2 − 1/3 = 1/6. To divide by a nonzero fraction, multiply by its reciprocal, since the two multiply to 1. So (1/2) ÷ (1/3) = (1/2) × 3 = 3/2.",
      check: check("Two of three rows cross three of four columns. What fraction lies in both?", ["5/7", "6/12", "5/12"], 1,
        "Count the crossing tiles first, then all the tiles.", "There are 2 × 3 crossing tiles in a grid of 3 × 4. Their area is 6/12, or one half."),
      sources: [pairs]
    },
    {
      id: "powers", title: "Count possible subsets", era: "Powers and roots", chapter: "2ⁿ · Exponents",
      intro: "For each stone, decide whether to include it in a set. Every decision doubles the number of possible subsets.",
      task: "Add one stone at a time. Follow the branches to the final dots.",
      controls: [slider("Stones n", 0, 4, 3)],
      draw: ([n]) => {
        const x = i => 270 + (i - n / 2) * 106;
        const y = (i, j) => 28 + 222 * (j + .5) / (2 ** i);
        const tree = repeat(n + 1, i => repeat(2 ** i, j => {
          const here = `M${x(i)} ${y(i, j)}`;
          return (i === n ? "" : line(here + `L${x(i + 1)} ${y(i + 1, j * 2)}`, cream, 1.7)
            + line(here + `L${x(i + 1)} ${y(i + 1, j * 2 + 1)}`, gold, 2.5))
            + ring(x(i), y(i, j), i === n ? 5 : 4, dark, i === n ? gold : cream);
        }));
        return figure(tree + (n ? label(132, 48, "Up · skip", 20) + label(132, 249, "Down · take", 20, gold)
          : label(270, 189, "One empty choice", 22, gold)),
        `2${power(n)} = ${2 ** n}`, n ? `There are ${2 ** n} paths, including the one that skips every stone.` : "There is exactly one subset of the empty set, the empty set itself.");
      },
      principle: "A power bⁿ counts ordered sequences of n choices from a set of b members, allowing repeats. Starting with one empty sequence gives b⁰ = 1 for b > 0. Each new position multiplies the count by b.",
      worked: "Three stones have 2 × 2 × 2 = 8 subsets. In a different problem, four positions with three possible symbols each give 3⁴ = 81 sequences when repeats are allowed.",
      check: check("How many subsets can five stones form, including the empty set?", ["10", "25", "32"], 2,
        "Double the number of paths for four stones.", "Each of 16 subsets has two possible extensions, with or without the fifth stone. That gives 32."),
      sources: [["Monroe Community College · Cartesian products and power sets", "https://math.libretexts.org/Courses/Monroe_Community_College/MTH_220_Discrete_Math/4%3A_Sets/4.4%3A_Cartesian_Products"]]
    },
    {
      id: "roots", title: "Recover the side length", era: "Powers and roots", chapter: "√ and ∛ · Roots",
      intro: "A square has two dimensions and a cube has three. Reading from area or volume back to side length reverses a power.",
      task: "Compare the square with the cube. Count how many square layers it takes.",
      controls: [slider("Side length", 1, 5, 3)],
      draw: ([n]) => {
        const s = 16 * n;
        // Project a cube with top rhombus vertices (±s, 0), (0, ±s/2).
        const cube = `<g transform="translate(398 ${119 - s / 2})">
          <path d="M0 ${-s / 2}L${s} 0v${s}L0 ${1.5 * s}L${-s} ${s}V0Z" fill="url(#fb-brass)"/>
          <path d="M0 ${s / 2}L${s} 0v${s}L0 ${1.5 * s}Z" fill="#51331177"/>
          ${repeat(n + 1, i => {
            const d = i * 16;
            return line(`M${d - s} ${d / 2}v${s}M${s - d} ${d / 2}v${s}M${-s} ${d}l${s} ${s / 2} ${s} ${-s / 2}
              M${-s + d} ${d / 2}l${s} ${-s / 2}M${s - d} ${d / 2}l${-s} ${-s / 2}`, dark, 1.15);
          })}
        </g>`;
        return figure(tiles(141 - s, 119 - s, s * 2, n, n, () => "url(#fb-ivory)") + cube
          + label(141, 245, `√${n ** 2} = ${n}`, 25) + label(398, 245, `∛${n ** 3} = ${n}`, 25, gold),
        `${n}² × ${n} = ${n}³ = ${n ** 3}`, `Stack ${counted(n, "layer")} of ${counted(n * n, "unit cube")} to form the cube.`);
      },
      principle: "For x ≥ 0 and a positive integer n, the principal nth root x¹ᐟⁿ is the nonnegative number whose nth power is x. Odd roots also work for negative inputs.",
      worked: "Both 4 and −4 solve t² = 16. The symbol √16 selects 4, so √(t²) gives |t|, the distance from zero. A cube has no sign ambiguity, since (−2)³ = −8 and ∛(−8) = −2.",
      check: check("What is √((−5)²)?", ["−5", "5", "Both −5 and 5"], 1,
        "Square first, then choose the nonnegative root.", "The square is 25. The principal square root of 25 is 5."),
      sources: [["OpenStax College Algebra 2e · Radicals and rational exponents", "https://openstax.org/books/college-algebra-2e/pages/1-3-radicals-and-rational-exponents"]]
    },
    {
      id: "irrational", title: "A gap in fractions", era: "Number systems", chapter: "√2 · Contradiction",
      intro: "The diagonal of a unit square has length √2 by the Pythagorean theorem. Could a fraction measure it exactly?",
      task: "Try a denominator q. Compare the two nearest grid lengths bracketing √2.",
      controls: [slider("Denominator q", 1, 16, 5)],
      draw: ([q]) => {
        const p = Math.floor(q * Math.SQRT2);
        const side = 178;
        const length = side * Math.SQRT2;
        return figure(rect(55, 48, side, side, "#f2ca7e0c", cream)
          + repeat(q - 1, i => {
            const step = side * (i + 1) / q;
            return line(`M${55 + step} 48v178M55 ${48 + step}h178`, cream, 1, .32);
          })
          + line("M55 226L233 48", gold, 3) + label(143, 255, 1) + label(34, 144, 1)
          + `<g transform="translate(133 129) rotate(-45)">${label(0, 0, "√2", 25, gold)}</g>`
          + label(389, 89, `${p}² = ${p ** 2}`, 23) + label(389, 145, `2 × ${q}² = ${2 * q ** 2}`, 23, gold)
          + label(389, 201, `${p + 1}² = ${(p + 1) ** 2}`, 23)
          + line("M302 109h174M302 166h174", gold, 1, .6)
          + line(`M55 226l${length * p / (2 * q)} ${-length * p / (2 * q)}`, blue, 3),
        `${p}/${q} < √2 < ${p + 1}/${q}`, `The target ${2 * q ** 2} is strictly between two consecutive squares.`);
      },
      principle: "Trying denominators can suggest a pattern. To rule out every fraction, assume one works in lowest terms, then prove its numerator and denominator share a factor. This is a proof by contradiction.",
      worked: "If √2 = p/q, then p² = 2q². An odd number squared stays odd, so p is even. Write p = 2k and substitute to get q² = 2k². Now q is even too, contradicting lowest terms. Thus √2 is irrational.",
      check: check("Why require p/q to be in lowest terms?", ["Both even would be impossible", "The denominator must be small", "Only positive fractions reduce"], 0,
        "Think about what happens if 2 divides the top and bottom.", "In lowest terms p and q have no common factor greater than 1. The proof forces a common factor of 2."),
      sources: [["Paolo Aluffi · Dedekind cuts, Proposition 15.2 (PDF)", "https://math.hawaii.edu/~pavel/Aluffi_notes.pdf#page=89"]]
    },
    {
      id: "reals", title: "Build the real line", era: "Number systems", chapter: "ℝ · Dedekind cuts",
      intro: "A set of fractions can mark a boundary even when no fraction sits on it. Zoom in on the boundary for √2.",
      task: "Increase precision. Each new line magnifies the marked interval above it.",
      controls: [slider("Decimal places", 1, 5, 2)],
      draw: ([places]) => {
        const scale = 10 ** places;
        const lower = Math.floor(Math.SQRT2 * scale);
        const parent = Math.floor(lower / 10) * 10;
        const start = 60 + 42 * (lower - parent);
        const mark = 60 + 420 * (Math.SQRT2 * scale - lower);
        const axis = (y, lo, hi, precision) => line(`M60 ${y}h420`, cream, 1.5)
          + repeat(11, i => line(`M${60 + i * 42} ${y - 8}v16`, cream))
          + label(75, y + (y < 130 ? -23 : 37), lo.toFixed(precision), 21)
          + label(465, y + (y < 130 ? -23 : 37), hi.toFixed(precision), 21);
        const lo = (lower / scale).toFixed(places), hi = ((lower + 1) / scale).toFixed(places);
        return figure(`<path d="M${start} 66h42L480 202H60Z" fill="#f2ca7e14" stroke="#e5b97977"/>`
          + axis(66, parent / scale, (parent + 10) / scale, places - 1)
          + line(`M${start} 66h42`, gold, 6)
          + axis(202, lower / scale, (lower + 1) / scale, places)
          + line(`M60 202H${mark}`, gold, 5)
          + line(`M${mark} 162v40`, gold, 2)
          + ring(mark, 202, 6, gold, dark) + label(mark, 148, "√2", 26, gold),
        `${lo} < √2 < ${hi}`, `The interval is only ${(1 / scale).toFixed(places)} wide, and both endpoints are rational.`);
      },
      principle: "A Dedekind cut is a nonempty proper subset of ℚ containing every rational below each member and having no greatest member. The set of all these cuts gives one construction of the real numbers ℝ.",
      worked: "The cut for 1 contains all rationals less than 1. For √2 take every negative rational and every nonnegative rational r with r² < 2. Then 1.4 belongs because 1.4² = 1.96. But 1.5² = 2.25, so 1.5 lies outside.\nTo add two cuts, collect all sums of a rational from each. For the cuts below 1 and 2 every sum is below 3. Conversely, for any rational r < 3, split the gap 3 − r equally between the two addends. Their sum is r, so we get exactly the cut for 3.",
      check: check("Which set represents the real number 3 as a cut?", ["All rationals at most 3", "All rationals above 3", "All rationals below 3"], 2,
        "The set must extend downward and have no largest member.", "Every rational r below 3 has another rational (r + 3)/2 between it and 3. Including 3 itself would create a greatest member."),
      sources: [cuts]
    },
    {
      id: "logarithms", title: "Recover the exponent", era: "Powers and roots", chapter: "log · Logarithms",
      intro: "A root asks for the base. A logarithm asks which exponent gives a chosen value. Start at 1 and double going right or halve going left.",
      task: "Move through zero and compare exponents on opposite sides.",
      controls: [slider("Exponent n", -3, 3, 2)],
      draw: ([n]) => {
        const value = i => i < 0 ? `1/${2 ** -i}` : String(2 ** i);
        const x = 270 + n * 69;
        return figure(label(270, 31, "Power of 2", 21, gold)
          + line("M37 139h466m-11-7 11 7-11 7M37 139l11-7m-11 7 11 7")
          + line(`M${x} 113v56`, gold, 3)
          + repeat(7, i => {
            const px = 63 + i * 69, selected = i === n + 3;
            const color = selected ? gold : cream;
            return ring(px, 139, selected ? 7 : 4, color, selected ? gold : dark)
              + (selected ? seal(px, 86, value(n), 27) + seal(px, 195, signed(n), 26)
                : label(px, 93, value(i - 3), 21, color) + label(px, 202, signed(i - 3), 21, color));
          }) + label(270, 256, "Exponent", 21, gold),
        `2${power(n)} = ${value(n)}   ⟺   log₂(${value(n)}) = ${signed(n)}`,
        n < 0 ? `Halve 1 a total of ${counted(-n, "time")} to reach ${value(n)}.`
          : n ? `Double 1 a total of ${counted(n, "time")} to reach ${value(n)}.` : "Zero steps leave the starting value 1.");
      },
      principle: "For a positive base b other than 1 and a positive input x, logᵦ(x) is the unique real exponent y with bʸ = x. A negative exponent reverses multiplication, so b⁻ⁿ = 1/bⁿ.",
      worked: "The rule 3² × 3⁻² = 3⁰ = 1 forces 3⁻² = 1/9. Reading backward, log₃(1/9) = −2. Fractional exponents work too, since 9¹ᐟ² = 3 gives log₉(3) = 1/2.",
      check: check("Which exponent solves 2ˣ = 1/16?", ["−4", "4", "−8"], 0,
        "Start at 1 and halve until you reach 1/16.", "Four halvings give 1/16. Going left makes the exponent negative, so log₂(1/16) = −4."),
      sources: [["OpenStax Precalculus 2e · Logarithmic functions", "https://openstax.org/books/precalculus-2e/pages/4-3-logarithmic-functions"]]
    },
    {
      id: "complex", title: "Turn into the plane", era: "Number systems", chapter: "ℂ · Complex numbers",
      intro: "No real square is negative. Use pairs of real numbers to give a meaning to i² = −1 and see multiplication by i as a quarter turn.",
      task: "Start at 1. Multiply by i twice, then complete the turn.",
      controls: [slider("Quarter turns", 0, 4, 2)],
      draw: ([n]) => {
        const points = [[351, 139], [270, 58], [189, 139], [270, 220]];
        const [x, y] = points[n % 4];
        const values = ["1", "i", "−1", "−i"];
        const value = values[n % 4];
        return figure(ring(270, 139, 81, "#baa57b")
          + line("M90 139H450M270 35V242", cream, 1, .5)
          + repeat(n, i => `<path transform="rotate(${-i * 90} 270 139)" d="M351 139A81 81 0 0 0 270 58m10-6-10 6 10 7" fill="none" stroke="${gold}" stroke-width="3"/>`)
          + line(`M270 139L${x} ${y}`, gold, 3)
          + repeat(4, i => {
            const [px, py] = points[i], color = (i === n % 4) ? gold : cream;
            return ring(px, py, 5, color, dark)
              + label(270 + 1.52 * (px - 270), 147 + 1.42 * (py - 139), values[i], 25, color);
          }) + compass(x, y, 17),
        `i${power(n)} = ${value}`, n ? `Multiplying ${values[(n - 1) % 4]} by i turns it 90° counterclockwise to ${value}.` : "Start at the real number 1, the pair (1, 0).");
      },
      principle: "Use ℂ = ℝ × ℝ and write (a, b) as a + bi. Add coordinates separately. Define (a, b) × (c, d) = (ac − bd, ad + bc). A real number a sits at (a, 0).",
      worked: "With i = (0, 1), the product rule gives i × i = (−1, 0). More generally, i × (a, b) = (−b, a). For example, multiplying 2 + 3i by i sends it to −3 + 2i.\nSubtract by adding the opposite pair (−a, −b). To divide by a nonzero c + di, multiply numerator and denominator by its conjugate c − di. The denominator becomes c² + d² > 0. For example, 1/(1 + i) = (1 − i)/2.",
      check: check("Where does multiplying 1 + 2i by i send it?", ["2 + i", "−2 + i", "1 − 2i"], 1,
        "A quarter turn changes the pair (a, b) to (−b, a).", "The pair (1, 2) turns to (−2, 1). Algebra gives i + 2i² = −2 + i."),
      sources: [pairs]
    },
    {
      id: "inclusion", title: "Trace the number systems", era: "Number systems", chapter: "⊂ · Containment",
      intro: "Each new system keeps a copy of the earlier one. Which problem first needs each larger set?",
      task: "Advance one example at a time. Find its smallest set and all the sets around it.",
      controls: [slider("Example", 1, 5, 3)],
      draw: ([index]) => {
        const names = ["ℕ", "ℤ", "ℚ", "ℝ", "ℂ"];
        const values = ["3", "−3", "2/3", "√2", "i"];
        const reasons = [
          "Count three stones by matching them to 1, 2 and 3.",
          "Subtracting 5 from 2 needs a negative integer.",
          "The equation 3x = 2 has no integer solution.",
          "The positive solution of x² = 2 is irrational.",
          "The equation x² = −1 has no real solution."
        ];
        const k = index - 1;
        // Keep each example in its smallest region, outside all smaller sets.
        return figure(repeat(5, j => {
          const i = 4 - j;
          const color = i === k ? gold : cream;
          return rect(99 - 16 * i, 85 - 18 * i, 118 + 88 * i, 108 + 36 * i,
            i === k ? "#eec27a33" : dark, color, 20)
            + label(181 + 72 * i, 119 - 18 * i, names[i], 24, color);
        }) + label(181 + 72 * k, 164, values[k], 27, gold),
        `${values[k]} ∈ ${names.slice(k).join(" ⊂ ")}`, reasons[k]);
      },
      principle: "Membership x ∈ A means x is one object in A. Proper containment A ⊂ B means every member of A belongs to B and at least one member of B lies outside A.",
      worked: "The count 3 becomes the integer pair (3, 0), the fraction 3/1, the cut of rationals below 3, and the complex number 3 + 0i. Each representation preserves its arithmetic.",
      check: check("Which is rational but lies outside the integers?", ["√2", "−4", "−7/2"], 2,
        "Look for a ratio of integers whose division leaves a fractional part.", "−7/2 is a ratio of integers with nonzero denominator. It lies strictly between −4 and −3. The number √2 is irrational."),
      sources: [sets, pairs, cuts]
    }
  ];

  window.mathFoundation = {
    reference: "Build numbers from finite sets. Each time an operation reaches a limit, construct a larger system that solves the missing problem.",
    sources: [sets, naturals, pairs, cuts],
    lessons
  };
})();
