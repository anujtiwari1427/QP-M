// Each 10 marks adds two objective, one short and one extended problem.
function modelQuestions(subject, total, random = Math.random) {
  const pick = n => Math.floor(random()*n);
  function shuffle(items) {
    for(let i=items.length-1;i>0;i--){
      const j=pick(i+1);
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }
  const a=3+pick(9), b=a+2+pick(5), c=2+pick(5), d=3+pick(5);
  const math=[
    [
      ['Algebra',`Solve x + ${b} = ${a+b}.`,a],
      ['Sequences',`Find the next term of ${a}, ${a+c}, ${a+2*c}, …`,a+3*c],
      ['Coordinates',`Find the distance between (${a}, 2) and (${b}, 2).`,b-a],
      ['Geometry',`A square has side ${b} cm. Find its area in cm².`,b*b],
      ['Statistics',`Find the median of ${b}, ${a}, ${b+4}.`,b],
      ['Polynomials',`Evaluate x² − ${a} at x = ${b}.`,b*b-a],
      ['Number theory',`Find the HCF of ${2*c} and ${3*c}.`,c],
      ['Trigonometry',`Evaluate ${2*d} sin 30°.`,d]
    ],[
      ['Sequences',`An arithmetic progression starts at ${a} with common difference ${c}. Find its tenth term and the sum of its first ten terms.`,`t₁₀ = ${a+9*c}. S₁₀ = 5(2 × ${a} + 9 × ${c}) = ${5*(2*a+9*c)}.`],
      ['Coordinates',`Find the midpoint and distance between A(${a}, ${c}) and B(${a+6}, ${c+8}). Show your steps.`,`Midpoint (${a+3}, ${c+4}). Distance √(6² + 8²) = 10 units.`],
      ['Probability',`A bag contains ${a} red and ${b} blue balls. Two are drawn without replacement. Find the probability of two red balls and of at least one blue ball.`,`P(RR) = ${a*(a-1)}/${(a+b)*(a+b-1)}. P(at least one blue) = 1 − P(RR).`],
      ['Quadratics',`Factor x² − ${a+b}x + ${a*b} and verify the sum and product of its roots.`,`(x − ${a})(x − ${b}). Roots ${a}, ${b}. Sum ${a+b}, product ${a*b}.`]
    ],[
      ['Geometry',`A rectangular garden has area ${a*b} m². Its length exceeds its width by ${b-a} m. Form a quadratic equation, solve for both dimensions and calculate the cost of fencing all sides at ₹${10*c} per metre.`,`w² + ${b-a}w − ${a*b} = 0. Reject −${b}. Width ${a} m, length ${b} m. Cost = ${2*(a+b)} × ${10*c} = ₹${20*c*(a+b)}.`],
      ['Linear systems',`Two notebooks and three pens cost ₹${20*a+3*c}. Three notebooks and two pens cost ₹${30*a+2*c}. Form and solve simultaneous equations. What change is due from ₹500 for four notebooks and five pens?`,`2n + 3p = ${20*a+3*c}, 3n + 2p = ${30*a+2*c}. n = ₹${10*a}, p = ₹${c}. Change ₹${500-40*a-5*c}.`],
      ['Trigonometry',`From a point on level ground, the angle of elevation to a tower top is 30°. After moving ${b} m towards the tower it is 60°. Draw the configuration and find the height and both horizontal distances.`,`For nearer distance x, x√3 = (x + ${b})/√3. Distances ${b/2} m and ${1.5*b} m. Height ${b/2}√3 m.`],
      ['Mensuration',`A closed cylindrical tank has radius 7 cm and height ${b} cm. Using π = 22/7, find its total surface area, capacity in litres and the volume remaining after one quarter is drained.`,`Area 44(7 + ${b}) = ${44*(7+b)} cm². Capacity ${154*b} cm³ = ${154*b/1000} L. Remaining ${154*b*.75} cm³.`]
    ]
  ];
  const physics=[
    [
      ['Electricity',`A ${a} Ω resistor carries ${c} A. Find the voltage in V.`,a*c],
      ['Power',`Find the power in W of a device drawing ${d} A at ${b} V.`,b*d],
      ['Charge',`How many coulombs pass in ${b} seconds at ${c} A?`,b*c],
      ['Optics',`A ray strikes a plane mirror at ${a*5}° to the normal. Give the angle of reflection in degrees.`,a*5],
      ['Circuits',`Find the equivalent resistance in Ω of ${a} Ω and ${b} Ω in series.`,a+b],
      ['Lenses',`A converging lens has focal length 1/${c} m. Find its power in dioptres.`,c],
      ['Energy',`How many joules does a ${b} W lamp use in ${d} seconds?`,b*d],
      ['Circuits',`Two ${2*a} Ω resistors are in parallel. Find the equivalent resistance in Ω.`,a]
    ],[
      ['Resistance',`A wire of resistance ${a} Ω is stretched uniformly to twice its length at constant volume and temperature. Explain the change in area and calculate the new resistance.`,`Area halves. R = ρL/A, so resistance quadruples to ${4*a} Ω.`],
      ['Optics',`A ray in air enters glass of refractive index 1.5 at 30° to the normal. Take the index of air as 1. Find sin r and the speed of light in glass if c = 3 × 10⁸ m/s.`,`Snell’s law gives sin r = 0.5/1.5 = 1/3. Speed = c/1.5 = 2 × 10⁸ m/s.`],
      ['Heating',`A current of ${c} A flows through a ${a} Ω resistor for ${d} minutes. Calculate the power and heat produced.`,`P = I²R = ${c*c*a} W. Heat = Pt = ${c*c*a*60*d} J.`],
      ['Lenses',`Thin lenses of powers +${b} D and −${a} D are in contact. Find their combined power, focal length and whether they converge or diverge parallel rays.`,`P = +${b-a} D. f = 1/${b-a} m. Positive power means converging.`]
    ],[
      ['Circuits',`Resistors of ${a} Ω and ${2*a} Ω are connected in parallel across ${4*a} V. Sketch the circuit. Find both branch currents, total current, equivalent resistance and power supplied.`,`Both branches share the same voltage. Currents 4 A and 2 A, total 6 A. R = ${4*a}/6 Ω. Power = ${24*a} W.`],
      ['Energy',`A ${a*100} W heater runs ${c} hours per day and a 50 W fan runs ${2*d} hours per day. Find their separate energy use over 30 days, the total bill at ₹${d} per kWh and the saving if heater use falls by one hour daily.`,`Heater ${3*a*c} kWh, fan ${3*d} kWh. Bill ₹${(3*a*c+3*d)*d}. Saving ₹${3*a*d}.`],
      ['Optics',`An object ${c} cm tall is placed ${4*a} cm in front of a convex lens of focal length ${2*a} cm. Draw a ray diagram, apply the lens formula, and describe the image position, height and nature.`,`Object at 2F. 1/v = 1/${2*a} − 1/${4*a}. v = +${4*a} cm. Magnification −1, height −${c} cm. Real, inverted, same size.`],
      ['Circuits',`A ${a} Ω and a ${b} Ω resistor are connected in series across ${2*(a+b)} V. Draw the circuit. Find total resistance, current, individual voltage drops and total heat released in 60 s.`,`R = ${a+b} Ω. I = 2 A. Drops ${2*a} V and ${2*b} V. Heat = I²Rt = ${240*(a+b)} J.`]
    ]
  ];
  return (subject==='Physics'?physics:math).map((pool,i)=>
    shuffle(pool).slice(0,total/(i?10:5)).map(([topic,question,value])=>{
      const options=i?[]:shuffle([value,value+1,value+2,value-1]).map(String);
      return {subject,topic,question,options,marks:[1,3,5][i],type:['mcq','short','long'][i],
        difficulty:['easy','medium','hard'][i],answer:i?value:String.fromCharCode(65+options.indexOf(String(value)))+'. '+value};
    }));
}

if(typeof document!=='undefined') (() => {
  const el=id=>document.getElementById(id);
  const dialog=el('model'), subject=el('model-subject');
  const titles=['Multiple choice','Short answers','Extended responses'];
  let groups,total;
  function preview(){
    total=Number(dialog.querySelector('input:checked').value);
    groups=modelQuestions(subject.value,total);
    dialog.querySelector('.model-summary').textContent=total*0.4+' questions   ·   '+total*1.5+' minutes   ·   Answer key included';
    const list=el('model-preview');
    list.textContent='';
    groups.forEach((questions,i)=>{
      const details=document.createElement('details');
      const label=document.createElement('summary');
      label.textContent=titles[i]+'  ·  '+questions.length+' × '+questions[0].marks+ (i?' marks':' mark');
      details.append(label);
      questions.forEach((q,n)=>{
        const p=document.createElement('p');
        p.textContent=(n+1)+'. '+q.question;
        details.append(p);
      });
      details.open=i===0;
      list.append(details);
    });
    dialog.querySelector('.model-body').scrollTop=0;
    el('model-note').textContent='Adds questions to your bank. You can edit the paper before printing.';
  }
  el('model-open').onclick=()=>{
    if(state.paperMeta.subject==='Physics')subject.value='Physics';
    preview();
    dialog.showModal();
  };
  el('model-close').onclick=()=>dialog.close();
  el('shuffle').onclick=preview;
  dialog.onchange=preview;
  el('model-create').onclick=()=>{
    if(state.paperSections.some(s=>s.questionIds.length) &&
      !confirm('Replace the current paper and its settings? Existing bank questions and your institution name will be kept.'))return;
    const id='model-'+Date.now()+'-';
    const additions=[];
    const paperSections=groups.map((group,i)=>({
      id:id+'s'+i,title:'Section '+'ABC'[i]+' – '+titles[i],
      questionIds:group.map((q,n)=>{
        const found=state.bankQuestions.find(old=>old.question===q.question && old.answer===q.answer &&
          old.subject===q.subject && old.marks===q.marks && old.type===q.type && JSON.stringify(old.options)===JSON.stringify(q.options));
        if(found)return found.id;
        const key=id+i+'-'+n;
        additions.push({...q,id:key});
        return key;
      })
    }));
    const paperMeta={...state.paperMeta,subject:subject.value,exam:subject.value+' model paper',
      grade:'Class 10',time:total*1.5+' minutes',targetMarks:total,
      instructions:['Answer all questions.','Choose one option for each question in Section A.','Show your working in Sections B and C.']};
    const next={aura_paper_sections:paperSections,aura_paper_meta:paperMeta,aura_question_bank:additions.concat(state.bankQuestions)};
    const saved=[];
    try{
      for(const key of Object.keys(next)){
        const old=localStorage.getItem(key);
        localStorage.setItem(key,JSON.stringify(next[key]));
        saved.push([key,old]);
      }
    }catch(err){
      saved.reverse().forEach(([key,old])=>old===null?localStorage.removeItem(key):localStorage.setItem(key,old));
      el('model-note').textContent='Storage full. Export a backup and free space before trying again.';
      return;
    }
    loadState();
    el('paper-main-title').textContent=paperMeta.exam;
    el('search-input').value='';
    populateFilters();
    el('filter-type').value=el('filter-difficulty').value='';
    el('filters').textContent='Filters';
    renderQuestionBank();
    renderPaperCanvas();
    renderStats();
    dialog.close();
    document.querySelector('[data-tab="canvas"]').click();
    document.querySelector('.editor-canvas-container').scrollTop=0;
    showToast('Your '+total+'-mark paper is ready.','success');
  };
})();
