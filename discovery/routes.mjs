// Routes are suggestions. Students can change direction without losing any
// subject progress. Projects are optional things to make away from the screen.
const paths = {
  explore: {
    title: 'Explore every subject',
    description: 'Follow a question through numbers, nature, stories and people.',
    order: ['math', 'science', 'ela', 'social-studies'],
    milestones: [
      ['Start a wonder book', 'Draw something that surprised you. Tell someone what you want to find out.'],
      ['Connect two subjects', 'Make a field guide page with a sketch, a measurement and a story about the same place.'],
      ['Try three roles', 'Pick one problem. Measure it, sketch a solution and report on who it affects. Which role did you enjoy?'],
      ['Plan a next step', 'Choose three pieces of work. Match each to a strength, compare two study or work options and plan one trial project.']
    ]
  },
  college: {
    title: 'Get ready for college',
    description: 'Try a field of study, build evidence and explain your own ideas.',
    order: ['ela', 'math', 'science', 'social-studies'],
    milestones: [
      ['Teach a tiny lesson', 'Pick a favorite idea. Draw how it works and explain it to a toy.'],
      ['Make a study poster', 'Ask one question. Use a book and an observation to answer it. Label where each clue came from.'],
      ['Sample a subject', 'Pick a field, try a short investigation and write about which skills you want to practice next.'],
      ['Make a study plan', 'Compare two programs using their current requirements. Map out courses and deadlines, then choose a work sample that shows your growth.']
    ]
  },
  business: {
    title: 'Start a business',
    description: 'Spot a need, test an idea and work out what it would cost.',
    order: ['social-studies', 'math', 'science', 'ela'],
    milestones: [
      ['Play shop', 'Draw something a friend could use. Take turns being the shopkeeper and the shopper.'],
      ['Build a paper shop', 'Make a sample, count the supplies it uses and ask a pretend customer what to change.'],
      ['Test an offer', 'Make a mock order form. Try a few pretend orders and compare the price with the cost of supplies and time.'],
      ['Try a pilot', 'Run a mock sale with a prototype. Show costs, expected income, one customer concern and the change you would test next.']
    ]
  },
  engineer: {
    title: 'Become an engineer',
    description: 'Turn a need into a model you can measure, test and improve.',
    order: ['math', 'science', 'social-studies', 'ela'],
    milestones: [
      ['Build a crossing', 'Fold a paper bridge for a toy. Try another fold. Which one holds more?'],
      ['Make a test log', 'Build two paper bridges of the same length. Count the coins each holds and sketch a stronger design.'],
      ['Work with a limit', 'Design a bridge with one sheet of paper. Predict its load, repeat the test and graph how a change helped.'],
      ['Show the redesign', 'Create a portfolio page with a design constraint, calculations, a prototype, test data and a change you can defend.']
    ]
  },
  scientist: {
    title: 'Become a scientist',
    description: 'Make a prediction, collect clues and see what changes your mind.',
    order: ['science', 'math', 'ela', 'social-studies'],
    milestones: [
      ['Notice a change', 'Draw a plant on two days. Circle one change and tell someone what you wonder.'],
      ['Try a fair test', 'Make two paper spinners. Change one thing and record what happens over several drops.'],
      ['Look for a pattern', 'Predict how wing length affects a paper spinner. Graph repeated trials and explain an unexpected result.'],
      ['Write a lab report', 'Pose a question, describe a repeatable method, plot your findings and discuss uncertainty. Suggest a test of a rival explanation.']
    ]
  },
  writer: {
    title: 'Become a writer',
    description: 'Find different voices, check the details and tell a story that lasts.',
    order: ['ela', 'social-studies', 'science', 'math'],
    milestones: [
      ['Tell it twice', 'Draw a tiny adventure. Tell it as the hero, then as a bird watching from above.'],
      ['Make a little book', 'Put two voices in one story. Ask someone which detail stayed with them and revise one page.'],
      ['Report a question', 'Use two sources to write a short feature. Credit each source and explain where the accounts differ.'],
      ['Curate a portfolio', 'Choose an original story and a researched piece. Include a draft, reader feedback and a note explaining your edits.']
    ]
  },
  designer: {
    title: 'Become a designer',
    description: 'Learn what people need and make ideas easier to see and use.',
    order: ['social-studies', 'ela', 'math', 'science'],
    milestones: [
      ['Draw a helpful sign', 'Make a picture sign for your play space. Ask someone what they think it means.'],
      ['Try two designs', 'Draw two maps to the same place. Ask a reader to follow each and mark where they get stuck.'],
      ['Watch a test', 'Make a paper guide for a new student. Observe a practice trip, then redesign the most confusing step.'],
      ['Build a case study', 'Document a need, two sketches, a prototype and a usability test. Show how feedback changed the final design.']
    ]
  }
}

export const goals = Object.entries(paths).map(([id, {title, description}]) => ({id, title, description}))

function goalKey(id) {
  return typeof id === 'string' && Object.hasOwn(paths, id) ? id : 'explore'
}

const bands = ['K–2', '3–5', '6–8', '9–12']
export function milestonesFor(goalId) {
  return paths[goalKey(goalId)].milestones.map(([title, task], i) => ({band: bands[i], title, task}))
}

// Optional examples from the School course library (NCES SCED 13).
// Keep codes as strings so the library can open the exact classification.
const courseIdeas = {
  explore: [['22151','Career Exploration'],['01151','Public Speaking'],['10011','Computer Science Principles']],
  college: [['01105','Research/Technical Writing'],['02138','College Mathematics Preparation'],['02205','Statistics']],
  business: [['12053','Entrepreneurship'],['12104','Accounting'],['12052','Business Management']],
  engineer: [['02072','Geometry'],['03151','Physics'],['21006','Engineering Design']],
  scientist: [['03051','Biology'],['02205','Statistics'],['03212','Scientific Research and Design']],
  writer: [['01104','Creative Writing'],['11101','Journalism'],['01105','Research/Technical Writing']],
  designer: [['05167','Photography'],['11154','Commercial Graphic Design'],['10201','Web Page Design']]
}
export function coursesFor(goalId) {
  return courseIdeas[goalKey(goalId)].map(([code,title])=>({code,title}))
}

export function routeFor(goalId, grade) {
  const goal = goalKey(goalId)
  const g = Number.isInteger(grade) && grade >= 0 && grade <= 12 ? grade : 3
  return paths[goal].order.map(subject => {
    const unit = `g${g}-${subject}`
    const {skill, why, projects} = lessons[unit]
    return {unit, skill, why, project: projects[goal]}
  })
}

// Each subject has one shared skill and one application per goal. Keep these
// aligned with the models in stem.mjs and the records in stories.mjs.
function lesson(skill, why, projects) {
  return {skill, why, projects}
}
const lessons = {
  'g0-math': lesson('Count lights', 'One number for each light tells you how many glow.', {
    explore: 'Draw four lights. Tap each one as you count.',
    college: 'Teach a toy to count three lights. How many glow?',
    business: 'A toy wants two lights. Draw just enough.',
    engineer: 'Draw a row of five lights. Check each one as you count.',
    scientist: 'Guess how many lights glow. Count to check.',
    writer: 'Tell how two lights met one more. How many glow now?',
    designer: 'Draw three big lights. Help a toy count them.'
  }),
  'g0-science': lesson('Look closely', 'Looking closely helps you spot tiny clues in a garden.', {
    explore: 'Draw a garden bug. Count its spots.',
    college: 'Show a toy one thing a plant needs.',
    business: 'Play plant shop. Draw a thing your plant needs.',
    engineer: 'Draw a wagon. Show how to make it move.',
    scientist: 'Look at the bug. Tell one thing you see.',
    writer: 'Tell how a bug took a wagon ride. Who pushed?',
    designer: 'Make a picture sign to help a friend water a plant.'
  }),
  'g0-ela': lesson('First and next', 'First and next help us tell a story in order.', {
    explore: 'Show what Sunny did first. Act out what came next.',
    college: 'Ask a toy where Sunny went. Show it the answer.',
    business: 'Play shade shop. What can you give Sunny on a hot day?',
    engineer: 'Draw a shade spot for Sunny. Tell how to get there.',
    scientist: 'Where did Sunny go? Find a clue in the story.',
    writer: 'Draw Sunny in a new place. Tell what happens next.',
    designer: 'Draw a sunny spot and a shady spot. Where is Sunny now?'
  }),
  'g0-social-studies': lesson('Take turns', 'When we listen, we can find out what a friend needs.', {
    explore: 'One brush, two toys. Show how both can paint.',
    college: 'Teach two toys to take turns with one brush.',
    business: 'Play paint shop. Ask a toy what it needs.',
    engineer: 'Draw a paint table where two friends can reach the brush.',
    scientist: 'Watch two toys take turns. Count how many turns each gets.',
    writer: 'Give each toy a voice. What does each one ask for?',
    designer: 'Draw a sign to show whose turn it is.'
  }),
  'g1-math': lesson('Pack a ten', 'A bundle of ten helps you count a big pile of apples.', {
    explore: 'Draw 7 red apples and 5 green ones. Ring a group of ten. How many are left out?',
    college: 'Show a toy two ways to make ten apples. What changes? What stays the same?',
    business: 'Draw 8 apples at your stall. Sell 3 to a toy. How many are left?',
    engineer: 'Make a box for ten apples on paper. Can you fit them in two equal rows?',
    scientist: 'Guess how many apples two piles make. Join them and count to check.',
    writer: 'Tell how 8 apples became 5. Where did the missing apples go?',
    designer: 'Draw a sign for a pack of ten apples. Make it easy to count them.'
  }),
  'g1-science': lesson('Hear a pattern', 'A beat that repeats helps you guess which sound comes next.', {
    explore: 'Clap, tap, tap. Do it again. What sound starts the next turn?',
    college: 'Teach a toy a beat. Show which part happens again and again.',
    business: 'Make a beat to open your apple stall. Can a shopper join in?',
    engineer: 'Draw a string that makes a sound. Show the part that wiggles.',
    scientist: 'Guess the next beat in the lab. Show one more beat to check your guess.',
    writer: 'Make up a song for a bug. Repeat a line so a friend can sing along.',
    designer: 'Draw one mark for a clap and one for a tap. Draw a beat a friend can play.'
  }),
  'g1-ela': lesson('Tell who', 'A sentence helps us picture who is doing what.', {
    explore: 'Draw the boat in a new place. Say what the boat does there.',
    college: 'Tell a toy who took the trip and where they went. Show one clue.',
    business: 'Make a sign for a toy boat. Say what it can do.',
    engineer: 'Draw a boat. Tell a toy what one part does.',
    scientist: 'Watch the boat in the story. Say one thing you know and one thing you wonder.',
    writer: 'Give the boat a name. Tell what it does on its next trip.',
    designer: 'Draw the boat in action. Add a short line to say what it does.'
  }),
  'g1-social-studies': lesson('Map signs', 'A tiny mark on a map can help a friend find a real place.', {
    explore: 'Draw a map to a picnic. Make a key to show what each mark means.',
    college: 'Point to two signs on your map. Teach a toy what each one means.',
    business: 'Add an apple stall to the picnic map. Put its sign in the key too.',
    engineer: 'Draw two paths to the park. Which leaves more time to play if you walk at the same speed?',
    scientist: 'Hide a tree on your map. Can a friend spot it with the key?',
    writer: 'Tell a story about getting lost. Which sign helps you find the park?',
    designer: 'Draw a tiny sign for the picnic. Can a reader guess what it means?'
  }),
  'g2-math': lesson('Measure a path', 'Equal steps with no gaps tell you how long a path is.', {
    explore: 'Make a path of 12 tiles. Trade ten for one long strip. Did the length change?',
    college: 'Show a toy why 1 ten and 4 ones cover the same path as 14 ones.',
    business: 'A path needs 23 tiles. How many packs of ten and how many loose tiles will you sell?',
    engineer: 'Draw a path 8 squares long. Turn a corner and try to keep the same length.',
    scientist: 'Measure a book with equal paper squares. Try leaving gaps. What happens to your count?',
    writer: 'Tell how a gap between two tiles tricked a mouse measuring a path.',
    designer: 'Draw a path of 15 tiles. Use a color change to help a friend spot the first ten.'
  }),
  'g2-science': lesson('Fair tests', 'If only the roof changes, a fair rain test can show which roof stays dry inside.', {
    explore: 'Pick two roofs. Draw what the drops might do on each. Check your guess in the lab.',
    college: 'Show a friend two roof tests. Point out one thing to change and one thing to keep the same.',
    business: 'Draw a tag for the roof that kept rain out. What did your test show?',
    engineer: 'Make two paper roofs for a toy. Sketch a way to test both with the same rain.',
    scientist: 'Plan a rain test with two materials. Would it be fair to use more drops on one? Why?',
    writer: 'Tell a rainy story twice. Change only the roof. How does the ending change?',
    designer: 'Draw a mark for a roof that keeps water out. Show what happens to a raindrop.'
  }),
  'g2-ela': lesson('Tell why', 'The word “because” can show why a kite took off or came back down.', {
    explore: 'Draw three parts of the kite story. Use “because” to link two of them.',
    college: 'Tell someone why the kite flew away. Point to the part of the story that helped you.',
    business: 'Give your kite shop a name. Pick a word that shows how a kite moves in the wind.',
    engineer: 'Draw a kite getting away. Explain what you would change and why.',
    scientist: 'Tell what happened to the kite. What makes you think the wind helped?',
    writer: 'Try two action words for how the kite flew. Which makes the wind sound stronger?',
    designer: 'Draw a kite on a windy day. Add one strong word to show its motion.'
  }),
  'g2-social-studies': lesson('Then and now', 'Dates on pictures help us see how a garden changed and when.', {
    explore: 'Draw the orchard long ago and today. Point to a change, then imagine next year.',
    college: 'Put three garden pictures in time order. Explain how you know which came first.',
    business: 'Plan a garden stand. Split four beds between two crops and tell why.',
    engineer: 'Draw a path to reach all four garden beds. Compare it to the old garden.',
    scientist: 'Spot a change in two garden pictures. What could you count in both?',
    writer: 'Give the oldest tree a voice. What has it seen change over the years?',
    designer: 'Draw a garden sign with two pictures. Help readers spot which one came first.'
  }),
  'g3-math': lesson('Equal groups', 'Knowing one tray lets you predict how much a whole bakery can make.', {
    explore: 'Draw 12 buns in equal rows. Can you find three different ways to fill the tray?',
    college: 'Show why 3 groups of 4 give the same total as 4 groups of 3. Use one picture.',
    business: 'Pack 12 buns into bags of 3. How many customers can buy a bag?',
    engineer: 'Design a tray for 18 rolls in equal rows. Sketch a second tray that fits a narrower shelf.',
    scientist: 'Predict the total on 5 trays of 4 buns. Draw the trays to check your prediction.',
    writer: 'Write a picnic riddle about 12 buns. Give a clue that tells how many friends shared them.',
    designer: 'Draw a pie menu that shows what one fourth and one eighth look like on equal pies.'
  }),
  'g3-science': lesson('Life cycles', 'Each stage of a butterfly’s life can need something different from its home.', {
    explore: 'Draw four stages of a butterfly in a circle. Explain why the last arrow leads back to eggs.',
    college: 'Make a field card. Label two wing patterns and name one thing both butterflies share.',
    business: 'Plan a butterfly garden stall. What could you offer for a caterpillar and for an adult butterfly?',
    engineer: 'Sketch a garden with space for caterpillars and butterflies. Label what each area provides.',
    scientist: 'Compare the meadow and flower bed. Where could caterpillars find food? Point to a clue.',
    writer: 'Write a diary entry as a caterpillar and another as a butterfly. What changed on the menu?',
    designer: 'Make four picture cards. Can someone put the stages in order without words?'
  }),
  'g3-ela': lesson('Find clues', 'A big idea is easier to trust when you can point to details that support it.', {
    explore: 'Give the nest guide a new title. Point to two details that make it fit.',
    college: 'Write a main idea about bird builders. Underline two parts of the guide that support it.',
    business: 'Write a sign for a bird guide. Give two true reasons someone might want to read it.',
    engineer: 'Draw a nest. Use two details from the guide to explain how birds build it.',
    scientist: 'Choose a claim about nests. Which detail supports it, and what would you still like to observe?',
    writer: 'Write a two-line opening for a nest guide. Give a big idea and a surprising detail.',
    designer: 'Plan a nest poster. Use a headline for the main idea and two small pictures for the evidence.'
  }),
  'g3-social-studies': lesson('Ask neighbors', 'A river can make the same place easy for some neighbors to reach and hard for others.', {
    explore: 'Draw the town from both banks. What might each side want to buy with the same fund?',
    college: 'Compare two ways to use the town fund. Give a reason to choose each one.',
    business: 'Draw two places for a bakery. Who would cross the river at each one?',
    engineer: 'Mark a spot for a bridge. Whose trip gets shorter, and what else could the town fund have built?',
    scientist: 'How could you find out who would use a new bridge? Pick a question and a way to count answers.',
    writer: 'Write two short letters about the town fund, one from each bank. What might both writers agree on?',
    designer: 'Draw a sign for each bank. Ask a reader to trace a trip to the crossing.'
  }),
  'g4-math': lesson('Tile a whole', 'Matching the size of two walls makes it fair to compare their painted fractions.', {
    explore: 'Draw two equal walls. Color one half of one and two fourths of the other. Explain the match.',
    college: 'Show three fractions that fill half a wall. What rule lets you make a fourth example?',
    business: 'Price a mosaic of 12 rows of 15 tiles at one token per tile. Split it into two easy rectangles.',
    engineer: 'Design a 14 by 16 tile wall. Split the wall two ways to check how many tiles you need.',
    scientist: 'Does one half always cover more than one fourth? Try walls of different sizes to test your rule.',
    writer: 'Write a puzzle about two artists who painted equal areas but named different fractions. Add a sketch.',
    designer: 'Draw two patterns on equal grids. Make the same fraction blue, using different shapes.'
  }),
  'g4-science': lesson('Trace energy', 'A moving cart transfers energy to a spring. How far the spring squashes is a clue.', {
    explore: 'Sketch the cart before it hits the spring and as the spring squashes. Show where energy goes.',
    college: 'Explain the soft stop to a younger student. What change in shape is a useful clue?',
    business: 'Sketch a package that could soften a bump on a toy train ride. How could you test your idea?',
    engineer: 'Design two end stops for a toy train. What would you measure to compare their effects?',
    scientist: 'Predict what changes when the same train hits a softer stop at the same speed. Name one thing to watch.',
    writer: 'Describe the moment the train stops from the bumper’s point of view. Include a change it feels.',
    designer: 'Make a three-frame drawing of a collision. Use arrows to show where energy goes.'
  }),
  'g4-ela': lesson('Test a hunch', 'A second explanation for a clue helps us see what we still need to find out.', {
    explore: 'Give two explanations for the tracks. Which new clue could help you choose between them?',
    college: 'Write one observation from the notes and an inference you drew from it. Explain the link.',
    business: 'Imagine a camper asks for a tracking guide. Which clue would you print, and which guess needs checking?',
    engineer: 'Design a way to record the next set of tracks. How will it help tell two guesses apart?',
    scientist: 'Make two columns for what the camper saw and what the camper thought. What could you test?',
    writer: 'Write a new mystery ending. Use one real clue from the notes to make your ending believable.',
    designer: 'Draw two icons to mark sightings and guesses. Use them to label the camper’s notes.'
  }),
  'g4-social-studies': lesson('Map a region', 'The same coast can look different on a map made for fishing and one made for hiking.', {
    explore: 'Map one coast for a hiker and a sailor. Circle one feature both need.',
    college: 'Give a map a title, date and purpose. Tell which question your map can answer.',
    business: 'Mark two possible delivery routes. Use the scale to estimate how far each trip would be.',
    engineer: 'Use a map scale to plan a coastal rail line. What feature might make the shortest route hard to build?',
    scientist: 'Choose a coast to study. Group places by landform, then by distance from water. Which groups change?',
    writer: 'Describe a coastal journey twice, using a different map each time. Which details change?',
    designer: 'Map the coast for a visitor on foot. Make a key and leave out one detail that could distract.'
  }),
  'g5-math': lesson('Stack layers', 'One layer tells us how many cubes will fit if the same layer repeats.', {
    explore: 'Build a box of 24 cubes on paper. Can you change the base and keep the volume?',
    college: 'Explain why a box 3 by 4 by 2 holds the same number of cubes when turned onto its side.',
    business: 'A case holds 3 layers of 8 glass cubes. Sketch two ways to pack the same order.',
    engineer: 'Design two rectangular tanks that hold 36 unit cubes each. Which has the smaller base?',
    scientist: 'Predict what doubling the number of layers does to volume. Check using two different bases.',
    writer: 'Write a riddle that gives a box’s volume and base. Let the reader figure out the missing height.',
    designer: 'Use a different pattern for each layer of a box. Can someone count even the hidden cubes?'
  }),
  'g5-science': lesson('Follow matter', 'A drop can change form and still be part of the pond’s water supply.', {
    explore: 'Draw a drop turning into vapor in a closed jar. Where could it turn back into a drop?',
    college: 'Explain why a sealed dish can weigh the same even when some liquid has disappeared.',
    business: 'Design a pond exhibit for a class fair. Show visitors where the water goes in a closed dish.',
    engineer: 'Sketch a closed model pond that catches water droplets. Mark how water gets back to the pond.',
    scientist: 'Predict how mass readings might differ for open and closed dishes. Name two things to keep the same.',
    writer: 'Write a travel diary for a drop in a sealed jar. Include two changes of state.',
    designer: 'Draw a pond food chain. Add a key that tells a reader what travels along the arrows.'
  }),
  'g5-ela': lesson('Compare voices', 'Two seats at one concert can give us different clues about the same event.', {
    explore: 'Find a detail in both accounts. What does each person notice that the other misses?',
    college: 'Summarize the concert using both accounts. Mark where each detail came from.',
    business: 'Compare the concert accounts. Pick a change for the next show and say whose experience it could improve.',
    engineer: 'Label a seating plan with details from both accounts. What would you test about the room?',
    scientist: 'Write a question that might explain why the accounts differ. Which seats would you compare next?',
    writer: 'Add a third voice from the stage. Keep one event the same and let the new speaker notice a new detail.',
    designer: 'Draw two concert panels from different seats. Give them one caption both listeners could agree on.'
  }),
  'g5-social-studies': lesson('Trace a promise', 'A dated record helps us ask when a promise was made and who could use it.', {
    explore: 'Place the documents on a timeline. Choose a promise and ask whose experience is missing.',
    college: 'Name a document and a claim it supports. What other source could tell you about everyday life?',
    business: 'Plan a history bookstall. Write a label naming one document, its date and a question it leaves open.',
    engineer: 'Build a paper timeline with two rows for written promises and lived experiences. Where do you see a gap?',
    scientist: 'What could show whether a promise changed daily life? Name two records you would look for.',
    writer: 'Write a museum caption that names a document and explains one limit of its promise.',
    designer: 'Connect a dated promise to evidence about who was left out. Use a legend to make each source clear.'
  }),
  'g6-math': lesson('Recipe ratios', 'Keeping the same ratio lets you mix a larger batch without changing the shade.', {
    explore: 'Start with two parts blue to three gold. Double the recipe twice. Which pattern do you notice?',
    college: 'Show two equivalent ink ratios and a near miss. Write a test that catches the near miss.',
    business: 'Plan ink for six orders using a 2 to 3 mix. How much of each color must you stock for 30 cups?',
    engineer: 'Mix blue and gold in a 2 to 3 ratio. If blue flows at 4 mL per minute, what rate works for gold?',
    scientist: 'Compare doubling both colors with adding the same amount to both. When do the shades match?',
    writer: 'Write a recipe a reader can scale to any batch. Explain why the order of the colors matters.',
    designer: 'Make two swatches with the same ratio and one slightly off. Label the recipes so others can repeat them.'
  }),
  'g6-science': lesson('Isolate a cause', 'Changing one thing at a time helps us see whether slope affects runoff.', {
    explore: 'Predict which slope gives more runoff. Adjust the model so you can compare the slopes fairly.',
    college: 'Write a method for a runoff test that someone else could repeat. Specify what to keep constant.',
    business: 'Plan a demo for a rain gauge. Why might a customer want to see several readings before choosing?',
    engineer: 'Sketch two drainage slopes. Plan a runoff test with the same soil and rain for both.',
    scientist: 'Design a repeated trial for two slopes. What would make you reconsider your first prediction?',
    writer: 'Draft a weather headline after one reading. Revise it after you see the other readings.',
    designer: 'Sketch a chart for repeated rain readings. Show how much they vary without hiding any readings.'
  }),
  'g6-ela': lesson('Make a case', 'A reason explains how a piece of evidence can support a proposal for change.', {
    explore: 'Pick a spot for shade. Connect one clue about the courtyard to the spot you chose.',
    college: 'Draft a claim, add a piece of evidence and explain the link. Which detail did you leave out?',
    business: 'Pitch a shade service to the school. Use a courtyard observation to explain the need.',
    engineer: 'Argue for one shade design using a courtyard clue. Name a measurement you would need before building.',
    scientist: 'Turn a claim about shade into a question you could test. What observation might weaken the claim?',
    writer: 'Write a three-line appeal for shade. Try a second opening for a reader who doubts the need.',
    designer: 'Make a courtyard poster. Pair one claim with one visual clue and a caption explaining the link.'
  }),
  'g6-social-studies': lesson('Date a clue', 'An object and a written record from one time and place can reveal different sides of river life.', {
    explore: 'Put an object beside an account. What could you learn from the pair that either alone leaves out?',
    college: 'Defend a claim about the settlement with a dated clue. What could a source from another era miss?',
    business: 'Pick a riverside site for a pretend shop. Weigh easy access against flood risk using a clue from the dig.',
    engineer: 'Sketch a settlement that needs water and flood protection. Label one feature inspired by an artifact.',
    scientist: 'Choose a claim about seasonal floods. Which physical trace could help check the written record?',
    writer: 'Write a scene by the river. Label one detail supported by a dated record and one you invented.',
    designer: 'Make an exhibit card for an artifact. Place the date and location where a reader can check them quickly.'
  }),
  'g7-math': lesson('Use a rate', 'A steady cost per balloon helps you scale a plan and catch a surprising fee.', {
    explore: 'Test two orders at a steady rate. Add one flat fee to each total. What happens to the cost per balloon?',
    college: 'Make a table of orders. Show why equal increases in cost alone do not prove a proportional relationship.',
    business: 'Compare a flat setup fee plus a small per-item cost with a higher rate and no fee. Try two order sizes.',
    engineer: 'Plot a balloon’s height relative to a platform. Show a climb that starts below zero and ends above it.',
    scientist: 'Test the claim that doubling a balloon order doubles the total. Find a pricing rule that breaks it.',
    writer: 'Write an ad for a balloon hire rate. Include a worked example so readers can spot any extra fee.',
    designer: 'Show the same percentage of gold balloons in two different crowds. Label both totals.'
  }),
  'g7-science': lesson('Find a limit', 'When several groups rely on a limited food supply, a change for one can affect the others.', {
    explore: 'Draw a web of acorn eaters. Predict two effects of a year with fewer acorns.',
    college: 'Explain a trait that could have two influences. Which observation might help separate them?',
    business: 'Model two stalls that share one supply, like acorn eaters share food. What happens if demand rises?',
    engineer: 'Sketch a model of acorns moving from one source to two groups. Mark where a shortage first appears.',
    scientist: 'Plan a comparison to study how light affects oak seedlings. What would you hold constant?',
    writer: 'Describe one poor acorn season through two animals’ eyes. Show how their choices affect each other.',
    designer: 'Draw a zoom from forest to leaf to cell. Add cues so readers can follow the change in scale.'
  }),
  'g7-ela': lesson('Weigh a claim', 'An objection can reveal whose day a new school start time might disrupt.', {
    explore: 'Give the strongest reason for a later bell and one concern. Whose schedule could settle the question?',
    college: 'Review a source on start times. Who was included, how were they asked and who might be missing?',
    business: 'Propose a new opening time for a school shop. Address a concern from someone who arrives early.',
    engineer: 'Plan a trial bus schedule. Which objection could you test by measuring arrival times?',
    scientist: 'Design a survey about the first bell. Explain why asking just one club might skew the result.',
    writer: 'Write a fair objection to your own opinion on the bell. Answer it without dismissing the concern.',
    designer: 'Sketch a poll about the first bell. Let students give a reason that your choices might miss.'
  }),
  'g7-social-studies': lesson('Trace trade', 'Following a route shows how a closed pass can interrupt the flow of goods and ideas.', {
    explore: 'Trace one good and one idea across the pass. Which can still travel if the route closes?',
    college: 'Compare both councils on one trade question. Include a local detail that helps explain a difference.',
    business: 'Map the supplies your shop needs from the other town. Name a backup if the pass closes.',
    engineer: 'Design a second route between towns. Compare its benefits and costs with keeping the first route open.',
    scientist: 'Predict which goods run short after a closure. What records from both towns would test your prediction?',
    writer: 'Write two dispatches about a closed pass, one from each town. Explain why the same event matters to both.',
    designer: 'Use arrows to map trade both ways. Show which goods and ideas might take a new route.'
  }),
  'g8-math': lesson('Read a slope', 'Slope tells us how much height a lift gains for each unit of horizontal travel.', {
    explore: 'Sketch two lifts with the same slope and different starting heights. How high is each after a 10 m run?',
    college: 'Explain why doubling both rise and run keeps the slope. Show a diagram and an equation.',
    business: 'Model a lift ticket with a starting fee and a cost per ride. Label both on a graph.',
    engineer: 'Sketch a straight lift rising 30 m over a 40 m horizontal run. Use a right triangle to find cable length.',
    scientist: 'Plot height against horizontal distance. Which pattern of points would challenge a constant slope?',
    writer: 'Explain why a lift that ends higher might still be less steep. Invent two routes as evidence.',
    designer: 'Label a lift profile with its rise, run and cable length. Use a common scale to show steepness.'
  }),
  'g8-science': lesson('Balance forces', 'Adding forces helps predict whether a moving cart will change speed or direction.', {
    explore: 'Draw a moving cart with balanced forces. Change just one arrow and predict how the motion changes.',
    college: 'Explain how a cart could move while its net force is zero. Draw and label the forces.',
    business: 'Use trial distances and times to estimate a delivery cart’s average speed. What delays did you include?',
    engineer: 'Sketch the forces on a cart rolling at steady speed. Show how to slow it by changing one force.',
    scientist: 'Predict what happens when two equal forces oppose each other. Test the model, then vary the push.',
    writer: 'Describe a moving cart with balanced forces in one precise sentence. Explain why motion can continue.',
    designer: 'Make a force diagram. Use arrow lengths and directions so a reader can predict the change in motion.'
  }),
  'g8-ela': lesson('Check the leap', 'A headline can quietly stretch one evening’s results into a claim about everyone.', {
    explore: 'Try two verbs in the headline. Which changes how the reader feels without changing the facts?',
    college: 'Narrow a claim to the group actually observed. Describe the evidence needed for a wider claim.',
    business: 'Turn one night of ticket sales into an accurate update. What do you still need to predict a full season?',
    engineer: 'Report a single test run. Remove any claim about conditions you have yet to test.',
    scientist: 'Find the group behind a headline. What new comparison would let you test a broader conclusion?',
    writer: 'Write a dramatic headline and a precise one. Keep the energy while fixing an unsupported leap.',
    designer: 'Lay out a front page. Make the limits of a report as easy to spot as its central number.'
  }),
  'g8-social-studies': lesson('Test a cause', 'A vote after a rule change raises a question about cause. Other events may have mattered too.', {
    explore: 'Draw a timeline of a rule change and an example. Add a second explanation worth investigating.',
    college: 'Pair a rule with an individual example. Explain what each can show about access to voting.',
    business: 'Mock up a sales chart after a shop changes hours. What else might explain a rise in sales?',
    engineer: 'Draw a system showing the roles of three branches. Trace a law through one possible review.',
    scientist: 'Plan a comparison to test why voting changed. Which other factor would you check first?',
    writer: 'Write a news lead about a rule change. Separate what happened next from what caused it.',
    designer: 'Draw a timeline with a symbol for an open question so readers can distinguish sequence from cause.'
  }),
  'g9-math': lesson('Model a limit', 'A steady flow adds the same volume each minute until the fountain overflows.', {
    explore: 'Graph a fountain filling from half full. Explain what the straight line gets wrong after overflow.',
    college: 'Solve for fill time two ways. Label the units of the initial amount, rate and solution.',
    business: 'Graph a starting stock and a steady sales rate. Where must your model stop or allow for a new delivery?',
    engineer: 'Calculate when to cut off a pump. Model a delayed switch and decide how much capacity to leave unused.',
    scientist: 'Predict three readings for a tank filling at a constant rate. What pattern would challenge your model?',
    writer: 'Explain to a park visitor why a correct equation can predict an impossible volume of water in a tank.',
    designer: 'Sketch a level gauge beside a graph. Mark the point at which the linear prediction loses meaning.'
  }),
  'g9-science': lesson('Trace carbon', 'Following one atom through a leaf helps distinguish a matter cycle from a transfer of energy.', {
    explore: 'Imagine a carbon atom entering a leaf. Trace one way it might later return to the air.',
    college: 'Connect one cell structure to its function in a leaf. Show how that function affects the carbon cycle.',
    business: 'A plant seller has one unusually tall seedling. Design a comparison before making a growth claim.',
    engineer: 'Draw the boundary of a model greenhouse. Label one energy input and one way carbon moves across it.',
    scientist: 'Design a light experiment with several plants per group. How will you show variation within each group?',
    writer: 'Narrate a carbon atom’s journey. Mark where energy changes form as carbon moves.',
    designer: 'Give carbon and energy different line styles in a leaf diagram. Explain what each arrow represents.'
  }),
  'g9-ela': lesson('Read patterns', 'Recurring images can support an interpretation that a single striking detail leaves uncertain.', {
    explore: 'Choose a repeated image. Offer two readings and find a detail that favors one.',
    college: 'State a thesis about the scene. Connect two quotations to it and address one awkward detail.',
    business: 'Draft a shop slogan using a light metaphor. Ask how two different customers might interpret it.',
    engineer: 'Use a metaphor to explain a design. Name one feature the comparison captures and one it misses.',
    scientist: 'Treat two interpretations as rival explanations. Which passage most clearly separates their predictions?',
    writer: 'Write a second scene using the same image with a new emotional meaning. Which detail shifts the tone?',
    designer: 'Sketch two covers with the same light motif. Use different details to suggest different readings.'
  }),
  'g9-social-studies': lesson('Shift a border', 'A pattern on a map may depend on the boundaries and color cutoffs chosen by its maker.', {
    explore: 'Change a map cutoff. Explain how the apparent cluster changes while the recorded values stay fixed.',
    college: 'Compare two maps of one region. What can you still claim after changing the boundaries?',
    business: 'Choose a mock store site using a density map. Change the legend and identify one missing demand measure.',
    engineer: 'Compare two boundaries for a transit study. How do they change estimated riders per square kilometer?',
    scientist: 'Propose two causes for a geographic cluster. Identify a second data layer that could help distinguish them.',
    writer: 'Write captions for two versions of the same map. Explain how a choice of cutoff can change the story.',
    designer: 'Make two legends for the same data. Explain which helps readers spot small differences and why.'
  }),
  'g10-math': lesson('Scale a shape', 'Enlarging a puppet changes its area faster than its side lengths. That matters for supplies.', {
    explore: 'Double a triangle’s sides. Find the new area ratio, predict the result for triple length and check it.',
    college: 'Prove two triangles similar using two proportional side pairs and equal included angles. Mark each assumption.',
    business: 'Estimate material costs for a banner scaled to 1.5 times each length. State your assumption about waste.',
    engineer: 'Scale up a triangular support. Identify the measurements needed to prove the new shape is similar.',
    scientist: 'Test three scale factors. Infer a rule for area, then justify it with the triangle area formula.',
    writer: 'Explain why doubling a puppet’s height and width can quadruple its material cost. Include an example.',
    designer: 'Resize a triangular logo for two posters. Mark the lengths that prove each version kept its proportions.'
  }),
  'g10-science': lesson('Count atoms', 'A balanced model lets us check where every atom went, even if a product left the container.', {
    explore: 'Track one element through a model reaction. What might make it look as if some of it vanished?',
    college: 'Use a particle sketch to explain why changing a coefficient differs from changing a subscript.',
    business: 'Draw a material budget for a model process. Include products that escape the container in the total.',
    engineer: 'Sketch the boundary of a model reactor. Label inputs and outputs and check the count for each element.',
    scientist: 'Compare open and closed measurement boundaries. Which mass readings could change, and why?',
    writer: 'Explain an apparent loss of mass in a lab story. Reveal the missing boundary detail in the final line.',
    designer: 'Illustrate a balanced reaction. Use both shapes and labels so readers can count atoms without color.'
  }),
  'g10-ela': lesson('Restore context', 'Restoring the words around a quotation can change what a reader thinks a witness meant.', {
    explore: 'Ask both waterfront witnesses the same question. Which differences make sense from their locations?',
    college: 'Compare two accounts on a single claim. Check how the surrounding sentences qualify each quotation.',
    business: 'Write a mock testimonial and a shortened version. Check whether the shorter quote preserves the meaning.',
    engineer: 'Use two accounts of rising water to frame a design problem. Mark one detail that needs measurement.',
    scientist: 'Compare how each witness tracks time. What record could help match the rising water to a clock time?',
    writer: 'Retell the same minute through both witnesses. Explain how purpose changes the details you keep.',
    designer: 'Lay out a quotation and its context. Give readers a clear way to compare both witnesses on one question.'
  }),
  'g10-social-studies': lesson('Compare causes', 'A change at a mill might look different in the owner’s accounts and a worker’s daily routine.', {
    explore: 'Build two explanations for a change at the mill. Which clue could help distinguish them?',
    college: 'Compare two records using one measure and time period. Explain how each author’s role affects your reading.',
    business: 'Assess a new machine using output and working conditions. What else would you check before recommending it?',
    engineer: 'Diagram a weaving process before and after a change. Mark who gains time and who takes on a new task.',
    scientist: 'Design a comparison to isolate a change in mill output. Identify another cause that could distort it.',
    writer: 'Write two accounts of a day at the mill. Base each on a different source and credit the evidence.',
    designer: 'Make a before-and-after chart for the mill. Hold the measure and time interval constant across both panels.'
  }),
  'g11-math': lesson('Bound a model', 'A formula can give two answers for the same height. The time window tells us which ones fit.', {
    explore: 'Sketch two times a comet reaches the same height. Which time fits a question about the way down?',
    college: 'Explain why a quadratic can have two valid roots but only one relevant time. Give a concrete example.',
    business: 'Model orders doubling each week. At what point does the forecast exceed your production limit?',
    engineer: 'Find the two crossings of a target height. Choose a valid time window for a sensor on the way up.',
    scientist: 'Compare a doubling rule with equal increases. Which observations would distinguish them most clearly?',
    writer: 'Draft a forecast based on doubling. Add a sentence that names the assumption most likely to fail.',
    designer: 'Color the usable part of a flight curve. Label both crossings and explain the limits of the display.'
  }),
  'g11-science': lesson('Budget energy', 'Tracking thermal transfer helps explain why a real cart may fall short of an ideal prediction.', {
    explore: 'Sketch an energy budget for a cart on a rough track. What changes if the surface becomes smoother?',
    college: 'Draw a force pair on two bodies. Explain how one body can accelerate even when the pair has equal sizes.',
    business: 'Compare two cart designs using a trial run. How might friction change the energy cost of repeated trips?',
    engineer: 'Estimate a cart’s final kinetic energy with and without thermal transfer. Propose a redesign to test.',
    scientist: 'Compare predicted and measured cart speeds. Design a follow-up that could distinguish two causes of a gap.',
    writer: 'Explain a cart’s unexpected slowdown to a younger reader. Track the energy after the cart stops.',
    designer: 'Draw two energy budgets on the same scale. Label where energy went in each cart run.'
  }),
  'g11-ela': lesson('Connect sources', 'Star counts and a survey of residents can show how people see the same streetlights differently.', {
    explore: 'Choose a question about streetlights. Find two sources that answer different parts of it.',
    college: 'Write a brief that combines two sources. Credit each finding and mark your own inference.',
    business: 'Pitch a lighting service. Cite a measured need and a resident concern that would shape your offer.',
    engineer: 'Write a lighting requirement using one measurement and one resident account. Describe a test.',
    scientist: 'Turn a resident concern into a measurable question. Explain which night observations would address it.',
    writer: 'Connect two sources in one paragraph. Give credit and explain a difference that changes your conclusion.',
    designer: 'Plan a graphic beside a resident quotation. Add source labels and a headline supported by both.'
  }),
  'g11-social-studies': lesson('Trace a report', 'Several reports can repeat one witness. Their origins affect the case you can make.', {
    explore: 'Trace two streetcar reports back to their sources. Which detail has independent support?',
    college: 'Defend one historical claim with two records. Distinguish what they establish from what remains uncertain.',
    business: 'Assess a proposed streetcar stop for a shop. Which records suggest foot traffic, and what is still missing?',
    engineer: 'Use two records to identify a transport problem. What would you measure before changing the line?',
    scientist: 'Draw a source tree. Count independent observations and explain why that count might differ from report count.',
    writer: 'Report on the streetcar line using two records. Make one careful claim and name a remaining uncertainty.',
    designer: 'Map the origins of three reports. Use a shared symbol when accounts depend on the same witness.'
  }),
  'g12-math': lesson('Check a sample', 'How people enter a study and how groups are formed affect which conclusions the study can support.', {
    explore: 'Change one extreme score in the listening study. Explain how much the group average moves and why.',
    college: 'Distinguish random assignment from representative sampling. What can each support in the listening study?',
    business: 'Plan a mock comparison of two offers. Explain how to assign groups fairly and whose choices it represents.',
    engineer: 'Design a comparison of two prototypes. Keep the measurement consistent and explain how you assign testers.',
    scientist: 'Audit the study for selection and measurement bias. Propose a repeat that addresses one limitation.',
    writer: 'Write a headline for the listening study. Name the group tested and avoid a claim the sample cannot support.',
    designer: 'Display individual scores alongside the mean. Annotate how one unusual result affects the summary.'
  }),
  'g12-science': lesson('Set a horizon', 'Two plans can trade places when you count different effects or compare a longer period.', {
    explore: 'Compare two town plans over short and long periods. Which assumptions matter most to your choice?',
    college: 'Write a recommendation with a time horizon, a system boundary and evidence that would change your mind.',
    business: 'Compare two mock business plans over one and ten years. Include an environmental cost and an uncertainty.',
    engineer: 'Evaluate two designs over their useful lives. Include an effect outside the original system boundary.',
    scientist: 'Separate a weather observation from a climate claim. Specify the records needed to test a long-term trend.',
    writer: 'Draft a town briefing. Explain a long-term trend, one uncertainty and a decision that still needs making.',
    designer: 'Make a comparison graphic for two time horizons. Show where uncertainty could change the preferred plan.'
  }),
  'g12-ela': lesson('Use feedback', 'A trial with readers can reveal exactly where a sign fails and what the next version should test.', {
    explore: 'Revise one trail sign after a trial. What would count as evidence that the change helped?',
    college: 'Turn a project into a portfolio note. Explain the audience, feedback, revision and limit of the test.',
    business: 'Pitch a wayfinding service with a concrete offer. State what the trial supports and what still needs testing.',
    engineer: 'Translate user feedback into a design requirement. Specify a measurable test for the revised prototype.',
    scientist: 'Design a comparison of old and new signs. Define success and one reason to be cautious about generalizing.',
    writer: 'Pitch the same project to a trail user and a council. Adjust the opening and request for each audience.',
    designer: 'Sketch the next sign and annotate the change. Plan a second trial with a clear measure of success.'
  }),
  'g12-social-studies': lesson('Weigh tradeoffs', 'A public budget makes each choice visible. A review lets affected people question the results.', {
    explore: 'Reallocate part of the market budget. Name a gain, a cost and someone whose view might change your choice.',
    college: 'Draft a proposal for the decision maker. Identify who is affected and when the public could review results.',
    business: 'Plan a market stall on a fixed budget. Justify one tradeoff and set a benchmark for continuing the trial.',
    engineer: 'Prioritize two market improvements under a spending limit. Explain how you would check the impact after use.',
    scientist: 'Choose a market outcome to measure. Define a baseline, a review date and a possible competing explanation.',
    writer: 'Write a public notice explaining a budget choice. Include a concern and how residents can respond.',
    designer: 'Sketch a public budget display. Let readers see what a new priority would displace and when to give feedback.'
  }),
}
