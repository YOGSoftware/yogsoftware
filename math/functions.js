// Real-valued functions. Each parent specifies its actual domain, image and
// discontinuities so the graph and the interval readout use the same transform.
(() => {
  'use strict';
  const { PI, abs, sin, cos, sqrt, floor } = Math;
  const R = 'ℝ', real = () => R;
  const num = n => String(+n.toFixed(4)).replace('-', '−');
  const between = (u, v, open = false) => (a, k) => {
    const ends = [a * u + k, a * v + k].sort((l, r) => l - r);
    return (open ? '(' : '[') + ends.map(num).join(', ') + (open ? ')' : ']');
  };
  const half = (open = false) => (a, k) => a > 0
    ? (open ? '(' : '[') + num(k) + ', ∞)' : '(−∞, ' + num(k) + (open ? ')' : ']');
  const puncture = (a, k) => R + ' except ' + num(k);
  const outside = (a, k) => '(−∞, ' + num(k - abs(a)) + '] ∪ [' + num(k + abs(a)) + ', ∞)';
  const quotient = (p, q) => abs(q) < 1e-12 ? NaN : p / q;
  const check = (q, options, answer, hint, why) => ({q, options, answer, hint, why});
  const pole = offset => ({
    domain: (s, h) => 'x ≠ ' + (h ? num(h) + ' + ' : '') + (offset ? '(π/2 + nπ)' : 'nπ') + '/' + num(abs(1/s)) + ', n ∈ ℤ',
    breaks: (lo, hi) => multiples(lo, hi, PI, offset)
  });
  function multiples(lo, hi, step, offset = 0) {
    const out = [];
    for (let i = Math.ceil((lo - offset) / step); i * step + offset <= hi; i++) out.push(i * step + offset);
    return out;
  }
  const families = [
    {
      id:'quadratic', title:'Quadratic', rule:'x²', fn:x=>x*x, range:half(), start:[1,1,2,-2],
      intro:'A function assigns exactly one output to every input in its domain. For f(x) = x², opposite inputs can share an output. The graph is a parabola.',
      task:'Hide the dashed parent curve and trace the solid one. Can a vertical line meet it twice?',
      principle:'For f mapping A into B, the domain A lists the allowed inputs. The codomain B specifies possible outputs. The range is the subset of B that f actually reaches. A vertical line meets the graph of a function at most once. Horizontal lines may hit it more than once.',
      worked:'For g(x) = (x − 2)² − 2, both 1 and 3 give −1. The square is never negative, so the vertex (2, −2) gives the smallest output. The domain is ℝ and the range is [−2, ∞).',
      check:check('Which pair of points would break the function rule?', ['(−2, 4) and (2, 4)','(2, 4) and (2, 5)','(1, 1) and (2, 4)'],1,'Look for one input with two different outputs.','At x = 2 a vertical line meets both 4 and 5. One input cannot choose both.')
    },
    {
      id:'absolute', title:'Absolute value', rule:'|x|', fn:abs, range:half(), start:[-1,1,-2,3],
      intro:'Absolute value measures distance from zero. The graph has two straight arms joined at a corner. A horizontal shift moves the point from which you measure.',
      task:'Make a V that opens down and peaks at (1, 3).',
      principle:'For g(x) = a f(b(x − h)) + k, a point (u,v) becomes (h + u/b, k + av). Negative b reverses left and right. Negative a reverses up and down.',
      worked:'For g(x) = −2|x − 1| + 3, distance zero occurs at 1. The maximum is 3 there. Moving a unit either way drops the height by 2.',
      check:check('Where is the corner of 2|x + 3| − 1?', ['(3, −1)','(−3, 1)','(−3, −1)'],2,'Find the input that makes the distance zero.','x + 3 vanishes at −3. The remaining output is −1.')
    },
    {
      id:'constant', title:'Constant', rule:'1', fn:()=>1, range:(a,k)=>'{'+num(a+k)+'}', start:[2,1,0,1],
      intro:'A constant function gives the same output for every allowed input. Its graph is horizontal, so its rate of change is zero.',
      task:'Slide the graph sideways. What changes?',
      principle:'For a constant function from ℝ to ℝ the codomain is all real numbers, while the range contains one number. A constant on ℝ cannot have an inverse function because the output cannot identify the input.',
      worked:'A flat entry price of 3 gives C(0) = C(5) = 3 after admission, whether you take zero rides or five. Cost per extra ride is zero.',
      check:check('What is the range of f(x) = 7 on ℝ?', ['{7}','ℝ','{0}'],0,'Range describes outputs.','Every input gives 7, so there is exactly one output value.')
    },
    {
      id:'linear', title:'Linear and affine', rule:'x', fn:x=>x, start:[1.5,1,0,1],
      intro:'The identity f(x) = x returns its input. Scaling and shifting it gives a straight line g(x) = mx + c. The slope m is change in output per unit of input.',
      task:'Build a line that falls two units for every step right.',
      principle:'In an affine rule mx + c, the intercept c is g(0). When c = 0 the rule also preserves sums and scalar multiples, the linearity condition in linear algebra.',
      worked:'The average rate of change is the slope between two points. A line through (1, 5) and (4, 11) has slope (11 − 5)/(4 − 1) = 2. Since 5 = 2·1 + c, we obtain c = 3.',
      check:check('Which slope joins (2, 9) to (5, 3)?', ['−6','−2','2'],1,'Divide the change in y by the change in x.','The output falls 6 as the input increases 3, giving −6/3 = −2.')
    },
    {
      id:'cubic', title:'Cubic', rule:'x³', fn:x=>x**3, start:[1,.5,0,0],
      intro:'A power function raises the input to a fixed power. Cubing preserves sign and order. Every horizontal line crosses the parent cubic once.',
      task:'Compare a positive and a negative input of the same size.',
      principle:'An odd function satisfies f(−x) = −f(x), giving half-turn symmetry about the origin. The parent cubic is odd. A shifted cubic has its symmetry center at (h, k).',
      worked:'For g(x) = (x/2)³, the point (1, 1) on the parent moves to (2, 1). Halving the input stretches distances horizontally by 2.',
      check:check('What undoes cubing on all real inputs?', ['Squaring','Taking a reciprocal','Taking a cube root'],2,'Try to recover −2 from −8.','Every real y has exactly one real cube root, including negative y.')
    },
    {
      id:'polynomial', title:'Polynomial', rule:'x⁴ − 4x²', fn:x=>x**4-4*x*x, range:(a,k)=>half()(a,k-4*a), start:[.5,1,0,1],
      intro:'A polynomial adds terms with nonnegative integer powers. The leading term controls the ends of its graph. Factoring helps find every zero in this example.',
      task:'Set a and b to 1 and both shifts to 0. Compare the three zeros.',
      principle:'An even multiplicity zero preserves sign nearby. An odd multiplicity zero changes sign. The degree bounds the number of distinct real roots.',
      worked:'x⁴ − 4x² = x²(x − 2)(x + 2). The graph touches the axis at zero and crosses at ±2. Writing it as (x² − 2)² − 4 gives the minimum −4.',
      check:check('Which root of x²(x − 2)(x + 2) has even multiplicity?', ['0','2','−2'],0,'Count repetitions of each factor.','The factor x occurs twice. The two other factors occur once.')
    },
    {
      id:'root', title:'Square root', rule:'√x', fn:sqrt, domain:half(), range:half(), start:[2,1,-2,0],
      intro:'The principal square root returns the nonnegative side length of a square of given area. Real inputs must be nonnegative before taking the root.',
      task:'Make b negative. Which side of the endpoint remains?',
      principle:'Squaring on [0, ∞) and taking the principal square root are inverses. Without this restriction, √(x²) = |x|, which can differ from x.',
      worked:'For g(x) = √(3 − x), require 3 − x ≥ 0, so x ≤ 3. Its endpoint is (3, 0). At x = −1 the output is 2.',
      check:check('Which domain fits √(x − 4)?',['All real x','x ≥ 4','x ≤ 4'],1,'The quantity under the root must be at least zero.','The inequality x − 4 ≥ 0 includes x = 4.')
    },
    {
      id:'cube-root', title:'Cube root', rule:'∛x', fn:Math.cbrt, start:[2,1,1,0],
      intro:'The real cube root returns the unique real number whose cube is the input. Odd roots admit negative inputs.',
      task:'Compare the output on either side of h.',
      principle:'An inverse function swaps the roles of input and output. Reflecting the graph of y = x³ across y = x gives y = ∛x.',
      worked:'Since (−3)³ = −27, ∛(−27) = −3. If a cube has volume 27 cubic units, its physical edge is ∛27 = 3 units.',
      check:check('What is ∛(−8) + 1?', ['−3','3','−1'],2,'Which real number cubes to −8?','−2 cubed is −8. Adding 1 gives −1.')
    },
    {
      id:'reciprocal', title:'Reciprocal', rule:'1/x', fn:x=>quotient(1,x), domain:puncture, range:puncture, breaks:()=>[0], start:[2,1,1,-1],
      intro:'In inverse variation, doubling a nonzero input halves its output. The reciprocal is undefined at zero and never reaches zero.',
      task:'Move h and k. Locate the two lines the branches approach.',
      principle:'A vertical asymptote describes unbounded output near a particular input. A horizontal asymptote describes a limit as the input tends to infinity or negative infinity.',
      worked:'For 2/(x − 1) − 1 the denominator vanishes at 1. Far from 1 the fraction becomes small, so the graph approaches y = −1.',
      check:check('Which x is excluded from 3/(x + 2)?', ['−2','0','2'],0,'Where is the denominator zero?','Substituting −2 would require division by zero.')
    },
    {
      id:'inverse-square', title:'Inverse square', rule:'1/x²', fn:x=>quotient(1,x*x), domain:puncture, range:half(true), breaks:()=>[0], start:[3,1,0,0],
      intro:'An inverse square law has the form C/x². For a point source emitting evenly, the same energy spreads over a sphere whose area grows as distance squared.',
      task:'Double the positive distance and compare outputs.',
      principle:'The mathematical parent is even. A physical distance model typically restricts x to positive values. The choice of domain comes from the situation.',
      worked:'For a source giving 36 units at distance 1, the model 36/x² predicts 9 units at distance 2 and 4 at distance 3.',
      check:check('If distance triples, what fraction of the intensity remains?', ['1/3','1/6','1/9'],2,'Square the distance factor first.','The denominator grows by a factor of nine.')
    },
    {
      id:'rational', title:'Rational and removable holes', rule:'(x² − 1)/(x − 1)', fn:x=>abs(x-1)<1e-12?NaN:x+1,
      domain:(a,k)=>puncture(a,k+a), range:(a,k)=>puncture(a,k+2*a), holes:[[1,2]], start:[1,1,-2,0],
      intro:'A rational function is a quotient of polynomials with a nonzero denominator. Cancellation can conceal a missing input.',
      task:'Find the hollow circle. Trace the graph at that input.',
      principle:'The original denominator determines the domain. When a factor cancels completely, the simplified expression can approach a finite limit at a point where the original is undefined.',
      worked:'For x ≠ 1, (x² − 1)/(x − 1) = x + 1. At x = 1 the original gives 0/0. Its graph has a hole at (1, 2).',
      check:check('What is the value of (x² − 1)/(x − 1) at x = 1?', ['2','Undefined','0'],1,'Evaluate the original denominator.','The limit is 2, but 1 is excluded from the original domain.')
    },
    {
      id:'piecewise', title:'Piecewise', rule:'x + 1 if x < 0,  2 − x otherwise', fn:x=>x<0?x+1:2-x, range:(a,k)=>half()(-a,k+2*a), breaks:()=>[0], side:'right', start:[1,1,1,0],
      intro:'A piecewise function uses different rules for different parts of its domain. The inclusion signs tell you what happens at each boundary.',
      task:'Read the open and filled endpoints at the jump.',
      principle:'Choose the branch from the input first. A filled point is included. A hollow point shows a limiting value that the branch excludes.',
      worked:'For the parent, f(−1) = −1 + 1 = 0. At 0 use the second rule, so f(0) = 2. From the left, outputs approach 1.',
      check:check('For this parent, which rule applies at zero?', ['2 − x','x + 1','Both rules'],0,'Does 0 satisfy x < 0?','The second branch includes zero. One output is assigned there.')
    },
    {
      id:'step', title:'Step function', rule:'⌊x⌋', fn:x=>floor(x+1e-12), range:(a,k)=>'{ ' + num(k) + ' + ' + num(abs(a)) + 'n | n ∈ ℤ }', breaks:(lo,hi)=>multiples(lo,hi,1), side:'right', start:[1,1,0,1],
      intro:'The floor function returns the greatest integer at or below its input. Each step includes its left endpoint and excludes its right endpoint.',
      task:'Trace a point just to the left of zero on the parent.',
      principle:'A step function is constant on successive intervals. Floor counts completed units. Ceiling rounds up to the least integer at or above the input.',
      worked:'For −2 ≤ x < −1, ⌊x⌋ = −2. In particular ⌊−1.1⌋ = −2, even though −1 is nearer.',
      check:check('Which value is ⌊−0.2⌋?', ['0','−1','1'],1,'Move down the number line to the next integer.','−1 ≤ −0.2 < 0, so the floor is −1.')
    },
    {
      id:'exponential', title:'Exponential', rule:'2ˣ', fn:x=>2**x, range:half(true), start:[1,-1,0,0],
      intro:'In an exponential function the input is an exponent. Equal input increments multiply the parent output by the same factor.',
      task:'Change the sign of b to switch from growth to decay.',
      principle:'For base c > 0 with c ≠ 1, cˣ takes positive values. The line y = 0 is an asymptote. A vertical shift moves the baseline.',
      worked:'A population that doubles every 3 hours can be modeled as 50·2^(t/3). After 6 hours two doublings give 200.',
      check:check('What does 2^(−x) do each time x increases by 1?', ['Loses 2','Doubles','Halves'],2,'Compare exponents at x = 0 and x = 1.','Each step multiplies the output by 2⁻¹ = 1/2.')
    },
    {
      id:'log', title:'Logarithmic', rule:'log₂(x)', fn:x=>x>0?Math.log2(x):NaN, domain:half(true), breaks:()=>[0], start:[1,1,-2,0],
      intro:'A logarithm returns the exponent needed to reach a positive value. It is the inverse of an exponential with the same base.',
      task:'Set both shifts to zero and compare outputs at 1, 2 and 4.',
      principle:'logᵦ(x) = y means bʸ = x for b > 0, b ≠ 1 and x > 0. Products turn into sums because multiplying powers adds their exponents.',
      worked:'The number of doublings from 3 to 24 solves 3·2ⁿ = 24. Divide by 3 and take log₂ to find n = log₂(8) = 3.',
      check:check('Which number equals log₂(1/4)?', ['−2','1/2','2'],0,'Write the fraction as a power of 2.','2⁻² = 1/4. A positive argument below 1 gives a negative base-two log.')
    },
    {
      id:'logistic', title:'Logistic growth', rule:'1/(1 + e⁻ˣ)', fn:x=>1/(1+Math.exp(-x)), range:between(0,1,true), start:[3,1,0,0],
      intro:'A logistic model grows slowly, then rapidly, then slowly again as it nears a ceiling. It can represent adoption within a limited population.',
      task:'Move h. Track the point halfway between the two limits.',
      principle:'The parent stays strictly between 0 and 1. As x increases, e⁻ˣ tends to zero, so f approaches 1. At x = 0 the curve passes through 1/2.',
      worked:'For g(x) = 3/(1 + e⁻ˣ) the ceiling is 3. At zero the denominator is 2 and the output is 1.5, halfway between 0 and 3.',
      check:check('Which value does 4/(1 + e⁻ˣ) approach as x grows?', ['0','4','8'],1,'What happens to e⁻ˣ?','The denominator approaches one, leaving a limiting value of four.')
    },
    {
      id:'sine', title:'Sine', rule:'sin(x)', fn:sin, range:between(-1,1), start:[2,1,0,0],
      intro:'In radians, sin(x) is the vertical coordinate of a point on the unit circle after a turn through angle x from the positive horizontal axis.',
      task:'Double b and count the crests. Then change only a.',
      principle:'For a sine or cosine wave the amplitude is |a|, the midline is y = k, and the period is 2π/|b|. The shift h delays a cycle when positive.',
      worked:'The model 2 sin(3x) + 1 ranges from −1 to 3. The angle completes one turn when 3x = 2π, so the period is 2π/3.',
      check:check('What is the period of sin(2x)?', ['2π','4π','π'],2,'Find the input change that increases the angle by 2π.','A change of π in x adds 2π to the angle.')
    },
    {
      id:'cosine', title:'Cosine', rule:'cos(x)', fn:cos, range:between(-1,1), start:[-2,1,0,2],
      intro:'Cosine gives the horizontal coordinate on the unit circle. Its parent begins at a high point when x = 0. Its period is one revolution, 2π radians.',
      task:'Model a wheel that starts at the bottom and rises four units.',
      principle:'Sine and cosine differ by a quarter turn. cos(x) = sin(x + π/2). Cosine is even, so changing the sign of the angle preserves its value.',
      worked:'At x = 0, 2 − 2 cos(x) gives zero. At x = π it reaches 4. This is a height above the starting point for a wheel of radius 2.',
      check:check('What is the midline of 3 cos(2x) − 4?', ['y = 3','y = −4','y = 2'],1,'Take the average of the highest and lowest outputs.','The amplitude is 3 about the vertical shift −4.')
    },
    {
      id:'tangent', title:'Tangent', rule:'tan(x)', fn:x=>quotient(sin(x),cos(x)), ...pole(PI/2), start:[1,.5,0,0],
      intro:'Tangent is the slope of a line making an angle x with the horizontal. It equals sin(x)/cos(x), with angles in radians.',
      task:'Find a break in the parent near 1.57. Why does it occur?',
      principle:'Vertical lines have undefined slope. Tangent has vertical asymptotes at π/2 + nπ for integer n and repeats every π radians.',
      worked:'A path rises 3 m over a horizontal run of 4 m. Its angle θ satisfies tan(θ) = 3/4. A path at θ + π has the same slope.',
      check:check('Which angle makes tan(x) undefined?', ['π/2','π','π/4'],0,'When is cosine zero?','At π/2 the horizontal coordinate is zero, so the slope is undefined.')
    },
    {
      id:'secant', title:'Secant', rule:'sec(x)', fn:x=>quotient(1,cos(x)), ...pole(PI/2), range:outside, start:[1,1,0,1],
      intro:'Secant is the reciprocal of cosine. Every zero of cosine gives an excluded input. Angles are in radians.',
      task:'Locate the gap in the parent’s output values.',
      principle:'Since |cos(x)| ≤ 1, its reciprocal has magnitude at least one wherever defined. The parent period is 2π.',
      worked:'cos(π/3) = 1/2, so sec(π/3) = 2. At π/2 the cosine vanishes and there is no secant value.',
      check:check('Which output can sec(x) attain?', ['0','1/2','−2'],2,'Take the reciprocal of each proposed output.','Since cos(2π/3) = −1/2, the secant there is −2.')
    },
    {
      id:'cosecant', title:'Cosecant', rule:'csc(x)', fn:x=>quotient(1,sin(x)), ...pole(0), range:outside, start:[-1,1,0,0],
      intro:'Cosecant is the reciprocal of sine. The parent branches swap sign when the angle changes sign.',
      task:'Compare the breaks to the zeros of sine.',
      principle:'sin(x) = 0 at every integer multiple of π radians. The reciprocal is undefined there. The parent period is 2π.',
      worked:'At π/6 the vertical coordinate is 1/2 so csc(π/6) = 2. At −π/6 the output is −2.',
      check:check('What is csc(π/2)?', ['Undefined','1','0'],1,'Find the sine first.','sin(π/2) = 1, whose reciprocal is 1.')
    },
    {
      id:'cotangent', title:'Cotangent', rule:'cot(x)', fn:x=>quotient(cos(x),sin(x)), ...pole(0), start:[2,1,0,0],
      intro:'Cotangent divides cosine by sine. Each branch decreases from positive to negative infinity over an interval of length π.',
      task:'Find a zero between two consecutive breaks.',
      principle:'Cotangent vanishes at π/2 + nπ and has poles at nπ. The identity cot(x) = 1/tan(x) applies where both sides exist.',
      worked:'At π/2 the quotient cos(x)/sin(x) is 0/1 = 0, even though tangent there is undefined.',
      check:check('What is the parent cotangent period?', ['π','π/2','2π as the shortest period'],0,'After half a turn both coordinates reverse sign.','Dividing the two reversed signs restores the ratio after π radians.')
    },
    {
      id:'arcsine', title:'Inverse sine', rule:'arcsin(x)', fn:Math.asin, domain:between(-1,1), range:between(-PI/2,PI/2), start:[1,.5,0,0],
      intro:'Inverse sine chooses the angle in [−π/2, π/2] whose sine is the input. Restricting the original wave gives one angle per value.',
      task:'Change b. Track the left and right endpoints.',
      principle:'Only inputs in [−1, 1] occur as sines of real angles. Inverse sine returns radians. The notation sin⁻¹ here means inverse function.',
      worked:'Although sin(5π/6) = 1/2, arcsin(1/2) = π/6, the angle inside the chosen interval.',
      check:check('What is arcsin(−1)?', ['3π/2','−π/2','π'],1,'Choose an angle in [−π/2, π/2].','The lower endpoint has sine −1.')
    },
    {
      id:'arccosine', title:'Inverse cosine', rule:'arccos(x)', fn:Math.acos, domain:between(-1,1), range:between(0,PI), start:[1,.5,0,0],
      intro:'Inverse cosine chooses an angle in [0, π] with a given horizontal unit-circle coordinate. Its parent is decreasing.',
      task:'Follow the parent from x = −1 to x = 1.',
      principle:'Cosine decreases from 1 to −1 on the upper semicircle, so it can be inverted there. The inverse accepts the closed interval [−1, 1].',
      worked:'An angle in a triangle has cosine −1/2. The corresponding angle in [0, π] is 2π/3, or 120°.',
      check:check('What is arccos(0)?', ['0','π','π/2'],2,'Which point on the upper semicircle has horizontal coordinate zero?','At π/2 the point is (0, 1).')
    },
    {
      id:'arctangent', title:'Inverse tangent', rule:'arctan(x)', fn:Math.atan, range:between(-PI/2,PI/2,true), start:[2,1,0,0],
      intro:'Inverse tangent converts a slope into an angle strictly between −π/2 and π/2. A finite slope can be arbitrarily steep.',
      task:'Trace toward a large input. What angle does the parent approach?',
      principle:'The restricted tangent takes every real value once. Its inverse approaches horizontal asymptotes y = ±π/2 without reaching them.',
      worked:'A ramp rising 1 unit over 1 unit of horizontal run makes angle arctan(1) = π/4 with the level.',
      check:check('Which value is outside the range of arctan?', ['π/2','−π/4','0'],0,'A vertical line has no finite slope.','The boundary π/2 is approached as the slope increases without bound.')
    },
    {
      id:'composition', title:'Composition and inverses', rule:'√(x² + 1)', fn:x=>sqrt(x*x+1), range:(a,k)=>half()(a,k+a), start:[1,1,-1,0],
      intro:'Composition feeds one result into the next function. For u(x) = x² and v(x) = √(x + 1), the parent is v(u(x)).',
      task:'Find two parent inputs with the same result. Could an inverse recover the input?',
      principle:'The inside function must accept x and the outside function must accept the intermediate result. An inverse on the range exists exactly when no two distinct inputs share an output.',
      worked:'v(u(3)) = √10 but u(v(3)) = 4. Restrict the first composite to x ≥ 0 and solve y = √(x² + 1). Its inverse is √(y² − 1) for y ≥ 1.',
      check:check('Which domain fits u(v(x))?', ['ℝ','x ≥ 0','x ≥ −1'],2,'Start with the inner square root before simplifying.','The intermediate result √(x + 1) requires x ≥ −1, even though squaring simplifies the expression.')
    }
  ];
  const scales = [-3,-2,-1.5,-1,-.5,-.25,.25,.5,1,1.5,2,3];
  const shift = (n) => n ? (n > 0 ? ' + ' : ' − ') + num(abs(n)) : '';
  const factor = n => n === 1 ? '' : n === -1 ? '−' : num(n);
  function lesson(d) {
    const x = [-6,6], y = [-5,6];
    const base = [1,1,0,0];
    const controls = ['a · Vertical scale','b · Input scale','h · Shift right','k · Shift up'].map((label,i) => ({
      label, value:d.start[i], ...(i < 2 ? {choices:scales} : {min:-4,max:4,step:.5})
    }));
    const f = (x,[a,b,h,k]) => a*d.fn(b*(x-h))+k;
    const breaks = d.breaks && (([,b,h]) => {
      const [lo,hi] = x.map(u=>b*(u-h)).sort((l,r)=>l-r);
      return d.breaks(lo,hi).map(z=>h+z/b).sort((l,r)=>l-r);
    });
    const holes = d.holes && (([a,b,h,k])=>d.holes.map(([u,v])=>[h+u/b,k+a*v]));
    const side = d.side && (([,b])=>b>0?d.side:'left');
    const parent = {f:u=>d.fn(u), breaks:breaks?.(base), holes:holes && (()=>d.holes), side:d.side};
    const describe = ([a,b,h,k]) => {
      const input = factor(b) + (h && b!==1 ? '(x'+shift(-h)+')' : 'x'+shift(-h));
      const note = ['Horizontal scale ' + num(1/abs(b)), 'vertical scale ' + num(abs(a))];
      if (b<0) note.push('reverse left and right');
      if (a<0) note.push('reverse up and down');
      if (h) note.push(abs(h)+(h>0?' right':' left'));
      if (k) note.push(abs(k)+(k>0?' up':' down'));
      return {
        formula:'g(x) = '+factor(a)+'f('+input+')'+shift(k), note:note.join(' · '),
        domain:(d.domain || real)(1/b,h), range:(d.range || real)(a,k)
      };
    };
    return {...d, chapter:'f(x) = '+d.rule, era:'Function library', controls, parent, x, y, axes:['x','y'], f, breaks, holes, side, describe};
  }
  window.mathFunctions = {
    reference:'The function library follows the topics in OpenStax Precalculus 2e, chapters 1–6. Angles are in radians. Graphs show a finite window. Decimal labels are rounded. In the historical models, sliders vary assumptions and dots mark data from the linked sources.',
    sources:[
      ['OpenStax · Precalculus 2e','https://openstax.org/books/precalculus-2e/pages/1-introduction-to-functions'],
      ['§1.5 · Transformations','https://openstax.org/books/precalculus-2e/pages/1-5-transformation-of-functions'],
      ['§6.3 · Inverse trigonometry','https://openstax.org/books/precalculus-2e/pages/6-3-inverse-trigonometric-functions']
    ],
    lessons:[...families.map(lesson), ...window.mathCases]
  };
})();
