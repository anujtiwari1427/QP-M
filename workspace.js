(() => {
  const desk = document.createElement('dialog');
  desk.id = 'desk';
  desk.setAttribute('aria-label','Teaching tools');
  document.body.append(desk);
  const nav = document.querySelector('.tools');
  desk.append(nav.cloneNode(true));
  const make = (parent, tag, value='', cls='') => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = value;
    parent.append(el);
    return el;
  };
  function button(parent,label,fn,cls='') {
    const b = make(parent,'button',label,cls);
    b.onclick = fn;
    return b;
  }
  const tabs = desk.firstChild;
  button(tabs,'Close',()=>desk.close());
  const body = make(desk,'div');
  const status = make(desk,'p');
  status.setAttribute('role','status');
  let scores = [], page, revision = 0;
  document.querySelectorAll('.tools [data-page]').forEach(b => {
    b.onclick = () => {
      show(b.dataset.page);
      if (!desk.open) desk.showModal();
    };
  });

  function show(target) {
    desk.dispatchEvent(new Event('leave-tool'));
    page = target;
    revision++;
    body.replaceChildren();
    status.textContent = '';
    desk.scrollTop = 0;
    tabs.querySelectorAll('[data-page]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.page===page));
    if (page==='books') return library(revision);
    if (page==='scores') return review();
    make(body,'h2','Teaching dashboard');
    const ids = state.paperSections.flatMap(s=>s.questionIds);
    const marks = new Map(state.bankQuestions.map(q=>[q.id,Number(q.marks)||0]));
    tiles(body,{'In bank':marks.size,'On paper':ids.length,'Total marks':ids.reduce((n,id)=>n+(marks.get(id)||0),0)});
    const panel = make(body,'section');
    make(panel,'h3','Class performance');
    if (scores.length) summary(panel);
    else make(panel,'p','Import a score sheet to see class averages and the distribution of marks.');
    button(panel,scores.length?'Review students':'Import scores',()=>show('scores'),'action');
    const resources = make(body,'section');
    make(resources,'h3','Teaching materials');
    make(resources,'p','Keep textbooks on this device and extract questions for your next paper.');
    button(resources,'Open textbooks',()=>show('books'));
  }

  function tiles(parent,items) {
    const grid = make(parent,'div','','tiles');
    for (const [label,value] of Object.entries(items)) make(make(grid,'div',label,'tile'),'b',value);
  }
  function summary(panel) {
    const n = scores.length;
    const mean = scores.reduce((sum,s)=>sum+s.pct,0)/n;
    const bands = [0,0,0,0];
    for (const s of scores) bands[s.pct<40?0:s.pct<60?1:s.pct<80?2:3]++;
    tiles(panel,{'Students':n,'Average':mean.toFixed(1)+'%','Below 40%':bands[0]});
    ['Under 40%','40 to <60%','60 to <80%','80–100%'].forEach((label,i)=>{
      make(panel,'p',label+' · '+bands[i]);
      const bar = make(panel,'progress');
      bar.max = n;
      bar.value = bands[i];
      bar.setAttribute('aria-label',label);
    });
    make(panel,'p','Each student has equal weight. Scores below 40% are flagged for review.');
  }

  function parse(text) {
    const rows = [];
    let field='', row=[], quoted=false, closed=false;
    for (let i=0;i<=text.length;i++) {
      const c = text[i] ?? '\n';
      if (quoted) {
        if (c!=='"') field+=c;
        else if (text[i+1]==='"') {field+='"'; i++;}
        else { quoted=false; closed=true; }
      } else if (c===',' || c==='\n' || c==='\r') {
        row.push(field.trim());
        field=''; closed=false;
        if (c!==',') {
          if (row.some(Boolean)) rows.push(row);
          row=[];
        }
      } else if (c==='"' && !field && !closed) quoted=true;
      else if (closed || c==='"') throw Error('Check quotation marks in the CSV.');
      else field+=c;
    }
    if (quoted || rows.length<2) throw Error('Check quotes and include at least one student.');
    const headers = rows.shift().map(h=>h.toLowerCase().replace(/[ _-]/g,''));
    const index = (...names)=>headers.findIndex(h=>names.includes(h));
    const name=index('student','studentname','name'), score=index('score','marks'), max=index('max','maxscore','maxmarks','total','totalmarks');
    if (name<0 || score<0) throw Error('Missing name or score column. Try the template.');
    const numeric = x=>/^\d+(\.\d+)?$/.test(x) && Number.isFinite(+x);
    return rows.map((r,i)=>{
      const a=r[score], b=max<0?'100':r[max];
      if (r.length!==headers.length || !r[name] || !numeric(a) || !numeric(b) || +b<=0 || +a>+b)
        throw Error('Check CSV row '+(i+2)+' for missing fields or scores outside 0 to max.');
      return {name:r[name],score:a,max:b,pct:+a/+b*100};
    }).sort((a,b)=>a.pct-b.pct);
  }

  function picker(parent,label,accept,run) {
    const input = make(parent,'input');
    input.type='file'; input.hidden=true; input.accept=accept;
    const b=button(parent,label,()=>input.click(),'action');
    input.onchange=async()=>{
      const file=input.files[0];
      if (!file) return;
      b.disabled=true;
      status.textContent='Reading file…';
      try { await run(file); }
      catch(e) { status.textContent=e.message; }
      finally { b.disabled=false; input.value=''; }
    };
  }

  function review() {
    make(body,'h2','Student scores');
    make(body,'p','One student per row. Use name, score and optional max (defaults to 100). Import replaces this tab’s results. Reloading clears them.');
    const actions=make(body,'div','','desk-row');
    picker(actions,scores.length?'Replace CSV':'Import CSV','.csv',async file=>{
      if(file.size>1000000) throw Error('Choose a CSV under 1 MB.');
      scores=parse(await file.text());
      show('scores');
    });
    const template=make(actions,'a','Template ↓');
    template.href='data:text/csv;charset=utf-8,name,score,max%0ASample,42,50';
    template.download='scores.csv';
    if (!scores.length) return;
    button(actions,'Clear',()=>{scores=[];show('scores');});
    tiles(body,{'Students':scores.length,'Lowest':scores[0].pct.toFixed(1)+'%','Highest':scores[scores.length-1].pct.toFixed(1)+'%'});
    const query=make(body,'input');
    query.placeholder='Search by student name';
    query.setAttribute('aria-label',query.placeholder);
    const list=make(body,'div');
    function render(start=0) {
      list.replaceChildren();
      const term=query.value.trim().toLowerCase();
      const matches=scores.filter(s=>s.name.toLowerCase().includes(term));
      make(list,'p',matches.length?'Lowest first · '+(start+1)+'–'+Math.min(start+25,matches.length)+' of '+matches.length:'No matching students');
      for (const s of matches.slice(start,start+25)) {
        const row=make(list,'div','',s.pct<40?'record low':'record');
        make(row,'b',s.name);
        make(row,'span',s.score+'/'+s.max);
        make(row,'strong',s.pct.toFixed(1)+'%'+(s.pct<40?' · Review':''));
      }
      const controls=make(list,'div','','desk-row');
      if(start) button(controls,'Previous',()=>render(start-25));
      if(start+25<matches.length) button(controls,'Next',()=>render(start+25));
    }
    query.oninput=()=>render();
    render();
  }

  function books(method,...args) {
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open('AuraTextbooks',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('books');
      request.onerror=()=>reject(request.error);
      request.onsuccess=()=>{
        const db=request.result;
        const tx=db.transaction('books',['put','delete'].includes(method)?'readwrite':'readonly');
        const op=tx.objectStore('books')[method](...args);
        tx.oncomplete=()=>resolve(op.result);
        tx.onabort=()=>reject(tx.error);
        db.close();
      };
    });
  }
  async function library(version) {
    make(body,'h2','Textbook library');
    make(body,'p','PDF or TXT · up to 20 MB. Saved in this browser. Use books you have permission to process.');
    if(!window.PaperDevice){
      make(body,'p','Open a PDF with the chapter picker to create a paper without an API key.');
      const web=make(body,'section','','web-book');
      const url=make(web,'input');
      url.type='url'; url.placeholder='https://…/textbook.pdf';
      url.setAttribute('aria-label','Direct HTTPS link to a PDF');
      const notice=make(web,'p','Paste a direct PDF link, including an NCERT chapter link.');
      notice.setAttribute('role','status');
      const fetchBook=button(web,'Fetch PDF',async()=>{
        fetchBook.disabled=true;
        notice.textContent='Downloading PDF…';
        try{
          const mod=await import('./chapters.js');
          const file=await mod.downloadBook(url.value.trim());
          if(version!==revision||!desk.open)return;
          if(await books('getKey',file.name) && !confirm('Replace '+file.name+'?')){notice.textContent='Import cancelled.';return;}
          await books('put',file,file.name);
          if(version===revision)show('books');
        }catch(e){notice.textContent=e.message;}
        finally{fetchBook.disabled=false;}
      },'action');
    }
    picker(body,'Upload textbook','.pdf,.txt',async file=>{
      if (!/\.(pdf|txt)$/i.test(file.name) || !file.size || file.size>20000000)
        throw Error('Choose a nonempty PDF or TXT up to 20 MB.');
      if (/\.pdf$/i.test(file.name) && !(await file.slice(0,5).text()).startsWith('%PDF-'))
        throw Error('Invalid PDF header.');
      if (await books('getKey',file.name) && !confirm('Replace this textbook?')) {status.textContent='';return;}
      await books('put',file,file.name);
      if(page==='books') show('books');
    });
    try {
      const names=await books('getAllKeys');
      if(version!==revision) return;
      make(body,'p',names.length?names.length+' saved':'No textbooks yet.');
      for(const name of names) {
        const card=make(body,'section');
        make(card,'h3',name);
        make(card,'p');
        const actions=make(card,'div','','desk-row');
        function action(label,run) {
          button(actions,label,async()=>{
            try {await run();}
            catch(e){status.textContent=e.message;}
          });
        }
        if(!window.PaperDevice && /\.pdf$/i.test(name)){
          const start=button(actions,'Select chapters',async()=>{
            start.disabled=true;
            const info=card.querySelector('p');
            info.textContent='Opening PDF…';
            try{
              const mod=await import('./chapters.js');
              const file=await books('get',name);
              if(version!==revision||!desk.open)return;
              await mod.selectChapters({desk,body,make,button,file,back:()=>show('books'),
                add:(items,asPaper)=>{
                  const updated=items.concat(state.bankQuestions);
                  const changes={aura_question_bank:updated};
                  if(asPaper){
                    const labels={mcq:'Multiple choice',fill:'Fill in the blanks',short:'Short answers',long:'Long answers'};
                    const total=items.reduce((n,q)=>n+q.marks,0);
                    changes.aura_paper_sections=Object.keys(labels).filter(t=>items.some(q=>q.type===t)).map((t,i)=>({
                      id:'book-'+Date.now()+'-'+i,title:'Section '+'ABCD'[i]+' – '+labels[t],
                      questionIds:items.filter(q=>q.type===t).map(q=>q.id)
                    }));
                    changes.aura_paper_meta={...state.paperMeta,exam:'Chapter practice',subject:items[0].subject,
                      targetMarks:total,time:Math.max(5,Math.ceil(total*2/5)*5)+' minutes',
                      instructions:['Answer all questions.']};
                  }
                  const undo=[];
                  try{
                    for(const [key,value] of Object.entries(changes)){
                      const old=localStorage.getItem(key);
                      localStorage.setItem(key,JSON.stringify(value));
                      undo.push([key,old]);
                    }
                  }catch(e){
                    undo.reverse().forEach(([key,old])=>old===null?localStorage.removeItem(key):localStorage.setItem(key,old));
                    throw e;
                  }
                  state.bankQuestions=updated;
                  populateFilters();
                  for(const id of ['search-input','filter-type','filter-difficulty'])document.getElementById(id).value='';
                  document.getElementById('filters').textContent='Filters';
                  renderQuestionBank();
                  desk.close();
                  if(asPaper){
                    loadState();
                    renderPaperCanvas();
                    renderStats();
                    document.dispatchEvent(new Event('paper-restored'));
                    document.getElementById('exam-details').open=false;
                    document.getElementById('studio-edit').click();
                    document.querySelector('.editor-canvas-container').scrollTop=0;
                  }else document.getElementById('studio-bank').click();
                  document.getElementById('bank-question-list').scrollTop=0;
                  showToast(asPaper?'Paper ready. Review details before printing.':items.length+' questions added to your bank.','success');
                }});
            }catch(e){info.textContent=e.message;}
            finally{start.disabled=false;}
          },'action');
        }
        action('Download',async()=>{
          const file=await books('get',name);
          const a=document.createElement('a');
          a.href=URL.createObjectURL(file); a.download=name; a.click();
          setTimeout(()=>URL.revokeObjectURL(a.href),60000);
        });
        action('Extract entire file',async()=>{
          if(!state.apiKey) {status.textContent='Set your Gemini API key in the sidebar first.';return;}
          if(!confirm('Send '+name+' to Gemini to extract questions?')) return;
          const file=await books('get',name);
          desk.close();
          await handleCustomSourceUpload(new File([file],name,{type:/\.pdf$/i.test(name)?'application/pdf':'text/plain'}));
        });
        action('Remove',async()=>{
          if(confirm('Remove '+name+' from this browser?')) {
            await books('delete',name);
            if(page==='books') show('books');
          }
        });
      }
    } catch(e) {status.textContent='Browser storage unavailable. '+e.message;}
  }
})();

// Home and editor share the existing paper state and native file controls.
document.addEventListener('DOMContentLoaded', () => {
  const get = id => document.getElementById(id);
  const studio = get('studio');
  const editor = document.querySelector('.app-container');
  const details = get('exam-details');
  const theme = get('studio-theme');
  const sheet=studio.querySelector('.proof-sheet');
  const sample=sheet.innerHTML;
  function renderDraft(){
    sheet.textContent='';
    const meta=state.paperMeta;
    function line(tag,value){
      const child=document.createElement(tag);
      child.textContent=value;
      sheet.append(child);
      return child;
    }
    line('div',meta.grade || 'DRAFT').className='proof-line';
    line('b',meta.subject || meta.exam || 'Question paper');
    line('div',[meta.time,meta.targetMarks && meta.targetMarks+' marks'].filter(Boolean).join(' · ')).className='proof-line';
    line('hr','');
    const section=state.paperSections.find(item=>item.questionIds.length);
    if(!section)return;
    line('strong',section.title);
    section.questionIds.slice(0,4).forEach((id,i)=>{
      const question=state.bankQuestions.find(q=>q.id===id);
      if(question)line('p',(i+1)+'. '+question.question.slice(0,110));
    });
  }
  const counts = () => state.paperSections.reduce((n,section)=>n+section.questionIds.length,0);
  function updateDetails() {
    const m = state.paperMeta;
    get('exam-summary').textContent = [m.subject,m.grade,m.time,m.targetMarks && m.targetMarks+' marks'].filter(Boolean).join(' · ');
  }
  function syncTheme() {
    theme.innerHTML=get('theme-toggle').innerHTML;
  }
  function refresh() {
    const n=counts(), size=state.bankQuestions.length;
    const draft=n>0 || !!localStorage.getItem('aura_paper_meta') && state.paperMeta.exam!=='New question paper';
    if(draft)renderDraft(); else sheet.innerHTML=sample;
    studio.querySelector('.eyebrow').textContent=draft?'Current paper':'Paper studio';
    get('studio-title').textContent=draft ? state.paperMeta.exam || 'Untitled paper' : 'Create a question paper';
    get('studio-description').textContent=draft ?
      [state.paperMeta.grade,n+' question'+(n===1?'':'s'),get('stat-marks-tally').textContent+' marks',state.paperMeta.time].filter(Boolean).join('  ·  '):
      'Write your own questions, import a file or start with a Class 10 model paper.';
    get('studio-edit').querySelector('span').textContent=draft?'Continue editing':'Open editor';
    get('studio-count').textContent=size ? size+' question'+(size===1?'':'s') : 'Add or edit questions';
    syncTheme();
    updateDetails();
  }
  function route(){
    const editing=location.hash==='#editor';
    studio.hidden=editing;
    editor.hidden=!editing;
    refresh();
    if(!editing) {
      get('sidebar-overlay').click();
      document.querySelectorAll('.modal-overlay.active,.print-preview-overlay.active').forEach(el=>el.classList.remove('active'));
    }
  }
  function edit(tab){
    location.hash='editor';
    route();
    document.querySelector('[data-tab="'+tab+'"]').click();
  }
  get('studio-return').onclick=()=>{location.hash='home';route();};
  get('studio-edit').onclick=()=>edit('canvas');
  get('studio-bank').onclick=()=>edit('bank');
  get('studio-import').onclick=()=>{edit('bank');get('file-input').click();};
  get('studio-model').onclick=()=>get('model-open').click();
  get('studio-backup').onclick=()=>get('btn-backup-restore').click();
  theme.onclick=()=>{get('theme-toggle').click();syncTheme();};
  studio.querySelectorAll('[data-tool]').forEach(button=>{
    button.onclick=()=>document.querySelector('.workspace-wrapper [data-page="'+button.dataset.tool+'"]').click();
  });
  get('model-create').addEventListener('click',()=>{
    if(get('model').open)return;
    details.open=false;
    edit('canvas');
  });
  get('paper-meta-form').addEventListener('input',updateDetails);
  get('paper-meta-form').onsubmit=e=>e.preventDefault();
  details.open=counts()===0;
  document.addEventListener('paper-restored',()=>{
    get('paper-main-title').textContent=state.paperMeta.exam||'AuraPaper';
    refresh();
  });
  window.addEventListener('hashchange',route);
  window.addEventListener('pageshow',refresh);
  route();
});
