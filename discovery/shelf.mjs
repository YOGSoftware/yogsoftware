import {stem} from './stem.mjs';
import {stories} from './stories.mjs';

const units = {...stem, ...stories};
const subjects = {math:'Math', science:'Science', ela:'Language arts', 'social-studies':'Social studies'};
const key = 'yog.study-shelf.v1';
const maxSheetBytes = 16 * 1024;

// Only the installed School serves this module. Use the same parser as Community.
let community;
if (typeof document !== 'undefined' && document.documentElement.dataset.edition !== 'portable' && (document.body?.dataset.app === 'k12' ||
    (document.documentElement.dataset.edition === 'app' && location.pathname.startsWith('/learn/')))) {
  community = await import('/k12/materials.mjs');
}

// Each paper exercise includes all the evidence it needs, even away from the model.
const exercises = {
  math: [
    ['Draw two little lights. Add one more. Touch each light as you count. How many?',
      'Three lights. You can count them in any order.'],
    ['Five apples are in a bag. You want ten. How many more do you need?',
      'Five more. Check by taking five away from ten.'],
    ['A box holds 10 tiles. You have 2 full boxes and 6 loose tiles. Empty one box. What changed?',
      'You now have 1 full box and 16 loose tiles. Both ways give 26 tiles.'],
    ['Each tray has 3 buns. Two trays hold 6. How many buns fill 3 trays, then 4? Divide the 4 trays equally between 2 friends.',
      'Each new tray adds 3. The totals are 9 and 12. Two equal shares of 12 are 6 buns each.'],
    ['Shade 2 of 3 equal strips on a page. Cut each strip in half. How many sixths are shaded? Why?',
      'Four sixths. Both the shaded count and the total count double. No shade is added or lost.'],
    ['A pane is half blue and one quarter gold. What fraction is colored? Write it as a decimal.',
      'One half is two quarters. Add one more quarter to get three quarters, or 0.75.'],
    ['Mix 2 drops of blue with 3 of gold in each batch. If you use 8 blue, how many gold keep the color? Why?',
      'Four batches use 8 blue and 12 gold. Both quantities grow by a factor of four.'],
    ['Two rides cost $8. Four cost $16. Predict the cost of 5 at the same rate. What if a $2 booking fee is added once per order?',
      'At $4 per ride, five cost $20. The fee makes that $22 and the new total is no longer proportional to the number of rides.'],
    ['A lift starts 7 m up and rises 3 m each second. Give its heights after 1 and 2 seconds. Make a rule for t seconds.',
      '10 m, then 13 m. Each second adds 3 m. Starting at 7 gives h = 7 + 3t while the lift rises at that rate.'],
    ['A 40 L basin starts with 4 L. Water flows in at 3 L per minute. When will the basin fill? Can the same rule predict its contents after 20 minutes?',
      '4 + 3t = 40 gives t = 12 minutes. After that, the basin cannot hold the 64 L the rule predicts at 20 minutes.'],
    ['A triangular shadow has sides 3, 4 and 5 m. Another has sides 6, 8 and 10 m. How do their areas compare?',
      'Each corresponding length doubles, so the triangles are similar. The base and height both double. Area grows by a factor of four.'],
    ['Start with 3 lights. Double the count at each beat. List the first three new totals and justify a rule for beat n.',
      '6, 12, 24. At beat zero 3 × 2⁰ = 3. Doubling 3 × 2ⁿ gives 3 × 2ⁿ⁺¹, so the rule carries forward at every beat.'],
    ['Four volunteers listen for 2, 2, 4 and 8 minutes. Find the mean. What happens if 8 becomes 40? Can this prove what all students prefer?',
      'The mean rises from 4 to 12 minutes. One value has a large effect, and four volunteers may differ from other students.']
  ],
  science: [
    ['Draw a bug with four spots. What can you see? What would be a guess about the bug?',
      'We can count four spots. “It likes rain” is a guess. We need more clues.'],
    ['Tap, clap, tap, clap. What comes next? Can a quiet tap still make something move?',
      'Tap comes next. Even a quiet sound can come from tiny back-and-forth movements.'],
    ['One roof gets 10 drops of rain. Another gets 50. The second leaks more. How could we make a fair test?',
      'Use the same number of drops on both roofs. Keep the size and slope the same too. Then compare leaks.'],
    ['Caterpillars here eat leaves. Adult butterflies drink nectar. One garden has only flowers. Another has those flowers and the right leaves. Which can feed both?',
      'The second garden. It has a food source for each stage. We would still need to observe which garden the butterflies use.'],
    ['A rolling marble hits a still marble. The first slows down and the other rolls away. Where did the second marble get its energy?',
      'The first marble transferred energy in the collision. Some energy can also spread into sound and warming.'],
    ['A closed chamber starts with 100 g of ice and no other water. After warming, 30 g is ice and 68 g is liquid. How much water is vapor?',
      'There are 2 g of vapor. The forms change, but the total mass of water inside stays 100 g.'],
    ['Two slopes get equal rain. Runoff readings are 4, 6, 5 mL and 8, 10, 9 mL. What is the range for each? What else should stay constant to test slope?',
      'Both ranges are 2 mL. Use the same soil, area, starting moisture and rainfall schedule. The second set shows greater runoff in these trials.'],
    ['All seedlings in group A get more sun than group B. Group A grows taller. Can we tell if inherited traits caused the difference?',
      'Sunlight also differs. Grow some of each group in each light condition, keeping water and soil alike. Compare repeated measurements.'],
    ['A cart moves 20 m in 4 s at constant velocity. Friction pulls left with 2 N. What is its speed? What other horizontal force balances friction?',
      '20 ÷ 4 gives 5 m/s. Constant velocity requires zero net force, so the other force must be 2 N right.'],
    ['A leaf makes sugar using sunlight, water and carbon dioxide. Which input supplies carbon? Which supplies light energy? How can you tell?',
      'Carbon dioxide contains carbon atoms. Sunlight supplies energy. The plant rearranges atoms into new molecules.'],
    ['Balance H₂ + O₂ → H₂O with whole-number coefficients. Check each kind of atom.',
      '2 H₂ + O₂ → 2 H₂O. Each side has four hydrogen atoms and two oxygen atoms.'],
    ['One cart pushes another with 6 N. Its own velocity changes by −8 m/s in 2 s. What is its average acceleration? Why do the paired forces fail to cancel on one cart?',
      '−8 ÷ 2 gives −4 m/s². The equal and opposite forces act on different carts.'],
    ['A bus upgrade adds 12 tonnes of emissions now and saves 2 tonnes per year. Compare total emissions against keeping the old bus after 3 and 8 years.',
      'The difference after t years is 12 − 2t tonnes. The upgrade adds 6 tonnes by year 3 but saves 4 by year 8 if annual savings stay constant.']
  ],
  ela: [
    ['“Sunny slid to a stone. Then Sunny slept.” Say two words that start with the same sound. What happened first?',
      'Sunny and stone both start with the s sound. Sunny slid to the stone first.'],
    ['“Jo brings a red boat to the pond.” Who brings it? Where? Tell the story with a new place.',
      'Jo brings it to the pond. A new sentence might be “Jo brings a red boat to the lake.”'],
    ['“Wind tugged the kite. The string slipped. The kite soared.” Tell why the kite got away. Which word helps you see it fly?',
      'It got away because the string slipped when the wind tugged. “Soared” helps us picture it high in the air.'],
    ['“One bird weaves grass. Another stacks twigs. After a storm both rebuild.” Give this passage a title. What does rebuild mean?',
      '“Birds build in different ways” covers both weaving and stacking. Rebuild means build again.'],
    ['“A bell jingled. I saw paw prints near my tent. My cat wears a bell.” What did the camper observe? What might have happened?',
      'The camper heard a bell and saw prints. The cat may have passed by, but another animal could have made the prints.'],
    ['The drummer says “I lost the beat. My friend tapped in time.” A listener says “I heard a pause, then a strong finish.” How do the stories fit?',
      'Both suggest a break and a recovery. The drummer adds how a friend helped, suggesting that small acts of support can matter.'],
    ['At noon, 9 of 10 students sit under one tree. Three sit on benches and six sit on the ground. Make a case for adding shaded seats. What else would you check?',
      'The crowd under one tree suggests demand for shade exceeds the seating there. Repeat the count on different days and ask students why they sit there.'],
    ['Two friends say a later start would help everyone. How could you test that claim? Whose routines might make a late start hard?',
      'Ask a wider mix of students about their schedules. Bus riders and after-school caregivers might face conflicts that two friends never see.'],
    ['A reporter writes “Everyone swarmed the doors!” The counter recorded 40 entries between 6 and 7. Rewrite using only the count. What changes?',
      '“The counter recorded 40 entries from 6 to 7.” This removes the suggestion of a rush and avoids assuming every person entered.'],
    ['“A thread of light crept under the door. I followed its golden seam.” Build an interpretation using both images.',
      '“Thread” and “seam” connect light to sewing. The speaker might see light as a way to stitch together two separated spaces. Other readings need evidence too.'],
    ['A captain writes “Our route was safe after noon.” A resident says “The street flooded at dawn.” Can these agree? Why would quoting just “safe” mislead?',
      'The street could have flooded at dawn and been safe after noon. We would need a map to see if it was on the route. Quoting only “safe” erases both limits.'],
    ['The town log records brighter streetlights in May. The astronomy club counted fewer visible stars in May. Write a careful conclusion that credits each source.',
      'The town log and club counts show brighter streetlights and fewer visible stars in the same month. Cloud cover and observation times could matter too.'],
    ['Four of five trial users found a trail using your signs. One missed a turn. Ask the parks council for a next step without overstating the result.',
      '“Please let us test a clearer arrow at the turn. Four of five trial users found the trail. We will track missed turns with a larger group.”']
  ],
  'social-studies': [
    ['Two friends have one brush. One wants to paint the sun. One wants to paint the sky. How can both help?',
      'Ask each friend about their plan. Take turns painting the sun and sky.'],
    ['Draw home, a lake and a park in a row. Make a sign for each. How could a friend tell which sign means park?',
      'A map key can show a tree next to the word “park.” The lake is between home and the park.'],
    ['A drawing from 1980 shows a bare hill. In 1982 a family plants trees. A photo from 1988 shows an orchard. Could both pictures be right?',
      'Yes. The trees were planted between the two pictures. The hill changed over time.'],
    ['A new bridge saves growers time but the ferry sells fewer tickets. Why might two neighbors vote differently? What could you count?',
      'Growers might value a shorter trip. The ferry crew might worry about income. Compare travel times and ticket sales before and after the bridge.'],
    ['A ferry map shows two ports 3 gaps apart. Each gap means 5 km. A road map shows a nearby road missing from the ferry map. What can we conclude?',
      'The ports are 15 km apart on the scale. The ferry map may leave out roads because it focuses on water travel.'],
    ['A town celebrates liberty in 1776. A record from the same year lists people held in slavery. What does each source tell us to investigate?',
      'A celebration can show an ideal. The record points to people denied freedom. Compare whose experiences the sources include and leave out.'],
    ['A town beside a river has an old canal and a layer of mud over house floors. Suggest a benefit and a risk of living there. What evidence would help?',
      'A canal might carry irrigation water. Floods might damage homes. Check dates and compare sediment records with independent accounts of floods.'],
    ['A pass closes. Weavers lose access to dye and merchants lose buyers for it. Explain the connection. What change could ease both problems?',
      'Buyers and sellers depended on the same route. Another route could restore trade, though it might take longer or cost more.'],
    ['A voting rule changes. Turnout rises in the next election, which also has new polling places. What can a timeline tell you? What further comparison would help?',
      'The rule changed before turnout rose. Compare places with and without new polling sites to investigate whether access also played a role.'],
    ['Two areas have 200 residents in 2 km² and 300 residents in 6 km². Which looks denser? Would a map showing only population give the same impression?',
      'The first has 100 people per km² and the second 50. A map of totals would highlight the second area. It has more people spread over three times the land.'],
    ['A mill ledger shows rising output. A worker’s diary reports longer shifts. Are both possible? What evidence would help explain the change?',
      'Output could grow partly because shifts grew longer. Compare output per worker-hour and check for changes in staffing or machinery.'],
    ['Two newspapers repeat one transit company announcement of rising ridership. Does this give two independent measurements? What else would you seek?',
      'Both reports trace back to one source. Compare the announcement with an independent passenger count from the same route and period.'],
    ['A town has $900. Stalls cost $600 and lighting costs $500. Propose a choice and a way to hear from people affected before revisiting it.',
      'Both together exceed the budget by $200. One proposal funds stalls now and asks vendors and visitors about evening access after a month. Other priorities may support lighting.']
  ]
};

function topic(unit) {
  if (!Object.hasOwn(units, unit)) throw new Error('Unknown study topic.');
  const grade = Number(unit.slice(1, unit.indexOf('-')));
  const subject = unit.slice(unit.indexOf('-') + 1);
  const label = grade ? 'Grade ' + grade : 'Kindergarten';
  return {grade, subject, label:label + ' · ' + subjects[subject]};
}

const divider = '\n\nCheck your thinking\n';
export function reviewSheet(unit) {
  const {grade, subject, label} = topic(unit);
  const {title, steps} = units[unit];
  const [prompt, answer] = exercises[subject][grade];
  return [
    'YOG Universe · ' + unit,
    label + ' · ' + title, '',
    'Try it on paper or tell a partner', prompt, '',
    'Cover the answers. What do you remember about each idea?',
    ...steps.map((s, i) => (i+1) + '. ' + s.title),
    divider + answer, '',
    ...steps.map((s, i) => (i+1) + '. ' + s.idea), ''
  ].join('\n');
}

// A file selects an existing worksheet, never a free-text message, link or markup.
export function identifySheet(text) {
  const invalid = 'Choose an unchanged YOG review sheet (.txt) from this edition.';
  if (typeof text !== 'string' || text.length > maxSheetBytes) throw new Error(invalid);
  const normalized = text.replace(/\r\n/g,'\n');
  const unit = /^YOG Universe · (g\d{1,2}-[a-z-]+)\n/.exec(normalized)?.[1];
  if (!Object.hasOwn(units, unit) || reviewSheet(unit) !== normalized) throw new Error(invalid);
  return unit;
}

function readSheets(storage) {
  const raw = storage.getItem(key);
  if (raw === null) return [];
  const invalid = 'Could not open saved sheets.';
  if (raw.length > 1_000_000) throw new Error(invalid);
  const list = JSON.parse(raw);
  if (!Array.isArray(list) || list.length > 52) throw new Error(invalid);
  const ids = new Set();
  for (const item of list) {
    if (!Object.hasOwn(units, item?.unit) || ids.has(item.unit) || typeof item.shared !== 'boolean' ||
        typeof item.text !== 'string' || item.text.length > maxSheetBytes ||
        !item.text.startsWith('YOG Universe · ' + item.unit + '\n') || !item.text.includes(divider)) throw new Error(invalid);
    ids.add(item.unit);
  }
  return list;
}

export function updateSheet(unit, action, storage = localStorage) {
  const list = readSheets(storage);
  const rest = list.filter(sheet => sheet.unit !== unit);
  if (action === 'remove') {
    storage.setItem(key, JSON.stringify(rest));
    return;
  }
  const shared = action === 'import' || list.some(sheet => sheet.unit === unit && sheet.shared);
  storage.setItem(key, JSON.stringify([{unit, shared, text:reviewSheet(unit)}, ...rest]));
}

function snapshot(storage, library) {
  const errors = [];
  let sheets = [], packs = [];
  try { sheets = readSheets(storage ?? localStorage); }
  catch { errors.push('Saved sheets are unavailable. You can still download a file.'); }
  if (library) {
    try {
      const saved = library.restoreLibrary((storage ?? localStorage).getItem(library.LIBRARY_KEY));
      packs = saved.flatMap(record => record.materials.map(pack =>
        ({...pack, grade:Number(pack.id.slice(6)), origin:record.origin})));
    } catch { errors.push('Community materials are unavailable.'); }
  }
  return {sheets, packs, errors};
}

// A shared pack covers a whole grade. Count it once per matching topic on the map,
// but only once in the cross-grade list.
export function resourceIndex(storage, library = community) {
  const {sheets, packs} = snapshot(storage, library);
  const byGrade = Array(13).fill(0);
  for (const pack of packs) byGrade[pack.grade]++;
  const counts = {};
  for (const unit of Object.keys(units)) {
    const n = byGrade[topic(unit).grade];
    counts[unit] = {saved:n, shared:n};
  }
  for (const {unit, shared} of sheets) {
    counts[unit].saved++;
    if (shared) counts[unit].shared++;
  }
  return counts;
}

export function resourceCounts(unit) {
  return resourceIndex()[unit] ?? {saved:0, shared:0};
}

function download(text, name) {
  const url = URL.createObjectURL(new Blob([text], {type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function el(tag, text, style) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (style) node.className = style;
  return node;
}
function button(text, action, style) {
  const node = el('button', text, style);
  node.type = 'button';
  node.onclick = action;
  return node;
}
function link(text, url) {
  const node = el('a', text);
  node.href = url;
  return node;
}

export function mountShelf(host, {unit, school, labLink}) {
  const {grade} = topic(unit);
  const shelf = el('section', '', 'yog-study');
  const head = el('div', '', 'ys-head');
  const tabs = el('div', '', 'ys-tabs');
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', 'Filter study materials');
  head.append(el('h2', 'Study materials'), tabs);
  const message = el('p', '', 'ys-notice');
  message.setAttribute('role', 'status');
  const list = el('div', '', 'ys-list');
  const foot = el('div', '', 'ys-foot');
  const file = el('input');
  file.type = 'file';
  file.hidden = true;
  file.accept = '.txt,text/plain';
  const pick = button('Import a shared sheet', () => file.click());
  foot.append(pick, file);
  if (school && community) foot.append(link('Use an invitation →', '/k12/community.html#join'));
  foot.append(el('span', 'Share the downloaded .txt file. It contains no personal notes.'));
  shelf.append(head, message, list, foot);
  host.replaceChildren(shelf);

  let filter = 'step';
  const filters = {};
  for (const [id, name] of [['step', 'For this step'], ['saved','Saved'], ['shared','Shared']]) {
    filters[id] = button(name, () => { filter = id; render(); });
    tabs.append(filters[id]);
  }
  function changed(id, action) {
    try { updateSheet(id, action); }
    catch {
      message.textContent = action === 'download'
        ? 'Download requested. Browser storage is unavailable, so keep the file.'
        : 'Could not update this browser’s saved sheets. You can still download the file.';
      return;
    }
    if (action === 'import') filter = 'shared';
    render();
    const result = {save:'Saved in this browser.', download:'Download requested. A copy is saved in this browser.',
      remove:'Removed from this browser.', import:units[id].title + ' added to Shared and saved in this browser.'};
    message.textContent = result[action];
    const target = list.querySelector('[data-sheet="' + id + '"]');
    (target?.querySelector(action === 'download' ? '.ys-download' : 'summary') ?? filters[filter]).focus({preventScroll:true});
    shelf.dispatchEvent(new CustomEvent('yog-shelf-change', {bubbles:true, detail:{unit:id, ...resourceCounts(id)}}));
  }
  file.onchange = async () => {
    const chosen = file.files[0];
    file.value = '';
    if (!chosen) return;
    try {
      if (chosen.size > maxSheetBytes) throw new Error('Choose a YOG review sheet smaller than 16 KB.');
      const id = identifySheet(await chosen.text());
      if (shelf.isConnected) changed(id, 'import');
    } catch (error) { message.textContent = error.message; }
  };

  function card(label, title) {
    const article = el('article');
    const summary = el('summary');
    const body = el('div', '', 'ys-reading');
    const reader = el('details');
    summary.append(el('small', label), el('strong', title));
    reader.append(summary, body);
    const tools = el('div', '', 'ys-tools');
    article.append(reader, tools);
    list.append(article);
    return {article, body, tools};
  }
  function sheetCard(id, saved) {
    const {subject, label} = topic(id);
    const text = saved?.text ?? reviewSheet(id);
    const kind = saved?.shared ? 'Shared sheet' : saved ? 'Saved sheet' : 'Review sheet';
    const {article, body, tools} = card(label + ' · ' + kind, units[id].title);
    article.dataset.sheet = id;
    article.dataset.subject = subject;
    const [prompt, key] = text.split(divider);
    const answer = el('details');
    answer.append(el('summary', 'Check your thinking'), el('p', key));
    body.append(el('p', prompt.split('\n').slice(3).join('\n').trim()), answer, link('Open mini-lab →', labLink(id)));
    tools.append(button(saved ? 'Remove' : 'Save', () => changed(id, saved ? 'remove' : 'save')),
      button('Download .txt', () => {
        download(text, 'yog-' + id + '.txt');
        changed(id, 'download');
      }, 'ys-download'));
  }
  function packCard(pack) {
    const {body, tools} = card('Shared grade pack · ' + pack.lessons.length + ' lessons', pack.title);
    body.append(el('p', 'From ' + pack.origin));
    for (const lesson of pack.lessons) {
      const details = el('details');
      details.append(el('summary', lesson.title), el('p', lesson.body));
      body.append(details);
    }
    tools.append(link('Manage', '/k12/community.html#saved'), button('Download .txt', () => {
      download([pack.title, ...pack.lessons.flatMap(item => [item.title, item.body])].join('\n\n'), 'yog-' + pack.id + '-lessons.txt');
      message.textContent = 'Grade pack download requested. Keep the file for reading offline.';
    }, 'ys-download'));
  }
  function render() {
    const {sheets, packs, errors} = snapshot(undefined, school ? community : null);
    const shared = sheets.filter(s => s.shared);
    for (const [id, tab] of Object.entries(filters)) tab.setAttribute('aria-pressed', String(id === filter));
    filters.saved.textContent = 'Saved ' + (sheets.length + packs.length);
    filters.shared.textContent = 'Shared ' + (shared.length + packs.length);
    message.textContent = errors.join(' ');
    list.replaceChildren();
    const current = sheets.find(s => s.unit === unit);
    if (filter === 'step' || current && (filter === 'saved' || current.shared)) sheetCard(unit, current);
    for (const pack of packs) if (pack.grade === grade) packCard(pack);
    if (filter !== 'step') {
      for (const item of filter === 'saved' ? sheets : shared) if (item.unit !== unit) sheetCard(item.unit, item);
      for (const pack of packs) if (pack.grade !== grade) packCard(pack);
    }
    if (!list.childElementCount) list.append(el('p', filter === 'saved'
      ? 'Choose Save on a review sheet to keep it in this browser.'
      : 'Ask a friend or teacher for a YOG review sheet. Import the .txt file below.', 'ys-empty'));
  }
  render();
}
