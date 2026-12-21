// Build a short chain of inferences. A first answer unlocks a reason,
// counterexample, or further prediction. The final move connects to another lab.
import {stem} from './stem.mjs';

const chain = (rule, first, next, bridge, goal, extra) => ({
  rule, moves:extra ? [first,next,extra] : [first,next], bridge, goal
});
const reasoning = {
  'g0-math': [
    chain('Match one light to each hand.',
      ['Two hands. Two lights. Any left over?', 'No', 'Yes', 'Touch one hand for each light.'],
      ['One more light comes. Now what?', 'One has no hand', 'All have hands', 'Both hands already glow.'],
      'Use the same trick on a bug. Touch one spot for each number you say.', 'g0-science/0'),
    chain('Start with one. Each new light adds one.',
      ['One, two. A new light comes. How many?', 'Three', 'One', 'Go one past two.'],
      ['A light moves. Did the number change?', 'No', 'Yes', 'Did a new light come?'],
      'Moving a wagon changes its place. It is still one wagon.', 'g0-science/2'),
    chain('A light can be in only one jar at a time.',
      ['A jar has 2. An empty jar joins it. How many in all?', '2', '3', 'Look inside the empty jar.'],
      ['Move one light to the empty jar. How many in all?', '2', '1', 'Look in both jars.'],
      'Count the same drops before and after they pass through a mesh.', 'g2-science/0')
  ],
  'g1-math': [
    chain('Each trip brings 2 apples.',
      ['Start with 1. How many after one trip?', '3', '2', 'Keep the first apple.'],
      ['After one more trip?', '5', '4', 'Start from 3 and add 2.'],
      'A beat can repeat too. Clap twice for each trip.', 'g1-science/2'),
    chain('Taking away and putting back undo each other.',
      ['You have 4 left after giving away 2. How many at first?', '6', '2', 'Put those 2 back.'],
      ['Which checks your idea?', '6 − 2 = 4', '4 − 2 = 2', 'Start with the number you found.'],
      'Melting and freezing can undo each other too.', 'g2-science/1'),
    chain('A full box holds ten apples.',
      ['Two boxes of ten. Count by tens.', '10, 20', '1, 2', 'Count apples, not boxes.'],
      ['Open one box. How many apples now?', '20', '10', 'Opening a box takes nothing away.'],
      'Try trading a strip of ten tiles for single tiles.', 'g2-math/1')
  ],
  'g2-math': [
    chain('Ten of one place make one of the next place.',
      ['10 ones make a ten. What do 10 tens make?', '100', '11', 'Count 10, 20, 30 and keep going.'],
      ['One more ten gives…', '110', '101', 'Which place changes?'],
      'A hundred panes also make one whole window. Each strip of ten is a tenth.', 'g5-math/1'),
    chain('A trade must give back the same amount.',
      ['You trade 1 ten for 8 ones. What went wrong?', '2 are missing', '2 are extra', 'A strip has 10.'],
      ['How many ones replace 2 tens fairly?', '20', '12', 'Replace each ten with ten ones.'],
      'Check a fair share by counting everything before and after.', 'g3-math/1'),
    chain('Every ruler mark is a point. The space between marks is one unit.',
      ['A twig runs from mark 2 to 5. How long?', '3 units', '5 units', 'Count the gaps after 2.'],
      ['Slide it from mark 4 to 7. Does its length change?', 'No', 'Yes', 'Find the number of gaps again.'],
      'The same gap trick measures how far a cart travels along a track.', 'g8-science/0')
  ],
  'g3-math': [
    chain('A baker adds 3 buns with every new tray.',
      ['Two trays hold 6. Predict the next total.', '9', '12', 'Add one tray.'],
      ['Why does this rule work for any tray count?', 'Old trays stay full and one new tray adds 3', 'It worked once', 'What changes every single time?'],
      'This is a recursive rule. It builds on the previous total, like pumping the same amount of ink every minute.', 'g6-math/1'),
    chain('Give one treat to each of 4 friends per round.',
      ['Starting with 12, what remains after round 1?', '8', '11', 'Four treats go out.'],
      ['How many more full rounds fit?', '2', '3', 'Keep taking away 4 until none remain.'],
      'Repeated subtraction is a way to divide. Reverse it with equal trays of buns.', 'g3-math/0'),
    chain('A fraction of a pie uses equal slices.',
      ['Cut four unequal pieces. Is each one a fourth?', 'No', 'Yes', 'Check the sizes as well as the count.'],
      ['Cut every equal fourth in half. What is each new piece?', 'An eighth', 'A half', 'There are now twice as many pieces.'],
      'You can split a mosaic the same way and keep the same amount of gold.', 'g4-math/0')
  ],
  'g4-math': [
    chain('Split each third into two equal pieces.',
      ['How many new pieces cover 2/3?', '4', '2', 'Each chosen third becomes two pieces.'],
      ['How many pieces cover the whole?', '6', '3', 'Split the unchosen third too.'],
      'Multiply top and bottom by the same positive integer. This preserves the fraction and helps you add unlike fractions.', 'g5-math/0'),
    chain('Test the claim “half a strip is always longer than a quarter of a strip.”',
      ['Half of 4 cm is…', '2 cm', '4 cm', 'Split four into two equal parts.'],
      ['Which quarter breaks the claim?', 'A quarter of 12 cm', 'A quarter of 4 cm', 'Look for a quarter longer than 2 cm.'],
      'One counterexample breaks an “always” claim. Check the whole when you compare percentages too.', 'g7-math/1'),
    chain('Start with a 5 by 10 wall. Add one column at a time.',
      ['What does each new column add?', '5 tiles', '10 tiles', 'How tall is the wall?'],
      ['What is 5 × 13 in terms of the 5 × 10 wall?', '50 + 3 × 5', '50 + 3', 'Three new columns all have the same height.'],
      'This splits a product into smaller products. A layer of cubes adds a whole rectangle at once.', 'g5-math/2')
  ],
  'g5-math': [
    chain('Every sixth can be split into two twelfths.',
      ['What is 1/6 + 1/12 in twelfths?', '3/12', '2/12', 'Count two little pieces and one more.'],
      ['What makes the addition valid?', 'All pieces now use the same unit', 'Both original numerators are 1', 'Compare the sizes of the original pieces.'],
      'Unit choice also matters when you add the masses of water and gas.', 'g10-science/2'),
    chain('One place right makes a digit worth a tenth as much.',
      ['Start at 0.4. Move the 4 one place right.', '0.04', '4', 'The 4 moves from tenths to hundredths.'],
      ['Repeat once more.', '0.004', '0.4', 'Use the new value as your starting point.'],
      'This recursive rule divides by ten each time. Compare it with doubling at each beat.', 'g11-math/0'),
    chain('A 3 by 3 layer has nine cubes. Begin with no layers.',
      ['What does adding one layer do to the volume?', 'Adds 9', 'Multiplies by 9', 'The first layer must turn zero into nine.'],
      ['If k layers have 9k cubes, what do k + 1 layers have?', '9k + 9', '9k + 1', 'A new layer adds more than one cube.'],
      'A starting case and a repeatable step explain every stack height. Try a similar argument for growing lights.', 'g11-math/0')
  ],
  'g6-math': [
    chain('Scale the recipe but keep the same mix of 2 blue to 3 gold.',
      ['If blue becomes 6, gold must become…', '9', '7', 'Find the multiplier from 2 to 6.'],
      ['Which test confirms the mix?', '6 × 3 = 9 × 2', '6 − 2 = 9 − 3', 'Equal ratios have equal cross products.'],
      'Proportional sides also keep the shape of a shadow unchanged.', 'g10-math/0'),
    chain('Every minute adds 3 mL, starting with 4 mL.',
      ['After 2 minutes the total is…', '10 mL', '6 mL', 'Keep the initial volume.'],
      ['Which rule predicts the total after any whole number n of minutes?', '4 + 3n', '7n', 'The start occurs once. The flow repeats.'],
      'Adding 3 recursively and using a linear formula agree. The starting volume acts like a platform height.', 'g8-math/1'),
    chain('An equality is a statement that both sides have the same value.',
      ['If a = b, must a + 7 = b + 7?', 'Yes', 'No', 'Add the same load to each side.'],
      ['If 0 × a = 0 × b, must a = b?', 'No, try 1 and 2', 'Yes, cancel zero', 'Multiplication by zero loses information.'],
      'Some moves keep a true equality but lose the original solutions. Test reversibility when solving equations.', 'g9-math/0')
  ],
  'g7-math': [
    chain('A proportional rule must give y = kx for one fixed k.',
      ['If x = 2 gives y = 8, what is k?', '4', '6', 'Divide y by x.'],
      ['Which extra point disproves proportionality?', '(3, 13)', '(5, 20)', 'Check whether y is four times x.'],
      'The same ratio test detects when a straight cable has constant slope from a fixed reference point.', 'g8-math/0'),
    chain('Each round, 50% of the balloons still on the ground lift off.',
      ['Out of 80, how many stay after one round?', '40', '30', 'Half remain.'],
      ['How many stay after two rounds?', '20', '0', 'The second half is half of 40.'],
      'The base changes each time. Repeated halving is the reverse of repeated doubling.', 'g11-math/0'),
    chain('A vertical move changes height by a signed amount.',
      ['Move −4 m, then +6 m. Net change?', '+2 m', '+10 m', 'The moves partly undo each other.'],
      ['Does reversing the order alter the final height?', 'No', 'Yes', 'Try +6, then −4 from the same place.'],
      'Opposing forces along one line combine as signed quantities too.', 'g8-science/1')
  ],
  'g8-math': [
    chain('Suppose each horizontal step adds 2 m of height.',
      ['What changes over a run of 3 steps?', 'Height rises 6 m', 'Height rises 5 m', 'Repeat the same rise three times.'],
      ['Why is the slope still 2?', 'Both rise and run triple', 'Only the run triples', 'Compare 6/3 and 2/1.'],
      'A velocity-time graph uses the same change-per-unit reasoning to calculate acceleration.', 'g11-science/0'),
    chain('A lift starts 7 m up and rises 2 m per step.',
      ['If h(0) = 7, choose a recursive rule.', 'h(n + 1) = h(n) + 2', 'h(n + 1) = h(n) + 7', 'The starting height occurs only once.'],
      ['Which direct rule gives the same heights?', 'h(n) = 7 + 2n', 'h(n) = 9n', 'Check the direct rule at zero.'],
      'The recursive and direct formulas predict the same heights. A steady reservoir works the same way until it fills.', 'g9-math/2'),
    chain('Double both legs of a right triangle with sides 3, 4 and 5.',
      ['How does the sum of the squared legs change?', 'It becomes 4 times as large', 'It doubles', 'Squaring a doubled number brings in two factors of 2.'],
      ['How does the hypotenuse change?', 'It doubles to 10', 'It quadruples to 20', 'Take the square root of 4 × 25.'],
      'This connects the scaling of lengths with the scaling of square areas.', 'g10-math/1')
  ],
  'g9-math': [
    chain('Check the claim “squaring both sides always preserves exactly the same solutions.”',
      ['Start with x = 3. After squaring, what else solves x² = 9?', '−3', '0', 'A negative times a negative is positive.'],
      ['What does that show?', 'Squaring can introduce extra solutions', 'Squaring is always reversible', 'Test −3 in the original statement.'],
      'Check candidate solutions in the original model, especially when a physical domain limits the inputs.', 'g11-math/2'),
    chain('At t = 2 min the tank holds 13 L. At t = 5 min it holds 25 L. Assume steady flow.',
      ['What is the flow rate?', '4 L/min', '5 L/min', 'Divide the change in volume by the change in time.'],
      ['Work backward to t = 0. What was already there?', '5 L', '0 L', 'Subtract two minutes of flow from 13 L.'],
      'The slope of a straight line is a unit rate. Compare this with velocity change per second.', 'g11-science/0'),
    chain('A tank holds at most 12 L. Each minute adds 5 L. Excess spills out.',
      ['If V = 10 now, what is stored next?', '12 L', '15 L', 'Account for the spill.'],
      ['Which rule works even after it fills?', 'Next = min(12, V + 5)', 'Next = V + 5', 'The smaller of the capacity and the new amount stays inside.'],
      'A boundary changes what a model counts. Compare water inside a jar with water that escapes as vapor.', 'g5-science/1')
  ],
  'g10-math': [
    chain('A scale drawing multiplies every length by 3.',
      ['Two corresponding sides have length ratios 3 and 4. Can it be that drawing?', 'No', 'Yes', 'The multiplier applies to every side.'],
      ['Which quantity should stay unchanged?', 'Ratio of any two corresponding side lengths within the shapes', 'Perimeter', 'Compare 2/5 with 6/15.'],
      'An invariant ratio is also what keeps an ink mixture consistent across batches.', 'g6-math/0'),
    chain('A square doubles its side length at every step.',
      ['Starting with area 1, what are the next two areas?', '4, 16', '2, 4', 'Multiply both dimensions by 2.'],
      ['Which recurrence follows?', 'A(n + 1) = 4A(n)', 'A(n + 1) = A(n) + 4', 'The multiplier is fixed. The increase grows.'],
      'This is exponential growth. The area’s factor is the square of the length factor.', 'g11-math/0'),
    chain('Test the claim “one equal angle guarantees similar triangles.”',
      ['Right triangles have legs (2, 2) and (2, 4). Do they share an angle?', 'Yes, 90°', 'No', 'Both include a right angle.'],
      ['What makes this a counterexample?', 'Their leg ratios are 1 and 1/2', 'Their sizes differ', 'Equal shape would preserve the ratios.'],
      'A counterexample rules out a universal claim, just as a single inconsistent point rules out a proposed proportional model.', 'g7-math/0')
  ],
  'g11-math': [
    chain('Prove by induction that L(n) = 2 × 2ⁿ for every whole beat n. The show starts with 2 and doubles each beat.',
      ['Base case. What is 2 × 2⁰?', '2', '0', 'A nonzero number to power zero equals one.'],
      ['Assume L(k) = 2 × 2ᵏ. What does doubling give?', 'L(k + 1) = 2 × 2ᵏ × 2', 'L(k + 1) = 2 × 2ᵏ + 2', 'Apply the recursive rule L(k + 1) = 2L(k).'],
      'The base is true, and truth at any k forces truth at k + 1. This same proof pattern works for adding a layer of cubes.', 'g5-math/2',
      ['Why does this finish the proof?', '2ᵏ × 2 = 2ᵏ⁺¹, the required next case', 'Two checked examples establish all cases', 'Combine the powers for arbitrary k.']),
    chain('For h(t) = 9 − (t − 3)², consider times 3 − d and 3 + d.',
      ['How do their heights compare?', 'Equal', 'The later one must be higher', 'Square −d and d.'],
      ['When do the two times coincide?', 'When d = 0', 'When d = 3', 'Set 3 − d = 3 + d.'],
      'Squaring removes the sign. This symmetry explains why undoing a square may give two candidates.', 'g9-math/0'),
    chain('A sensor records only at whole seconds from 0 to 10. It reports √(25 − t²).',
      ['Which condition keeps the output real?', 't² ≤ 25', 't² ≥ 25', 'The radicand cannot be negative.'],
      ['Which inputs are actually recorded with a real output?', '0, 1, 2, 3, 4, 5', 'Every real number from −5 to 5', 'Intersect the formula’s domain with the recording schedule.'],
      'An instrument restricts a model’s inputs. A reservoir capacity also limits a formula’s physical use.', 'g9-math/2')
  ],
  'g12-math': [
    chain('A running mean starts at the first score. After n scores with mean m, add a score x.',
      ['Recover the old total.', 'nm', 'n + m', 'Undo division by the count.'],
      ['Choose the recursive update.', '(nm + x)/(n + 1)', '(m + x)/2', 'Weight the old mean by the number of observations.'],
      'This update processes each new gauge reading without storing every past value.', 'g6-science/2'),
    chain('A volunteer study assigns listeners randomly to music or quiet.',
      ['What does random assignment support?', 'A causal comparison under controlled conditions', 'A representative sample of everyone', 'Assignment chooses conditions after recruitment.'],
      ['What could still limit generalization?', 'Volunteers may differ from other people', 'Random assignment makes recruitment random', 'Ask who had the chance to join.'],
      'Like a runoff experiment, the design tries to isolate one cause. Population coverage is a separate question.', 'g6-science/1'),
    chain('Two sample means are 7 and 9. Every score in the second group was recorded 2 points too high.',
      ['After correction, what is the gap?', '0', '2', 'Correct each score before comparing.'],
      ['Would a larger sample alone remove the bias?', 'No', 'Yes', 'The same error applies to every new score.'],
      'Systematic measurement error can persist across repetitions. Check calibration as well as spread in gauge readings.', 'g6-science/2')
  ],

  'g0-science': [
    chain('We can check a spot by looking.',
      ['“The bug has dots.” Can you check by looking?', 'Yes', 'No', 'Look at its back.'],
      ['“The bug loves me.” Can you tell just from the dots?', 'No', 'Yes', 'Dots show a pattern, not a feeling.'],
      'Point to one spot at a time, just like counting lights.', 'g0-math/0'),
    chain('A plant needs light and water.',
      ['It has water but sits in the dark. What is missing?', 'Light', 'A bigger toy', 'What does the sun give?'],
      ['Now it has sun but no water. Is that enough?', 'No', 'Yes', 'It needs both.'],
      'Two needs must both be met. Can you find food for two kinds of butterfly mouths?', 'g3-science/2'),
    chain('Start with a wagon at rest on a flat path.',
      ['Nothing pushes or pulls it sideways. What happens?', 'It stays still', 'It rolls away', 'What could start it rolling?'],
      ['A friend pulls it right. Which way will it start?', 'Right', 'Left', 'Follow the pull.'],
      'One moving marble can push another marble too.', 'g4-science/0')
  ],
  'g1-science': [
    chain('A tight string can make a sound as it shakes.',
      ['Pluck the string. What would you look for?', 'Tiny shakes', 'A new color', 'Look for motion.'],
      ['What could you do to test the idea?', 'Stop the shakes and listen', 'Count the strings', 'Change just the shaking.'],
      'A test is fairer when you change one thing, like changing just the roof.', 'g2-science/2'),
    chain('Light needs a path from the lamp to the bug and then to your eye.',
      ['A wall blocks the lamp. Does its light reach the bug?', 'No', 'Yes', 'Trace the beam to the wall.'],
      ['The lamp lights the bug but you close your eyes. Can you see it?', 'No', 'Yes', 'The last part of the path matters too.'],
      'Follow a path step by step. Try tracing energy from one marble to another.', 'g4-science/0'),
    chain('A new pattern repeats clap, clap, tap.',
      ['You hear clap, clap, tap, clap. What comes next?', 'Clap', 'Tap', 'You are at the start of a new group.'],
      ['How many claps in two full groups?', '4', '2', 'Each group has two claps.'],
      'A repeated pattern makes equal groups, just like trays at the bakery.', 'g3-math/0')
  ],
  'g2-science': [
    chain('Three drops land on a cloth. Two go through. None roll off or dry up.',
      ['How many stay in the cloth?', '1', '2', 'Count each drop once.'],
      ['Does a dry spot underneath always mean the roof held no water?', 'No', 'Yes', 'A cloth can soak up a drop.'],
      'Solve for a missing part like finding missing apples.', 'g1-math/1'),
    chain('Freezing changes liquid water to solid ice.',
      ['A piece of ice melts in a closed cup. Is the water gone?', 'No', 'Yes', 'Look for a puddle.'],
      ['How could you test whether the change can be undone?', 'Cool it until it freezes', 'Pour it away', 'Try making ice from the same water.'],
      'Follow the same water while its form changes and see what happens to its mass.', 'g5-science/0'),
    chain('Two roofs get the same rain. One has a hole.',
      ['Which roof might leak more?', 'The one with the hole', 'The one without a hole', 'A drop can pass through a hole.'],
      ['To test roof material, what should you fix first?', 'Use two unbroken samples', 'Pour more on one roof', 'A hole can change the result by itself.'],
      'Apply the same fair-test rule when comparing stream slopes.', 'g6-science/1')
  ],
  'g3-science': [
    chain('A butterfly lays eggs. An egg can grow into a caterpillar.',
      ['What connects an adult butterfly to the next generation?', 'A new egg', 'Its old chrysalis', 'Look for a new beginning.'],
      ['Does the same adult turn back into an egg?', 'No', 'Yes', 'Who lays the new egg?'],
      'A repeating sequence can start again with a new member, like a new set of beats.', 'g1-science/2'),
    chain('Two butterflies have three spots per side. A third has four.',
      ['Do the first two prove that all have three?', 'No', 'Yes', 'Check the third butterfly.'],
      ['Which statement fits the evidence?', 'Some have three', 'None have three', 'Keep the examples that you saw.'],
      'One exception can change a conclusion. See how more leaf measurements change a comparison.', 'g9-science/2'),
    chain('Suppose the caterpillars eat only a special leaf.',
      ['New flowers bloom but all those leaves disappear. Which stage loses food?', 'Caterpillars', 'Adults feeding on nectar', 'Match each stage to its resource.'],
      ['Can flower counts alone tell us the site meets every need?', 'No', 'Yes', 'One need is still missing.'],
      'Follow who depends on which food in another habitat.', 'g5-science/2')
  ],
  'g4-science': [
    chain('A ball has energy because it moves. Energy can pass between objects.',
      ['A moving ball stops and a bell rings. Did all the energy vanish?', 'No', 'Yes', 'Listen for a sign of change.'],
      ['Which observation supports an energy transfer?', 'The bell starts vibrating on impact', 'The two objects have the same color', 'What changed when they touched?'],
      'A vibrating string also transfers energy into sound.', 'g1-science/0'),
    chain('A spring pushes back when squeezed.',
      ['A cart presses the spring. What happens to the cart as it presses?', 'It slows', 'It speeds up into the spring', 'The push is against its motion.'],
      ['The cart stops for an instant. Can the spring still move it back?', 'Yes', 'No', 'A squeezed spring can push even at rest.'],
      'Forces can change velocity, including the direction a cart moves.', 'g8-science/1'),
    chain('Sand that leaves one bank can settle downstream.',
      ['A bank loses 8 scoops. A bend collects 5. How many are unaccounted for?', '3', '13', 'Compare the loss with the gain.'],
      ['Could those grains still be traveling?', 'Yes', 'No', 'The bend is only one part of the stream.'],
      'A system boundary helps decide which material you have counted.', 'g5-science/1')
  ],
  'g5-science': [
    chain('No matter crosses the boundary of our dish.',
      ['30 g of water freezes. What happens to the total water mass?', 'It stays the same', 'It falls by 30 g', 'Include both forms.'],
      ['What if 5 g of ice is then removed?', 'The mass in the dish falls by 5 g', 'It stays the same', 'Now matter crosses the boundary.'],
      'Regrouping tiles preserves the total too. Taking tiles out is different.', 'g2-math/1'),
    chain('Water vapor has mass even when you cannot see it.',
      ['A sealed jar loses 4 g of liquid to evaporation. What happens to vapor mass?', 'It rises 4 g', 'It falls 4 g', 'The water has nowhere else to go.'],
      ['If the whole jar actually weighs less afterward, what should you check?', 'The seal and scale', 'Whether vapor is invisible', 'Test the assumptions about escape and measurement.'],
      'An atom count also tracks what remains through a change.', 'g8-science/2'),
    chain('In this pond, snails eat algae and the fish eat only snails.',
      ['If algae decline, who loses food directly?', 'Snails', 'Fish', 'Look at the first feeding link.'],
      ['Why might fish be affected later?', 'Fewer snails may be available', 'The fish must start making algae', 'Follow the second link.'],
      'A change in one food supply can reach several populations. Test shared resources in a forest.', 'g7-science/2')
  ],
  'g6-science': [
    chain('For a lake, next volume = current volume + water in − water out.',
      ['Start with 100 units. Rain adds 7 and evaporation removes 4. Next volume?', '103', '111', 'Subtract the loss.'],
      ['Repeat the same change next day.', '106', '103', 'Use yesterday’s ending volume as today’s start.'],
      'This recursive water budget is also how a storage tank can be modeled one minute at a time.', 'g9-math/2'),
    chain('Steeper tray B drains faster. It also has coarser soil.',
      ['Can slope alone be credited?', 'No', 'Yes', 'Two variables changed.'],
      ['Which repeat best isolates slope?', 'Same soil and rain, different slopes', 'Different soil and rain, same slope', 'Keep only the proposed cause different.'],
      'When studying people, random assignment can help separate a proposed cause from other differences.', 'g12-math/1'),
    chain('Each gauge reads 2 mm too high. The readings are 8, 10 and 12 mm.',
      ['What is the corrected mean?', '8 mm', '10 mm', 'Subtract the offset from all three.'],
      ['What happens to the range?', 'It stays 4 mm', 'It shrinks to 2 mm', 'Both extremes shift equally.'],
      'A sample can be consistent yet biased. Compare systematic errors in test scores.', 'g12-math/2')
  ],
  'g7-science': [
    chain('The living part of this model leaf is organized into cells.',
      ['A new patch contains 4 rows of 5 cells. How many cells?', '20', '9', 'Each row is another group of five.'],
      ['Does seeing one patch prove every leaf has exactly 20 cells?', 'No', 'Yes', 'A patch samples only part of a leaf.'],
      'Count a rectangular sample using the same area model as a tiled wall.', 'g4-math/2'),
    chain('In a model, form and sunlight both influence height.',
      ['Form A in sun is taller than form B in shade. Does that isolate inherited form?', 'No', 'Yes', 'Notice how many factors changed.'],
      ['Which comparison tests light within one form?', 'A in sun and A in shade', 'A and B both in shade', 'Hold form fixed.'],
      'The logic is the same as comparing runoff with soil held constant.', 'g6-science/1'),
    chain('Two groups each need 6 acorns. There are 10 acorns and no other source.',
      ['Could a different split meet both needs?', 'No', 'Yes', 'Compare total demand and supply.'],
      ['If the first gets all 6, how many more does the other need?', '2', '4', 'Four remain for a group needing six.'],
      'A limited budget poses the same constraint when a community decides how many trees to plant.', 'g12-science/2')
  ],
  'g8-science': [
    chain('A cart covers 10 m in 1 s and another 10 m in 4 s.',
      ['What is the total elapsed time?', '5 s', '4 s', 'Include both intervals.'],
      ['What is the trip’s average speed?', '4 m/s', '6.25 m/s', 'Use total distance divided by total time. The intervals last different amounts of time.'],
      'This is a unit rate. A steady pour also compares a total with its full duration.', 'g6-math/1'),
    chain('A cart initially travels right with no net force.',
      ['Can it still be moving?', 'Yes', 'No', 'Zero net force means no change in velocity.'],
      ['A leftward force acts briefly. What changes first?', 'Rightward speed decreases', 'The cart instantly moves left', 'Velocity changes over time.'],
      'A velocity-time graph shows exactly how acceleration changes velocity.', 'g11-science/0'),
    chain('Every atom must be accounted for in an ordinary reaction.',
      ['A diagram starts with 6 H and 4 O atoms. Can all of them form only H₂O?', 'No', 'Yes', 'Six H atoms make three H₂O molecules.'],
      ['Which atom would be unaccounted for?', 'One O', 'One H', 'Three H₂O molecules contain three O atoms.'],
      'Balancing an equation means matching each element’s inventory on both sides.', 'g10-science/1')
  ],

  'g9-science': [
    chain('A photosynthetic leaf cell needs light capture and usable energy even after sunset.',
      ['Which process needs light directly?', 'Photosynthesis', 'Cellular respiration', 'Consider the energy input.'],
      ['Can the cell use stored sugars in darkness?', 'Yes, through respiration', 'No, it must capture sunlight first', 'A sugar molecule already stores chemical energy.'],
      'A plant’s stored chemical energy can also pass to consumers in a food chain.', 'g5-science/2'),
    chain('One glucose molecule contains six carbon atoms. Each carbon dioxide molecule contains one.',
      ['How many CO₂ molecules supply carbon for two glucose molecules?', '12', '6', 'Count carbon atoms in both molecules.'],
      ['After complete respiration, what could happen to that carbon?', 'It returns in CO₂', 'It turns entirely into energy', 'Energy transfer does not erase atoms.'],
      'Use the same element-by-element accounting when you balance an equation.', 'g10-science/1'),
    chain('A sample of ten leaves comes from one sunny branch.',
      ['Is a whole-forest conclusion justified?', 'No', 'Yes', 'Which growing conditions are missing?'],
      ['What improves coverage?', 'Sample branches across light levels and trees', 'Measure the same leaf ten more times', 'More repeated readings do not broaden the sample.'],
      'Distinguish measurement precision from how well a sample represents the intended population.', 'g12-math/2')
  ],
  'g10-science': [
    chain('A subscript belongs to the element before it. A coefficient scales a whole formula.',
      ['In 2 CO₂, how many oxygen atoms?', '4', '2', 'Each molecule has two.'],
      ['Does C₂O₄ specify two separate CO₂ molecules?', 'No', 'Yes', 'Matching totals alone do not specify how atoms are grouped.'],
      'This uses distribution over a sum. The coefficient multiplies each element’s count like the rows in an area model.', 'g4-math/2'),
    chain('For a H₂ + b O₂ → c H₂O, conservation gives 2a = 2c and 2b = c.',
      ['If b = 2, what is c?', '4', '2', 'Match oxygen first.'],
      ['What is a, and can the triple be reduced?', 'a = 4. Divide all by 2.', 'a = 2. This is already simplest.', 'Hydrogen requires a = c.'],
      'Scaling every coefficient by the same factor preserves these equalities and the reaction ratios.', 'g6-math/0'),
    chain('A balance reads 82.4 g with a full container and 32.0 g with the empty container.',
      ['What mass lies inside the container boundary?', '50.4 g', '114.4 g', 'Remove the container’s contribution.'],
      ['If both readings have the same additive offset, what happens to the difference?', 'The offset cancels', 'The offset doubles', 'Write (a + e) − (b + e).'],
      'A common offset also leaves the range of repeated measurements unchanged.', 'g6-science/2')
  ],
  'g11-science': [
    chain('For constant acceleration a, every equal interval Δt changes velocity by aΔt.',
      ['Starting at 4 m/s with a = −2 m/s², what is v after 3 seconds?', '−2 m/s', '2 m/s', 'Add −2 three times and keep the sign.'],
      ['Choose the recursive update.', 'v(next) = v(now) + aΔt', 'v(next) = v(now) × aΔt', 'The correction must have velocity units.'],
      'The constant increment gives a linear rule. The initial velocity is the vertical intercept.', 'g8-math/1'),
    chain('Two carts exert equal opposing forces. Cart A has twice the mass of B.',
      ['Using F = ma, compare the magnitudes of acceleration.', 'A has half the acceleration', 'A has double the acceleration', 'Divide equal force magnitudes by unequal masses.'],
      ['Why can both carts accelerate?', 'Each force acts on a separate cart', 'The lighter cart has no reaction force', 'Draw each cart’s boundary separately.'],
      'For the combined pair, internal forces cancel. The boundary matters just as it does for a mass measurement.', 'g10-science/2'),
    chain('A cart starts with 80 J. At each stage 25% of its remaining mechanical energy becomes thermal energy.',
      ['What remains after one stage?', '60 J', '20 J', 'Keep 75%.'],
      ['What remains after the next stage?', '45 J', '40 J', 'Remove a quarter of 60 J.'],
      'A constant fractional loss gives geometric decay. Updating the base is the key to repeated percentages.', 'g7-math/1')
  ],
  'g12-science': [
    chain('Option A starts at 10 tonnes and adds 5 yearly. B starts at 28 and adds 2 yearly.',
      ['What is the initial excess B − A?', '18 tonnes', '3 tonnes', 'Compare the starting values before operation.'],
      ['Which recurrence predicts the excess?', 'D(n + 1) = D(n) − 3', 'D(n + 1) = D(n) + 3', 'B adds three fewer tonnes per year.'],
      'The excess changes linearly. Its zero crossing identifies the break-even year under these assumptions.', 'g8-math/1'),
    chain('A town’s mean temperature rises over several decades, with occasional colder years.',
      ['Would one colder year contradict an upward long-term trend?', 'No', 'Yes', 'A trend allows short-term variation.'],
      ['What could mimic a rise without climate changing?', 'Moving the thermometer to a warmer site', 'Keeping the site and instrument constant', 'Check the measurement process over time.'],
      'A measurement shift can create bias that more observations alone do not remove.', 'g12-math/2'),
    chain('Compare a $10,000 plan for 100 trees with an $18,000 plan for 150. Both have 80% projected survival.',
      ['How many additional survivors does the larger plan project?', '40', '50', 'Apply the survival fraction to the extra trees.'],
      ['What is the extra cost per additional projected survivor?', '$200', '$120', 'Divide the difference in costs by the difference in projected survivors.'],
      'This is a marginal rate. Recalculate the cost per survivor under a lower survival assumption before choosing.', 'g6-math/1')
  ]
};

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function principles(host, unitId, stepIndex) {
  const exercise = reasoning[unitId]?.[stepIndex];
  if (!exercise) return;
  const {rule,moves,bridge,goal} = exercise;
  const root = element('div', '', 'principle');
  const trail = element('ol');
  const prompt = element('strong');
  const actions = element('div', '', 'reason-actions');
  const hint = element('div');
  hint.setAttribute('role','status');
  prompt.tabIndex = -1;
  root.append(element('p',rule), trail, prompt, actions, hint);
  host.replaceChildren(root);

  function show(index) {
    hint.textContent = '';
    actions.replaceChildren();
    if (index === moves.length) {
      prompt.textContent = 'Connect the ideas';
      const finish = element('p',bridge,'reason-finish');
      const [id, part] = goal.split('/');
      const link = element('a',stem[id].steps[part].title+' →');
      const base = document.body.dataset.app === 'k12' ? '/learn/explore.html' : '';
      link.href = base+'#play/'+goal+(location.hash.endsWith('/pair')?'/pair':'');
      const again = element('button','Try again');
      again.type = 'button';
      again.onclick = () => {
        trail.replaceChildren();
        finish.remove();
        show(0);
        prompt.focus();
      };
      actions.before(finish);
      actions.append(link,again);
    } else {
      const [question,answer,other,clue] = moves[index];
      prompt.textContent = question;
      const options = Math.random()<.5 ? [answer,other] : [other,answer];
      for (const choice of options) {
        const button = element('button',choice);
        button.type = 'button';
        button.onclick = () => {
          if (choice !== answer) {
            button.setAttribute('aria-pressed','true');
            hint.textContent = clue;
            return;
          }
          trail.append(element('li',question+' '+answer));
          show(index+1);
        };
        actions.append(button);
      }
    }
    if (index) prompt.focus();
  }
  show(0);
}
