// All mock sources are written for these exercises. Distinguish the historical
// context in the founding and voting examples from their invented case notes.
const investigations = {
  'g0-social-studies': {
    setting: 'A pretend class · yesterday',
    title: 'Who painted the sun?',
    accounts: [
      ['Pip · first turn', '“I painted the sun!”'],
      ['Bo · next turn', '“I did too!”']
    ],
    options: [
      ['Two suns', 'The picture shows just one sun.'],
      ['One shared sun', 'Yes! Two friends made one sun.']
    ],
    clue: 'The class picture shows one sun. Pip added a circle. Bo added the rays.',
    conclusion: 'Pip and Bo each told us about their own part.',
    prompts: ['Point to the part each friend made.', 'How did taking turns help?', 'What would you say to thank each painter?']
  },
  'g1-social-studies': {
    setting: 'A make-believe picnic · last summer',
    title: 'Where was the picnic?',
    accounts: [
      ['Jo’s drawing', '“We ate by a tree.”'],
      ['Lee’s map', '“We ate at the lake.”']
    ],
    options: [
      ['One picnic spot', 'The tree stood by the water. Both clues fit.'],
      ['Two different spots', 'Try putting the tree and the water side by side.']
    ],
    clue: 'A photo shows Jo and Lee on one blanket under a tree at the edge of the lake.',
    conclusion: 'Jo drew the shade. Lee marked the water. Each noticed a different part of the same place.',
    prompts: ['What two signs belong on the map?', 'How could a key help a friend find this spot?', 'Why might a family choose a spot with shade?']
  },
  'g2-social-studies': {
    setting: 'Hilltown · pretend town records',
    title: 'Was the hill bare?',
    accounts: [
      ['A neighbor in 1980', '“We had room to fly kites on the open hill.”'],
      ['A child in 1988', '“That hill was full of apple trees.”']
    ],
    options: [
      ['The hill changed.', 'The planting happened between the two visits.'],
      ['They saw two hills.', 'Both records name the same hill. Look at the years.']
    ],
    clue: 'A garden note from 1982 says the town planted apple trees on the kite hill.',
    conclusion: 'The same place can look very different at two times. Both people remember a real change in this story.',
    prompts: ['Which picture would match the older memory?', 'Put the garden note between the two memories.', 'Who gained something, and who might miss the open space?']
  },
  'g3-social-studies': {
    setting: 'Brook Bend · imagined town meeting, 1935',
    title: 'A bridge for everyone?',
    accounts: [
      ['Orchard grower', '“The new bridge saved me an hour on market days.”'],
      ['Ferry operator', '“The new bridge cost me half my customers.”']
    ],
    options: [
      ['The bridge helped everyone.', 'The ferry operator lost passengers and could have lost income.'],
      ['The effects were different.', 'Growers gained time and the ferry lost business.']
    ],
    clue: 'Travel logs show shorter cart trips. Ferry tickets fell from 60 to 30 on market days after the bridge opened.',
    conclusion: 'Two people can agree about what changed and care about different results. Other events may also have affected ticket sales.',
    prompts: ['Trace the route a cart could take now.', 'What might the town have given up to pay for the bridge?', 'What would you ask both neighbors before the next vote?']
  },
  'g4-social-studies': {
    setting: 'Bay and Port · fictional maps, 1925',
    title: 'A missing road',
    accounts: [
      ['Ferry company map', 'A boat line links Bay and Port. No road appears.'],
      ['Postal carrier’s map', 'A road links Bay and Port by way of Hill. No ferry appears.']
    ],
    options: [
      ['Each map had a different job.', 'The ferry company sold tickets. The carrier needed the mail route.'],
      ['There was only a boat route.', 'Another dated source confirms travel by road.']
    ],
    clue: 'A 1925 traveler’s notebook describes taking a boat to Port and riding the mail coach back the same week.',
    conclusion: 'The travel record supports both routes. A feature missing from one map can still exist.',
    prompts: ['What would you need to compare the two travel distances?', 'Which places belong together for ferry service? What about mail?', 'Whose map would you use to buy a ticket, and why?']
  },
  'g5-social-studies': {
    setting: 'United States · historical context, imagined classroom notes',
    title: 'What did independence change?',
    accounts: [
      ['A reader of the 1776 Declaration', 'The Declaration states an ideal of human equality.'],
      ['A reader studying life after 1776', 'Enslaved people still lived without freedom after independence.']
    ],
    options: [
      ['The Declaration ended slavery.', 'The continued existence of slavery contradicts that reading.'],
      ['A stated ideal went unfulfilled.', 'The ideal helps us ask whose rights were denied in practice.']
    ],
    clue: 'The U.S. Constitution signed in 1787 included provisions that protected slavery. Enslaved people continued to resist and seek freedom.',
    conclusion: 'The Declaration expressed an ideal. It did not free enslaved people. To understand how people challenged this injustice, seek accounts and petitions by those who experienced it.',
    prompts: ['How many years separate these two documents?', 'Which claim can the Declaration itself support?', 'What could a freedom petition tell us that a founding document cannot?']
  },
  'g6-social-studies': {
    setting: 'Reed Ford · fictional river valley, around 900 CE',
    title: 'Did a flood empty the settlement?',
    accounts: [
      ['A traveler’s account', '“After the flood, the riverbank houses stood empty.”'],
      ['An archaeologist’s interpretation', 'People in the valley continued to store grain after the flood.']
    ],
    options: [
      ['Families may have moved uphill.', 'A shift within the valley could explain both findings.'],
      ['Everyone left the valley for good.', 'The evidence of later storage makes permanent abandonment less likely.']
    ],
    clue: 'A layer of river silt covers the low houses. On the hill, grain jars and hearths appear above the same dated flood layer.',
    conclusion: 'Empty houses on one bank and continued activity uphill can coexist. The jars alone cannot tell us whether the same families returned.',
    prompts: ['Why does dating the silt layer matter?', 'What would a move uphill change about access to water?', 'What evidence might identify who used the hilltop hearths?']
  },
  'g7-social-studies': {
    setting: 'The cedar road · fictional trading towns, 1460',
    title: 'Was trade booming or slowing?',
    accounts: [
      ['Harbor clerk · summer', '“More cedar ships sailed this year.”'],
      ['Forest merchant · winter', '“Our plank sales fell.”']
    ],
    options: [
      ['Both records measure the same activity.', 'The clerk counted ships leaving port. The merchant counted new sales.'],
      ['The counts cover different parts of trade.', 'The harbor could use earlier deliveries while new sales slowed.']
    ],
    clue: 'Warehouse lists show that ships carried stored cedar in summer. The bridge closed in autumn, cutting off new carts before winter.',
    conclusion: 'The records concern different goods flows and seasons. Neither settles the total value of trade over the whole year.',
    prompts: ['Trace an earlier shipment from forest to warehouse to ship.', 'Who feels the bridge closure first? Who might feel it later?', 'Which common measure could both town councils collect next year?']
  },
  'g8-social-studies': {
    setting: 'United States · historical amendment, fictional local records',
    title: 'Why did the voter count rise?',
    accounts: [
      ['Town clerk · 1972', '“The change in voting age brought new voters.”'],
      ['Organizer · 1972', '“Our registration drive brought new voters.”']
    ],
    options: [
      ['The age change explains the entire rise.', 'The new age group accounts for only part of the reported increase.'],
      ['Both changes could have contributed.', 'The figures leave room for both influences and for other explanations.']
    ],
    clue: 'The 26th Amendment was ratified in 1971. In this town, 100 more people voted in the 1972 state election than in 1970. Of the 1972 voters, 40 were ages 18–20, newly eligible here.',
    conclusion: 'The age change helps explain how younger citizens could vote. The remaining increase needs investigation. These counts alone cannot measure the campaign’s effect.',
    prompts: ['Which change required action beyond the town government?', 'What might a first-time voter add to these records?', 'What comparison could help test the organizer’s explanation?']
  },
  'g9-social-studies': {
    setting: 'Bay County · fictional census, 1950',
    title: 'Two densities for Bay',
    accounts: [
      ['District map', 'Bay has 80 residents per km².'],
      ['County report', 'The Bay area has 100 residents per km².']
    ],
    options: [
      ['The boundaries may differ.', 'The wider area includes Hill, which has a higher density.'],
      ['One count must be false.', 'The two figures can be calculated from the same census.']
    ],
    clue: 'The district has 800 people in 10 km². The county includes that district and Hill, for a total of 2,000 people in 20 km².',
    conclusion: 'Both figures work within their stated boundaries. We need a consistent boundary to tell whether density changed over time.',
    prompts: ['Recalculate each rate. What is its denominator?', 'What map label would prevent a mistaken comparison?', 'What other data would help test a claim about migration?']
  },
  'g10-social-studies': {
    setting: 'Weaver’s End · fictional mill records, 1840–1850',
    title: 'Did the new looms save time?',
    accounts: [
      ['Mill manager’s report', '“Each roll now takes fewer machine hours.”'],
      ['Weaver’s diary', '“I stay at my loom later than I used to.”']
    ],
    options: [
      ['Faster production guarantees shorter shifts.', 'That would depend on how much cloth the mill aimed to make.'],
      ['A faster loom could run through a longer shift.', 'Hours per roll and hours per worker can move in opposite directions.']
    ],
    clue: 'The mill’s records show output rose from 400 to 680 rolls per year. A shift register lists the diarist’s day rising from nine to ten hours.',
    conclusion: 'The register supports the weaver’s account. Higher output alone cannot verify the manager’s efficiency claim. We also need machine hours per roll.',
    prompts: ['Which audience might the manager hope to persuade?', 'What records would let us compare efficiency over this decade?', 'Which workers might experience the change differently?']
  },
  'g11-social-studies': {
    setting: 'Market Street · fictional U.S. streetcar archive, 1912',
    title: 'A direct route that never came?',
    accounts: [
      ['May timetable', 'Direct service from East Ward to Market Street every morning.'],
      ['Factory worker’s diary · May 9', '“Again I changed cars to reach the market.”']
    ],
    options: [
      ['Planned and actual service may differ.', 'The timetable describes the plan. The diary records a specific journey.'],
      ['The diary proves no direct route existed.', 'One trip cannot establish what happened on every other morning.']
    ],
    clue: 'An independently kept repair log records a track closure on May 8–9. A newspaper repeats the original timetable without mentioning the closure.',
    conclusion: 'The repair log helps explain the diary. The newspaper adds no independent confirmation of service. We still need records for other days.',
    prompts: ['Revise the claim “Everyone could ride direct every day.”', 'Which sources were produced independently?', 'Which extra records could establish how often trips were interrupted?']
  },
  'g12-social-studies': {
    setting: 'Market Square · fictional pilot review, 2019',
    title: 'Did the market work?',
    accounts: [
      ['Vendors’ association', '“All ten stalls were occupied every week. Expand the market.”'],
      ['Visitor council', '“Some neighbors left because they could not find a seat.”']
    ],
    options: [
      ['Occupied stalls settle the decision.', 'Stall use measures demand from vendors and leaves visitor experience unmeasured.'],
      ['Demand and access need separate measures.', 'A busy market can still exclude visitors who need a place to rest.']
    ],
    clue: 'An observer recorded full seating during three of four visits. Four departing visitors cited lack of seating. The town can fund stalls or seats from the same fixed budget.',
    conclusion: 'The evidence supports demand for both. Four interviews cannot establish how widespread the problem is. Compare a revised layout with the first pilot before recommending expansion.',
    prompts: ['Whose testimony should the council seek next?', 'Which benefit would you give up to fund more seats?', 'What two measures and review date would you propose?']
  }
};

// Explanations remain open to revision. No prediction is scored or saved.
export function perspectives(host, unitId, stepIndex) {
  const inquiry = Object.hasOwn(investigations, unitId) && investigations[unitId];
  if (!inquiry) return;
  host.innerHTML = `<div class="perspective-study">
    <div class="perspective-date">${inquiry.setting}</div>
    <h3>${inquiry.title}</h3>
    <div class="perspective-accounts">${inquiry.accounts.map(([label,text]) =>
      `<div><b>${label}</b><p>${text}</p></div>`).join('')}</div>
    <div class="perspective-question">Try an explanation. You can change your mind.</div>
    <div class="perspective-options">${inquiry.options.map(([choice]) =>
      `<button type="button" aria-pressed="false">${choice}</button>`).join('')}</div>
    <div class="perspective-clue" role="status"></div>
    <div class="perspective-weigh" hidden>
      <h4>Put the clues together</h4>
      <p>${inquiry.conclusion}</p>
      <strong>${inquiry.prompts[stepIndex] ?? inquiry.prompts[0]}</strong>
    </div>
  </div>`;
  const buttons = host.querySelectorAll('.perspective-options button');
  const clue = host.querySelector('.perspective-clue');
  buttons.forEach((button, index) => {
    button.onclick = () => {
      buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(index === i)));
      clue.innerHTML = `<b>Another clue</b><p>${inquiry.clue}</p><strong>${inquiry.options[index][1]}</strong>`;
      host.querySelector('.perspective-weigh').hidden = false;
    };
  });
}
