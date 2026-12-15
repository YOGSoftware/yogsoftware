// The public demos also run offline, without the Academics application.
// Link each extension to the opening week of the closest nine-week math unit.
(() => {
  'use strict';
  const courses = {history: {}, foundation: {}, function: {}};
  function unit(grade, week, title, labs) {
    for (const [track, id, label] of labs) {
      courses[track][id] = {grade, week, title, label};
    }
  }

  unit(0, 1, 'Count each one', [
    ['foundation', 'counting', 'Count the stones'],
    ['foundation', 'successor', 'Build the next number']
  ]);
  unit(0, 10, 'More, less and the same', [
    ['foundation', 'overlap', 'Find the overlap']
  ]);
  unit(0, 19, 'Joining and taking away', [
    ['foundation', 'addition', 'Addition by joining sets'],
    ['foundation', 'subtraction', 'Subtract a subset']
  ]);
  unit(1, 1, 'Bundles of ten', [
    ['history', 'counting', 'Counting the harvest']
  ]);
  unit(2, 1, 'Hundreds, tens and ones', [
    ['history', 'khipu', 'Numbers in knots'],
    ['history', 'wedges', 'A place for sixty']
  ]);
  unit(2, 28, 'Equal groups and picture graphs', [
    ['foundation', 'product', 'Multiply with ordered pairs']
  ]);
  unit(3, 1, 'Products and quotients', [
    ['foundation', 'division', 'Divide into equal groups']
  ]);
  unit(4, 10, 'Equivalent fractions', [
    ['foundation', 'rationals', 'Construct a fraction']
  ]);
  unit(5, 10, 'Fraction arithmetic', [
    ['history', 'fractions', 'Sharing the bread'],
    ['foundation', 'fraction-operations', 'Calculate with shares']
  ]);
  unit(6, 1, 'Ratios and rates', [
    ['function', 'longitude', 'Harrison’s sea watch']
  ]);
  unit(6, 10, 'Signed numbers', [
    ['history', 'zero', 'Fortunes and debts'],
    ['foundation', 'integers', 'Build negative numbers'],
    ['function', 'absolute', 'Absolute value']
  ]);
  unit(6, 19, 'Expressions and equations', [
    ['history', 'symbols', 'Letters for lengths']
  ]);
  unit(7, 10, 'Rational operations', [
    ['foundation', 'inclusion', 'Trace the number systems']
  ]);
  unit(8, 1, 'Linear functions', [
    ['function', 'constant', 'Constant'],
    ['function', 'linear', 'Linear and affine'],
    ['function', 'hubble', 'An expanding universe']
  ]);
  unit(8, 10, 'Systems of equations', [
    ['history', 'elimination', 'Weighing two grains']
  ]);
  unit(8, 19, 'Powers and roots', [
    ['foundation', 'powers', 'Count possible subsets'],
    ['foundation', 'roots', 'Recover the side length'],
    ['foundation', 'irrational', 'A gap in fractions'],
    ['function', 'root', 'Square root'],
    ['function', 'cube-root', 'Cube root'],
    ['function', 'kepler', 'Kepler’s planetary years'],
    ['function', 'huygens', 'A clock for Earth']
  ]);
  unit(8, 28, 'Right triangles and distance', [
    ['history', 'proof', 'A proof in pieces']
  ]);
  unit(9, 19, 'Circles and arcs', [
    ['history', 'pi', 'Trapping the circle'],
    ['history', 'chords', 'Measuring the sky']
  ]);
  unit(10, 1, 'Quadratic structure', [
    ['history', 'quadratics', 'Completing the square'],
    ['history', 'coordinates', 'Drawing a parabola'],
    ['foundation', 'complex', 'Turn into the plane'],
    ['function', 'quadratic', 'Quadratic'],
    ['function', 'galileo', 'Galileo’s rolling ball']
  ]);
  unit(10, 10, 'Polynomial and rational functions', [
    ['function', 'cubic', 'Cubic'],
    ['function', 'polynomial', 'Polynomial'],
    ['function', 'reciprocal', 'Reciprocal'],
    ['function', 'inverse-square', 'Inverse square'],
    ['function', 'boyle', 'Boyle’s trapped air']
  ]);
  unit(10, 19, 'Exponential models', [
    ['history', 'logarithms', 'Products become sums'],
    ['foundation', 'logarithms', 'Recover the exponent'],
    ['function', 'exponential', 'Exponential'],
    ['function', 'log', 'Logarithmic'],
    ['function', 'logistic', 'Logistic growth'],
    ['function', 'richter', 'Richter’s earthquake scale'],
    ['function', 'radiocarbon', 'Dating ancient wood']
  ]);
  unit(10, 28, 'Sequences and sums', [
    ['foundation', 'induction', 'Prove a pattern']
  ]);
  unit(11, 1, 'Radians and periodic motion', [
    ['function', 'sine', 'Sine'],
    ['function', 'cosine', 'Cosine'],
    ['function', 'tangent', 'Tangent'],
    ['function', 'secant', 'Secant'],
    ['function', 'cosecant', 'Cosecant'],
    ['function', 'cotangent', 'Cotangent'],
    ['function', 'ferris', 'The first Ferris wheel']
  ]);
  unit(11, 10, 'Function composition and inverses', [
    ['function', 'arcsine', 'Inverse sine'],
    ['function', 'arccosine', 'Inverse cosine'],
    ['function', 'arctangent', 'Inverse tangent'],
    ['function', 'composition', 'Composition and inverses']
  ]);
  unit(12, 1, 'Limits and continuity', [
    ['foundation', 'reals', 'Build the real line'],
    ['function', 'rational', 'Rational and removable holes'],
    ['function', 'piecewise', 'Piecewise'],
    ['function', 'step', 'Step function'],
    ['function', 'postage', 'The penny post']
  ]);
  unit(12, 10, 'Derivatives and rates', [
    ['history', 'tangents', 'From secant to tangent']
  ]);
  unit(12, 19, 'Accumulation and integrals', [
    ['history', 'motion', 'Motion becomes area'],
    ['history', 'calculus', 'Calculus unites two questions']
  ]);

  window.mathCourse = courses;
})();
