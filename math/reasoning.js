// Compare the purpose of an older method with what a different model reveals.
(() => {
  const comparisons = {
    counting:['A tally keeper and a scribe use different marks. Must one be mistaken?', 'Match each mark to its share of the harvest. If the totals agree, the records may simply group objects differently.'],
    fractions:['Two people cut identical loaves differently. What makes the shares fair?', 'Draw the shares on equal-length strips. Different sums of unit fractions can cover the same length.'],
    wedges:['Why might one writer group by tens and another by sixties?', 'They can name the same amount. Sixty splits evenly into thirds and quarters. Tens make a natural match for fingers. Try writing 60 in each system.'],
    proof:['Could a perfect drawing prove a rule for all right triangles?', 'Measuring supports a guess. Rearranging equal pieces without changing area can explain why the rule must work for any allowed side lengths.'],
    pi:['How can two different polygon estimates both be useful?', 'One can bound the circle from inside and the other from outside. Together they limit the possible error.'],
    chords:['A sky watcher uses Earth as the center of a chart. Does that settle which planet moves?', 'A chart can locate objects relative to the observer. A physical explanation must predict how those positions change. Test the Venus example in Explore.'],
    elimination:['One student balances grain, another subtracts rows of numbers. What stays fixed?', 'Both subtract equal quantities from equal totals. The grain sizes that satisfy the original equations also satisfy the new relation.'],
    zero:['A payment looks positive to one person and negative to another. Can both records balance?', 'Track who receives and who pays. A gain and a loss can describe one transfer from opposite sides.'],
    quadratics:['Can a negative solution make sense for both an equation and a garden length?', 'An algebraic root may satisfy the equation but fail the length condition. State what the unknown represents before choosing the answer.'],
    motion:['Can one trip have many speeds and a single speed at once?', 'A momentary speed changes. A constant average over the same time can give the same distance. Compare the areas under the graphs.'],
    khipu:['What might a knot record preserve that a total alone leaves out?', 'Positions can preserve grouping by place value. A sum alone cannot tell you what was counted or who made the record.'],
    symbols:['Do words and algebra tell different stories about a length?', 'Translate the same constraint both ways. Symbols expose a general rule, while words can keep the units and physical limits visible.'],
    logarithms:['Why could a table of sums help someone multiply before electronic calculators?', 'Products of equal-base powers add their exponents. A table lets us work in exponents, then return to the original scale.'],
    coordinates:['Is a curve still the same if two people give its points different coordinates?', 'Move the origin. The labels change, but distances between points stay fixed under translation.'],
    tangents:['Two secants have different slopes. How can they help estimate one tangent?', 'The secants measure different intervals. Shrink the intervals from both sides and check whether the slopes approach the same value.'],
    calculus:['How can finding a rate and adding many small pieces undo one another?', 'For a continuous rate, a very short interval adds approximately the rate times its width. Dividing by that width and taking the limit recovers the rate.'],
    kepler:['An orbit can be drawn from Earth or from the Sun. What evidence would help choose a physical model?', 'Compare predictions for many dates and planets, including the phases of Venus. A different coordinate origin alone cannot change the observations.'],
    galileo:['Why might a rolling ball disagree with an ideal falling object?', 'A rolling ball also rotates, and the incline changes the acceleration. Compare how distance depends on time separately from the numerical coefficient.'],
    hubble:['Can a trend survive points away from the line?', 'A fitted line summarizes many observations. Examine the residuals and uncertainty before deciding if a new explanation is needed.'],
    boyle:['Must two observers get the same pressure at the same volume?', 'Compare temperature and the amount of gas first. A pressure–volume rule depends on the conditions held fixed.'],
    huygens:['Two clocks have equal lengths but different periods. What could each observer check?', 'Compare local gravity and swing amplitude. A relationship derived for small swings has limits.'],
    ferris:['Why might two riders draw different curves for the same trip?', 'Compare where each rider starts timing and what counts as zero height. Shifts can preserve the same period and amplitude.'],
    postage:['How can the same parcel have different prices in two records?', 'Check the date, unit of weight and tariff. A new price rule changes the function even when the parcel stays the same.'],
    richter:['Why might a small difference on a scale represent a large difference in motion?', 'Compare amplitude ratios with differences of their logarithms. The representation changes, while the original measurements stay fixed.'],
    radiocarbon:['Would a sample’s age change if someone revised the starting amount in the model?', 'The object has one history. The estimated age depends on a starting assumption and measurements, and can change with better evidence.'],
    longitude:['Two clocks show different times. Must one be broken?', 'A sea watch can keep time at a reference place, while noon is observed locally. Their difference can give information about longitude.']
  };
  window.mathReasoning = (lab,lesson) => {
    const compare = lab==='history'||(lab==='function'&&!lesson.parent);
    const [question,answer] = compare && comparisons[lesson.id] || (lab==='function' ?
      ['Before changing a parameter, which point should move where?', 'Choose an input in the domain. Predict the output from the definition, then trace it. Try a boundary value. Can you find a counterexample to your first rule?'] :
      ['Which part follows from the definition?', 'Start with the smallest allowed case. Change one thing, predict the result and check it. Explain why the step repeats or find a case where it fails.']);
    const link = ['chords','kepler'].includes(lesson.id)?'sky':'proof';
    return `<details class="reasoning"><summary>${compare?'Compare perspectives':'Reason from the rule'}</summary>
      <p>${question}</p><details><summary>Consider another angle</summary><p>${answer}</p></details>
      <a href="./explore.html#play/model-${link}/0">${link==='sky'?'Test the two views of the sky':'Try a proof by induction'} →</a></details>`;
  };
})();
