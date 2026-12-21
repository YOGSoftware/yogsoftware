// Every step owns its controls. Displayed values and diagrams come from the
// same model, and a new mount always starts with fresh state.
const range = (label, min, max, start = min, unit = '', stride = 1) => ({label,min,max,start,unit,stride});
const pick = (label, ...options) => ({label,options,start:0});
function step(title, task, controls, draw, question, choices, hint, idea) {
  function mount(host) {
    const values = controls.map(control => control.start);
    const model = document.createElement('div');
    model.className = 'stem-model';
    model.innerHTML = `<div class="stem-picture"></div><output aria-live="polite"></output>
      <div class="stem-tools">${controls.map(c => c.options
        ? `<div role="group" aria-label="${c.label}"><span class="stem-label">${c.label}</span>
            <div class="stem-options">${c.options.map((s,i) => `<button type="button" aria-pressed="${i === 0}">${s}</button>`).join('')}</div></div>`
        : `<label><span class="stem-label">${c.label}<b aria-hidden="true"></b></span>
            <input type="range" min="${c.min}" max="${c.max}" step="${c.stride}" value="${c.start}"></label>`).join('')}</div>`;
    const plate = model.querySelector('.stem-picture');
    const output = model.querySelector('output');
    function update() {
      const [art, caption] = draw(...values);
      plate.innerHTML = `<svg viewBox="0 0 440 206" role="img" aria-label="${title}" stroke-linecap="round" stroke-linejoin="round">
        <path d="M11 32V11H32M408 11H429V32M11 174V195H32M408 195H429V174" fill="none" stroke="#ffcf7e" opacity=".55"/>
        ${art}</svg>`;
      output.textContent = caption;
    }
    const rows = model.querySelector('.stem-tools').children;
    controls.forEach((control,i) => {
      if (control.options) {
        const buttons = rows[i].querySelectorAll('button');
        buttons.forEach((button,j) => button.onclick = () => {
          values[i] = j;
          buttons.forEach((b,k) => b.setAttribute('aria-pressed', k === j));
          update();
        });
      } else {
        const input = rows[i].querySelector('input');
        const read = () => {
          values[i] = input.valueAsNumber;
          const value = number(values[i]) + control.unit;
          rows[i].querySelector('b').textContent = value;
          input.setAttribute('aria-valuetext', value);
        };
        read();
        input.oninput = () => { read(); update(); };
      }
    });
    host.replaceChildren(model);
    update();
  }
  return {title, task, question, choices, hint, idea, mount};
}

const lab = (title, intro, ...steps) => ({title,intro,steps});
const gold = '#ffd082', cream = '#fff2d6', green = '#9be7ce', red = '#ff9a80';
const blue = '#91cff3', dark = '#103635', leaf = '#4eac89', brass = '#bb7845';
const times = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
const number = n => String(+n.toFixed(2)).replace('-', '−');
const sum = items => items.reduce((a,b) => a+b, 0);
const text = (x,y,s,size=21,color=cream) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle">${s}</text>`;
const path = (d,stroke=gold,width=2,fill='none') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const dot = (x,y,r,fill=gold,stroke='none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const box = (x,y,w,h,fill,stroke='none',radius=4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const at = (x,y,art,scale=1,angle=0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${art}</g>`;
const fade = (art,opacity=.24) => `<g opacity="${opacity}">${art}</g>`;
const arrow = (x,y,u,v,color=gold) => {
  const length = Math.hypot(u-x,v-y);
  return length ? at(x,y,path(`M0 0H${length}m-8-6 8 6-8 6`,color,3),1,Math.atan2(v-y,u-x)*180/Math.PI) : '';
};
const spark = (x,y,size=1,color=cream) => at(x,y,path('M0-9Q1 0 7 0Q1 0 0 9Q-1 0-7 0Q-1 0 0-9Z',color,1,color),size);
const stars = times(25,i => fade(spark(26+i*79%390,17+i*37%115,.22+i%3*.12),.55));
const hills = stars + path('M0 167Q85 66 222 154T440 122V206H0Z','#337364',1,'#245747')
  + path('M0 168Q140 213 270 160T440 167V206H0Z','#518862',1,'#183f38');
function tree(x,y,s=1) {
  return at(x,y,path('M-5 0L-2-64H2L5 0Z',brass,2,brass)
    + dot(0,-65,24,leaf,green)+dot(-15,-48,18,leaf)+dot(14,-51,21,leaf)
    + path('M0-16V-72m0 29-13-12m13 4 14-13',dark,2),s);
}
function sun(x,y,s=1) {
  return at(x,y,times(12,i=>at(0,0,path('M0 24V32',gold,3),1,30*i))+dot(0,0,18,gold,cream),s);
}
function cart(x,y,s=1) {
  return at(x,y,box(-28,-28,56,20,brass,gold)+box(-32,-34,64,8,gold)
    + times(2,i=>dot(-17+34*i,-7,8,dark,cream)+dot(-17+34*i,-7,3,red)),s);
}
function panels(labels, selected, pictures) {
  const w = 388/labels.length;
  return labels.map((label,i) => at(26+w*(i+.5),96,
    box(-w/2+4,-72,w-8,158,i===selected?'#38605a':dark,i===selected?gold:'#44716a',9)
    + pictures[i] + text(0,63,label,19,i===selected?gold:cream))).join('');
}
function tiles(x,y,w,h,cols,rows,color) {
  return times(rows,j=>times(cols,i=>box(x+i*w/cols,y+j*h/rows,w/cols,h/rows,color(i,j),dark,1)));
}
function bars(labels, values, max, selected=-1, colors=[]) {
  const gap = 364/values.length;
  return path('M33 151H407','#88bfae')+values.map((v,i)=>{
    const x = 38+gap*(i+.5), h = 98*v/max;
    const color = colors[i] || (i===selected?gold:green);
    return box(x-gap*.28,151-h,gap*.56,h,color)
      + text(x,140-h,number(v),20,color)+text(x,178,labels[i],18);
  }).join('');
}
function trend(values,max,highlight,labels,lower=0) {
  const gap=348/(values.length-1), X=i=>46+i*gap, Y=v=>148-100*(v-lower)/(max-lower);
  return times(3,i=>fade(path(`M34 ${48+50*i}H406`,green,1)))
    + path(values.map((v,i)=>`${i?'L':'M'}${X(i)} ${Y(v)}`).join(''),green,3)
    + values.map((v,i)=>dot(X(i),Y(v),i===highlight?9:6,i===highlight?gold:green,dark)
      + text(X(i),Y(v)-14,number(v),18,i===highlight?gold:cream)
      + text(X(i),179,labels?.[i]??i,18,i===highlight?gold:cream)).join('');
}

function firefly(x,y,lit) {
  return at(x,y,(lit?fade(dot(0,7,34,gold),.12)+fade(dot(0,7,23,gold),.2):'')
    +path('M-3-9Q-9-23-13-18M3-9Q9-23 13-18M0 0C-35-20-30 9 0 8M0 0C35-20 30 9 0 8',green,2,'#42827d')
    +dot(0,8,10,lit?gold:dark,cream)+dot(0,-6,9,dark,cream)+dot(-3,-7,1.8,cream)+dot(3,-7,1.8,cream));
}
function fireflies(count, lit=count, start=220, gap=64) {
  return times(count,i=>{
    const x=start+(i-(count-1)/2)*gap, y=89+14*(i%2);
    return firefly(x,y,i<lit)+(i<lit?text(x,y+49,i+1,23,gold):'');
  });
}
function apple(x,y,color=red,s=1) {
  return at(x,y,path('M0-9C-21-23-21 15-5 14Q0 12 5 14C21 15 21-23 0-9',cream,1,color)
    + path('M0-8Q0-17 7-19M1-13Q-7-22-10-16Z',green,2,leaf)
    + path('M-9 2Q-10-3-7-5',cream,2),s);
}
function apples(n,x=220,y=100,color=red,spacing=45) {
  return times(n,i=>apple(x+spacing*(i-(n-1)/2),y,color));
}
function tenFrame(n,grouped=false) {
  return box(43,38,244,100,dark,grouped?gold:green)
    + times(10,i=>{
      const x=69+i%5*48,y=64+Math.floor(i/5)*48;
      return i<n?apple(x,y,grouped?gold:red):dot(x,y,11,'none','#457469');
    }) + times(Math.max(0,n-10),i=>apple(328+i%2*43,65+Math.floor(i/2)*47))
    +text(165,172,grouped?'1 ten':Math.min(n,10)+' ones',21,grouped?gold:green)
    + (n>10?text(350,172,(n-10)+(n===11?' one':' ones')):'');
}
function fractionStrip(y,n,k,w=336) {
  return tiles(32,y,w,44,n,1,i=>i<k?gold:'#528782')+text(389,y+29,k+'/'+n);
}
function triangle(x,y,size,a,b,fill='#286659') {
  const w=a*size, h=b*size;
  return at(x,y,path(`M0 0h${w}v-${h}Z`,green,2,fill)
    +path(`M${w-10} 0v-10h10`,cream,1)+text(w/2,22,a,18)+text(w+18,-h/2+5,b,18));
}
function balloons(x,y,n,color=gold) {
  return times(n,i=>at(x+(i%5)*23,y-Math.floor(i/5)*38,path('M0 10q4 3 0 10',cream,1)
    +dot(0,0,10,color,cream)+path('M-5-1q0-4 3-5',cream,2)));
}
function shapes(n,x,y,size,color) {
  return times(n,i=>spark(x+(i%8)*size,y+Math.floor(i/8)*size,size/20,color));
}

export const stem = {
  'g0-math': lab('Firefly meadow','Light up the meadow, one tiny lantern at a time.',
    step('One light, one number','Light each firefly. Say its number as it glows.',
      [range('Lights',0,5,1)],n=>[hills+fireflies(5,n),`${n} of 5 are glowing.`],
      'If 3 fireflies glow, how many numbers do you say?',['3','2','5'],
      'Count only the ones that glow.','Each glowing firefly gets one number.'),
    step('The last number','Bring in 4 fireflies. Count out loud and listen for the last number.',
      [range('Fireflies',1,6,2)],n=>[hills+fireflies(n),`${times(n,i=>i?', '+(i+1):'1')}. I see ${n}!`],
      'You say “1, 2, 3, 4.” How many fireflies in all?',['4','1','3'],
      'Which number did you say last?','The last number you say tells how many you counted.'),
    step('Meet in the middle','Bring the groups together. Count the lights again.',
      [pick('Groups','Apart','Together')],joined=>[hills+(joined?fireflies(5):fireflies(2,2,90)+text(195,104,'+',30)+fireflies(3,3,312)),
        joined?'2 and 3 make 5 lights.':'Here are 2. There are 3 more.'],
      'How many lights do 2 and 3 make together?',['5','3','4'],
      'Start at 2. Count on 3 more.','Joining two groups gives one bigger group.')),

  'g1-math': lab('The orchard stall','Help a little orchard get its apples ready for market.',
    step('A fresh delivery','Add 3 golden apples to the 4 red ones.',
      [range('Golden apples',0,5,1)],n=>[hills+apples(4,115,85)+apples(n,312,85,gold,39)+text(220,166,`4 + ${n} = ${4+n}`,27),
        `4 red and ${n} gold make ${4+n} apples.`],
      'Four red plus three gold makes…',['7','6','1'],
      'Start with 4 and count up three times.','Addition counts what you have after you join groups.'),
    step('The missing apples','Give some apples away until 5 of the 8 are left.',
      [range('Give away',0,8,2)],n=>[times(8,i=>i<8-n?apple(59+i*46,80):fade(apple(59+i*46,80)))+text(220,152,`8 − ${n} = ${8-n}`,28),
        `${8-n} left on the stall. ${n} given away.`],
      'There were 8. Now there are 5. How many went away?',['3','5','13'],
      'Count the faint apples.','The missing part is what you took away. Here, 8 − 3 = 5.'),
    step('Pack a ten','Fill the ten spaces, then keep going to 13.',
      [range('Apples',7,14,8)],n=>[tenFrame(n,n>=10),n<10?`${10-n} more to fill the box.`:`10 + ${n-10} = ${n}`],
      'What is 1 full box of ten and 3 more?',['13','31','4'],
      'A full box has ten apples.','Ten ones can travel together as one ten.')),

  'g2-math': lab('Tile workshop','Build and measure a bright new path for the garden.',
    step('Hundreds, tens and ones','Build 124 with a square of 100 tiles, strips of ten and single tiles.',
      [range('Tens',0,5,1),range('Ones',0,9,3)],(t,u)=>[
        tiles(38,27,120,120,10,10,()=>green)+times(t,i=>tiles(182+i*17,27,12,120,1,10,()=>gold))
        +times(u,i=>box(302+i%3*27,38+Math.floor(i/3)*35,14,14,red))
        +text(98,176,'100',21,green)+text(225,176,t*10,21,gold)+text(336,176,u,21,red),
        `100 + ${t*10} + ${u} = ${100+t*10+u} tiles`],
      'In 124, how many tiles does the 2 stand for?',['20','2','200'],
      'Each strip has ten tiles.','The position of a digit tells you the size of its groups.'),
    step('Trade a strip','Break one strip of 10 into singles. What stays the same?',
      [pick('Tile packs','3 strips','2 strips','1 strip')],i=>[
        times(3-i,j=>tiles(37,44+38*j,190,19,10,1,()=>gold))
        +tiles(266,27,136,136,5,5,(x,y)=>x+y*5<4+i*10?green:dark)
        +text(132,181,i===2?'1 ten':`${3-i} tens`,21,gold)+text(334,181,`${4+10*i} ones`,21,green),
        `${30-10*i} + ${4+10*i} = 34 tiles`],
      'What is another way to make 34?',['2 tens and 14 ones','2 tens and 4 ones','3 tens and 14 ones'],
      'Exchange a strip for ten singles.','Regrouping changes the packs but keeps the same number of tiles.'),
    step('Measure the path','Move the tiles until they touch without stacking or leaving gaps.',
      [pick('Spacing','Gaps','Overlap','Touching')],i=>[
        path('M41 58V42H341V58',cream)+text(191,34,'Path',18)
        +box(41,73,300,59,dark,cream,0)
        +times(6,j=>box(41+j*[62,38,50][i],73,50,59,j%2?leaf:green,dark,0)+text(66+j*[62,38,50][i],110,j+1,20,dark))
        +text(220,173,['Too long','Too short','A perfect fit'][i],22,gold),
        ['Gaps add extra space.','The tiles cover each other.','6 equal tile lengths cover the path.'][i]],
      'Which way measures the path correctly?',['Edges just touch','Leave gaps','Stack the edges'],
      'Each space on the path should be covered once.','Measure with equal units from end to end, without gaps or overlaps.')),

  'g3-math': lab('Moonrise bakery','Fill trays for a midnight picnic and cut a pie into fair shares.',
    step('Equal trays','Lay out 4 trays of 3 buns. Try adding one more tray.',
      [range('Trays',1,5,2)],n=>[times(n,i=>at(220+(i-(n-1)/2)*76,86,box(-30,-62,60,124,brass,gold,10)
        +times(3,j=>dot(0,j*38-38,16,gold,cream)+path(`M-7 ${j*38-41}q6-7 12-4`,brass,3))))
        +text(220,181,`${n} × 3 = ${n*3}`,24),`${Array(n).fill(3).join(' + ')} = ${n*3} buns`],
      'How many buns fit on 4 trays of 3?',['12','7','9'],
      'Add 3 four times.','Multiply the number of equal groups by the size of each group.'),
    step('Share twelve','Split 12 treats between 2, 3, 4 or 6 friends.',
      [pick('Friends','2','3','4','6')],i=>{
        const n=[2,3,4,6][i], w=372/n;
        return [times(n,j=>box(37+w*j,28,w-6,128,dark,green,12)+times(12/n,k=>dot(34+w*(j+.5),92+(k-(12/n-1)/2)*20,9,gold,cream)))
          +text(220,185,`12 ÷ ${n} = ${12/n}`,22),`${n} friends get ${12/n} treats each.`];
      },'If 3 friends share 12 equally, how many does each get?',['4','3','9'],
      'Choose 3 friends and count one share.','Division can find the size of each equal group.'),
    step('One slice','Change the number of equal slices. Watch the golden slice.',
      [range('Equal slices',2,8,3)],n=>{
        const a=2*Math.PI/n;
        return [dot(220,103,87,brass,gold)+dot(220,103,79,'#b9594d',cream)
          +path(`M220 103V24A79 79 0 0 1 ${220+79*Math.sin(a)} ${103-79*Math.cos(a)}Z`,gold,1,gold)
          +times(n,i=>at(220,103,path('M0 0V-85',dark,2),1,360*i/n))+text(65,114,'1/'+n,31,gold),
          `1 out of ${n} equal slices is 1/${n} of this pie.`];
      },'One of 6 equal slices is what fraction of a pie?',['1/6','6/1','1/5'],
      'The bottom number counts all equal pieces.','A unit fraction names one equal part of a whole.')),


  'g4-math': lab('Mosaic secrets','Design a border for a palace with a hundred tiny windows.',
    step('The same half','Split each half of the lower border into smaller pieces.',
      [range('Pieces per half',1,6)],n=>[fractionStrip(36,2,1)+fractionStrip(119,2*n,n)
        +path('M200 24V176',cream,1),`1/2 = ${n}/${2*n}. Both colors change at the same spot.`],
      'Which fraction covers exactly half of the same border?',['3/6','2/6','4/6'],
      'Make three pieces in each half.','Cutting each part into the same number of smaller pieces preserves the fraction.'),
    step('Choose the whole','Compare half a long border with three quarters of a shorter one. Match the lengths.',
      [pick('Lower border','Short','Equal length')],i=>[fractionStrip(36,2,1)+fractionStrip(119,4,3,i?336:176)
        +path('M200 24V176',cream,1),i?'On equal borders, 3/4 covers more than 1/2.':'On this short border, 3/4 covers less length.'],
      'Which covers more length on equal borders?',['3/4','1/2','Both cover the same'],
      'Compare the golden lengths after matching the wholes.','Use equal wholes to compare how much two fractions cover.'),
    step('A wall in parts','Grow the wall to 14 columns. Count a strip of ten and the extra columns separately.',
      [range('Columns',10,17,12)],n=>[tiles(40,43,21*n,105,n,5,i=>i<10?green:gold)
        +text(145,32,'10',18,green)+text(145,176,'5 × 10',20,green)
        +(n===10?'':text(250+10.5*(n-10),32,n-10,18,gold)+text(278+8*(n-10),176,`5 × ${n-10}`,20,gold)),
        `5 × ${n} = 50 + ${5*(n-10)} = ${5*n} tiles`],
      'How many tiles cover 5 rows of 14?',['70','54','19'],
      'Combine 5 rows of ten and 5 rows of four.','An area model splits a large product into smaller products you can add.')),

  'g5-math': lab('The glassworks','Piece together stained glass and stack jewel-colored cubes.',
    step('Add matching pieces','Cut a half into quarters, then slide a quarter beside it.',
      [pick('Glass','Two pieces','Cut the half','Join')],i=>[
        tiles(52,56,336,65,i?4:2,1,x=>x<(i?2:1)?green:'#3a6967')
        +box(i===2?220:250,i===2?56:123,84,65,gold,dark,1)
        +text(136,43,i?'2/4':'1/2',22,green)+text(i===2?262:292,i===2?96:164,'1/4',21,dark),
        ['1/2 and 1/4 are different-sized units.','One half is two quarters.','2/4 + 1/4 = 3/4.'][i]],
      'What is 1/2 + 1/4?',['3/4','2/6','1/6'],
      'Count both pieces in quarters.','Use a common denominator to add pieces of equal size.'),
    step('Tint the glass','Tint 3 full columns and 7 extra panes in a window of 100.',
      [range('Tenths',0,9,2),range('Hundredths',0,9,4)],(t,h)=>[
        tiles(40,22,160,160,10,10,(x,y)=>x<t?green:x===t&&y<h?gold:'#48716e')
        +text(308,66,t===1?'1 tenth':`${t} tenths`,22,green)+text(308,103,h===1?'1 hundredth':`${h} hundredths`,22,gold)
        +text(308,151,`0.${t}${h}`,32),`${10*t+h} out of 100 panes are tinted.`],
      'How many hundredths are in 0.37?',['37','7','307'],
      'Each full column has 10 panes.','Three tenths and seven hundredths make thirty-seven hundredths.'),
    step('Stack crystal cubes','Build a 4 by 3 base. Slide up to three layers.',
      [range('Layers',1,4)],n=>[times(n,k=>times(3,j=>times(4,i=>at(185+(i-j)*23,123+(i+j)*10-k*22,
        path('M0-10 23 0 0 10-23 0Z',dark,1,cream)+path('M-23 0 0 10V32L-23 22Z',dark,1,k%2?gold:green)
        +path('M23 0 0 10V32L23 22Z',dark,1,k%2?brass:leaf)))))+text(358,92,'4 × 3',23)+text(358,125,`× ${n}`,23,gold),
        `12 cubes per layer × ${n} = ${12*n} cubic units`],
      'What is the volume of a 4 × 3 × 3 prism?',['36 cubic units','12 cubic units','10 cubic units'],
      'How many cubes fit in a layer? How many layers?','The volume of a rectangular prism counts unit cubes in all its layers.')),

  'g6-math': lab('The ink maker','Mix a signature color, set a pouring rate and balance the books.',
    step('A recipe in order','Mix 2 drops of blue and 3 of gold. Reverse the order of the ratio.',
      [range('Blue drops',1,5),range('Gold drops',1,5,2),pick('Read from','Blue first','Gold first')],(b,g,i)=>{
        const ratio=i?`${g} gold to ${b} blue`:`${b} blue to ${g} gold`;
        return [times(b,j=>dot(61+j*29,43,11,blue,cream))+times(g,j=>dot(379-j*29,43,11,gold,cream))
          +path('M153 75V157Q153 177 173 177H267Q287 177 287 157V75',cream,3)
          +box(157,171-9*(b+g),126,9*(b+g),`hsl(${50+157*b/(b+g)},55%,65%)`)
          +box(170,87,100,43,dark,cream,9)+text(220,116,`${i?g:b} to ${i?b:g}`,23,cream),ratio];
      },'For 2 blue drops and 3 gold, what is the ratio of gold to blue?',['3 to 2','2 to 3','3 to 5'],
      'Read gold first.','A ratio compares quantities in the order named.'),
    step('One minute of ink','Pour at a steady rate. Find the amount poured in one minute.',
      [range('Minutes',1,6,4)],n=>[bars(['1','2','3','4','5','6'],[3,6,9,12,15,18],18,n-1),`${3*n} mL ÷ ${n} min = 3 mL per minute`],
      'A steady pour fills 12 mL in 4 minutes. What is the unit rate?',['3 mL/min','4 mL/min','48 mL/min'],
      'Divide the volume by the number of minutes.','A unit rate gives the amount for one unit of the other quantity.'),
    step('The balance test','Find the missing weight x that balances a 9 g jar with x + 4 grams.',
      [range('Missing weight x',1,9,3,' g')],x=>[
        path('M220 78 174 177H266Z',gold,2,brass)+at(220,78,path('M-126 0H126',cream,5)
          +box(-158,-48,64,45,green)+text(-126,-18,`${x} + 4`,19,dark)+box(94,-48,64,45,gold)+text(126,-18,9,21,dark),1,(5-x)*2.6)
        +dot(220,78,8,dark,cream)+text(220,164,x+4===9?'=':x+4>9?'&gt;':'&lt;',26),
        `${x} + 4 = ${x+4} g. ${x===5?'In balance!':x>5?'Too heavy.':'Too light.'}`],
      'Which x makes x + 4 = 9 true?',['5','13','4'],
      'Subtract 4 from the total.','An equation is true when both sides have equal value.')),

  'g7-math': lab('Balloon festival','Plan a floating parade, from supply costs to altitude.',
    step('The hire fee','Compare two price plans. Change the number of balloons and watch the cost per balloon.',
      [pick('Plan','$2 each','Plus $3 fee'),range('Balloons',1,5,2)],(i,n)=>{
        const fee=i*3;
        return [trend([1,2,3,4,5].map(k=>2*k+fee),13,n-1,[1,2,3,4,5]),
          `$${2*n+fee} ÷ ${n} = $${((2*n+fee)/n).toFixed(2)} each (rounded)`];
      },'Which cost is proportional to the number of balloons?',['$2 each, no fee','$2 each plus a $3 fee','A flat $8 total'],
      'Try one balloon and four. Does the price per balloon stay the same?','A proportional relationship has a constant ratio of cost to quantity for positive quantities.'),
    step('A sky full of color','Turn 35 out of 100 balloons gold. Compare that share with the whole sky.',
      [range('Golden balloons',0,100,20)],n=>[stars+times(100,i=>at(32+i%20*19.8,28+Math.floor(i/20)*36,
        path('M0 7q4 4 0 8',cream,1)+dot(0,0,8,i<n?gold:leaf,i<n?cream:green))),`${n} out of 100 = ${n}%`],
      'What fraction of the balloons is 35%?',['35/100','35/65','100/35'],
      'The whole sky holds 100 balloons.','A percent is a rate per hundred.'),
    step('Above and below','Use the ridge as zero. Drop 3 m below it, then climb 5 m.',
      [range('Height from ridge',-4,4,0,' m')],h=>[hills+path('M30 103H404',cream,1)
        +times(9,i=>text(59,109+(i-4)*20,number(4-i),17,i===4?gold:cream))
        +balloons(237,103-h*20,1)+text(355,94,'Ridge',19)
        +(h?arrow(193,103,193,103-h*20):''),h===0?'At the ridge, 0 m.':`${Math.abs(h)} m ${h>0?'above':'below'} the ridge.`],
      'Starting at −3 m, a climb of 5 m ends where?',['+2 m','−8 m','−2 m'],
      'Climb 3 m to zero. How much farther can you climb?','Positive and negative values show direction from a chosen zero.')),

  'g8-math': lab('The mountain lift','Design a cable route and predict the climb above the valley.',
    step('Rise over run','Move the lift along a cable that rises 2 m per horizontal meter.',
      [range('Horizontal run',1,6,2,' m')],n=>[
        hills+path('M53 168L389 36',cream,3)+path(`M53 168h${n*56}v-${n*22}`,gold,2)
        +at(53+n*56,168-n*22,path('M0 0V16',cream)+box(-22,16,44,28,red,cream)+box(-16,20,32,12,dark),Math.min(.94,.42*n))
        +text(53+28*n,191,n+' m',18,gold)+text(24+56*n,157-n*22,2*n+' m',18,cream),
        `Slope = ${n*2} m ÷ ${n} m = 2 (diagram not to scale)`],
      'A cable rises 8 m in a horizontal run of 4 m. Its slope is…',['2','4','1/2'],
      'Divide vertical change by horizontal change.','Slope measures output change per unit of input change.'),
    step('The launch platform','Raise the starting point of h = 2x + b. Look at x = 0.',
      [range('Platform height b',0,6,1,' m')],b=>[trend([0,1,2,3,4,5].map(x=>2*x+b),16,0),
        `h = 2x + ${b}. At x = 0, the height is ${b} m.`],
      'In h = 2x + 5, how high is the platform at x = 0?',['5 m','2 m','0 m'],
      'Set x to zero.','The constant term gives the starting value, even when it is nonzero.'),
    step('A straight cable','Set a 4 m run and a 3 m rise. Compare the squares of the lengths.',
      [range('Run',2,6,3,' m'),range('Rise',2,5,2,' m')],(a,b)=>[
        triangle(39,166,26,a,b)+text(319,89,`${a}² + ${b}²`,23,gold)+text(319,127,`= ${a*a+b*b}`,26),
        `Cable = √${a*a+b*b} ≈ ${number(Math.hypot(a,b))} m`],
      'Which cable spans the hypotenuse of a right triangle with legs 4 m and 3 m?',['5 m','7 m','12 m'],
      'Find the positive square root of 16 + 9.','For a right triangle, the square of the hypotenuse equals the sum of the squares of its legs.')),


  'g9-math': lab('The fountain clock','Program the courtyard fountain before the reservoir fills.',
    step('Undo a rule','Isolate t in 3t + 6 = 18 by doing the same operation to both sides.',
      [pick('Operations','Start','Subtract 6','Then divide by 3')],i=>[
        text(220,56,['3t + 6 = 18','3t = 12','t = 4'][i],32)
        +times(i===2?1:3,j=>box(47+j*78,82,73,41,green)+text(83+j*78,109,'t',22,dark))
        +(i===0?box(281,82,111,41,gold)+text(336,109,'6',22,dark):'')
        +text(220,167,['3 × 4 + 6 = 18','3 × 4 = 12','4 = 4'][i],22,gold),
        ['Test t = 4 in the original rule.','Both sides are smaller by 6.','Both sides are one third as large.'][i]],
      'Which equation has the same solution as 3t + 6 = 18?',['3t = 12','3t = 18','t + 6 = 6'],
      'Remove six from both sides.','Reversible operations on both sides preserve the solutions of an equation.'),
    step('Read the parameters','Adjust the flow and starting water. Read the model V = rt + b after 3 minutes.',
      [range('Flow r',1,4,2,' L/min'),range('Start b',0,6,1,' L')],(r,b)=>[
        bars(['0 min','1 min','2 min','3 min'],[0,1,2,3].map(t=>r*t+b),18,3),`V = ${r} L/min × 3 min + ${b} L = ${3*r+b} L`],
      'In V = 2t + 6, with liters and minutes, what are the units of 2?',['Liters per minute','Minutes','Liters'],
      'Multiplying the rate by minutes should leave liters.','The slope has units of output per input. The initial value has units of output.'),
    step('Watch the overflow','A 15 L tank starts at 3 L and gains 3 L per minute. Find when the line stops fitting.',
      [range('Time',0,7,2,' min')],t=>{
        const v=3*t+3;
        return [bars(['Line (L)','Tank (L)'],[v,Math.min(15,v)],24,0)
          +path('M34 89.75H64M193 89.75H244M375 89.75H406',red,2),`${v>15?(v-15)+' L spills over.':'No spill.'} The model predicts ${v} L.`];
      },'At which time does V = 3t + 3 first reach the capacity of 15 L?',['4 min','5 min','6 min'],
      'Set 3t + 3 equal to 15.','A linear prediction can fail outside the real system’s limits.')),

  'g10-math': lab('Shadow theater','Resize a triangular puppet and find out when the shadow keeps its shape.',
    step('Similar shadows','Resize the legs of a right triangle independently until both ratios match.',
      [range('Base',4,9,5),range('Height',3,6,3)],(a,b)=>[
        triangle(32,158,22,3,2)+triangle(168,158,22,a,b,'#795336'),
        `Base ratio ${a}/3 and height ratio ${b}/2 ${2*a===3*b?'match. The triangles are similar.':'differ. Try another pair.'}`],
      'A right triangle with legs 3 and 2 has a similar copy with corresponding legs 9 and…',['6','5','4'],
      'The first length tripled.','Similar figures have the same scale factor for every corresponding length.'),
    step('Light on the screen','Scale a 2 by 2 square. Count how many original squares fit.',
      [range('Scale factor',1,4,2)],k=>[
        tiles(33,82,38,38,2,2,()=>gold)+arrow(99,101,156,101)
        +tiles(196,101-19*k,38*k,38*k,2*k,2*k,(x,y)=>(Math.floor(x/2)+Math.floor(y/2))%2?leaf:green)
        +times(k*k,i=>box(196+i%k*38,101-19*k+38*Math.floor(i/k),38,38,'none',cream,0)),
        `Area grows from 4 to ${4*k*k} square units, a factor of ${k*k}.`],
      'If every length triples, what happens to the area?',['It grows by a factor of 9','It triples','It grows by a factor of 6'],
      'Count the new columns and rows of original squares.','Scaling both dimensions by k multiplies area by k².'),
    step('A proof in clues','Reveal evidence for two right triangles. Which clues justify similarity?',
      [pick('Evidence','Picture','Right angles','Leg ratios')],i=>[
        times(2,j=>at(56+171*j,156,path(`M0 0H${81+81*j}V-${54+54*j}Z`,green,2,'#265853')
          +(i?path(`M${71+81*j} 0v-10h10`,cream):'')
          +(i===2?text(41+41*j,23,3+3*j,18)+text(99+81*j,-22-28*j,2+2*j,18):''))),
        ['They look alike. Is that proof?','One equal angle alone is insufficient.','6/3 = 4/2 and the included angles are both 90°.'][i]],
      'What proves these triangles similar?',['Two proportional sides and the same included angle','One equal angle','The drawing looks right'],
      'Use the two sides that meet at the right angle.','The side-angle-side similarity criterion connects the measured facts to a conclusion.')),

  'g11-math': lab('A night of comets','Study an illuminated night show with doubling lights and curved flight paths.',
    step('Doubling lights','Start with two lights. Advance one beat at a time.',
      [range('Beat',0,4,1)],n=>[hills+shapes(2*2**n,69,36,42,gold),
        `2 × 2^${n} = ${2*2**n} lights`],
      'A display starts at 2 and doubles each beat. How many lights after four beats?',['32','16','10'],
      'Multiply by 2 four times, starting at 2.','Exponential growth multiplies by the same factor in equal intervals.'),
    step('Two crossings','Trace h = 9 − (t − 3)². Find both moments at height 5.',
      [range('Time',0,6,1,' s')],t=>[
        stars+path('M46 98H394',gold,2)+trend([0,5,8,9,8,5,0],10,t),
        `At ${t} s, height is ${9-(t-3)**2} m. The gold line marks 5 m.`],
      'When is this comet at 5 m?',['At 1 s and 5 s','Only at 3 s','At 0 s and 6 s'],
      'Look on both sides of the peak.','A quadratic can have two solutions at the same height.'),
    step('Where the model works','Probe h = √(36 − t²) for a show that starts at t = 0.',
      [range('Time',-2,8,2,' s')],t=>{
        const legal=t>=0&&t<=6;
        return [path('M38 119H402',cream)+path('M148 119H364',green,6)
          +times(11,i=>dot(40+i*36,119,5,cream)+text(40+i*36,150,number(i-2),18))
          +arrow(40+(t+2)*36,75,40+(t+2)*36,107,legal?gold:red)
          +text(220,48,`36 − t² = ${number(36-t*t)}`,23),
          t<0?'Before the show. Algebra allows this time, the story does not.':legal?`Height ≈ ${number(Math.sqrt(36-t*t))} m.`:'No real square root for this input.'];
      },'What domain fits both the show and the real-valued formula?',['0 ≤ t ≤ 6','−6 ≤ t ≤ 6','All t ≥ 0'],
      'Require a nonnegative time and a nonnegative radicand.','A useful domain respects both the algebra and what the variable represents.')),

  'g12-math': lab('The listening study','Use a fictional study of music and recall to investigate the limits of evidence.',
    step('Summarize a sample','Change one of five recall scores. Compare the mean and median.',
      [range('Fifth score',0,10,8)],n=>{
        const scores=[4,5,6,7,n];
        return [bars(['A','B','C','D','E'],scores,10,4),`Mean = ${number(sum(scores)/5)}. Median = ${[...scores].sort((a,b)=>a-b)[2]}.`];
      },'What is the sample mean of 4, 5, 6, 7 and 8?',['6','5','7'],
      'Divide the sum of all five observations by five.','A sample statistic summarizes the observed data. One extreme value can pull the mean.'),
    step('Assign listening groups','Compare groups by musical training. Try a chance assignment and reshuffle.',
      [pick('Assignment','By training','Random draw','Reshuffle')],mode=>{
        // Fixed examples let the learner revisit and compare the same draws.
        const order=[[0,1,2,3,4,5,6,7],[3,6,0,7,4,1,5,2],[6,4,2,7,0,3,5,1]][mode];
        const trained=order.slice(0,4).filter(n=>n<4).length;
        return [panels(['Music','Quiet'],-1,[0,1].map(group=>times(4,j=>{
          const n=order[group*4+j];
          return at((j%2-.5)*57,Math.floor(j/2)*53-37,dot(0,0,22,n<4?gold:green)+text(0,7,n<4?'T':'U',19,dark));
        }))),`T = trained. U = untrained. Music has ${trained} trained, quiet has ${4-trained}.`];
      },'What helps separate the effect of music from prior training?',['Randomly assign each listener to a condition','Place trained listeners together','Include only high scorers in music'],
      'Look for a method that avoids sorting by a pre-existing trait.','Random assignment reduces systematic confounding on average, though individual draws may be uneven.'),
    step('Qualify a finding','Compare the same two-point gap under different sampling and measurement plans.',
      [pick('Study design','Club volunteers','Different tests','School sample')],i=>[
        bars(['Music','Quiet'],[8,6],10,0),
        ['One music club volunteered. Both groups took the same test.','A random school sample took unequal tests. Music got easier words.','Random school sample, random assignment, same test. Some uncertainty remains.'][i]],
      'If only music club members volunteered, what is the strongest description?',['This group averaged two more points with music','Music helps every learner','The gap will always be two points'],
      'Keep the population and the size of the observed gap in view.','Sampling limits generalization. Unequal measurements can also distort a comparison.')),


  'g0-science': lab('The secret garden','Follow a tiny visitor from a leaf to a little red wagon.',
    step('Look closely','Move the lens from the leaf to the visitor. Say what you see.',
      [pick('Look at','Leaf','Ladybug','Rain')],i=>[
        hills+tree(62,168,1.4)+tree(389,170)+dot(220,100,80,dark,gold)+dot(220,100,74,'none',cream)
        +path('M279 157 310 188',brass,12)
        +[sprig(220,99,.96),ladybug(220,103,1.4),rain(220,104,3)][i],
        ['A green leaf has lines.','A red bug has six spots.','Three drops shine.'][i]],
      'What do you see on the bug?',['Six spots','A wish','A dream'],
      'Look at the dots on the red wings.','An observation is something you notice, like six spots.'),
    step('Help it grow','Give a garden plant both light and water.',
      [pick('Garden care','Light','Water','Both')],i=>[
        hills+(i!==1?sun(85,56):'')+(i?rain(307,77,3):'')+tree(220,185,i===2?1.6:.72),
        ['The plant needs water too.','The plant needs light too.','With both, the plant can grow.'][i]],
      'What does this plant need to grow?',['Light and water','Only a toy','Only a stone'],
      'Try both kinds of care.','Plants need resources like light and water.'),
    step('Move the wagon','Try a push and a pull from the left side.',
      [pick('Wagon','Rest','Push','Pull')],i=>[
        hills+path('M36 168H404',cream)+fade(cart(218,166,1.4))
        +cart([218,339,106][i],166,1.4)+(i?arrow(218,99,i===1?335:105,99):''),
        ['The wagon is still.','Push away to the right.','Pull back to the left.'][i]],
      'What moved the wagon back to the left?',['A pull','A push to the right','A color'],
      'Watch the arrow point back.','A push or a pull can start a wagon moving.')),

  'g1-science': lab('The evening concert','Make a string sing, light up a stage and find a rhythm.',
    step('A singing string','Pluck a string in the picture. Then touch it to stop it.',
      [pick('String','Still','Pluck','Damp')],i=>[
        box(33,43,374,120,brass,gold,50)+dot(220,103,54,dark,gold)
        +path('M62 82V124M378 82V124',dark,9)
        +path('M62 103H378',cream,3)
        +(i===1?times(4,j=>fade(path(`M62 103Q220 ${[12,64,142,194][j]} 378 103`,cream),.7))+text(315,59,'♪',32,gold):''),
        ['At rest, the string is quiet.','The string vibrates back and forth to make sound.','Touching the string stops the shaking and the sound.'][i]],
      'What does a sounding string do?',['Vibrate','Stay still','Give off light'],
      'Look at the curved lines when you pluck it.','A vibrating string can make sound.'),
    step('Find the hidden bug','Shine a beam on the stage so you can see the red visitor.',
      [pick('Spotlight','Off','Left','Right')],i=>{
        const x=i===1?129:312;
        return [box(35,165,370,11,brass,gold)
          +(i?fade(path(`M220 29L${x-77} 163H${x+77}Z`,gold,1,gold),.4):'')
          +box(195,15,50,27,dark,cream)+(i===2?ladybug(312,129):'')
          +(i===1?apple(125,144,gold,1.4):''),['The stage is dark.','The light falls on an apple.','Light bounces off the bug so you can see it.'][i]];
      },'Why can you see the bug with the beam on it?',['Light bounces off it','It grew bigger','It made a sound'],
      'The bug does not make its own light.','We see ordinary objects when light reflects off them into our eyes.'),
    step('Find the rhythm','Reveal one beat at a time. Guess the next sound before you show it.',
      [range('Beats shown',2,8,3)],n=>[
        times(8,i=>at(45+i*50,100,dot(0,0,21,i<n?(i%2?green:gold):dark,cream)+text(0,7,i<n?(i%2?'B':'A'):'?',20,i<n?dark:cream)))
        +text(220,162,'A = clap      B = tap',21),times(n,i=>(i?' · ':'')+(i%2?'tap':'clap'))],
      'Clap, tap, clap, tap. What comes next?',['Clap','Tap','Whistle'],
      'Listen for the pair that repeats.','Observing a pattern again and again helps us predict what comes next.')),

  'g2-science': lab('A rainy-day shelter','Find a roof that keeps a tiny traveler dry.',
    step('Choose a roof','Test three roof samples with the same five drops of rain.',
      [pick('Roof','Mesh','Cloth','Waxed sheet')],i=>[
        rain(220,53,5)+box(92,88,256,11,[green,red,gold][i],cream)
        +(i===0?times(12,j=>box(103+j*20,87,10,13,dark)):'')
        +(i<2?rain(220,130,i?2:5):'')+ladybug(220,169,.63),
        ['Five drops pass through the open mesh.','Two drops get through this cloth.','This waxed sheet keeps all the drops out.'][i]],
      'Which roof kept the bug dry in this test?',['Waxed sheet','Open mesh','Cloth'],
      'Count the drops below the roof.','Materials have different properties. A waterproof roof keeps rain out.'),
    step('Ice and water','Warm a piece of ice. Then cool the water enough to freeze it again.',
      [pick('Temperature','Frozen','Warm up','Cool again')],i=>[
        path('M103 45V166H337V45',cream,3)
        +(i===1?box(106,124,228,40,blue):at(220,109,ice(0,0,1.5)))
        +text(220,32,i===1?'Liquid':'Solid',21),
        ['Solid ice holds a shape.','Liquid water spreads out in the pan.','The water can turn back to ice.'][i]],
      'Which change can you reverse by cooling?',['Melting ice','Tearing a roof','Cutting cloth'],
      'Try cooling the melted water.','Changing between ice and liquid water is reversible.'),
    step('A fair rain test','Compare two covers. Give cover B the same amount of rain as A.',
      [range('Drops on B',1,6,2)],n=>[
        panels(['A','B'],-1,[4,n].map((drops,i)=>rain(0,-23,drops,.6)+box(-62,10,124,10,i?gold:red))),
        `A gets 4 drops. B gets ${n}. ${n===4?'Now only the cover differs.':'The rain is different too.'}`],
      'To compare the covers fairly, what should stay the same?',['Amount of rain','Cover material','Number of leaks'],
      'Change only the thing you want to test.','A fair comparison keeps important conditions the same.')),

  'g3-science': lab('Butterfly field notes','Observe a meadow through the eyes of a field scientist.',
    step('Four stages','Follow a butterfly from its egg to its adult wings.',
      [range('Life stage',1,4)],n=>[
        hills+sprig(216,136,1.6)+[dot(220,105,13,cream,gold),
          times(5,i=>dot(169+i*24,106+Math.sin(i)*5,15,green,dark))+dot(270,101,3,dark),
          path('M220 35V58M220 57C165 70 212 144 220 144S275 70 220 57Z',green,3,leaf),
          butterfly(220,89,red,3,1.4)][n-1],
        ['An egg rests on a leaf.','A caterpillar eats and grows.','A pupa develops inside its chrysalis.','An adult unfolds its wings.'][n-1]],
      'Which stage comes between caterpillar and adult butterfly?',['Pupa','Egg','Seed'],
      'Visit stage 3.','A butterfly develops from egg to caterpillar to pupa to adult.'),
    step('Different wings','Compare three butterflies of the same kind. Count spots on one side.',
      [pick('Butterfly','A','B','C')],i=>[
        panels(['A','B','C'],i,[2,3,4].map(n=>butterfly(0,-11,gold,n,.94))),
        `Butterfly ${['A','B','C'][i]} has ${i+2} spots on each side.`],
      'What varies in these butterflies?',['Number of spots','Number of wings','Kind of animal'],
      'Look at one side of each butterfly.','Members of the same kind can show different versions of a trait.'),
    step('A place to grow','Find a site with nectar for these adults and the right food leaves for their young.',
      [pick('Site','Rock ledge','Flower bed','Meadow')],i=>[
        hills+sun(68,52,.75)+(i?times(3,j=>flower(110+64*j,162-j%2*20)):'')
        +(i===2?sprig(344,135):'')+butterfly(226,66,gold,3,.75),
        ['Bare rocks. No food plants in view.','Nectar flowers only.','Flowers and caterpillar food leaves grow together.'][i]],
      'Which site has food for both stages in this survey?',['Meadow','Rock ledge','Flower bed'],
      'Check for both flowers and food leaves.','Evidence about available resources helps explain where organisms can survive.')),

  'g4-science': lab('Canyon railway','Trace energy through a toy train and watch water reshape its track.',
    step('Pass the energy','Trace a moving marble striking a second marble of the same size.',
      [pick('Moment','Approach','Contact','After')],i=>[
        path('M42 150H398',cream,3)+dot([83,167,167][i],122,27,gold,cream)+dot(i===2?335:223,122,27,blue,cream)
        +(i===0?arrow(84,66,155,66):i===2?arrow(294,66,365,66):spark(195,82,1.5)),
        ['Gold moves. Blue is still.','The marbles touch.','Blue rolls away. Gold stops in this ideal collision.'][i]],
      'Where did the blue marble get its motion energy?',['From the moving gold marble','From its blue color','From waiting'],
      'Look at which object was moving before contact.','Energy can transfer between objects during a collision.'),
    step('The soft stop','Compare a slow cart with a faster cart pushing a spring to its shortest length.',
      [range('Incoming speed',1,4,1,' m/s')],v=>{
        const x=175+v*38;
        return [path('M32 149H407V66',cream,3)+cart(x-45,147,1.4)
          +path(`M${x} 119`+times(17,j=>`L${x+(407-x)*(j+1)/17} ${j===16?119:j%2?106:132}`),gold,3)
          +arrow(x-93,73,x-93+v*26,73,green),`At ${v} m/s, this spring compresses ${v*2} cm.`];
      },'In this model, which speed compresses the spring most?',['4 m/s','2 m/s','1 m/s'],
      'Look for the shortest spring after impact.','A moving object can change the shape of another object when they interact.'),
    step('Traveling sand','Track the golden sand as a stream flows down the canyon.',
      [range('Time',0,5,1,' min')],t=>[
        hills+path('M14 59Q153 57 219 119T426 168',blue,43)
        +times(24,i=>dot(40+(i%6)*7+t*60,[53,62,85,122,146,157][t]+Math.floor(i/6)*6,3,gold,brass))
        +arrow(245,81,338,108),`Sand moves from the upper bank toward a bend. ${t*60} cm downstream in the model.`],
      'What carries the sand downstream?',['Moving water','A change of color','Sunlight alone'],
      'Watch the golden grains move along the blue stream.','Flowing water can erode land and transport sediment.')),


  'g5-science': lab('The living pond','Follow the water and discover who eats whom around a pond.',
    step('Changing form','Watch 100 g of ice melt in a dish. Compare the mass of each form.',
      [range('Melted',0,10,3,' tenths')],n=>[
        box(52,136-6*n,336,6*n,blue)
        +times(10-n,i=>ice(80+i%5*66,119-6*n-Math.floor(i/5)*33,.43))
        +path('M50 31V137H390V31',cream,3)+text(220,171,`${100-10*n} g ice + ${10*n} g water`,21),
        'The total mass of ice and liquid water stays 100 g.'],
      'If 60 g of the ice melts, how much ice remains?',['40 g','60 g','100 g'],
      'Subtract the liquid mass from the starting mass.','Changing form shifts mass between solid and liquid. The sum stays the same in this dish.'),
    step('Keep the vapor','Compare an open jar with a sealed jar after 10 g of water evaporates.',
      [pick('Jar','Before','Open','Sealed')],i=>[
        box(110,i?140:130,220,i?33:43,blue)+path('M108 59V175H332V59',cream,3)
        +(i===2?box(98,48,244,13,gold):'')
        +(i?times(10,j=>dot(132+j%5*44,(i===1?18:86)+Math.floor(j/5)*21,5,cream)):'')
        +text(220,165,i?'90 g liquid':'100 g liquid',19,dark),
        ['100 g of water in the jar.','10 g of vapor has left. Only 90 g of water remains.','90 g liquid + 10 g vapor = 100 g of water inside.'][i]],
      'How much water stays inside the sealed jar in all forms?',['100 g','90 g','110 g'],
      'Count the water vapor trapped above the liquid.','In a closed system matter stays inside, even when a liquid becomes a gas.'),
    step('The feeding trail','Trace food from pond algae to a snail and then a fish that eats snails.',
      [pick('Follow','Algae','Snail','Fish')],i=>[
        panels(['Algae','Snail','Fish'],i,[sprig(0,-8,.69),at(0,-7,snail(0,0),.8),fish(0,-9,.73)])
        +(i>=1?arrow(135,87,176,87):'')+(i===2?arrow(266,87,304,87):''),
        ['Algae capture light energy.','The snail eats algae.','This fish eats the snail.'][i]],
      'Which way does food energy move in this chain?',['Algae → snail → fish','Fish → algae → snail','Snail → algae → fish'],
      'Follow the food to its eater.','Feeding transfers matter and energy from one organism to another.')),

  'g6-science': lab('Rainwatch ridge','Trace a storm and decide what a row of rain gauges can tell you.',
    step('Water on the move','Follow a drop from lake to cloud to hillside.',
      [pick('Water cycle','Evaporation','Condensation','Rain','Runoff')],i=>[
        hills+sun(62,52,.83)+path('M0 175Q86 146 176 178L214 206H0Z',blue,1,'#347582')
        +path('M169 197 340 92 440 174V206H169Z',green,2,'#42745c')
        +cloud(243,47)
        +[arrow(119,152,166,62),arrow(173,44,216,44),rain(322,80,2,.73),arrow(318,116,193,191)][i],
        ['Sunlight helps lake water enter the air as vapor.','Cooling vapor forms tiny liquid droplets.','Drops fall from the cloud onto land.','Gravity carries water downhill toward the lake.'][i]],
      'What supplies energy for evaporation from the lake?',['Sunlight','The shape of a gauge','The number of clouds alone'],
      'Trace energy entering the lake.','Solar energy helps move water from the surface into the atmosphere.'),
    step('Control the test','Test how slope affects runoff. Match both trays except for slope.',
      [pick('Rain in tray B','Extra','Same amount'),pick('Soil in tray B','Clay','Sand')],(rainMatch,soilMatch)=>[
        panels(['A · 5°','B · 20°'],-1,[0,1].map(j=>rain(0,-37,j&&!rainMatch?5:3,.72)+at(0,12,
          box(-62,-7,124,14,j&&!soilMatch?red:gold,cream),1,j?20:5))),
        `A has sand and 3 drops. B has ${soilMatch?'sand':'clay'} and ${rainMatch?3:5} drops. ${rainMatch&&soilMatch?'Only slopes differ.':'Try matching them.'}`],
      'If slope is the variable we change, what should we measure?',['Water that runs off','Different amounts of rain to add','Different soils to use'],
      'Choose the outcome that could respond to a change in slope.','A controlled comparison changes slope and measures runoff with rain and soil held constant.'),
    step('Repeated readings','Uncover all five rain gauge readings, then compare the range with the first reading.',
      [range('Gauges',1,5,2)],n=>{
        const data=[11,13,10,12,14].slice(0,n);
        return [bars(data.map((_,j)=>j+1),data,15,n-1),`Mean ${number(sum(data)/n)} mm. Range ${Math.max(...data)-Math.min(...data)} mm.`];
      },'What is the range of 11, 13, 10, 12 and 14 mm?',['4 mm','12 mm','14 mm'],
      'Subtract the lowest reading from the highest.','Repeated measurements reveal variation that one reading cannot show.')),

  'g7-science': lab('An oak in miniature','Zoom from a leaf to a cell and back out to a whole forest.',
    step('A closer look','Zoom into a leaf until the small compartments of its tissue appear.',
      [pick('View','Tree','Leaf','Cells')],i=>[
        [hills+tree(220,187,1.88),sprig(220,100,2.3),times(3,j=>times(5,k=>at(74+73*k,49+54*j,
          box(-34,-24,68,48,'#396957',green,11)+dot(-6,0,12,dark,cream)+times(4,m=>dot(m%2?24:-24,m<2?-12:12,6,leaf,green)))))][i],
        ['A tree is a living organism.','A leaf contains several tissues.','Each outlined compartment represents a plant cell.'][i]],
      'What are the basic living units in leaf tissue?',['Cells','Whole trees','Shadows'],
      'Look at the smallest compartments.','Living things consist of one or more cells.'),
    step('Two influences','Compare a fictional trait model. Change inherited potential and available light separately.',
      [pick('Inherited form','A','B'),pick('Light','Shade','Sun')],(form,light)=>{
        const h=6+form*3+light*4;
        return [hills+(light?sun(340,47):cloud(334,55))+tree(161,177,h/8)+text(318,140,h+' cm',23),
          `Form ${form?'B':'A'} in ${light?'sun':'shade'} reaches ${h} cm in this model.`];
      },'If form A grows taller in sunlight, what can influence height besides inheritance?',['Environment','Only inherited form','The name of the plant'],
      'Compare the same form under two light conditions.','A trait can reflect both inherited information and the environment.'),
    step('Who gets the acorns?','Change the acorn supply shared by squirrels and jays. Each group needs 6 in this model.',
      [range('Acorns',4,16,8)],n=>[
        panels(['Squirrels','Jays'],-1,[Math.ceil(n/2),Math.floor(n/2)].map(count=>
          times(count,j=>acorn((j%4-1.5)*39,Math.floor(j/4)*48-33,.83)))),
        `Squirrels get ${Math.ceil(n/2)}, jays get ${Math.floor(n/2)}. ${n<12?'At least one group falls short.':'Both groups have enough.'}`],
      'What interaction can arise when two groups need the same scarce food?',['Competition','Unlimited growth','No interaction'],
      'Look at the short supply below 12.','Populations that depend on the same limited resource can compete.')),

  'g8-science': lab('Pit lane physics','Time a cart, change its motion and account for every atom in a model reaction.',
    step('Average speed','Time a 60 m trip. Double the travel time and compare speeds.',
      [range('Elapsed time',3,12,5,' s')],t=>[
        path('M41 132H401',cream,3)+times(7,i=>path(`M${41+i*60} 135v8`,cream)+text(41+i*60,167,i*10,18))
        +times(t,j=>dot(41+360*j/t,115,5,green))+cart(401,130,.74)+text(220,61,'60 m in '+t+' s',25,gold),
        `60 m ÷ ${t} s = ${number(60/t)} m/s (rounded)`],
      'What is the average speed over 60 m in 10 s?',['6 m/s','10 m/s','600 m/s'],
      'Divide distance by elapsed time.','Average speed uses total distance and total elapsed time.'),
    step('Balance the forces','A cart is rolling right. Change the push against a 3 N resistance to the left.',
      [range('Push right',0,7,1,' N')],f=>[
        path('M50 156H390',cream)+cart(202,154,1.45)
        +arrow(144,118,84,118,red)+arrow(260,118,260+20*f,118,green)
        +text(114,97,'3 N',20,red)+text(260+10*f,97,f+' N',20,green)
        +text(220,49,'Net = '+number(f-3)+' N',25),
        f>3?'The cart speeds up to the right.':f===3?'Zero net force. Its velocity stays constant.':'The cart initially slows as it moves right.'],
      'Which push keeps the cart rolling at constant velocity?',['3 N right','0 N','6 N right'],
      'Look for a net force of zero.','A net force changes velocity. Equal and opposite forces on this cart cancel.'),
    step('Account for atoms','Follow the same atoms as their bonds change in a particle model.',
      [pick('Model','Before','Count atoms','After')],i=>[
        [molecule('HH',98,75)+molecule('HH',98,135)+molecule('OO',308,105),
          times(4,j=>atom(103+54*j,70,'H'))+times(2,j=>atom(157+j*54,136,'O')),
          molecule('HOH',121,107)+molecule('HOH',317,107)][i],
        ['Two H₂ and one O₂.','Four hydrogen atoms and two oxygen atoms.','Two H₂O. The same six atoms are in new groups.'][i]],
      'What is conserved in this reaction?',['Number of atoms of each element','Number of molecules','Every original bond'],
      'Count the H and O labels before and after.','Ordinary chemical reactions rearrange atoms while preserving each element’s atom count.')),


  'g9-science': lab('The green engine','Look inside a leaf and connect its structures with the larger carbon cycle.',
    step('A plant cell tour','Inspect three structures and link each one to its job.',
      [pick('Focus','Wall','Chloroplast','Mitochondrion')],i=>[
        box(62,25,316,156,'#326654',i===0?gold:green,29)+box(70,33,300,140,'#2a554a',i===0?gold:green,25)
        +dot(124,99,28,dark,green)+dot(124,99,12,leaf)
        +times(3,j=>at(226+j*35,64+j*39,
          box(-34,-14,68,28,leaf,i===1?gold:cream,14)+times(4,k=>box(-24+k*13,-8,9,16,dark)),1,-18))
        +at(178,139,box(-32,-13,64,26,brass,i===2?gold:cream,13)+path('M-21 0l7-7 8 14 8-14 8 14 9-8',cream),1,-22)
        +[arrow(35,102,61,102),arrow(312,57,262,64),arrow(119,131,145,139)][i],
        ['A sturdy cell wall helps support the cell.','Chloroplasts capture light energy for photosynthesis.','Mitochondria carry out key steps of cellular respiration.'][i]],
      'Which structure captures light for photosynthesis?',['Chloroplast','Cell wall','Mitochondrion'],
      'Look for the green structures with inner stacks.','Specialized cell structures support different functions. Chloroplasts help capture light energy.'),
    step('Follow carbon','Compare the direction of matter transfer in photosynthesis and cellular respiration.',
      [pick('Process','Photosynthesis','Respiration')],i=>[
        (i?spark(220,37,1.7,gold):sun(220,42,.73))
        +box(22,72,142,91,dark,green)+box(276,72,142,91,dark,gold)
        +text(93,111,'CO₂',23)+text(93,142,'+ water',19)+text(347,111,'Sugar',22)+text(347,142,'+ O₂',19)
        +(i?arrow(266,117,174,117):arrow(174,117,266,117)),
        i?'Respiration releases usable energy as cells break down sugar with oxygen.':'Photosynthesis uses light energy to build sugars from carbon dioxide and water.'],
      'Where do the carbon atoms in a plant’s newly made sugars come from?',['Carbon dioxide','Sunlight','Water'],
      'Light supplies energy. Look for the input containing C.','Matter cycles between these processes while energy changes form.'),
    step('Read the variation','Compare leaf lengths from two trees. Reveal all measurements before drawing a conclusion.',
      [pick('Sample','One each','Five each')],i=>[
        times(2,g=>text(56,72+66*g,g?'B':'A',21)+path(`M96 ${76+66*g}H397`,green,1)
          +[ [6,7,8,9,10],[11,8,9,10,12] ][g].slice(0,i?5:1).map(v=>dot(107+(v-6)*46,64+g*66,9,g?gold:green)).join(''))
        +times(7,j=>text(107+46*j,171,j+6,18)),
        i?'A spans 6–10 cm. B spans 8–12 cm. The samples overlap.':'A measures 6 cm and B measures 11 cm. Only two leaves are shown.'],
      'Which statement fits all ten observations?',['Some sampled A leaves are longer than some B leaves','Every B leaf is longer','One leaf describes an entire tree'],
      'Compare the longest A leaf with the shortest B leaf.','Biological variation can make a simple conclusion from one example unreliable.')),

  'g10-science': lab('Molecule mosaic','Arrange model particles and check the boundaries of your measurements.',
    step('Read the formula','Compare H₂, O₂ and H₂O. Increase the number of molecules.',
      [pick('Formula','H₂','O₂','H₂O'),range('Molecules',1,3,2)],(i,n)=>[
        times(n,j=>molecule(['HH','OO','HOH'][i],220+(j-(n-1)/2)*129,94))
        +text(220,166,n+' × '+['H₂','O₂','H₂O'][i],24,gold),
        `Hydrogen atoms: ${i===1?0:2*n}. Oxygen atoms: ${[0,2,1][i]*n}.`],
      'How many hydrogen atoms are in 3 H₂O molecules?',['6','3','2'],
      'Multiply the coefficient by the hydrogen subscript.','A formula counts each element per molecule. A coefficient multiplies the entire formula.'),
    step('Balance an equation','Hold 2 H₂ + O₂ fixed. Choose a coefficient for H₂O that conserves both elements.',
      [range('H₂O coefficient',1,3)],n=>[
        text(220,40,`2 H₂ + O₂ → ${n} H₂O`,24)
        +times(2,i=>text(50,94+i*53,i?'O':'H',21)
          +times(i?2:4,j=>atom(97+j*29,88+i*53,i?'O':'H',.63))
          +arrow(206,88+i*53,232,88+i*53)
          +times(i?n:n*2,j=>atom(258+j*28,88+i*53,i?'O':'H',.63))),
        `H: 4 → ${2*n}. O: 2 → ${n}. ${n===2?'Balanced.':'Keep adjusting.'}`],
      'Which coefficient balances 2 H₂ + O₂ → __ H₂O?',['2','1','3'],
      'Count each element separately on the two sides.','Balanced equations have equal counts of each element on both sides.'),
    step('Define the system','A vessel contains 32 g of water and 3 g of gas. Adjust the measurement boundary.',
      [pick('Include','Water','All contents','Vessel too')],i=>[
        box(109,35,222,132,brass,cream,12)+box(119,45,202,112,dark)
        +box(119,104,202,53,blue)+times(8,j=>dot(146+j%4*49,61+Math.floor(j/4)*25,5,cream))
        +box([116,115,95][i],[100,40,22][i],[208,210,250][i],[61,121,159][i],'none',gold,4)
        +text(220,137,'32 g water',20,dark),
        ['Water only = 32 g.','Water + gas = 32 g + 3 g = 35 g.','Contents + 40 g vessel = 75 g.'][i]],
      'What mass belongs to the contents alone?',['35 g','75 g','35 mL'],
      'Include both water and gas. Exclude the vessel.','Report a unit and state which materials fall inside the measurement boundary.')),

  'g11-science': lab('The launch track','Test a rail cart’s acceleration, contact forces and energy budget.',
    step('Velocity change','Accelerate from 2 m/s to 14 m/s in different times. Compare average acceleration.',
      [range('Time interval',2,8,3,' s')],t=>[
        path('M56 29V161H397',cream,2)+path(`M56 145L${56+t*40} 49`,green,3)
        +dot(56,145,6,gold)+dot(56+t*40,49,6,gold)+text(33,151,2,19)+text(33,55,14,19)
        +text(56+40*t,186,t+' s',18)+text(225,32,'Velocity (m/s)',18),
        `(14 − 2) m/s ÷ ${t} s ≈ ${number(12/t)} m/s²`],
      'What is the average acceleration if the 12 m/s change takes 4 s?',['3 m/s²','12 m/s²','48 m/s²'],
      'Divide the change in velocity by the time interval.','Average acceleration is the change in velocity per unit of time.'),
    step('An interaction pair','Two carts push apart. Increase the mass of cart B while the interaction force stays 6 N.',
      [range('Mass of B',1,6,2,' kg')],m=>[
        path('M48 130H392',cream)+cart(156,128,1.45)+cart(284,128,1.45)
        +arrow(156,60,60,60,green)+arrow(284,60,380,60,gold)
        +text(111,43,'6 N',20,green)+text(332,43,'6 N',20,gold)
        +text(141,162,'A · 1 kg',20)+text(299,162,`B · ${m} kg`,20),
        `A accelerates at 6 m/s² left. B accelerates at about ${number(6/m)} m/s² right. Only horizontal forces shown.`],
      'Why do these two 6 N forces not cancel on cart A?',['One acts on A, the other on B','The heavier cart exerts more force','Forces cannot cancel'],
      'Identify the object receiving each force.','Interaction forces are equal and opposite and act on different objects.'),
    step('Energy budget','A cart starts from rest with 100 J of gravitational energy. Vary the energy dissipated by friction.',
      [range('Dissipated energy',0,100,20,' J',5)],n=>[
        box(40,62,360,72,green)+box(400-3.6*n,62,3.6*n,72,red)
        +text(220,42,'100 J total',21)+text(122,167,'Motion',20,green)+text(322,167,'Thermal',20,red),
        `Kinetic energy = 100 − ${n} = ${100-n} J, assuming no other energy changes.`],
      'If 30 J becomes thermal energy, what kinetic energy remains?',['70 J','100 J','130 J'],
      'Account for all 100 J of starting energy.','A frictionless model predicts more kinetic energy than one allowing thermal transfer.')),

  'g12-science': lab('The town climate desk','Use fictional town data to compare options and explain a decision.',
    step('Choose a time horizon','Compare two systems meeting equal demand. Include construction, then change the number of years.',
      [pick('Boundary','Operation only','Include construction'),range('Years',1,12,2)],(i,t)=>{
        const a=5*t+10*i,b=2*t+28*i;
        return [bars(['A','B'],[a,b],70),`A: ${a} t CO₂e. B: ${b} t CO₂e. Yearly emissions are 5 and 2 tonnes. Construction adds 10 and 28.`];
      },'Including construction, when do modeled cumulative emissions tie?',['After 6 years','After 1 year','Never'],
      'Offset the extra 18 tonnes at 3 tonnes saved per year.','A comparison depends on the chosen system boundary and time horizon.'),
    step('Weather or climate?','Switch from seven winter days to six consecutive decades of annual means.',
      [pick('Temperature record','Days','Decades')],i=>[
        i?trend([12,12.1,12.4,12.3,12.8,13],13.2,-1,['1960s','1970s','1980s','1990s','2000s','2010s'],11.8):
          trend([8,6,7,5,6,4,3],9,-1,['M','Tu','W','Th','F','Sa','Su']),
        i?'Decade averages rise overall from 12 °C to 13 °C.':'A cold week falls from 8 °C to 3 °C overall.'],
      'Which record better supports a claim about local climate change?',['Six decades of mean temperatures','One cold week','The coldest day'],
      'Compare the lengths of the records.','Weather varies in the short term. Climate describes patterns over many years.'),
    step('Plan for uncertainty','A town can plant 100 trees for $10,000 or 150 for $18,000. Change the projected survival rate for both.',
      [pick('Survival','60%','80%','100%')],i=>{
        const a=60+20*i,b=90+30*i;
        return [bars(['$10,000','$18,000'],[a,b],150),`Projected surviving trees: ${a} or ${b}. The extra $8,000 buys about ${b-a} more survivors.`];
      },'With a $12,000 budget and 80% survival, which proposal fits the model?',['Plant 100, expect about 80 survivors','Plant 150 within budget','Guarantee 100 survivors'],
      'Check the budget first, then apply the survival assumption.','A decision should make tradeoffs and uncertainty explicit. A projection is not a guarantee.'))
};

function sprig(x,y,s=1) {
  return at(x,y,path('M-57 31Q-48-40 54-27Q42 34-57 31Z',green,2,leaf)
    +path('M-65 37 45-23M-33 19-25-6M-31 19-7 23M-10 7-2-18M-10 7 19 10M13-6 20-20M13-6 35-6',dark,2),s);
}
function ladybug(x,y,s=1) {
  return at(x,y,path('M-12-28-19-39M12-28 19-39M-37-9H37M-39 5H39M-35 22H35',cream,2)
    +dot(0,-22,14,dark,cream)+dot(-5,-28,2,cream)+dot(5,-28,2,cream)
    +dot(0,5,27,red,cream)+path('M0-20V32',dark,2)
    +times(6,i=>dot(i%2?12:-12,Math.floor(i/2)*13-8,4.8,dark)),s);
}
function rain(x,y,n,s=1) {
  return at(x,y,times(n,i=>at((i-(n-1)/2)*39,i%2*7,
    path('M0-18Q-17 6 0 10Q17 6 0-18Z',cream,1,blue)+path('M-4 2V0',cream,2))),s);
}
function ice(x,y,s=1) {
  return at(x,y,box(-33,-33,66,66,blue,cream,8)
    +path('M-26 2V-23H-7M-23 22 17-18M0 15 17-2',cream,3),s);
}
function butterfly(x,y,color,n,s=1) {
  return at(x,y,times(2,i=>`<g transform="scale(${i?-1:1} 1)">`
    +path('M2-7C24-63 86-39 32 2C59 31 20 52 3 13Z',cream,2,color)
    +path('M4-5Q37-22 48-32M2 3 35 2M4 9 27 32M0-12Q3-33 16-34',dark,1.5)
    +times(n,j=>dot([31,23,19,14][j],[-22,17,-9,7][j],4.8,dark,cream))+'</g>')
    +box(-4,-19,8,42,dark,cream),s);
}
function flower(x,y) {
  return at(x,y,path('M0 0V-42',green,3)
    +times(7,i=>at(0,-42,dot(0,-13,9,red,cream),1,i*360/7))+dot(0,-42,10,gold));
}
function snail(x,y) {
  return at(x,y,box(-38,3,83,22,green,cream,10)+path('M32 3V-20M42 6 49-13',green,3)
    +dot(32,-21,4,cream)+dot(49,-14,4,cream)+dot(-11,-7,27,brass,gold)
    +path('M-5 17C21-16-17-34-27-12S-5 8-9-6',gold,3));
}
function fish(x,y,s) {
  return at(x,y,path('M-28 0-52-18V18Z',cream,1,red)+path('M-34 0Q5-46 46 0Q5 46-34 0Z',cream,2,gold)
    +dot(25,-3,4,dark)+path('M14-15Q5 0 14 13M0 2-14-4V8Z',brass,2),s);
}
function cloud(x,y) {
  return at(x,y,box(-56,0,112,22,cream,'none',11)+dot(0,-1,25,cream)+dot(-29,3,15,cream)+dot(28,1,17,cream));
}
function acorn(x,y,s) {
  return at(x,y,path('M-15-7Q-15 13 0 18Q15 13 15-7Z',cream,1,brass)
    +path('M-18-6Q0-30 18-6ZM0-16V-21',gold,2,gold),s);
}
function atom(x,y,name,s=1) {
  return at(x,y,dot(0,0,19,name==='H'?blue:red,cream)+text(0,7,name,20,dark),s);
}
function molecule(formula,x,y) {
  const single=formula.length===2;
  return at(x,y,(single?path('M-20 0H20',cream,5):path('M-36-24 0 0 36-24',cream,5))
    +[...formula].map((name,j)=>atom((j-(formula.length-1)/2)*(single?43:36),single||j===1?0:-24,name)).join(''));
}
