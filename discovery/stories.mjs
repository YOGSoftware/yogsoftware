// The printed passages and mock records below are original classroom examples.
// All template fragments come from this module. No student input is collected.
export const stories = {};
const book = (id, title, intro, ...steps) => { stories[id] = {title, intro, steps}; };
const step = (title, task, mount, question, choices, hint, idea) =>
  ({title, task, mount, question, choices, hint, idea});

function desk(host, html) {
  host.innerHTML = '<div class="story-desk">' + html + '</div>';
  return host.firstElementChild;
}
const sheet = (label, text) => '<div class="story-sheet"><small>' + label + '</small><div class="story-text">' + text + '</div></div>';
const button = (label, tile = false) =>
  '<button type="button" aria-pressed="false" class="' + (tile ? 'story-tile' : '') + '">' + label + '</button>';
const note = text => '<div class="story-note story-feedback" role="status">' + text + '</div>';

// Select a point of view, a map layer, or a new ending and see what changes.
function lens(label, views, picture = null) {
  return host => {
    const root = desk(host, '<div class="story-strip">' + views.map(([name]) => button(name)).join('') +
      '</div><div aria-live="polite"></div><div class="story-note"></div>');
    const keys = root.querySelectorAll('button');
    function select(index) {
      keys.forEach((key, i) => key.setAttribute('aria-pressed', String(i === index)));
      root.children[1].innerHTML = sheet(label, (picture ? picture(index) : '') + views[index][1]);
      root.children[2].innerHTML = views[index][2];
    }
    keys.forEach((key, i) => { key.onclick = () => select(i); });
    select(0);
  };
}

function edit(label, frame, options, picture) {
  return lens(label, options.map(([word, tip]) => [word, frame.replace('~', '<mark>' + word + '</mark>'), tip]), picture);
}

// Pin a passage's clues. Each selection gives a specific reason to keep or reconsider it.
function hunt(text, cards, end) {
  return host => {
    const root = desk(host, sheet('Find the clues', text) +
      '<div class="story-roll">' + cards.map(([clue]) => button(clue)).join('') + '</div>' +
      note('Tap a clue to test it. Tap it again to put it back.'));
    const pinned = new Set();
    const total = cards.filter(([, keep]) => keep).length;
    root.querySelectorAll('button').forEach((key, i) => {
      key.onclick = () => {
        const [clue, keep, why] = cards[i];
        if (pinned.has(i)) pinned.delete(i);
        else pinned.add(i);
        const active = pinned.has(i);
        key.setAttribute('aria-pressed', String(active));
        key.textContent = (active ? '✓ ' : '') + clue;
        const complete = pinned.size === total && [...pinned].every(n => cards[n][1]);
        const extra = [...pinned].some(n => !cards[n][1]);
        if (complete) root.lastElementChild.textContent = end;
        else if (active && !keep) root.lastElementChild.textContent = why + ' Tap again to put this clue back.';
        else if (extra) root.lastElementChild.textContent = 'One selected clue does not fit. Tap it again to put it back.';
        else root.lastElementChild.textContent = active ? why : 'Set aside. Which clues belong together?';
      };
    });
  };
}

// Add and remove sentence strips in any order, including with a keyboard.
function arrange(label, pieces, end) {
  return host => {
    const order = pieces.length === 2 ? [1,0] : [1,2,0];
    const root = desk(host, sheet(label, '<div class="story-sequence" aria-live="polite"></div>') +
      '<div class="story-strip">' + order.map(i => button(pieces[i], true)).join('') + '</div>' +
      '<div class="story-note"></div>');
    const line = root.querySelector('.story-sequence');
    const keys = root.querySelectorAll('button');
    const chosen = [];
    function render() {
      keys.forEach((key, i) => key.setAttribute('aria-pressed', String(chosen.includes(order[i]))));
      line.innerHTML = pieces.map((_, i) => '<div><b>' + (i+1) + '</b>' + (pieces[chosen[i]] ?? '···') + '</div>').join('');
      const mismatch = chosen.findIndex((value, i) => value !== i);
      root.lastElementChild.textContent = chosen.length < pieces.length
        ? 'Tap to add a piece. Tap again to take it out.'
        : mismatch === -1 ? end
          : 'Read it back. Try “' + pieces[mismatch] + '” in spot ' + (mismatch + 1) + '. Tap a piece to take it out.';
    }
    keys.forEach((key, i) => {
      key.onclick = () => {
        const at = chosen.indexOf(order[i]);
        if (at === -1) chosen.push(order[i]);
        else chosen.splice(at, 1);
        render();
      };
    });
    render();
  };
}

// A finite resource can move between two competing plans.
function share(label, n, a, b, describe) {
  return host => {
    const root = desk(host, sheet(label, '<div class="story-bar" aria-hidden="true"></div><div class="story-answer"></div>') +
      '<label class="story-field">' + a + '<input type="range" min="0" max="' + n +
      '" value="' + Math.floor(n/2) + '"><output></output></label>' + note(''));
    const range = root.querySelector('input');
    function draw() {
      const k = +range.value;
      root.querySelector('output').textContent = k + ' / ' + n;
      root.querySelector('.story-bar').innerHTML = '<i data-first></i>'.repeat(k) + '<i></i>'.repeat(n-k);
      const text = k + ' ' + a + '  ·  ' + (n-k) + ' ' + b;
      root.querySelector('.story-answer').textContent = text;
      range.setAttribute('aria-valuetext', text);
      root.lastElementChild.textContent = describe(k);
    }
    range.oninput = draw;
    draw();
  };
}

const picture = (alt, body) => '<svg viewBox="0 0 300 116" role="img" aria-label="' + alt +
  '" class="story-picture" stroke="#543721" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
const at = (x, y, content) => '<g transform="translate(' + x + ' ' + y + ')">' + content + '</g>';
const tree = '<path d="M-3 0v-23h6V0Z" fill="#c98c53"/><path d="M0-46q-21 13-13 23-10 18 13 13 22 6 12-13 8-11-12-23Z" fill="#77a785"/><path d="M0-7v-23m0 13 7-7M0-20l-6-5"/>';
const house = '<path d="M-20 0h40v-29h-40Z" fill="#f6d493"/><path d="M-25-28 0-48l25 20Z" fill="#cd7042"/><path d="M-5 0v-16H5V0" fill="#a16643"/><path d="M-16-20h6v8h-6zm26 0h6v8h-6z" fill="#fff8cf"/>';
const hills = '<path d="M5 67Q72 4 139 53T295 45v64H5Z" fill="#d9e4bc"/><path d="M5 91Q72 64 137 86t158-17v40H5Z" fill="#aac596"/>';
const river = '<path d="M136 48c66 26-46 30-12 61h47c-63-27 52-34-35-61Z" fill="#82c6c8"/><path d="M138 86l-7 5m21-21-4 6" stroke="white"/>';
const flag = '<path d="M0 0v-44" stroke-width="2"/><path d="M0-44h26l-8 8 8 8H0Z" fill="#ec9254"/>';
const sun = '<circle r="14" fill="#f3c553"/><path d="M-20 0h-6M20 0h6M0 20v6M0-20v-6M14 14l4 4M-14 14l-4 4M-14-14l-4-4M14-14l4-4"/>';
const snail = '<path d="M-39 0Q-24-20 9-10L16-27Q27-33 30-22L26-7Q24 3 10 3Z" fill="#e8b574"/><circle cx="-8" cy="-18" r="20" fill="#c87951"/><path d="M-21-4C-33-35 10-42 6-17 3-1-19-8-13-21Q-9-26-6-19M19-28l-2-11m10 10 6-10M21-15q3 4 7 1"/><circle cx="17" cy="-39" r="2" fill="#543721"/><circle cx="33" cy="-39" r="2" fill="#543721"/>';
const kite = '<path d="M0-28 24-7 0 30-24-7Z" fill="#ed925a"/><path d="M0-28V30L24-7H-24Z" fill="#f3ca69"/><path d="M0 30Q-2 55-62 49"/><path d="M-27 44l14 10V41l-14 15Z" fill="#e07c4e"/>';
const birds = '<path d="M0 0q8-3 14 6 8-11 15-7m-8 14q5-2 10 4 7-8 12-6"/>';

function jo(i) {
  const seated = '<path d="M16-7l-21 29m36-31 29 25" stroke-width="5"/><path d="M-13 0h82L52 15H3Z" fill="#d76944"/>';
  const running = '<path d="M17 0 7 14l-18-3m42-11 11 8 11 15" stroke-width="7"/>';
  const hopping = '<path d="M17 0V15l9 1m4-16v13l-6 1" stroke-width="7"/>';
  return picture(['Jo rows a red boat.','Jo runs along the shore.','Jo hops into the air.'][i],
    hills + at(215,23,birds) + at(58,77,tree) +
    '<path d="M6 91q27-10 57 0t58 0 58 0 58 0 58 0v18H6Z" fill="#80bec8"/>' +
    at(125, [77,55,41][i],
      '<path d="M12 3Q12-24 24-22T36 3Z" fill="#edbb55"/><circle cx="24" cy="-28" r="10" fill="#bf8056"/>' +
      '<path d="M12-31q12-22 24 0h5m-18 4h1m6 0h1" fill="#db7047" stroke-width="2"/>' +
      '<path d="M16-13 7-6m23-7 12 6" stroke-width="5"/>' +
      [seated,running,hopping][i]) +
    (i === 2 ? '<path d="M138 68v9m12-11v12m12-10v9"/>' : ''));
}

function campsite(i) {
  const paw = '<path d="M-7 5Q-6 0 0 0T8 5Q8 9 0 8T-7 5Z" fill="#66472d"/>' +
    '<circle cx="-7" cy="-3" r="2" fill="#66472d"/><circle cx="0" cy="-6" r="2" fill="#66472d"/><circle cx="7" cy="-3" r="2" fill="#66472d"/>';
  return picture(['Broken twigs near a tent','Four paw prints crossing the campsite','A small bell near the tent'][i],
    hills + at(248,71,tree) + at(272,94,tree) +
    '<path d="M19 82 62 17h52l35 65Z" fill="#eeb854"/><path d="M19 82 62 17l42 65Z" fill="#ee9a60"/>' +
    '<path d="M46 82l16-38 15 38Z" fill="#41332c"/>' +
    ['<path d="M136 94l29-17-5 10m19-16 18-19m-6 6h10" stroke-width="3"/>',
      at(143,99,paw) + at(162,79,paw) + at(191,72,paw) + at(208,50,paw),
      '<circle cx="183" cy="81" r="6" fill="#e4a03f"/><circle cx="183" cy="40" r="4" fill="#e4a03f"/><path d="M161 80q9-6 9-19c0-24 26-24 26 0q0 13 9 19Z" fill="#f6cb58"/><path d="M155 49l-9-6m10 17h-12m65-11 10-6m-9 17h12"/>'
    ][i]);
}

function concert(i) {
  const note = '<path d="M0 0v-25l18-4v25" stroke-width="3"/><ellipse cx="-5" cy="1" rx="6" ry="4" fill="#654936"/><ellipse cx="13" cy="-3" rx="6" ry="4" fill="#654936"/>';
  return picture(i ? 'Music notes above the drum' : 'Drumsticks poised over a drum',
    '<path d="M99 58v35c0 21 102 21 102 0V58Z" fill="#cc6847"/><path d="M100 88l13-21 18 34 18-31 18 31 17-34 17 22" stroke="#fad891" stroke-width="4"/>' +
    '<ellipse cx="150" cy="58" rx="51" ry="15" fill="#eed099"/><ellipse cx="150" cy="57" rx="46" ry="11" fill="#fff5da"/>' +
    '<path d="M81 11l55 43m82-43-55 43" stroke-width="5"/>' +
    (i ? at(52,70,note) + at(149,39,note) + at(245,77,note) : '<path d="M102 37 92 29m116 5 10-8"/>'));
}

// Kindergarten to grade 2
book('g0-ela', 'Sunny the snail', 'Help a tiny snail find a patch of shade.',
  step('A stretchy sound', 'Say each word slowly with a helper. Stretch the first sound in sun.',
    lens('Say it together', [
      ['sun','<mark>s</mark>un','Start with a long sss.'],
      ['snail','<mark>s</mark>nail','Slide from sss into n.'],
      ['tree','<mark>t</mark>ree','Try a quick t sound.']
    ], i => picture('A snail in the sun by a tree', hills + at(65,33,sun) + at(148,91,snail) + at(231,78,tree) +
      ['<circle cx="65" cy="33" r="31"/>','<ellipse cx="148" cy="72" rx="45" ry="32"/>','<ellipse cx="231" cy="55" rx="27" ry="31"/>'][i])),
    'Which word starts like sun?', ['snail','tree','hat'],
    'Say sss. Which other word starts with that sound?', 'The letter s can stand for the sound at the start of sun and snail.'),
  step('First, then', 'Sunny crawls to a tree. Then Sunny naps. Put the story in order.',
    arrange('Sunny’s day', ['Crawl to the tree.', 'Take a nap.'], 'Sunny made it to the shade!'),
    'What did Sunny do first?', ['Crawled to a tree','Took a nap','Ate a leaf'],
    'What did Sunny do to get to the shade?', 'We can tell a story again by saying what happened first and what came next.'),
  step('Ask Sunny', 'Ask Sunny a question and read the reply together.',
    lens('Sunny says', [
      ['Who are you?', '“I am Sunny the snail.”', 'Who asks about someone.'],
      ['Where did you nap?', '“I slept under a tree.”', 'Where asks about a place.'],
      ['Why did you stop?', '“I was hot!”', 'Why asks for a reason.']
    ], () => picture('Sunny resting in the shade', hills + at(55,35,sun) + at(201,80,tree) + at(148,98,snail))),
    'You want to know the place. What can you ask?', ['Where did you nap?','Who are you?','Why did you stop?'],
    'Try asking about the tree.', 'Asking where helps us learn about a place in a story.'));

book('g0-social-studies', 'Paint our town', 'Make room for everyone at the art table.',
  step('A painting team', 'Visit each painter. See what they add to one big picture.',
    lens('Our mural', [
      ['Pip', '“I painted the sun.”', 'Pip brings the sky to life.'],
      ['Mia', '“I added a house.”', 'Mia adds a home in the hills.'],
      ['Bo', '“I added the trees.”', 'Three painters made one picture.']
    ], i => picture('A landscape grows as each painter takes a turn', hills + at(58,33,sun) +
      (i > 0 ? at(146,79,house) : '') + (i > 1 ? at(227,69,tree) + at(253,90,tree) : ''))),
    'What makes this group a team?', ['They paint together.','They all have the same name.','They all paint trees.'],
    'Look at the picture they share.', 'People who do something together can form a community.'),
  step('One big brush', 'Move the slider. Give Pip and Bo one turn each.',
    share('Two turns', 2, 'for Pip', 'for Bo', n => n === 1 ? 'Both get a turn!' : (n ? 'Bo' : 'Pip') + ' is still waiting.'),
    'What helps both friends paint?', ['Take turns.','Hide the brush.','Keep both turns.'],
    'Look for one circle and one square.', 'Taking turns can give everyone a chance to use a shared tool.'),
  step('What do you need?', 'Listen to each painter with a helper. Act out how you could help.',
    lens('At the art table', [
      ['Mia', '“The blue paint is too far away.”', 'Could you move the pot closer?'],
      ['Bo', '“My brush is dry.”', 'Could you bring a cup of water?'],
      ['Pip', '“I need a quiet spot.”', 'Could you make room at a quiet table?']
    ]),
    'Mia cannot reach the blue paint. What would help?', ['Pass the blue paint.','Bring a drum.','Move the paint away.'],
    'What did Mia ask for?', 'Listening helps us find out what each friend needs.'));

book('g1-ela', 'A pocket boat', 'Follow a little red boat on its first trip.',
  step('Read along', 'Tap each word. Read the new sentence aloud and act it out.',
    edit('Make a sentence', 'Jo can ~.', [
      ['row','Say rrr, then oh. Move your arms like two oars.'],
      ['run','Say rrr, then un. Run your fingers along the table.'],
      ['hop','Say h, then op. Make two fingers jump.']
    ], jo),
    'Which word tells Jo to move a boat with oars?', ['row','run','hop'],
    'Say the word that rhymes with go.', 'Reading the sounds together helps us recognize a word and imagine the action.'),
  step('Build a sentence', 'Give the boat something to do. Put the capital first and the period last.',
    arrange('A complete idea', ['The red boat', 'floats', 'away.'], 'The boat is on its way. We know what it does.'),
    'Which line tells a whole idea?', ['The red boat floats away.','The red boat','Away.'],
    'Find the line that names the boat and tells what it does.', 'A sentence can name a thing and tell what it does.'),
  step('Story clues', 'Find the two clues that tell who went and where.',
    hunt('Jo took a red boat to the pond.', [
      ['Jo', true, 'Jo is the person. Now look for a place.'],
      ['a red boat', false, 'This tells what Jo took. Can you find the place instead?'],
      ['the pond', true, 'The pond is the place. Who went there?']
    ], 'Jo went to the pond. You found the person and the place.'),
    'Where did Jo take the boat?', ['To the pond','To a shop','To a bus'],
    'Find the words after “to.”', 'Who asks about a person. Where asks about a place.'));

const picnic = i => picture('The park is on the left, the lake is in the middle and the home is on the right.',
  hills + at(48,76,tree) + '<ellipse cx="149" cy="76" rx="42" ry="19" fill="#79b8c4"/>' +
  '<path d="M129 72q8 6 16 0t16 0m-14 9q8 6 16 0"/>' + at(247,82,house) + at([59,154,261][i],49,flag));
book('g1-social-studies', 'The picnic map', 'Pack a picnic and follow the flags to the park.',
  step('A tiny town', 'Move the flag to each place. Trace the trip from home to the park.',
    lens('Follow the flag', [
      ['Park', 'The flag is by the tree.', 'The park is on the left.'],
      ['Lake', 'The flag is by the water.', 'The lake sits in the middle.'],
      ['Home', 'The flag is by the house.', 'Home is on the right.']
    ], picnic),
    'What is between the park and home?', ['The lake','A train','A shop'],
    'Look at the middle of the map.', 'A little picture on a map can stand for a real place.'),
  step('Make a map key', 'Try each sign. Use the key to say what it means.',
    lens('Map key', [
      ['Tree', 'Tree <mark>means park</mark>.', 'Find a shady place to play.'],
      ['Waves', 'Waves <mark>mean lake</mark>.', 'Find a place to watch ducks.'],
      ['Roof', 'Roof <mark>means home</mark>.', 'Find the way back.']
    ], picnic),
    'What sign helps you find the park?', ['A tree','Waves','A roof'],
    'Check the key for a shady place.', 'A map key explains what each sign means.'),
  step('Picnic time', 'Share four blocks of time between play and lunch. Leave time to eat.',
    share('Four blocks of time', 4, 'for play', 'for lunch', k => k === 4 ? 'All play! When can we eat?' :
      k === 0 ? 'Lunch takes the whole trip. Want time to play too?' : 'We have time for both. Try one more block of play.'),
    'What happens if we use all four blocks to play?', ['No time is left for lunch.','We have four blocks for lunch.','We make more time.'],
    'Move the slider all the way to play.', 'Time is limited. More time for one activity leaves less for another.'));

book('g2-ela', 'The runaway kite', 'Tell the story of a windy afternoon.',
  step('A tiny adventure', 'A gust pulls a kite loose and it lands in a tree. Put the events in order.',
    arrange('A windy day', ['Nia makes a kite.', 'A gust pulls it free.', 'It lands in a tree.'], 'From the worktable to the treetop in three steps!'),
    'Which event belongs in the middle?', ['A gust pulls it free.','Nia makes a kite.','It lands in a tree.'],
    'Think about what happened just before it landed.', 'A retelling keeps the key events in an order that makes sense.'),
  step('A reason to fly', 'Change the ending after because. Which one explains what made the kite move?',
    edit('Cause and result', 'The kite flew away because ~.', [
      ['it was red','Color tells us what the kite looked like.'],
      ['a gust pulled it loose','The gust gave the kite a push.'],
      ['Nia liked kites','This tells us how Nia felt.']
    ]),
    'What caused the kite to fly away?', ['A gust of wind','Its bright color','Nia’s smile'],
    'Which detail explains how the kite got loose?', 'Because can link a result to the event that caused it.'),
  step('Paint with words', 'Try each word and make the sound you imagine.',
    lens('High in the branches', [
      ['was', 'The kite <mark>was</mark> in the tree.', 'We know its place.'],
      ['fluttered', 'The kite <mark>fluttered</mark> in the tree.', 'Can you feel the tiny, quick movements?'],
      ['snapped', 'The kite <mark>snapped</mark> in the tree.', 'Can you hear the sharp sound?']
    ], i => picture('An orange kite above a tree', hills + at(74,88,tree) + at(206,57,kite) +
      (i === 1 ? '<path d="M160 47h14m-23 8h21m-9 9h14"/>' : i === 2 ? '<path d="M236 38l14-9m-9 20h20m-24 10 14 10"/>' : ''))),
    'Which word suggests quick, light movement?', ['fluttered','was','stayed'],
    'Imagine a butterfly moving its wings.', 'A precise verb can help a reader see movement or hear a sound.'));

book('g2-social-studies', 'The orchard album', 'Open a make-believe town album and plan the next garden.',
  step('Then and now', 'Flip between two drawings of the same hill. Look for a change.',
    lens('Hilltown album', [
      ['1980', 'A house stands on an open hill.', 'Look to the right of the house.'],
      ['Today', 'The house stands beside an orchard.', 'What grew on that open hill?']
    ], i => picture(i ? 'House and three trees' : 'House and an open field', hills + at(65,79,house) + at(120,26,birds) +
      (i ? at(180,77,tree) + at(224,66,tree) + at(259,98,tree) : ''))),
    'What is new in the second drawing?', ['Trees','The house','The hill'],
    'Compare the right side of each page.', 'Dated pictures can help us spot a change in a place.'),
  step('Growing a timeline', 'Put the orchard notes in order from earliest to latest.',
    arrange('Hilltown notes', ['1981 · We dug holes.', '1982 · We planted trees.', '1988 · We picked apples.'], 'Now trace the years from digging to picking.'),
    'What happened after digging but before picking?', ['Planting trees','Picking apples','Digging holes'],
    'Find the year between 1981 and 1988.', 'A timeline uses dates to put events in order.'),
  step('Four garden beds', 'Plan four beds. Try to grow flowers for bees and food for neighbors.',
    share('The community garden', 4, 'for flowers', 'for beans', k => k === 0 ? 'All beans. Can you save room for flowers?' :
      k === 4 ? 'A sea of flowers. Can you save room for beans?' : 'Both crops fit. What would you ask your neighbors to grow?'),
    'If three beds have flowers, how many can have beans?', ['One','Two','Four'],
    'Count the squares after you set flowers to three.', 'Communities make choices about how to use shared space.'));

// Grades 3 to 5
book('g3-ela', 'Builders with beaks', 'Give a field guide about nests a title that fits.',
  step('Find the big idea', 'Try three titles. Choose one that fits both details.',
    lens('Field guide', ['Mud', 'Birds build in many ways', 'Bird songs'].map((title, i) => [title,
      '<mark>' + title + '</mark><div>Some birds weave grass into a cup. Others stack little balls of mud against a wall.</div>',
      ['Which bird does this leave out?', 'Both details show different ways to build.', 'Can you find a detail about singing?'][i]]),
      () => picture('Birds above a nest of twigs', at(42,26,birds) + at(209,11,birds) +
        '<path d="M88 57q7 50 63 48t63-48Z" fill="#d69454"/><ellipse cx="151" cy="57" rx="63" ry="14" fill="#9d663d"/>' +
        [128,151,174].map(x => '<ellipse cx="' + x + '" cy="51" rx="11" ry="16" fill="#bde3cd"/>').join('') +
        '<path d="M78 62q96 37 143-3M84 76q69 23 132-4M99 89q61 20 109-4M84 52l45 36m54 3 35-40" stroke-width="3"/>')),
    'Which title covers both kinds of nest?', ['Birds build in many ways','Mud','Bird songs'],
    'Weaving and stacking are both ways to build.', 'A main idea brings related details together.'),
  step('Pin two details', 'Keep two details that show how a bird makes a nest.',
    hunt('A weaver bird is a busy builder.', [
      ['It loops grass around a twig.', true, 'This shows how it starts building.'],
      ['It calls to a neighbor.', false, 'This tells us about a sound. Look for building actions.'],
      ['It ties strips into knots.', true, 'This shows how it holds the nest together.']
    ], 'Loops and knots are evidence of building.'),
    'What best supports calling the bird a builder?', ['It ties strips into knots.','It sings loudly.','It has a neighbor.'],
    'What does the bird do with its materials?', 'Text evidence supports an answer when it connects directly to the idea.'),
  step('Take apart a word', 'Add a beginning to build. Watch the meaning change.',
    lens('After the wind', [
      ['build', 'The birds <mark>build</mark> a nest.', 'They make a nest.'],
      ['re + build', 'After a storm, they <mark>re</mark>build the nest.', 'They make it again.'],
      ['pre + build', 'We <mark>pre</mark>build a birdhouse before the visit.', 'We make it ahead of time.']
    ]),
    'A bird must rebuild. What does re- tell you?', ['Build again','Build ahead of time','Stop building'],
    'The first nest blew away. What happens next?', 'The prefix re- can mean again. The rest of the sentence helps check the meaning.'));

const crossing = i => picture(['A flag on the west bank','A flag on the east bank','A bridge links both banks'][i],
  hills + river + at(47,82,house) + at(243,77,tree) + at(270,91,tree) +
  (i === 2 ? '<path d="M92 78h91v12H92Z" fill="#e8b46c"/><path d="M102 78v12m12 0V78m12 0v12m12 0V78m12 0v12m12 0V78m12 0v12"/>' :
    at(i ? 196 : 88,87,flag)));

book('g3-social-studies', 'A river between us', 'Help two neighborhoods decide where to spend their town fund.',
  step('One river, two banks', 'Visit both banks. Add a bridge and trace the new walk.',
    lens('Brook Bend', [
      ['West bank', 'Homes stand on this bank.', 'Find the water between home and the orchard.'],
      ['East bank', 'The orchard grows across the river.', 'How could neighbors get the apples home?'],
      ['Add a bridge', 'A footpath now joins the banks.', 'Trace the route from the house to the orchard.']
    ], crossing),
    'Which feature makes a bridge useful here?', ['The river divides the town.','The apples are ripe.','The house has a roof.'],
    'What do you cross on the way to the orchard?', 'Land and water features can shape how people travel.'),
  step('One town fund', 'Try both projects. Each costs the whole fund.',
    lens('Choose one project', [
      ['Build the bridge', 'People walk to the orchard. The park must wait.', 'What would the park have offered?'],
      ['Build the park', 'People gain a place to play. The bridge must wait.', 'What would the bridge have offered?']
    ]),
    'If the town chooses the park, what is the opportunity cost?', ['The crossing the bridge would provide','Using the new park','Growing more apples'],
    'Which other project could the town have built?', 'An opportunity cost is the benefit of the next best choice you give up.'),
  step('Ask the neighborhood', 'Choose two ways to find out how many people would use the crossing.',
    hunt('The town needs evidence before the vote.', [
      ['Ask families about their trips across the river.', true, 'Families can describe trips they hope to make.'],
      ['Collect everyone’s favorite color.', false, 'Colors help with paint choices. Look for travel clues.'],
      ['Count crossings on the old ferry for a week.', true, 'This gives a count of current travelers.']
    ], 'Pair the travel counts with what families say they need.'),
    'What is a useful question for the town meeting?', ['How often would you use the bridge?','Why does everyone agree with me?','Who likes blue?'],
    'Ask about a trip and leave room for different answers.', 'A clear question and relevant evidence help neighbors make a decision together.'));

book('g4-ela', 'Tracks at midnight', 'Use a camper’s notes to solve a small mystery.',
  step('Read between the lines', 'Lift each flap of the field journal and guess who visited the tent.',
    lens('Midnight field journal', [
      ['Sound', 'Twigs snapped beside the tent.', 'Something might have moved outside. What else could snap a twig?'],
      ['Tracks', 'Four little paw prints crossed the mud.', 'Would a person in boots leave those prints?'],
      ['Clue', 'A tiny bell jingled. Our cat wears a bell.', 'Think of an animal that fits all three clues.']
    ], campsite),
    'What is a reasonable guess about the visitor?', ['It may have been our cat.','It was certainly a horse.','Nobody came near the tent.'],
    'Connect the paw prints to the jingling bell.', 'An inference combines clues with what we know and leaves room for another explanation.'),
  step('Choose a structure', 'Rearrange the notes by time, cause or comparison.',
    lens('The same campsite', [
      ['Time', '<mark>First</mark> it rained. <mark>Later</mark> we found fresh tracks.', 'The order tells when things happened.'],
      ['Cause', '<mark>Because</mark> rain softened the ground, each paw left a print.', 'One event explains another.'],
      ['Comparison', 'The mud held tracks, <mark>while</mark> the hard rock held none.', 'Two surfaces are compared.']
    ]),
    'Which structure explains why the tracks showed up?', ['Cause and effect','Time order','Comparison'],
    'Find the sentence that uses because.', 'A writer can organize details to show timing, a cause or a comparison.'),
  step('Clue or guess?', 'Pin only the two details the writer saw or heard.',
    hunt('I heard a bell. I saw paw prints. Our cat must have wanted my sandwich.', [
      ['A bell rang.', true, 'The writer heard this.'],
      ['The cat wanted a sandwich.', false, 'Can the writer see what the cat wanted?'],
      ['There were paw prints.', true, 'The writer saw these.']
    ], 'A sound and a sight are direct evidence. The cat’s plan is a guess.'),
    'Which sentence adds an inference?', ['The cat was hungry.','I heard a bell.','I saw paw prints.'],
    'What would require guessing about the cat?', 'We can separate what a writer observed from what the writer thinks it means.'));

const regionMap = active => picture('Three places in a row, two map units apart. Shading groups places together.',
  ['Bay','Hill','Port'].map((name, i) => at(i*96+4,15,
    '<rect width="96" height="56" rx="3" fill="' + (active.includes(i) ? '#c1d8b0' : '#f7e0b4') + '"/>' +
    '<text x="48" y="36" text-anchor="middle" stroke="none" fill="#3e2e1d" font-family="Georgia" font-size="21">' + name + '</text>')).join('') +
  '<path d="M52 80v9m48-9v9m48-9v9m48-9v9m48-9v9M52 85h192"/><path d="M52 95v5h48v-5" stroke-width="3"/>');

book('g4-social-studies', 'The atlas workshop', 'Make two different maps of the same tiny coast.',
  step('Use a scale', 'Trace the line from Bay to Hill, then all the way to Port. Count the gaps.',
    lens('One gap represents 5 km', [
      ['Bay to Hill', 'Two gaps along the ruler.', '5 km + 5 km = 10 km'],
      ['Bay to Port', 'Four gaps along the ruler.', '4 × 5 km = 20 km']
    ], i => regionMap(i ? [0,1,2] : [0,1])),
    'Bay and Port are four gaps apart. How far is that?', ['20 km','4 km','5 km'],
    'Each gap stands for five kilometers.', 'A scale connects distance on a map to distance on the ground.'),
  step('Regroup the coast', 'Switch the map rule. Track which places are grouped with Bay.',
    lens('Green shows the selected region', [
      ['Rainfall', 'Bay and Hill get heavy rain. Port is drier.', 'Group the places by rainfall.'],
      ['Ferry service', 'Bay and Port have ferry stops. Hill has a bus stop.', 'Group the places by how people travel.']
    ], i => regionMap(i ? [0,2] : [0,1])),
    'Why do Bay’s partners change?', ['The grouping rule changes.','Hill moves to the sea.','Port disappears.'],
    'Compare the purpose of each map.', 'The same place can belong to different regions depending on the question.'),
  step('Who drew the map?', 'Turn over the map to uncover who made it, when and why.',
    lens('Fictional town archive', [
      ['Front', 'A bright line joins Bay and Port. No roads appear.', 'What kind of trip does this map favor?'],
      ['Back', 'Printed in 1925 by Bay Ferry Company.', 'This company sells boat tickets.'],
      ['Inside flap', '“Travel by water! Buy your ticket at the dock.”', 'Would you use this leaflet to find a road?']
    ]),
    'Why might this map leave out roads?', ['It promotes ferry travel.','It proves there were no roads.','It was printed in blue.'],
    'Look for the business that printed it.', 'A source’s creator, date and purpose help explain which information it shows.'));

book('g5-ela', 'The missing beat', 'Hear two accounts of the same concert and find the story they share.',
  step('Two seats in the hall', 'Switch between the drummer and a listener. Find the detail only the drummer knew.',
    lens('At the concert', [
      ['Drummer', '“I lost my place. My friend tapped the beat with one shoe, and I came back in.”', 'What helped the drummer recover?'],
      ['Listener', '“The drums went quiet for a moment. Then the whole hall clapped along.”', 'What did the audience hear?']
    ], concert),
    'Which detail appears only in the drummer’s account?', ['A friend tapped a shoe.','The music included drums.','The hall clapped along.'],
    'Who had a view of the friend’s feet?', 'Two accounts can emphasize different details because people have different experiences.'),
  step('Look for a theme', 'Pin two events that support a theme about helping someone.',
    hunt('A small kindness can help someone carry on.', [
      ['The concert began at six.', false, 'The time sets the scene. Look for a choice and a result.'],
      ['A friend marked the beat with one shoe.', true, 'This is the small act of kindness.'],
      ['The drummer found the rhythm again.', true, 'This shows what the kindness made possible.']
    ], 'A friend’s small signal helped the drummer keep playing.'),
    'Which is a theme a reader could take beyond this concert?', ['Small acts of support can make a difference.','Drums','A concert at six'],
    'Look for an idea you could use in a different situation.', 'A theme expresses an idea about experience that events in a story support.'),
  step('Edit a summary', 'Try each ending and keep the one that reports the main event.',
    edit('Concert notes', 'A drummer lost the beat. A friend tapped a shoe, and ~.', [
      ['the hall had red curtains','A setting detail takes the place of the result.'],
      ['the drummer found the rhythm','The ending shows how the problem was resolved.'],
      ['it was the best show ever','This adds the writer’s opinion.']
    ]),
    'What should a short summary keep?', ['How the drummer recovered','The curtain color','A rating of the show'],
    'Look for the result of the friend’s action.', 'An accurate summary keeps central events and leaves out personal ratings.'));

book('g5-social-studies', 'A founding archive', 'Trace a promise through three U.S. documents and ask who could use it.',
  step('File by date', 'Place three milestones in order. Use the years on the labels.',
    arrange('U.S. documents', ['1776 · Declaration of Independence adopted', '1787 · Constitution signed', '1791 · Bill of Rights ratified'],
      'The first ten amendments followed the signing of the Constitution.'),
    'Which came before the Constitution was signed?', ['Adoption of the Declaration','Ratification of the Bill of Rights','All three happened at once.'],
    'Compare 1776, 1787 and 1791.', 'A chronology shows that the Declaration came before the Constitution and the Bill of Rights.'),
  step('Check a source', 'Open the document summaries to find where the national legislature is described.',
    lens('Source guide · paraphrases', [
      ['Declaration', 'The Declaration of Independence explains the decision to separate from Britain.', 'Look here for the reasons given for independence.'],
      ['Constitution', 'Article I of the Constitution describes a Congress with a House and a Senate.', 'Look here for the structure of Congress.'],
      ['Bill of Rights', 'The First Amendment protects freedoms including speech and religion.', 'Look here for specific protections.']
    ]),
    'Which source supports the claim that Congress has two chambers?', ['Constitution, Article I','Declaration of Independence','First Amendment'],
    'Look for both the House and Senate.', 'An identifiable source lets another reader check the evidence for a historical claim.'),
  step('Promise and practice', 'Compare the principle of equality with conditions at the founding.',
    lens('Two questions for the archive', [
      ['What was stated?', 'The 1776 Declaration described people as created equal.', 'This is a statement of an ideal.'],
      ['Who had freedom?', 'Slavery continued in the United States after independence.', 'What might an account by an enslaved person add?']
    ]),
    'Which question helps test how far the ideal extended?', ['Whose freedom was denied in practice?','What ink color was used?','How large was the paper?'],
    'Compare the statement of equality with conditions people lived under.', 'Founding ideals and lived experiences could differ. Slavery continued after independence.'));

// Two independent controls let the learner hold one condition steady.
function cross(title, rows, columns, cells, noteText, graphic = null) {
  const labels = [rows, columns];
  return host => {
    const controls = labels.map(pair => '<div class="story-strip">' + pair.map(key => button(key)).join('') + '</div>').join('');
    const root = desk(host, controls + '<div aria-live="polite"></div><div class="story-note">' + noteText + '</div>');
    const state = [0, 0];
    function refresh() {
      const [row, column] = state;
      root.children[2].innerHTML = sheet(title, (graphic ? graphic(row, column) : '') + cells[row][column]);
      root.querySelectorAll('button').forEach((el, i) => el.setAttribute('aria-pressed', String(state[Math.floor(i/2)] === i%2)));
    }
    root.querySelectorAll('button').forEach((el, i) => {
      el.onclick = () => { state[Math.floor(i/2)] = i%2; refresh(); };
    });
    refresh();
  };
}

// Grades 6 to 8
book('g6-ela', 'A place in the shade', 'Make the case for a change to a school courtyard.',
  step('Take a position', 'Try three openings for a letter. Pick the one that answers the question.',
    edit('Should the school add shade?', '~', [
      ['Our courtyard','This names the topic. What should change?'],
      ['How much would a canopy cost?','A useful question for the budget meeting.'],
      ['We should test a shade canopy at lunch.','A reader could support or challenge this proposal.']
    ]),
    'Which opening is a claim?', ['Test a canopy at lunch.','The courtyard','How much would it cost?'],
    'Which line proposes a course of action?', 'A claim gives an answer that others can discuss and test.'),
  step('Sort the evidence', 'Pin two observations that help show a need for more shade.',
    hunt('The courtyard needs more shaded lunch seats.', [
      ['Every shaded seat filled by noon on five days.', true, 'This measures use across several lunches.'],
      ['The school opened in September.', false, 'The opening month tells us little about seating.'],
      ['Eight students ate standing under one tree.', true, 'This suggests a shortage of shaded seating.']
    ], 'The counts show both high use and people without shaded seats.'),
    'Which detail best shows demand for shade?', ['All shaded seats filled for five days.','School opened in September.','The benches are blue.'],
    'Look for direct observations of lunchtime choices.', 'Evidence is relevant when it helps answer the question behind a claim.'),
  step('Connect the dots', 'Build a short argument from claim to evidence to reasoning.',
    arrange('A letter to the principal', ['Try a canopy.', 'Eight students stood under a tree at lunch.', 'A canopy could give them shade while they sit.'],
      'The last sentence explains how the proposal might meet an observed need.'),
    'What is the job of the final sentence?', ['Explain how the canopy could help','Report a new head count','Introduce an unrelated issue'],
    'Read the proposal beside the observation. What connects them?', 'Reasoning explains why a piece of evidence supports a claim.'));

book('g6-social-studies', 'The river dig', 'Reconstruct life in a fictional river valley from a few surviving clues.',
  step('Date the evidence', 'Pin two finds that can tell you about Reed Ford around 900 CE.',
    hunt('What did people store at Reed Ford around 900 CE?', [
      ['Sealed grain jars from Reed Ford, c. 900 CE', true, 'The contents, place and date fit.'],
      ['A modern silo across the valley', false, 'This belongs to a different period.'],
      ['A local storehouse list dated 903 CE', true, 'A nearby date and a record of stored goods both help.']
    ], 'Use the jars and the list together to test a claim about stored grain.'),
    'Which find best fits this investigation?', ['A local storehouse list from 903 CE','A foreign coin from 1900 CE','A modern silo'],
    'Check both location and date.', 'A historical explanation needs evidence from a relevant place and period.'),
  step('Settle by a river', 'Choose the low bank or the hill. Test both places in dry and wet seasons.',
    cross('A model of Reed Ford', ['Low bank','Hill'], ['Dry season','Flood season'], [
      ['Water is near the homes.', 'The water reaches the doorsteps.'],
      ['Residents carry water uphill.', 'The homes stay above the flood.']
    ], 'What do residents gain and risk at each site?', (hill, flood) => picture('Homes at the ' + (hill ? 'hill' : 'low bank') + ' during the ' +
      (flood ? 'flood' : 'dry season'), hills + at(hill ? 63 : 108,hill ? 52 : 90,house) +
      (flood ? '<path d="M5 82q30-12 58 0t58 0 58 0 58 0 58 0v27H5Z" fill="#88bcc9"/>' : river))),
    'What tradeoff does the low bank offer here?', ['Easy water access and more flood risk','No access to water','Only longer travel'],
    'Keep the low bank selected and change seasons.', 'The same river can support a settlement and expose it to seasonal floods.'),
  step('Object and account', 'Compare a jar with a written list. Find one thing each source alone can reveal.',
    lens('Two museum labels', [
      ['Clay jar', 'A clay jar contains grains and a woven stopper.', 'You can examine material and contents. Who owned the grain?'],
      ['Written list', 'A clerk names three households that sent grain.', 'You can identify listed contributors. What did the jars look like?'],
      ['Compare', 'Both point to grain storage. The list gives names and the jar preserves material.', 'Can you link this exact jar to one household yet?']
    ]),
    'What can the jar itself reveal most directly?', ['The material of the stopper','The clerk’s name','Which families paid tax'],
    'Which detail can you inspect on the object?', 'Artifacts preserve physical details. Written accounts may record names and decisions.'));

book('g7-ela', 'The later bell debate', 'Test a proposal to start school half an hour later.',
  step('How much evidence?', 'Change the survey group and the question. Find a stronger test of student support.',
    cross('Fictional survey', ['Five friends','Random school sample'], ['Ask about sleep','Ask about the bell'], [
      ['All five want more sleep.', 'Four friends favor a later start.'],
      ['121 of 180 want more sleep.', '96 of 180 support moving the bell by 30 minutes.']
    ], 'Consider both who answered and what they were asked.'),
    'Which result best addresses schoolwide support?', ['A random school sample asked about the change','Five friends asked about sleep','One person’s bedtime'],
    'A desire for sleep can coexist with opposition to a schedule change.', 'Strong evidence addresses the specific claim and covers enough of the relevant group.'),
  step('A fair objection', 'Test three replies to a later start. Find one that the school can investigate.',
    edit('A response to the proposal', 'I would hesitate because ~.', [
      ['change is always bad','What specific cost could we check?'],
      ['later dismissal could conflict with bus routes','Compare the proposed hours with the bus timetable.'],
      ['the other side is lazy','A judgment about people gives no evidence about the schedule.']
    ]),
    'Which objection deserves a timetable check?', ['Bus connections could be missed.','Change is always bad.','Supporters are lazy.'],
    'Look for a consequence that could affect actual students.', 'A useful counterargument raises a plausible concern the other side can address.'),
  step('Audit the source', 'Inspect the byline, methods and purpose behind a bold headline.',
    lens('“Everyone wants a later bell!”', [
      ['Byline', 'The Later Bell Club wrote the article.', 'What experience and stake does the group have?'],
      ['Methods', 'The club polled only visitors to its campaign table.', 'Who might have walked by without stopping?'],
      ['Purpose', 'The article ends with a petition to sign.', 'What information might help readers decide independently?']
    ]),
    'Which fact most weakens the word “everyone”?', ['Only campaign visitors were polled.','The article has a title.','The club has a name.'],
    'Check whether opponents had a fair chance to be included.', 'Check a source’s knowledge, methods and purpose before relying on its conclusion.'));

const route = open => picture(open ? 'A dotted route links the forest to the port.' : 'A broken bridge interrupts trade.',
  hills + river + at(35,85,tree) + at(68,69,tree) + at(252,79,house) + at(215,31,birds) +
  (open ? '<path d="M67 84H230" stroke="#683910" stroke-width="4" stroke-dasharray="4 7"/>' :
    '<path d="M67 84h37m78 0h47" stroke-dasharray="4 7" stroke-width="4"/><path d="M134 72l20 24m0-24-20 24" stroke="#92351e" stroke-width="5"/>'));

book('g7-social-studies', 'Across the cedar pass', 'Follow a trade route between two imagined towns before the age of rail.',
  step('What travels?', 'Follow the route in both directions, then trace a skill.',
    lens('The cedar road', [
      ['Forest to port', 'Carts carry cedar planks to shipbuilders.', 'This shipment is a physical good.'],
      ['Port to forest', 'Merchants bring salt inland.', 'Trace their return journey across the bridge.'],
      ['A skill spreads', 'A traveling weaver shows a new knot to sailors at the port.', 'The sailors can teach it again without a new shipment.']
    ], () => route(true)),
    'Which example shows an idea spreading?', ['Sailors learn a knot.','A cart carries salt.','Planks reach the port.'],
    'Look for something another person can learn.', 'Trade routes can carry goods as well as knowledge between communities.'),
  step('Cut the crossing', 'Close the bridge and test the consequences at each end of the route.',
    cross('The only crossing', ['Forest','Port'], ['Open','Closed'], [
      ['Woodworkers sell planks and buy salt.', 'Unsold wood piles up and salt gets scarce.'],
      ['Shipbuilders receive cedar.', 'Work slows as the cedar supply runs out.']
    ], 'Try reopening the route. Which problems are linked?', (_, closed) => route(!closed)),
    'Why can the same closure hurt both towns?', ['Each relies on goods or buyers across the river.','They make identical goods.','They have no trade links.'],
    'Think about the seller as well as the buyer.', 'Interdependence gives communities access to resources and can spread the impact of a disruption.'),
  step('Compare two councils', 'Keep one question fixed while switching between towns.',
    cross('Fictional records · same decade', ['Forest council','Port council'], ['Who decides?', 'What do they fund?'], [
      ['Household delegates vote at a winter gathering.', 'Fees maintain the timber road.'],
      ['Merchant guild leaders vote each month.', 'Fees maintain the wharf.']
    ], 'Compare membership with membership, or spending with spending.'),
    'Which pair gives a fair comparison of decision makers?', ['Household delegates and guild leaders','Winter gatherings and the wharf','Timber prices and meeting times'],
    'Ask the same question about each council in this decade.', 'Comparing institutions requires a common question and context for the time and place.'));

book('g8-ela', 'The midnight edition', 'Edit a school newspaper report about a busy opening night.',
  step('Set the tone', 'Swap one verb in the headline. Listen for the strongest suggestion of chaos.',
    edit('The school paper', 'Visitors ~ into the new theater.', [
      ['walked','A fairly neutral report of movement.'],
      ['streamed','A steady flow of visitors comes to mind.'],
      ['stormed','The verb suggests force or disorder. Does the reporting establish that?']
    ]),
    'Which verb suggests the most force?', ['stormed','walked','entered'],
    'Imagine a crowd moving like severe weather.', 'A single verb can change a reader’s emotional impression of an event.'),
  step('Check the leap', 'Apply three headlines to the same exit poll and find the defensible one.',
    edit('18 of 20 volunteers said yes', '~', [
      ['Everyone loved the show.','Two respondents chose another answer. Most visitors never answered.'],
      ['Most surveyed volunteers enjoyed the show.','The wording stays within the sample.'],
      ['This was our best production ever.','The poll did not compare other productions.']
    ]),
    'What does the poll establish?', ['Most of the 20 respondents said yes.','Every visitor said yes.','This was the best show ever.'],
    'Count the group who actually answered.', 'A conclusion should stay within the group and comparison the evidence supports.'),
  step('Make a clean cut', 'Test each edit for repetition, precision and flow.',
    lens('At the copy desk', [
      ['Draft', 'The line was long. The long line delayed things.', 'The repeated words hide what changed.'],
      ['Trim', 'The long line caused a delay.', 'A shorter sentence. How long was the delay?'],
      ['Add detail', 'With guests still waiting outside, the curtain rose ten minutes late.', 'The revision connects the queue to a specific delay.']
    ]),
    'Which detail makes the delay more precise?', ['Ten minutes late','The line was long and long.','Things happened.'],
    'Find the number that measures the delay.', 'Revision can remove repetition and replace vague language with a clear, verified detail.'));

book('g8-social-studies', 'Who gets a voice?', 'Trace U.S. government roles and test a claim about voting.',
  step('Three branches', 'Follow a proposed federal law through three possible stages.',
    lens('A simplified path', [
      ['Congress', 'The House and Senate pass the same bill.', 'Congress makes federal laws.'],
      ['President', 'The president signs this bill, and the executive branch carries it out.', 'A president can also veto a bill.'],
      ['Courts', 'A dispute reaches a federal court. Judges interpret the law in that case.', 'A court needs a case to decide.']
    ]),
    'Who votes on a federal bill in the House and Senate?', ['Members of Congress','Federal judges','The president alone'],
    'Find the legislative branch.', 'The legislative, executive and judicial branches have different roles that connect through laws.'),
  step('Follow a change', 'Compare two moments on the timeline with an imagined first-time voter.',
    lens('U.S. voting age', [
      ['Before 1971', 'Many states used 21 as the voting age for state elections.', 'Would a 19-year-old meet that limit?'],
      ['1971', 'The 26th Amendment barred denying citizens age 18 or older the vote on account of age.', 'The change applied nationwide.'],
      ['Imagine a voter', 'A 19-year-old citizen in a state that used 21 now meets the age requirement.', 'Other eligibility rules still matter.']
    ]),
    'Which source best documents the national change?', ['The 26th Amendment','An imagined voter’s story','A list of polling sites'],
    'Find the rule ratified in 1971.', 'A document can establish a rule change. An individual example can illustrate what it meant.'),
  step('Test a cause', 'A fictional town recorded more voters in 1972. Pin two records that would help explain why.',
    hunt('Did the age change alone account for the rise?', [
      ['Turnout by age before and after the change', true, 'This can show how many new voters were 18 to 20.'],
      ['The color of campaign signs', false, 'How would color distinguish age eligibility from other explanations?'],
      ['Records of a simultaneous voter registration drive', true, 'This suggests a second reason for turnout to change.']
    ], 'Compare age groups and check how the registration drive affected them.'),
    'Why is the timing alone insufficient?', ['A registration drive could also have mattered.','The dates prove one cause.','Turnout has no causes.'],
    'Look for another change at the same time.', 'Sequence can suggest a cause. Testing alternatives requires additional evidence.'));

// Grades 9 to 12
book('g9-ela', 'Light under the door', 'Read a short scene twice and build an interpretation from recurring images.',
  step('Mark a pattern', 'Pin two details that make light a sign of company.',
    hunt('“I turned my key. A strip of light waited under the door. My brother had left the lamp on again.”', [
      ['I turned my key.', false, 'This sets up the action. Look for a repeated image.'],
      ['A strip of light waited.', true, 'The light takes on the action of a person.'],
      ['My brother had left the lamp on again.', true, 'The lamp connects the light to a repeated gesture.']
    ], 'The waiting light and the brother’s habit suggest a welcome home.'),
    'Which interpretation draws on both light images?', ['The light suggests someone is thinking of the narrator.','The key must be broken.','The narrator fears daylight.'],
    'Ask who left the lamp on and what the word “again” adds.', 'An interpretation grows stronger when it accounts for several related details.'),
  step('Unpack a metaphor', 'Try three versions of the last line. Compare what remains and what changes.',
    edit('A new last line', 'That lamp was ~.', [
      ['still on','This states an observable condition.'],
      ['a hand on my shoulder','A touch suggests reassurance even when the room is empty.'],
      ['a watchful eye','The image could suggest protection or surveillance.']
    ]),
    'What does “a hand on my shoulder” suggest here?', ['A feeling of comfort','A lamp with fingers','A precise measurement'],
    'Think of the feeling of a reassuring touch.', 'A metaphor can borrow the emotional meaning of one experience to describe another.'),
  step('Link evidence to a thesis', 'Build a paragraph in the order claim, quotation, commentary.',
    arrange('A close reading', ['The room feels welcoming.', 'The narrator says the light “waited.”', 'This human action makes the light seem like a companion.'],
      'The commentary explains how the chosen verb supports the interpretation.'),
    'Which line explains how the image works?', ['“Waited” makes the light seem like a companion.','The light “waited.”','The room feels welcoming.'],
    'Find the explanation connecting a word to an effect.', 'Commentary tells a reader how a specific quotation supports a thesis.'));

function densityMap(host) {
  const root = desk(host, sheet('Two districts · residents per km²', '<div class="story-boundary"></div><div class="story-answer" role="status"></div>') +
    '<label class="story-field">High-density cutoff<input type="range" min="50" max="150" step="10" value="90"><output></output></label>' +
    '<div class="story-note">Green marks districts at or above the cutoff. The populations stay fixed.</div>');
  const slider = root.querySelector('input');
  function render() {
    const threshold = +slider.value;
    const values = [80,120];
    const names = ['Bay','Hill'];
    const regions = values.map((value, i) => at(4 + 148*i, 4,
      '<rect width="143" height="106" rx="6" fill="' + (value >= threshold ? '#b2d3a5' : '#f1d498') + '"/>' +
      '<g text-anchor="middle" stroke="none" fill="#422a19" font-family="Georgia" font-size="19"><text x="71" y="37">' +
      names[i] + '</text><text x="71" y="76" font-size="28">' + value + '</text></g>')).join('');
    root.querySelector('.story-boundary').innerHTML = picture('Bay has 80 people per km² and Hill has 120.', regions);
    const above = names.filter((_, i) => values[i] >= threshold);
    root.querySelector('.story-answer').textContent = (above.join(' and ') || 'Neither district') +
      (above.length === 2 ? ' meet' : ' meets') + ' the cutoff.';
    root.querySelector('output').textContent = threshold;
  }
  slider.oninput = render;
  render();
}

book('g9-social-studies', 'The changing atlas', 'See how one region can tell different stories on a map.',
  step('Draw a boundary', 'Switch between Bay and the wider county. Follow what changes below the division line.',
    lens('Population density', [
      ['Bay district', '800 residents ÷ 10 km² = <mark>80 residents/km²</mark>', 'These counts describe Bay alone.'],
      ['Hill district', '1,200 residents ÷ 10 km² = <mark>120 residents/km²</mark>', 'The two districts have equal area.'],
      ['Whole county', '2,000 residents ÷ 20 km² = <mark>100 residents/km²</mark>', 'The population and area both cover the two districts.']
    ]),
    'What denominator belongs with all 2,000 county residents?', ['20 km²','10 km²','800 residents'],
    'Both districts must be included in the area.', 'Population density divides residents by the area inside the same boundary.'),
  step('Move the cutoff', 'Move the map cutoff until only Hill is green. Then turn both districts green.',
    densityMap,
    'What changed when the regions switched colors?', ['The rule for grouping values','The number of residents','The district boundaries'],
    'Compare the printed densities at both settings.', 'Class boundaries can change how a pattern looks while every underlying value stays fixed.'),
  step('Investigate a cluster', 'The denser district has a rail stop. Pin two clues that could test different explanations.',
    hunt('Why does Hill have more residents per km² than Bay?', [
      ['Population counts before and after rail service', true, 'These could test whether growth followed rail service.'],
      ['Apartment construction dates across both districts', true, 'New housing could help explain the difference.'],
      ['The color used for Hill on the map', false, 'Changing the palette leaves population density unchanged.']
    ], 'Compare development dates with rail service and population changes before drawing conclusions.'),
    'What can the current map establish on its own?', ['Higher density and rail service coincide at Hill.','Rail service caused higher density.','No other factor mattered.'],
    'A snapshot gives limited evidence about timing.', 'Spatial patterns suggest explanations to test. A map alone cannot identify the cause.'));

book('g10-ela', 'The rising water', 'Read two fictional accounts of one night on the waterfront.',
  step('Change the narrator', 'Switch voices and compare what each writer wants a reader to notice.',
    lens('Dock Street · 10 p.m.', [
      ['Dispatcher’s log', '“All six crews reported by ten. The lower road was closed.”', 'The log tracks staffing and access.'],
      ['Resident’s letter', '“We counted the porch steps as they vanished, one by one.”', 'The letter conveys what waiting felt like.']
    ]),
    'What does the letter add to the log?', ['The experience of watching water rise','A verified count of crews','The road closure order'],
    'Notice the difference between staffing totals and the image of steps.', 'The perspective and purpose of each account shape which details appear.'),
  step('Use a common lens', 'Choose a feature to compare and hold it steady while switching writers.',
    cross('Paired reading', ['Log','Letter'], ['How is time shown?', 'How is risk shown?'], [
      ['The report fixes events at ten o’clock.', 'The lower road closes to traffic.'],
      ['The writer marks time step by step.', 'The disappearing porch puts the water at home.']
    ], 'Read across the same question to build a comparison.'),
    'Which comparison uses the same feature in both texts?', ['Clock time versus steps disappearing','Crew count versus sentence length','Writer’s address versus a weather forecast'],
    'Ask how each writer measures time.', 'A comparison works best when both sources address the same question.'),
  step('Restore the context', 'Read the same phrase with three amounts of surrounding information.',
    lens('An editor’s crop', [
      ['Two words', '“All six”', 'Six what?'],
      ['Full sentence', '“All six crews reported by ten.”', 'The count describes crews reporting.'],
      ['Full entry', '“All six crews reported by ten. The lower road was closed.”', 'The road was still closed. Reporting for duty tells us little about arrival at each home.']
    ]),
    'Which claim stays within the log’s meaning?', ['Six crews reported by ten.','Six homes were saved.','Every road reopened at ten.'],
    'Identify exactly what the number counts.', 'Restoring the surrounding language can prevent a quotation from supporting an exaggerated claim.'));

book('g10-social-studies', 'The mill ledger', 'Reconstruct a fictional industrial town’s shift to machine weaving.',
  step('Read against the grain', 'Open two records from Weaver’s End in 1850. Compare their audiences.',
    lens('Fictional archive · 1850', [
      ['Investor report', 'The mill owner praises higher output after new looms arrived.', 'How might a desire for investment shape the report?'],
      ['Worker’s diary', 'A weaver describes the noise and a longer shift.', 'A private diary can preserve working conditions one person experienced.'],
      ['Read together', 'Both describe the new looms. Production and working conditions could change at the same time.', 'What records would test each account?']
    ]),
    'Why might the owner emphasize output?', ['Investors want to know how much the mill produces.','Private diaries must report output.','Workers never notice production.'],
    'Consider who was expected to read the report.', 'A source’s audience and the writer’s position can shape what it emphasizes.'),
  step('Keep place and period fixed', 'Compare cloth output in each town across the same ten years.',
    cross('Annual cloth output · invented data', ['Weaver’s End','North Mill'], ['1840','1850'], [
      ['1840 · 400 rolls', '1850 · 680 rolls'],
      ['1840 · 600 rolls', '1850 · 720 rolls']
    ], 'Subtract the earlier output from the later output for each town.'),
    'How much did Weaver’s End output rise from 1840 to 1850?', ['280 rolls','120 rolls','680 rolls'],
    'Use 680 and 400 from the same town.', 'A comparison of change needs a consistent place, measure and time interval.'),
  step('Follow two causes', 'Connect new machinery and longer shifts to their possible effects on two groups.',
    cross('Possible effects to investigate', ['Owners','Workers'], ['New looms','Longer shifts'], [
      ['More cloth per hour could raise sales.', 'More hours could add to output.'],
      ['Operators might need training.', 'A longer shift could leave less time for family.']
    ], 'Which effects could a ledger test? Which would need other records?'),
    'Which conclusion leaves room for multiple causes and effects?', ['Both changes could raise output and alter working life.','Looms alone explain every change.','Everyone gained equally.'],
    'Check the view from both the office and the mill floor.', 'Historical changes can have several causes and affect groups differently.'));

book('g11-ela', 'Where did the stars go?', 'Build a research brief about a fictional town’s evening lights.',
  step('Match evidence to a question', 'Change the research question. Try each source and see what it can answer.',
    cross('Night sky study', ['Visible stars','Resident opinions'], ['Observer logs','Town survey'], [
      ['Repeated star counts on clear nights measure visibility.', 'A survey may describe impressions of the sky.'],
      ['A star count gives little evidence of preferences.', 'Residents explain which lighting they prefer.']
    ], 'Decide whether the question calls for counts, opinions or both.'),
    'Which source best measures changes in visible star counts?', ['Repeated observations under comparable conditions','A poll of lighting preferences','The town logo'],
    'Look for a measurement of visibility itself.', 'The research question determines which observations or accounts count as relevant evidence.'),
  step('Synthesize sources', 'Combine a count with an interview finding. Try each connecting phrase.',
    edit('Field notes and interviews', 'Observers counted more stars after dimming, ~ some residents wanted brighter paths.', [
      ['while','This keeps both findings visible and points to a tension.'],
      ['which proves','Star counts cannot prove what residents want.'],
      ['because','Preferences alone cannot explain why more stars were counted.']
    ]),
    'What is the clearest synthesis?', ['Visibility improved in the counts, while some residents wanted more light.','The counts prove everyone’s preference.','The interviews disprove the counts.'],
    'Consider how both findings might be true at once.', 'Synthesis explains how sources agree, differ or complicate one another.'),
  step('Credit the source', 'Compare an original sentence, a paraphrase and a new recommendation.',
    lens('Fictional field report', [
      ['Source', 'Lark Observatory, 2024, p. 6. “The median count rose from 18 to 25.”', 'The wording and numbers belong to the report.'],
      ['Paraphrase', 'Lark Observatory (2024, p. 6) reported a seven-star rise in the median count.', 'A new sentence still credits the finding.'],
      ['My proposal', 'I propose repeating the count in winter to test whether the pattern persists.', 'This is the writer’s own proposed next step.']
    ]),
    'Why credit the report in the paraphrase?', ['The reported finding came from that source.','Only direct quotations need credit.','The recommendation belongs to the observatory.'],
    'Trace the seven-star difference to the original figures.', 'Attribution helps readers distinguish a source’s findings from your own analysis.'));

book('g11-social-studies', 'Last stop, Market Street', 'Investigate an imagined U.S. streetcar line through a fictional 1912 archive.',
  step('Build an interpretation', 'Put a narrow historical claim, evidence and reasoning into a paragraph.',
    arrange('Market Street · fictional records', ['The new route expanded access to the market.', 'A 1912 schedule lists a direct service from East Ward.', 'Residents there could reach the market without changing cars.'],
      'A schedule supports a claim about available service. Ridership would need a different record.'),
    'What does the schedule most directly support?', ['A direct service was offered.','Every household used the route.','Every merchant earned more.'],
    'Separate an available route from how often it was used.', 'A historical interpretation connects a specific claim to evidence through explicit reasoning.'),
  step('Trace a report', 'Find two independent records of a crowded opening day. Set aside the duplicate.',
    hunt('Which accounts give independent evidence?', [
      ['A conductor’s passenger tally', true, 'A firsthand count from the car can help.'],
      ['A newspaper copying the conductor’s tally', false, 'This repeats the same underlying count.'],
      ['A shopkeeper’s diary describing long queues', true, 'This observer describes the stop from a separate vantage point.']
    ], 'The tally and the diary can corroborate each other while reporting different observations.'),
    'Why set aside the newspaper as a second count?', ['Its number came from the same tally.','Newspapers can never be evidence.','Personal diaries are always accurate.'],
    'Trace where the number originated.', 'Corroboration is stronger when records come from independent observations with known contexts.'),
  step('Qualify the conclusion', 'Revise the claim after finding a petition from an unserved district.',
    edit('East Ward gained a route. North Ward petitioned for one.', 'The streetcar ~.', [
      ['improved travel for the entire city','The petition complicates a citywide claim.'],
      ['expanded service for East Ward, with gaps elsewhere','This accounts for the schedule and the petition.'],
      ['never changed access anywhere','The new East Ward route contradicts this.']
    ]),
    'What is still uncertain from these two records?', ['How often residents actually rode','Whether East Ward had scheduled service','Whether North Ward petitioned'],
    'A timetable lists trips offered. A petition records a request.', 'A qualified conclusion states what the records support and what remains unknown.'));

book('g12-ela', 'A trail for everyone', 'Pitch a wayfinding project using a small prototype test.',
  step('Design for an audience', 'Change the audience and the purpose to plan the opening of a presentation.',
    cross('One project, different openings', ['Trail users','Park board'], ['Invite feedback','Seek approval'], [
      ['Which fork was hardest to navigate?', 'Would you support testing these signs for one month?'],
      ['Which maintenance constraints should we address?', 'Please approve a one-month sign pilot at two junctions.']
    ], 'Choose wording that fits what the listener can do.'),
    'Which opening fits an approval request to the board?', ['Please authorize a one-month pilot.','Which fork confused you personally?','Welcome to the trail.'],
    'Look for a specific decision the board can make.', 'A clear purpose and audience guide both the opening and the action requested.'),
  step('State the limit', 'Try a bold claim, a measured report and a proposal. Keep the test size visible.',
    lens('Prototype test · fictional results', [
      ['Headline', '“Nobody will get lost again.”', 'Ten volunteers cannot represent every trail user.'],
      ['Evidence', '“Eight of ten volunteers chose the marked fork on their first try.”', 'This gives both the count and the denominator.'],
      ['Pitch', '“Eight of ten succeeded in daylight. Let’s test a wider group at dusk.”', 'The limit motivates a specific follow-up.']
    ]),
    'Which statement best matches the evidence?', ['Eight of ten volunteers chose the marked fork.','The design works for everyone.','The signs guarantee success at night.'],
    'Check who took part and under which conditions.', 'Persuasive claims can show both the result and the limits of the evidence.'),
  step('Revise with feedback', 'A peer asks about visitors who read different languages. Choose a revision that addresses the gap.',
    edit('Next iteration', 'For our next trial, we will ~.', [
      ['enlarge the title slide','This changes the talk but leaves the research question open.'],
      ['test symbol-based signs with readers of several languages','This directly checks how well the symbols communicate across languages.'],
      ['repeat the original claim','The evidence gap remains.']
    ]),
    'Which next step best responds to the peer’s question?', ['Test symbols across language groups.','Use a larger title font.','Remove the limitations slide.'],
    'Match the new trial to the group the peer asked about.', 'Useful revision turns feedback into a specific change and a way to evaluate it.'));

book('g12-social-studies', 'A market for the square', 'Build a public proposal for a fictional town’s weekend market.',
  step('Find the decision maker', 'Trace a proposal from the request to the hearing to the vote under this town’s rules.',
    arrange('Fictional town charter', ['Vendors file a market request.', 'Residents speak at a required public hearing.', 'The town council votes on use of the square.'],
      'The charter gives the council the vote. Public testimony can inform it.'),
    'Who has the final vote under these rules?', ['The town council','The first vendor to apply','One visitor'],
    'Read the last step of the town charter.', 'Civic participation starts with identifying who makes the decision and how people can contribute evidence.'),
  step('Balance the budget', 'Split ten equal funding units. Shift two units to stalls and identify the cost.',
    share('Market pilot · ten units', 10, 'for stalls', 'for seating', k => k === 10 ? 'All stalls. What happens to visitors who need a seat?' :
      k === 0 ? 'All seating. How many vendors could use a funded stall?' :
      'Every extra unit for stalls leaves one less for seating. Whose access changes?'),
    'What does moving two units from seating to stalls give up?', ['Two units of seating support','Two new units of total funding','The entire market'],
    'Hold the total at ten and compare both allocations.', 'With a fixed budget, funding one priority can reduce what is available for the next best use.'),
  step('Plan a public review', 'Compare two evaluation methods for each group. Choose a measure that fits the decision.',
    cross('Four-week review', ['Vendors','Visitors'], ['Count','Ask'], [
      ['Count occupied stalls each week.', 'Ask vendors about the cost of taking part.'],
      ['Record how often all seats are occupied.', 'Ask visitors where seating was missing.']
    ], 'Pair observations with feedback, then report back to the council after four weeks.'),
    'Which review plan could guide a change to seating?', ['Track full seats and ask visitors after four weeks.','Declare success on opening day.','Count posters with no review date.'],
    'Look for an affected group, a relevant measure and a date.', 'An accountable proposal identifies who is affected, what to measure and when to revisit the decision.'));
