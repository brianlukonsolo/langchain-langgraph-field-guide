import { assetPath } from './assets.js';
import { setTheme } from './theme.js';
import { modules, lessons, totalMinutes } from './course.js';
import { architecture, bindArchitecture } from './map.js';
import { sources, supplemental } from './sources.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read = () => { try { const v=JSON.parse(localStorage.getItem('bl-field-guide-v1') || '{}'); return {completed: Array.isArray(v.completed) ? v.completed.filter(x=>lessons.some(l=>l.slug===x)) : [], answers: v.answers && typeof v.answers==='object' ? v.answers : {}}; } catch { return {completed:[],answers:{}}; } };
let progress = read();
let query = '';
const save = () => { try { localStorage.setItem('bl-field-guide-v1',JSON.stringify(progress)); } catch { /* Reading still works when storage is blocked. */ } };
const percent = () => Math.round(progress.completed.length / lessons.length * 100);
const firstIncomplete = () => lessons.find(l=>!progress.completed.includes(l.slug)) || lessons[0];
const icon = `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M9 8v24h23M17 8h10l6 6-6 6H17m0 0h11l6 6-6 6" stroke="currentColor" stroke-width="2.5"/></svg>`;
const arrow = '<span aria-hidden="true">↗</span>';

function shell() {
  $('#app').innerHTML = `<a class="skip" href="#main">Skip to content</a>
  <aside class="sidebar" aria-label="Course navigation">
    <a class="brand" href="#overview">${icon}<span>FIELD GUIDE<small>LANGCHAIN / LANGGRAPH</small></span></a>
    <div class="edition"><span class="live-dot"></span> THE ENTERPRISE EDITION <span>01</span></div>
    <nav class="primary"><a href="#overview" data-nav="overview">◈ <span>Overview</span><span>↗</span></a><a href="#curriculum" data-nav="curriculum">▤ <span>Course curriculum</span><span>24</span></a><a href="#architecture" data-nav="architecture">⌘ <span>Architecture map</span><span>↗</span></a><a href="#labs" data-nav="labs">&gt;_ <span>Practical labs</span><span>06</span></a><a href="#sources" data-nav="sources">⊡ <span>Verified sources</span><span>↗</span></a></nav>
    <div class="nav-label">YOUR LEARNING PATH</div>
    <nav class="module-nav">${modules.map(m=>`<a href="#lesson/${lessons.find(l=>l.module===m.id).slug}" data-module="${m.id}"><span class="module-num ${m.color}">${m.id}</span><span>${m.title}</span><span class="module-check" data-check="${m.id}">·</span></a>`).join('')}</nav>
    <div class="sidebar-bottom"><div class="progress-label"><span>Your progress</span><strong class="progress-pct">${percent()}%</strong></div><div class="progress-track"><i style="width:${percent()}%"></i></div><small class="progress-count">${progress.completed.length} of 24 lessons completed</small><a class="author" href="https://github.com/brianlukonsolo" target="_blank" rel="noopener noreferrer"><span class="avatar">BL</span><span>Brian Lukonsolo<small>COURSE AUTHOR</small></span><span>↗</span></a></div>
  </aside>
  <div class="workspace"><header class="topbar"><button id="menu" class="menu" aria-label="Toggle course navigation" aria-expanded="false">☰</button><div class="breadcrumb">The field guide <span>/</span> <strong id="crumb">Overview</strong></div><div class="top-meta"><label class="theme-picker"><span>THEME</span><select id="theme" aria-label="Colour theme"><option value="light">Light</option><option value="paper">Paper</option><option value="dark">Dark</option></select></label><span class="desktop-only">SOURCE CHECKED · 18 DEC 2026</span><a href="https://github.com/brianlukonsolo/langchain-langgraph-field-guide" target="_blank" rel="noopener noreferrer">GitHub ${arrow}</a></div></header><main id="main" tabindex="-1"></main><footer><span>© ${new Date().getFullYear()} Brian Lukonsolo · MIT</span><span>Built for understanding. Designed for production.</span><a href="#sources">Sources & version notes ↗</a></footer></div>`;
  $('#menu').onclick = () => { const open=document.body.classList.toggle('nav-open'); $('#menu').setAttribute('aria-expanded',String(open)); };
  $('#theme').value = document.documentElement.dataset.theme;
  $('#theme').onchange = () => setTheme($('#theme').value);
}

function terminal(code, title='example.py', language='PYTHON') {
  // Escaped before highlighting; source examples never become HTML.
  const highlighted=code.split('\n').map(line=>{
    if(line.trimStart().startsWith('#')) return `<span class="code-comment">${esc(line)}</span>`;
    const pattern=/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:from|import|def|return|class|if|else|for|in|with|as|assert|raise|not|and|or)\b/g;
    let html='',last=0;
    for(const match of line.matchAll(pattern)){
      html+=esc(line.slice(last,match.index));
      const type=/^["']/.test(match[0])?'string':'keyword';
      html+=`<span class="code-${type}">${esc(match[0])}</span>`;
      last=match.index+match[0].length;
    }
    return html+esc(line.slice(last));
  }).join('\n');
  return `<div class="terminal"><div class="terminal-bar"><span class="traffic"><i></i><i></i><i></i></span><span>${esc(title)}</span><button class="copy" data-code="${esc(code)}" aria-label="Copy code from ${esc(title)}">Copy ⧉</button></div><pre><code>${highlighted}</code></pre><div class="terminal-foot"><span>${language} <span class="dim">/ COPY & RUN LOCALLY</span></span><span>UTF-8</span></div></div>`;
}

function overview() {
  const next=firstIncomplete();
  return `<section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="live-dot"></span> FROM ZERO TO PRODUCTION</div><h1>Build agents.<br>Understand <em>the system.</em></h1><p>A hands-on field guide to LangChain and LangGraph. Go beyond the demo. Learn to build AI agents you can trust, evaluate, and operate.</p><div class="hero-actions"><a class="button primary-button" href="#lesson/${next.slug}">${progress.completed.length?'Continue learning':'Start the field guide'} <span>↗</span></a><a class="text-link" href="#architecture">Explore the architecture <span>→</span></a></div><div class="hero-note"><span>●</span> No experience required <span class="note-divider">/</span> No API key to start</div></div><div class="hero-visual"><div class="visual-label"><span>THE SYSTEM, AT A GLANCE</span><span>FIG. 01</span></div><div class="mini-graph"><div class="graph-input">USER REQUEST <span>↓</span></div><div class="graph-frame"><div class="frame-label">LANGGRAPH · ORCHESTRATION</div><div class="graph-pill">State & policy <span>↗</span></div><div class="graph-link">↓</div><div class="graph-row"><span class="graph-tool">▱ Retrieval</span><span>⇄</span><span class="graph-model">◇ Model</span></div><div class="graph-link">↓</div><div class="graph-pill graph-approval">◎ Human review <span>✓</span></div></div><div class="graph-input"><span>↓</span> VERIFIED OUTCOME</div></div><div class="visual-footer"><span class="live-dot"></span> DURABLE. OBSERVABLE. CONTROLLED.</div></div></section>
    <section class="stats" aria-label="Course at a glance"><div><strong>12</strong><span>FOCUSED MODULES</span></div><div><strong>24</strong><span>DETAILED LESSONS</span></div><div><strong>06</strong><span>EXECUTABLE LABS</span></div><div><strong>${(totalMinutes/60).toFixed(1)}<small>h</small></strong><span>GUIDED STUDY + PROJECTS</span></div></section>
    <section class="path-section"><div class="section-top"><div><div class="eyebrow">A CLEAR PATH FORWARD</div><h2>From fundamentals to systems thinking.</h2></div><a class="text-link" href="#curriculum">View curriculum →</a></div><div class="phase-grid">${[
      ['01—03','Understand the primitives','Models, messages, schemas, tools, and the agent loop. Build a foundation that holds.','mint','Foundations','systems'],
      ['04—06','Engineer the workflow','Retrieval, explicit state, graph routing, and persistence. Make execution inspectable.','blue','Orchestration','retrieval'],
      ['07—09','Control the boundaries','Human review, bounded specialists, tenant isolation, and prompt injection defence.','amber','Trust & control','approval'],
      ['10—12','Operate with confidence','Evaluation, observability, deployment, recovery, and a complete capstone.','purple','Production','evaluation']
    ].map(([range,title,desc,color,label,slug])=>`<a class="phase-card ${color}" href="#lesson/${slug}"><div class="phase-top"><span>${range}</span><span>↗</span></div><span class="phase-symbol">${color==='mint'?'⌘':color==='blue'?'⑂':color==='amber'?'◎':'▧'}</span><div class="phase-label">${label}</div><h3>${title}</h3><p>${desc}</p></a>`).join('')}</div></section>
    <section class="feature-split"><div><div class="eyebrow">LEARN BY BUILDING</div><h2>A real workflow.<br>Every important boundary.</h2><p>The capstone takes a support request through retrieval, a grounded draft, human review, and an idempotent resolution ledger. Pause it. Restart it. Test what breaks.</p><a class="text-link" href="#labs">Open the practical labs →</a><div class="feature-tags"><span>✓ SQLite persistence</span><span>✓ Approval gates</span><span>✓ No-key baseline</span></div></div>${terminal('from langgraph.graph import StateGraph\nfrom langgraph.checkpoint.sqlite import SqliteSaver\n\n# Make the control plane explicit.\nwith SqliteSaver.from_conn_string("course.sqlite") as saver:\n    graph = build_graph(saver)\n    result = graph.invoke(ticket, config)\n\n# Pause for review. Resume with the same thread.','capstone.py · excerpt')}</section>
    <section class="bottom-callout"><div><span class="eyebrow">READ IT. RUN IT. QUESTION IT.</span><h3>Engineering judgement comes from evidence.</h3><p>Primary sources, pinned dependencies, practical exercises, and explicit limitations.</p></div><a class="button" href="#sources">Inspect the sources ↗</a></section>`;
}

function curriculum() {
  return `<div class="page-heading"><div class="eyebrow">THE COMPLETE LEARNING PATH</div><h1>One concept.<br><em>One stronger system.</em></h1><p>Work through the modules in order, or return to a boundary you need to understand. Estimated times cover guided study; projects require additional practice.</p></div><div class="curriculum-tools"><label class="search-wrap"><span>⌕</span><input id="search" type="search" placeholder="Search lessons, concepts, or modules…" value="${esc(query)}" aria-label="Search course"></label><span id="result-count">24 lessons</span></div><div id="module-results">${moduleCards()}</div>`;
}
function moduleCards() {
  let count=0;
  const cards=modules.map(m=>{const items=lessons.filter(l=>l.module===m.id && `${m.title} ${l.title} ${l.outcome} ${l.sections.map(s=>s.join(' ')).join(' ')}`.toLowerCase().includes(query.toLowerCase()));count+=items.length;return items.length?`<section class="module-block ${m.color}"><div class="module-heading"><span class="large-num">${m.id}</span><div><h2>${m.title}</h2><p>${m.description}</p></div><span class="lesson-count">${items.length} LESSONS</span></div>${items.map(l=>`<a class="lesson-row" href="#lesson/${l.slug}"><span class="lesson-status">${progress.completed.includes(l.slug)?'✓':'○'}</span><span><strong>${l.title}</strong><small>${l.outcome}</small></span><span class="duration">${l.minutes} min</span><span>↗</span></a>`).join('')}</section>`:'';}).join('');
  return cards || '<div class="empty-state"><h2>No matching lessons</h2><p>Try a broader term such as tools, state, or evaluation.</p></div>';
}

function reader(slug) {
  const l=lessons.find(x=>x.slug===slug);
  if (!l) return '<div class="page-heading"><h1>Lesson not found.</h1><a href="#curriculum">Return to curriculum →</a></div>';
  const m=modules.find(m=>m.id===l.module), idx=lessons.indexOf(l), choice=progress.answers[l.slug];
  const refs=[l.source,...(supplemental[l.slug]||[])];
  return `<article class="reader"><div class="reader-top"><a href="#curriculum">← Curriculum</a><span class="pill ${m.color}">MODULE ${m.id} / ${esc(m.title.toUpperCase())}</span><span>${l.minutes} MIN STUDY</span></div><h1>${l.title}</h1><p class="reader-outcome">${l.outcome}</p><div class="objective"><span>YOUR OBJECTIVE</span><p>Read the concept, trace the code, attempt the exercise, then check your reasoning. Run code in your local Python environment.</p></div>${l.sections.map(([h,p],i)=>`<section class="prose"><span class="section-index">0${i+1}</span><div><h2>${h}</h2><p>${p}</p></div></section>`).join('')}<h2 class="example-title">The code, in context.</h2>${terminal(l.code,l.slug+(l.module==='11'?'.sh':'.py'))}<section class="exercise"><div class="eyebrow">PUT IT INTO PRACTICE</div><h2>Your assignment</h2><p>${l.exercise}</p><details><summary>Review the worked solution <span>+</span></summary><p>${l.solution}</p></details></section><section class="quiz"><div class="eyebrow">CHECK YOUR UNDERSTANDING</div><h2>${l.question}</h2><div class="quiz-options">${l.options.map((o,i)=>`<button class="quiz-option ${choice===i?'selected':''}" data-choice="${i}" data-slug="${l.slug}" aria-pressed="${choice===i}"><span>${String.fromCharCode(65+i)}</span>${o}</button>`).join('')}</div><p class="quiz-feedback ${choice===undefined?'':choice===l.answer?'correct':'incorrect'}" role="status">${choice===undefined?'Choose an answer to check your reasoning.':`${choice===l.answer?'Correct.':'Try again.'} ${l.reason}`}</p></section><div class="lesson-sources"><div class="eyebrow">PRIMARY SOURCES · CHECKED 18 DEC 2026</div>${[...new Set(refs)].map(url=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${esc(sources.find(s=>s.url===url)?.title || 'Official documentation')} ↗</a>`).join('')}<p>Explanations, examples, estimates, and assignments are original course material. Sources document the underlying APIs and engineering principles.</p></div><div class="reader-navigation"><a href="${idx?'#lesson/'+lessons[idx-1].slug:'#curriculum'}">← ${idx?'Previous lesson':'Curriculum'}</a><button class="button primary-button" id="complete" data-slug="${l.slug}">${progress.completed.includes(l.slug)?'✓ Completed · undo':'Mark lesson complete ✓'}</button><a href="${idx<lessons.length-1?'#lesson/'+lessons[idx+1].slug:'#curriculum'}">${idx<lessons.length-1?'Next lesson':'Curriculum'} →</a></div></article>`;
}

function labs() {
  const items=[['01','Hello graph','labs.hello_graph','A compiled StateGraph with a typed state and a partial update. Start here.','No key'],['02','Scoped retrieval','labs.retrieval','A lexical baseline with tenant-scoped fixtures and source IDs.','No key'],['03','Execution budgets','labs.budgets','A tested budget ledger that rejects calls before exceeding its limits.','No key'],['04','Parallel work','labs.parallel','Dynamic Send fan-out, a reducer, and an empty-work path.','No key'],['05','Durable capstone','labs.capstone','SQLite checkpoints, review interrupts, rejection, escalation, and a deduplicated effect ledger.','No key'],['06','Live model agent','labs.live_agent','A real LangChain agent with a narrow policy tool and validated structured output.','API key required']];
  return `<div class="page-heading"><div class="eyebrow">THE PRACTICE ENVIRONMENT</div><h1>Close the gap.<br><em>Run the code.</em></h1><p>Six Python labs, from your first node to a durable reviewed workflow. Terminal panels are copyable examples; run them locally or in the lab container.</p></div>${terminal('# Windows PowerShell, from the repository root\npython -m venv .venv\n.venv/Scripts/python.exe -m pip install -r requirements.lock\n.venv/Scripts/python.exe -m pytest -q\n\n# Or use the isolated test container\ndocker compose --profile labs run --rm labs','environment.ps1','SHELL')}<div class="lab-grid">${items.map(([n,t,file,d,badge])=>`<article class="lab-card"><div class="phase-top"><span>LAB ${n}</span><span class="pill">${badge}</span></div><h2>${t}</h2><p>${d}</p><code>python -m ${file}</code><button class="text-link copy" data-code="python -m ${file}">Copy command ⧉</button></article>`).join('')}</div><section class="bottom-callout"><div><div class="eyebrow">A REFERENCE YOU CAN EXTEND</div><h3>The capstone is a control-plane baseline.</h3><p>Fixture retrieval and deterministic drafting make behaviour testable. Authentication, production storage, and live-model quality need additional implementation and evaluation.</p></div><a class="button" href="#lesson/capstone">Capstone brief ↗</a></section>`;
}

function sourcePage() {
  return `<div class="page-heading"><div class="eyebrow">VERIFIABLE BY DESIGN</div><h1>Primary sources.<br><em>Explicit assumptions.</em></h1><p>Framework information is based on official documentation and the installed package versions below. This is a verified snapshot dated 18 December 2026; it does not silently track future API changes.</p></div><div class="version-grid"><div><span>LANGCHAIN</span><strong>1.7.0</strong></div><div><span>LANGGRAPH</span><strong>1.3.4</strong></div><div><span>LANGCHAIN-OPENAI</span><strong>1.8.11</strong></div><div><span>CHECKPOINT-SQLITE</span><strong>3.2.0</strong></div></div><div class="source-note"><h2>How to read this guide</h2><p>Code, explanations, exercises, study estimates, and architecture recommendations are original teaching material. References support the underlying behaviour. The graph explorer is a simulation; the Python labs run real frameworks. Completion is a personal progress marker, not a professional certification. Live model availability is account-dependent and the optional provider lab is excluded from no-key tests.</p><a href="${assetPath('source-register.md')}" download>Download the source & version register ↓</a></div><div class="source-list">${sources.map((s,i)=>`<a href="${s.url}" target="_blank" rel="noopener noreferrer"><span>${String(i+1).padStart(2,'0')}</span><div><h3>${s.title}</h3><p>${s.scope}</p><small>${new URL(s.url).hostname}</small></div><span>↗</span></a>`).join('')}</div>`;
}

function syncProgress() {
  document.querySelectorAll('.progress-pct').forEach(el=>el.textContent=percent()+'%');
  $('.progress-count').textContent=`${progress.completed.length} of 24 lessons completed`;
  $('.progress-track i').style.width=percent()+'%';
  modules.forEach(m=>{$(`[data-check="${m.id}"]`).textContent=lessons.filter(l=>l.module===m.id).every(l=>progress.completed.includes(l.slug))?'✓':'·';});
}

function bind() {
  document.querySelectorAll('.copy').forEach(el=>el.onclick=async()=>{try{await navigator.clipboard.writeText(el.dataset.code);el.textContent='Copied ✓';setTimeout(()=>{if(el.isConnected)el.textContent='Copy ⧉';},1800);}catch{el.textContent='Select code to copy';}});
  const search=$('#search'); if(search) search.oninput=()=>{query=search.value;$('#module-results').innerHTML=moduleCards();$('#result-count').textContent=`${document.querySelectorAll('.lesson-row').length} lessons`;};
  document.querySelectorAll('[data-choice]').forEach(el=>el.onclick=()=>{progress.answers[el.dataset.slug]=Number(el.dataset.choice);save();const y=window.scrollY;render(false);window.scrollTo(0,y);});
  if($('#complete')) $('#complete').onclick=()=>{const slug=$('#complete').dataset.slug;if(progress.completed.includes(slug))progress.completed=progress.completed.filter(s=>s!==slug);else progress.completed.push(slug);save();syncProgress();$('#complete').textContent=progress.completed.includes(slug)?'✓ Completed · undo':'Mark lesson complete ✓';};
  if(location.hash==='#architecture') bindArchitecture();
}
function render(scroll=true) {
  const hash=location.hash.slice(1)||'overview', [page,slug]=hash.split('/');
  const pages={overview,curriculum,architecture,labs,sources:sourcePage};
  $('#main').innerHTML=page==='lesson'?reader(slug):(pages[page]||overview)();
  $('#crumb').textContent=page==='lesson'?'Lesson '+(lessons.findIndex(l=>l.slug===slug)+1):({overview:'Overview',curriculum:'Curriculum',architecture:'Architecture map',labs:'Practical labs',sources:'Verified sources'}[page]||'Overview');
  document.querySelectorAll('[data-nav]').forEach(a=>{const active=a.dataset.nav===page;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.querySelectorAll('[data-module]').forEach(a=>a.classList.toggle('current',page==='lesson'&&a.dataset.module===lessons.find(l=>l.slug===slug)?.module));
  document.body.classList.remove('nav-open');$('#menu').setAttribute('aria-expanded','false');
  syncProgress();bind();if(scroll) {window.scrollTo(0,0);$('#main').focus({preventScroll:true});}
}
shell();render();window.addEventListener('hashchange',()=>render());
