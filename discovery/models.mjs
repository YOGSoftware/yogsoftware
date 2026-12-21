// The plates below are idealized teaching models. They do not plot measured data.
const ink='#fff3d8', gold='#ffce72', mint='#90eddb';
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const text=(x,y,t,color=ink,size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}">${t}</text>`;
const track=(r,color)=>`<circle cx="220" cy="115" r="${r}" stroke="${color}" stroke-dasharray="3 4" fill="none"/>`;
function plate(host,labels,range,draw) {
  host.innerHTML = `<div class="stem-model">
    <div class="stem-picture"><svg viewBox="0 0 440 230" role="img"></svg></div>
    <output aria-live="polite"></output><div class="stem-tools">
    <div class="stem-options">${labels.map(l=>`<button>${l}</button>`).join('')}</div>
    <label><span class="stem-label">${range[0]}<b></b></span>
    <input type="range" min="${range[1]}" max="${range[2]}" value="${range[3]}"></label></div></div>`;
  const svg=host.querySelector('svg'), input=host.querySelector('input'), buttons=host.querySelectorAll('button');
  let mode=0;
  function change() {
    const [picture,caption,label]=draw(input.valueAsNumber,mode);
    svg.innerHTML=picture;
    svg.setAttribute('aria-label',caption);
    host.querySelector('output').textContent=caption;
    host.querySelector('b').textContent=label;
    input.setAttribute('aria-valuetext',String(label));
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
  }
  input.oninput=change;
  buttons.forEach((b,i)=>b.onclick=()=>{mode=i;change();});
  change();
}
function orbit(host) {
  plate(host,['Sun at center','Earth at center'],['Months',0,12,2],(m,earth)=>{
    const x=84*Math.cos(m*Math.PI/6),y=-84*Math.sin(m*Math.PI/6);
    const sx=220-(earth?x:0),sy=115-(earth?y:0);
    const shape=track(84,'#81b4ac')+`<path d="M${sx} ${sy}l${x} ${y}" stroke="${gold}"/>`
      +circle(sx,sy,15,gold)+circle(sx+x,sy+y,10,'#6acbff')
      +text(41,28,'Sun',gold)+text(391,28,'Earth','#6acbff');
    return [shape,`Month ${m}. ${earth?'Earth stays in the middle and the Sun traces a circle.':'The Sun stays in the middle and Earth traces a circle.'} Their separation stays the same in this circular model.`,m];
  });
}
function spin(host) {
  plate(host,['From space','Turn with Earth'],['Hours since noon',0,24,3],(h,ground)=>{
    const angle=h*15, turn=ground?0:-angle, sun=ground?angle:0;
    const shape=track(96,'#81b4ac')+circle(220,115,51,'#35769e')+
      `<g transform="rotate(${sun} 220 115)"><path d="M220 64a51 51 0 0 0 0 102" fill="#142c45"/>
       <path d="M278 115h16m-16-12h16m-16 24h16" stroke="${gold}"/>${circle(316,115,13,gold)}</g>
       <g transform="rotate(${turn} 220 115)"><path d="M220 115h51" stroke="white" stroke-dasharray="3 4"/>
       ${circle(271,115,6,ink)}</g>`+text(64,28,'Your town')+circle(64,46,4,ink);
    const state=h===6||h===18?'at the edge of daylight':h<6||h>18?'in daylight':'in darkness';
    return [shape,`Your town is ${state}. ${ground?'The Sun appears to move as your view turns.':'Earth’s spin carries your town around.'} One idealized day at the equator.`,h];
  });
}
function venus(host) {
  plate(host,['Venus between us and Sun','Venus circles Sun'],['Position along path',0,12,1],(n,solar)=>{
    const angle=n*Math.PI/6, x=(solar?178:295)+(solar?82:23)*Math.cos(angle), y=115-(solar?82:23)*Math.sin(angle);
    const towardSun=Math.atan2(115-y,178-x),towardEarth=Math.atan2(115-y,392-x);
    const fraction=(1+Math.cos(towardSun-towardEarth))/2;
    const shape=`<circle cx="${solar?178:295}" cy="115" r="${solar?82:23}" stroke="#80afaf" fill="none" stroke-dasharray="3 4"/>
      <path d="M178 115L${x} ${y} 392 115" stroke="#eddaa7" fill="none"/>`+
      circle(178,115,18,gold)+circle(392,115,12,'#6acbff')+circle(x,y,8,ink)+
      text(178,152,'Sun',gold)+text(392,145,'Earth')+text(x,y-15,'Venus')+
      text(220,223,`Lit fraction seen from Earth ≈ ${Math.round(fraction*100)}%`,mint);
    return [shape,'Venus reflects sunlight. '+(fraction>.5?'We face more than half of its bright side.':'We face little of its bright side.')+' The sketch ignores glare and eclipses.',n];
  });
}
// Use a fixed stream so extending the exposure never moves earlier detections.
// Rejection sampling from a cosine-squared pattern with a broad envelope.
function detections() {
  let seed=37;
  const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  return Array.from({length:2},(_,i)=>{
    const points=[];
    while (points.length<1800) {
      const x=2*random()-1, p=Math.exp(-2*x*x)*(i?1:Math.cos(4*Math.PI*x)**2);
      if (random()<p) points.push(circle((220+204*x).toFixed(1),(20+random()*190).toFixed(1),1.43,gold));
    }
    return points;
  });
}
const pattern = detections();
function light(host) {
  plate(host,['Two paths, no path record','Paths distinguishable'],['Detections',1,1800,15],(n,known)=>[
    pattern[known].slice(0,n).join(''),
    `${n} individual marks. ${n<100?'Collect more before inferring a pattern.':known?'A broad spread remains without the interference bands.':'Bright and dark bands emerge across the screen.'} Simulated counts, same total in both views.`,n]);
}
function staircase(host) {
  plate(host,['Add one row','Pair two staircases'],['Rows',1,9,4],(n,pair)=>{
    const size=185/n, left=220-size*(n+(pair?1:0))/2;
    let shape='';
    for(let y=0;y<n;y++) for(let x=0;x<(pair?n+1:y+1);x++){
      const color=x>y?mint:y===n-1?'#ff9a6f':gold;
      shape+=`<rect x="${left+x*size}" y="${7+y*size}" width="${size-2}" height="${size-2}" rx="3" fill="${color}"/>`;
    }
    const sum=n*(n+1)/2;
    return [shape+text(220,219,pair?`2 × ${sum} = ${n} × ${n+1}`:`${sum-n} + ${n} = ${sum}`,ink,18),
      pair?'The mint copy fills the gaps. Two equal staircases make a rectangle.':'Keep the old staircase. The coral row adds one tile for each row in the new staircase.', n];
  });
}
const skySource=['NASA · Planetary motion','https://science.nasa.gov/earth/earth-observatory/planetary-motion/'];
const lightSource=['Harvard · Single photon interference','https://sciencedemonstrations.fas.harvard.edu/presentations/single-photon-interference'];
function step(title,task,mount,question,choices,hint,idea) {
  return {title,task,mount,question,choices,hint,idea};
}
export const models={
  'model-proof':{title:'The staircase puzzle',intro:'Find a rule, try to break it and prove it for every step.',subject:'math',steps:[
    step('Grow a rule','Start with one tile. Predict the total for the next row before you move the slider.',staircase,
      'Four rows hold 10 tiles. How can you build the fifth total from that answer?',
      ['Keep 10 and add 5','Double 10','Start again at 5'],'How many new tiles does the bottom row bring?',
      'Recursion uses a starting value and a rule for the next case. Start at 1 and add the new row number each time.'),
    step('Try to break your guess','The first three totals are 1, 3 and 6. Someone claims every total after the first is a multiple of 3. Look for a counterexample.',staircase,
      'Which observation settles the claim?',
      ['Four rows give 10, which is not a multiple of 3.','Three rows give 6, so the rule always holds.','Two rows give 3, so stop testing.'],
      'A claim about every case fails if even one case breaks it.',
      'Examples can suggest a rule. One counterexample can defeat a universal claim. A proof must explain every case.'),
    step('Prove the next step','Pair the staircases. Each has half of an n by (n + 1) rectangle. Check the base case n = 1. Now assume the formula works at k.',staircase,
      'Which deduction proves the formula at k + 1?',
      ['Add k + 1 tiles. The total becomes k(k + 1)/2 + (k + 1) = (k + 1)(k + 2)/2.','Check one large staircase and stop.','Add k tiles because the old staircase has k rows.'],
      'The new row has one more tile than the old last row. Factor out k + 1.',
      'Mathematical induction needs a base case and an implication for any k. Together they show the formula holds for every positive integer. The rectangle is a second proof.')
  ]},
  'model-sky':{title:'Which world is moving?',intro:'Switch viewpoints and test an old model against Venus.',subject:'science',source:skySource,steps:[
    step('A moving sunrise','Move through a day. Switch between a view from above the North Pole and a view that turns with Earth. Watch the white town.',spin,
      'A friend sees the Sun cross the sky. You see Earth turning. What can you agree on?',
      ['When the town enters darkness','That the town never moves in either view','That the Sun must orbit Earth each day'],
      'Freeze the hour. Which side of Earth faces the sunlight?',
      'Earth spins. An observer turning with it sees the Sun appear to cross the sky. The light reaching the town is the same in both views.'),
    step('A different center','In 1543 Copernicus published a Sun-centered model. Follow one year, then redraw the same motion with Earth at the center. The axes here do not spin with Earth.',orbit,
      'What changes when you shift the origin of a drawing?',
      ['Each position on the page, while relative positions stay the same','The gravitational attraction','The length of the year'],
      'Slide the whole drawing together, keeping the line between the bodies.',
      'A coordinate choice changes how motion looks. A physical theory must also explain the forces and predict observations. A centered drawing alone cannot do that.'),
    step('The missing phase','Galileo observed Venus through a telescope in 1610. Test two simplified paths. Can each show more than half of Venus lit as seen from Earth?',venus,
      'A nearly full Venus conflicts with which assumption?',
      ['Venus always stays between Earth and the Sun.','Venus reflects sunlight.','We can plot the sky from Earth.'],
      'Put Venus on the far side of its orbit around the Sun. Which way does its lit face point?',
      'A nearly full Venus rules out the old near-side restriction. It supports Venus circling the Sun. That observation alone does not prove Earth moves, since other models can also put Venus around the Sun.')
  ]},
  'model-light':{title:'Dots or waves?',intro:'Collect photons one at a time and uncover the pattern.',subject:'science',source:lightSource,steps:[
    step('One click at a time','Young’s two-slit experiment showed interference bands. Imagine repeating it with a very dim light and a camera that counts photons. Start with a few marks.',light,
      'What can one detection tell us directly?',
      ['Where the detector registered an event','Which slit the photon went through','The full pattern of future events'],
      'Separate what the screen records from what you infer.',
      'A single detection is localized. One point alone cannot tell us the distribution of many detections or the path taken.'),
    step('A pattern in the crowd','Use two indistinguishable paths. Increase the number of detections. Look for regions where events are rare.',light,
      'How can separate dots form bands?',
      ['Interference changes how likely detections are at each position.','Each dot spreads into a wave after detection.','Every photon must hit the same spot.'],
      'Watch earlier marks. Do they move when you add more?',
      'The probability pattern shows wave-like interference. Individual detections are discrete. Quantum theory connects both observations in one prediction.'),
    step('Change the experiment','Turn up the count. Compare two coherent paths with paths that leave perfectly distinguishable records. The simplified model keeps the broad envelope fixed.',light,
      'What would help distinguish the two setups?',
      ['Compare the contrast of bright and dark bands over many events.','Measure only the total number of dots.','Inspect the first dot alone.'],
      'Keep the number of detections fixed and look at their distribution.',
      'In this ideal model, fully distinguishable paths remove the interference fringes. Changing the physical setup changes the prediction. A person looking at the screen is not the cause.')
  ]}
};
