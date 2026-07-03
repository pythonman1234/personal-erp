/* ==========================================================================
   PERSONAL ERP — "THE LEDGER"
   Config-driven personal management dashboard. Vanilla JS, no build step.
   Data persists to localStorage — everything runs client-side, no server.
   ========================================================================== */

/* ---------------------------------------------------------------------- */
/* 1. MODULE REGISTRY                                                     */
/* Each category = a ledger "tab". Each module = one register (table).    */
/* status: 'active' -> fully functional CRUD demo                         */
/*         'planned' -> shown in nav / architecture, "in development"     */
/* ---------------------------------------------------------------------- */

const CATEGORIES = [
  {
    id: 'identity', title: 'Identity & Legal', tab: 'A',
    modules: [
      { id:'identity-docs', name:'Identity Documents', desc:'Passport, national ID, driving licence — numbers & expiry.', status:'active',
        fields:[
          {key:'type',label:'Document Type',type:'select',options:['Passport','National ID','Driving Licence','Visa','PAN Card','Aadhaar']},
          {key:'holder',label:'Holder Name',type:'text'},
          {key:'number',label:'Document Number',type:'text', mono:true},
          {key:'issued',label:'Issued On',type:'date'},
          {key:'expiry',label:'Expiry Date',type:'date'},
          {key:'notes',label:'Notes',type:'textarea'},
        ], seed:[
          {type:'Passport',holder:'Self',number:'P8213456',issued:'2021-03-11',expiry:'2031-03-10',notes:'Kept in home safe'},
          {type:'Driving Licence',holder:'Self',number:'GJ05 2019 0041233',issued:'2019-07-02',expiry:'2039-07-01',notes:''},
        ]},
      { id:'residency-docs', name:'Residency / Visa Docs', desc:'Visas, work permits, emirate / residency IDs.', status:'planned' },
      { id:'will', name:'Will & Power of Attorney', desc:'Testament, executors, POA holders and storage location.', status:'active',
        fields:[
          {key:'docType',label:'Document',type:'select',options:['Will','Power of Attorney','Living Will']},
          {key:'executor',label:'Executor / Attorney-in-fact',type:'text'},
          {key:'lastUpdated',label:'Last Updated',type:'date'},
          {key:'location',label:'Physical / Digital Location',type:'text'},
          {key:'notes',label:'Notes',type:'textarea'},
        ], seed:[
          {docType:'Will',executor:'Sibling — Rhea',lastUpdated:'2025-11-02',location:'Locker + lawyer copy',notes:'Review after property purchase'},
        ]},
      { id:'ownership-docs', name:'Ownership & Title Docs', desc:'Property titles, share certificates, vehicle RC.', status:'active',
        fields:[
          {key:'asset',label:'Asset',type:'text'},
          {key:'docType',label:'Document Type',type:'select',options:['Property Title','Share Certificate','Vehicle RC','Other']},
          {key:'value',label:'Estimated Value',type:'number'},
          {key:'location',label:'Stored At',type:'text'},
        ], seed:[
          {asset:'2BHK Apartment, Surat',docType:'Property Title',value:6800000,location:'Bank locker'},
        ]},
    ]
  },
  {
    id:'financial', title:'Financial & Payments', tab:'B',
    modules:[
      { id:'bank-accounts', name:'Bank Accounts & Statements', desc:'Accounts, balances at a glance, statement links.', status:'active',
        fields:[
          {key:'bank',label:'Bank Name',type:'text'},
          {key:'accType',label:'Account Type',type:'select',options:['Savings','Current','Fixed Deposit','NRE/NRO']},
          {key:'accNumber',label:'Account Number',type:'text', mono:true, mask:true},
          {key:'balance',label:'Balance (₹)',type:'number'},
        ], seed:[
          {bank:'HDFC Bank',accType:'Savings',accNumber:'50100223345671',balance:214500},
          {bank:'ICICI Bank',accType:'Fixed Deposit',accNumber:'88110099221',balance:500000},
        ]},
      { id:'subscriptions', name:'Bills & Subscriptions', desc:'OTT, SIM plans, utilities — renewal dates in one register.', status:'active',
        fields:[
          {key:'service',label:'Service',type:'text'},
          {key:'category',label:'Category',type:'select',options:['OTT / Streaming','Mobile / SIM Plan','Utility','Software','Membership']},
          {key:'amount',label:'Amount (₹ / cycle)',type:'number'},
          {key:'renews',label:'Next Renewal',type:'date'},
        ], seed:[
          {service:'Netflix',category:'OTT / Streaming',amount:649,renews:'2026-07-14'},
          {service:'Jio Postpaid',category:'Mobile / SIM Plan',amount:399,renews:'2026-07-08'},
          {service:'iCloud 200GB',category:'Software',amount:219,renews:'2026-07-20'},
        ]},
      { id:'investments', name:'Investments & Portfolios', desc:'Mutual funds, stocks, bonds — consolidated view.', status:'planned' },
      { id:'loans', name:'Loans & Mortgages', desc:'EMI schedules, outstanding principal, tenure tracker.', status:'planned' },
      { id:'tax', name:'Tax & Returns', desc:'Filings, receipts and computation history, individual & company.', status:'planned' },
    ]
  },
  {
    id:'secrets', title:'Passwords & Secrets', tab:'C',
    modules:[
      { id:'digital-wallet', name:'Digital Wallet & Keys', desc:'Crypto wallets, recovery notes — values masked by default.', status:'active',
        fields:[
          {key:'wallet',label:'Wallet / Vault Name',type:'text'},
          {key:'network',label:'Network',type:'select',options:['Bitcoin','Ethereum','Password Manager','Hardware Key','Other']},
          {key:'address',label:'Address / Reference',type:'text', mono:true, mask:true},
          {key:'notes',label:'Recovery Notes Location',type:'text'},
        ], seed:[
          {wallet:'Cold Storage — Ledger',network:'Hardware Key',address:'bc1q9x4...k2p7',notes:'Seed phrase in bank locker envelope B'},
        ]},
      { id:'api-keys', name:'API Keys & Certificates', desc:'Service credentials and cert expiry tracking.', status:'planned' },
    ]
  },
  {
    id:'health', title:'Health & Personal', tab:'D',
    modules:[
      { id:'weight-bmi', name:'Weight & BMI Tracker', desc:'Log entries, auto-computed BMI, trend sparkline.', status:'active', special:'weight',
        fields:[
          {key:'date',label:'Date',type:'date'},
          {key:'weight',label:'Weight (kg)',type:'number'},
          {key:'height',label:'Height (cm)',type:'number'},
        ], seed:[
          {date:'2026-05-01',weight:74,height:172},
          {date:'2026-06-01',weight:73,height:172},
          {date:'2026-07-01',weight:72.2,height:172},
        ]},
      { id:'health-reports', name:'Health Reports', desc:'Lab reports, prescriptions, diagnosis history.', status:'planned' },
      { id:'appointments', name:'Medical Appointments', desc:'Upcoming visits with reminder scheduling.', status:'planned' },
    ]
  },
  {
    id:'home', title:'Home & Assets', tab:'E',
    modules:[
      { id:'home-inventory', name:'Home Inventory', desc:'Owned items, serials, purchase receipts.', status:'active',
        fields:[
          {key:'item',label:'Item',type:'text'},
          {key:'category',label:'Category',type:'select',options:['Furniture','Appliance','Electronics','Jewellery','Other']},
          {key:'value',label:'Purchase Value (₹)',type:'number'},
          {key:'purchased',label:'Purchase Date',type:'date'},
        ], seed:[
          {item:'LG Refrigerator 340L',category:'Appliance',value:38500,purchased:'2024-02-18'},
        ]},
      { id:'home-plants', name:'Home Plants', desc:'Watering schedule and care log per plant.', status:'active',
        fields:[
          {key:'plant',label:'Plant',type:'text'},
          {key:'location',label:'Location',type:'text'},
          {key:'waterEvery',label:'Water Every (days)',type:'number'},
          {key:'lastWatered',label:'Last Watered',type:'date'},
        ], seed:[
          {plant:'Money Plant',location:'Living room window',waterEvery:4,lastWatered:'2026-06-29'},
          {plant:'Snake Plant',location:'Bedroom corner',waterEvery:12,lastWatered:'2026-06-22'},
          {plant:'Tulsi',location:'Balcony',waterEvery:2,lastWatered:'2026-07-01'},
        ]},
      { id:'appliances', name:'Appliances & Warranties', desc:'Warranty periods and service logs.', status:'planned' },
    ]
  },
  {
    id:'devices', title:'Electronic Devices', tab:'F',
    modules:[
      { id:'device-inventory', name:'Device Inventory', desc:'Phones, laptops, tablets — serials, warranty, last backup.', status:'active',
        fields:[
          {key:'device',label:'Device',type:'text'},
          {key:'type',label:'Type',type:'select',options:['Smartphone','Laptop','Tablet','E-reader','Router','Other']},
          {key:'serial',label:'Serial / IMEI',type:'text', mono:true},
          {key:'warrantyTill',label:'Warranty Till',type:'date'},
          {key:'lastBackup',label:'Last Backup',type:'date'},
        ], seed:[
          {device:'iPhone 16 Pro',type:'Smartphone',serial:'IMEI 356789...4471',warrantyTill:'2027-09-10',lastBackup:'2026-06-30'},
          {device:'MacBook Air M4',type:'Laptop',serial:'C02XG...KLD',warrantyTill:'2028-01-15',lastBackup:'2026-06-28'},
        ]},
    ]
  },
  {
    id:'travel', title:'Vehicles & Travel', tab:'G',
    modules:[
      { id:'travel-planner', name:'Travel Planner & Itinerary', desc:'Trips, bookings, packing checklist per journey.', status:'active',
        fields:[
          {key:'trip',label:'Trip',type:'text'},
          {key:'destination',label:'Destination',type:'text'},
          {key:'startDate',label:'Start Date',type:'date'},
          {key:'endDate',label:'End Date',type:'date'},
          {key:'status',label:'Status',type:'select',options:['Planning','Booked','Completed']},
        ], seed:[
          {trip:'Family Vacation',destination:'Manali, HP',startDate:'2026-08-12',endDate:'2026-08-18',status:'Booked'},
        ]},
      { id:'vehicle-registry', name:'Vehicle Registry & Maintenance', desc:'VIN, registration, insurance, service logs.', status:'planned' },
      { id:'frequent-flyer', name:'Frequent Flyer & Loyalty', desc:'Miles balances and tier status.', status:'planned' },
    ]
  },
  {
    id:'business', title:'Business & Corporate', tab:'H',
    modules:[
      { id:'company-registry', name:'Company Registry & Docs', desc:'Incorporation papers, shareholder records.', status:'planned' },
      { id:'board-minutes', name:'Board / Meeting Minutes', desc:'Minutes archive with action-item tracking.', status:'planned' },
      { id:'business-finance', name:'Business Finance', desc:'Company balance sheets, payroll links.', status:'planned' },
    ]
  },
  {
    id:'productivity', title:'Tasks, Calendar & Growth', tab:'I',
    modules:[
      { id:'todo', name:'To-Do List', desc:'Day-to-day tasks with priority and completion state.', status:'active', special:'todo',
        fields:[
          {key:'task',label:'Task',type:'text'},
          {key:'priority',label:'Priority',type:'select',options:['Low','Medium','High']},
          {key:'due',label:'Due Date',type:'date'},
        ], seed:[
          {task:'Renew car insurance',priority:'High',due:'2026-07-05',done:false},
          {task:'Pay electricity bill',priority:'Medium',due:'2026-07-08',done:false},
          {task:'Water balcony plants',priority:'Low',due:'2026-07-02',done:true},
        ]},
      { id:'calendar', name:'Calendar & Events', desc:'Social events and appointments, synced view.', status:'active',
        fields:[
          {key:'event',label:'Event',type:'text'},
          {key:'date',label:'Date',type:'date'},
          {key:'category',label:'Category',type:'select',options:['Personal','Family','Work','Reminder']},
        ], seed:[
          {event:"Mom's Birthday",date:'2026-07-19',category:'Family'},
          {event:'Passport renewal appointment',date:'2026-08-02',category:'Reminder'},
        ]},
      { id:'library', name:'Library Record (Books)', desc:'Books owned/borrowed, read status.', status:'active',
        fields:[
          {key:'title',label:'Title',type:'text'},
          {key:'author',label:'Author',type:'text'},
          {key:'status',label:'Status',type:'select',options:['To Read','Reading','Completed','Lent Out']},
        ], seed:[
          {title:'Atomic Habits',author:'James Clear',status:'Completed'},
          {title:'The Almanack of Naval Ravikant',author:'Eric Jorgenson',status:'Reading'},
        ]},
      { id:'upskill', name:'Upskill Progress', desc:'Courses & skills in progress with completion %.', status:'active', special:'progress',
        fields:[
          {key:'skill',label:'Skill / Course',type:'text'},
          {key:'progress',label:'Progress (%)',type:'number'},
          {key:'target',label:'Target Date',type:'date'},
        ], seed:[
          {skill:'Advanced Excel & Power BI',progress:65,target:'2026-08-30'},
          {skill:'UI/UX Fundamentals',progress:30,target:'2026-09-15'},
        ]},
    ]
  },
  {
    id:'comms', title:'Communication', tab:'J',
    modules:[
      { id:'email-integration', name:'Email Integration & Ingestion', desc:'Auto-save attachments, parse receipts into records.', status:'planned' },
      { id:'contacts', name:'Contacts & CRM Directory', desc:'Unified people directory across modules.', status:'planned' },
    ]
  },
  {
    id:'compliance', title:'Compliance & Reporting', tab:'K',
    modules:[
      { id:'reports', name:'Reports & Dashboards', desc:'Net worth, upcoming expiries, bill summaries.', status:'planned' },
      { id:'filing-tracker', name:'Compliance & Filing Tracker', desc:'Statutory deadlines across identity & business.', status:'planned' },
    ]
  },
];

const AI_MODULE = { id:'ai-assistant', name:'AI Executive Assistant', tab:'★' };

/* Flatten for lookup */
const ALL_MODULES = CATEGORIES.flatMap(c => c.modules.map(m => ({...m, categoryId:c.id, categoryTitle:c.title})));
const activeModules = ALL_MODULES.filter(m => m.status === 'active');
const plannedModules = ALL_MODULES.filter(m => m.status === 'planned');

/* ---------------------------------------------------------------------- */
/* 2. STORAGE                                                              */
/* ---------------------------------------------------------------------- */
const STORE_PREFIX = 'ledger_';

function loadRecords(mod){
  const raw = localStorage.getItem(STORE_PREFIX + mod.id);
  if(raw){
    try { return JSON.parse(raw); } catch(e){ /* fallthrough */ }
  }
  const seeded = (mod.seed || []).map(r => ({...r, _id: uid()}));
  saveRecords(mod, seeded);
  return seeded;
}
function saveRecords(mod, records){
  localStorage.setItem(STORE_PREFIX + mod.id, JSON.stringify(records));
}
function uid(){ return 'r' + Math.random().toString(36).slice(2,9); }

/* ---------------------------------------------------------------------- */
/* 3. ROUTER + SIDEBAR RENDER                                              */
/* ---------------------------------------------------------------------- */
const viewRoot = document.getElementById('view-root');
const sidebarNav = document.getElementById('sidebar-nav');
const topbarTitle = document.getElementById('topbar-title');
const topbarCrumb = document.getElementById('topbar-crumb');

function buildSidebar(){
  let html = `<button class="nav-item" data-route="overview"><span class="idx">·</span> Overview</button>`;
  CATEGORIES.forEach((cat, ci) => {
    html += `<div class="nav-section"><div class="nav-section-title"><span class="tab-index">${cat.tab}</span> ${cat.title}</div>`;
    cat.modules.forEach((m, mi) => {
      html += `<button class="nav-item" data-route="${m.id}">
        <span class="idx">${cat.tab}${mi+1}</span> ${m.name}
        <span class="status-dot ${m.status === 'active' ? 'live' : ''}"></span>
      </button>`;
    });
    html += `</div>`;
  });
  html += `<div class="nav-section"><div class="nav-section-title"><span class="tab-index">★</span> Assistant</div>
    <button class="nav-item" data-route="ai-assistant"><span class="idx">★</span> AI Executive Assistant <span class="status-dot live"></span></button>
  </div>`;
  sidebarNav.innerHTML = html;
  sidebarNav.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => { navigate(btn.dataset.route); closeSidebarMobile(); });
  });
}

function setActiveNav(route){
  sidebarNav.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.route === route));
}

function navigate(route){
  window.location.hash = route;
}
window.addEventListener('hashchange', renderRoute);

function renderRoute(){
  const route = (window.location.hash || '#overview').slice(1);
  setActiveNav(route);
  if(route === 'overview'){ renderOverview(); return; }
  if(route === 'ai-assistant'){ renderAIAssistant(); return; }
  const mod = ALL_MODULES.find(m => m.id === route);
  if(!mod){ renderOverview(); return; }
  if(mod.status === 'planned'){ renderPlanned(mod); return; }
  renderModule(mod);
}

function closeSidebarMobile(){
  document.getElementById('sidebar').classList.remove('open');
}

/* ---------------------------------------------------------------------- */
/* 4. OVERVIEW                                                             */
/* ---------------------------------------------------------------------- */
function renderOverview(){
  topbarTitle.textContent = 'Overview';
  topbarCrumb.textContent = 'The Ledger / Dashboard';

  const todos = loadRecords(ALL_MODULES.find(m=>m.id==='todo'));
  const openTasks = todos.filter(t=>!t.done).length;
  const subs = loadRecords(ALL_MODULES.find(m=>m.id==='subscriptions'));
  const monthlySpend = subs.reduce((s,r)=>s+Number(r.amount||0),0);
  const banks = loadRecords(ALL_MODULES.find(m=>m.id==='bank-accounts'));
  const totalBalance = banks.reduce((s,r)=>s+Number(r.balance||0),0);
  const weight = loadRecords(ALL_MODULES.find(m=>m.id==='weight-bmi'));
  const latestW = weight[weight.length-1];
  const bmi = latestW ? computeBMI(latestW.weight, latestW.height) : null;
  const upcomingRenewals = subs.filter(r => daysUntil(r.renews) <= 14 && daysUntil(r.renews) >= 0).length;

  viewRoot.innerHTML = `
    <div class="ai-panel">
      <div class="ai-mark">✦</div>
      <div>
        <h3>Good to see you back.</h3>
        <p>${openTasks} open task${openTasks!==1?'s':''}, ${upcomingRenewals} subscription${upcomingRenewals!==1?'s':''} renewing within 14 days, and your registers across
        ${activeModules.length} active modules are current. This registry consolidates identity, finance, health, home and productivity records into a single ledger.</p>
        <div class="ai-suggest">
          <span class="ai-chip">Review upcoming renewals</span>
          <span class="ai-chip">Water balcony plants — due today</span>
          <span class="ai-chip">Update Will after property purchase</span>
        </div>
      </div>
    </div>

    <div class="stat-row">
      <div class="stat-card">
        <div class="stat-label">Net Bank Balance</div>
        <div class="stat-value">₹${fmtNum(totalBalance)}</div>
        <div class="stat-delta">across ${banks.length} account${banks.length!==1?'s':''}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Monthly Subscriptions</div>
        <div class="stat-value">₹${fmtNum(monthlySpend)}</div>
        <div class="stat-delta ${upcomingRenewals? 'warn':''}">${upcomingRenewals} renewing soon</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Open Tasks</div>
        <div class="stat-value">${openTasks}<small> / ${todos.length}</small></div>
        <div class="stat-delta">to-do register</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Current BMI</div>
        <div class="stat-value">${bmi ? bmi : '—'}</div>
        <div class="stat-delta">${latestW ? latestW.weight+' kg · '+latestW.height+' cm' : 'no entries yet'}</div>
      </div>
    </div>

    <div class="section-head">
      <h2>Active Registers <span class="eyebrow">— live modules</span></h2>
    </div>
    <div class="module-grid">
      ${activeModules.map(m => moduleCardHTML(m)).join('')}
    </div>

    <div class="section-head">
      <h2>In Development <span class="eyebrow">— scoped for phase 2</span></h2>
    </div>
    <div class="module-grid">
      ${plannedModules.map(m => moduleCardHTML(m)).join('')}
    </div>

    <div class="footer-note">THE LEDGER — PERSONAL ERP · ${ALL_MODULES.length} MODULES SCOPED · ${activeModules.length} LIVE · CLIENT DEMO BUILD</div>
  `;
  viewRoot.querySelectorAll('[data-nav]').forEach(el => el.addEventListener('click', ()=> navigate(el.dataset.nav)));
}

function moduleCardHTML(m){
  const count = m.status === 'active' ? loadRecords(m).length : null;
  return `<div class="module-card" data-nav="${m.id}">
    <div class="m-top">
      <span class="m-id">${m.categoryId.slice(0,3).toUpperCase()}·${m.id}</span>
      <span class="m-badge ${m.status==='planned'?'planned':''}">${m.status==='active'?'Live':'Planned'}</span>
    </div>
    <div class="m-name">${m.name}</div>
    <div class="m-desc">${m.desc}</div>
    ${count!==null ? `<div class="m-count">${count} record${count!==1?'s':''}</div>` : ''}
  </div>`;
}

/* ---------------------------------------------------------------------- */
/* 5. PLANNED MODULE VIEW                                                  */
/* ---------------------------------------------------------------------- */
function renderPlanned(mod){
  topbarTitle.textContent = mod.name;
  topbarCrumb.textContent = `The Ledger / ${mod.categoryTitle}`;
  viewRoot.innerHTML = `
    <div class="module-panel">
      <div class="planned-state">
        <div class="stamp">Scoped · Phase 2</div>
        <h3>${mod.name}</h3>
        <p>${mod.desc} This register is defined in the architecture and ready for build-out once core modules are signed off.</p>
      </div>
    </div>`;
}

/* ---------------------------------------------------------------------- */
/* 6. AI ASSISTANT VIEW (static demo)                                      */
/* ---------------------------------------------------------------------- */
function renderAIAssistant(){
  topbarTitle.textContent = 'AI Executive Assistant';
  topbarCrumb.textContent = 'The Ledger / Assistant';
  viewRoot.innerHTML = `
    <div class="module-panel">
      <div class="module-panel-head">
        <h2>AI Executive Assistant</h2>
        <span class="m-id-tag">agent · single dedicated instance</span>
        <div class="desc">Reads across every register to triage, remind, summarise and draft — sensitive actions always wait for your approval.</div>
      </div>
      <div style="padding:20px;">
        <div class="module-grid">
          ${[
            ['Inbox Triage','Unified inbox & notification triage with suggested replies.'],
            ['Smart Reminders','Auto-scheduling and reminders sourced from every register.'],
            ['Document Bundles','Summarises and bundles documents — e.g. an emergency travel pack.'],
            ['Expense Snapshot','Categorises spend and gives quick balance snapshots.'],
            ['Guided Workflows','Checklist automation for flows like passport renewal or filing tax returns.'],
            ['Approval Gate','Sensitive actions are access-limited and require explicit approval.'],
            ['Audit Trail','Every AI action is logged with an override control.'],
            ['Module Hooks','Integration hooks into documents, calendar, payments and tasks.'],
          ].map(([t,d]) => `<div class="module-card" style="cursor:default;">
              <div class="m-top"><span class="m-id">AI</span><span class="m-badge planned">Planned</span></div>
              <div class="m-name">${t}</div><div class="m-desc">${d}</div>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
}

/* ---------------------------------------------------------------------- */
/* 7. GENERIC MODULE (CRUD) VIEW                                           */
/* ---------------------------------------------------------------------- */
let currentModule = null;
let editingId = null;

function renderModule(mod){
  currentModule = mod;
  topbarTitle.textContent = mod.name;
  topbarCrumb.textContent = `The Ledger / ${mod.categoryTitle}`;
  const records = loadRecords(mod);

  let extraHTML = '';
  if(mod.special === 'weight' && records.length){
    const latest = records[records.length-1];
    const bmi = computeBMI(latest.weight, latest.height);
    extraHTML = `<div class="spark-wrap">
      <div class="spark-metric"><div class="v">${latest.weight} kg</div><div class="l">Latest weight</div></div>
      <div class="spark-metric"><div class="v">${bmi}</div><div class="l">BMI (${bmiLabel(bmi)})</div></div>
      <div class="spark-metric">${sparkline(records.map(r=>Number(r.weight)))}<div class="l">Trend</div></div>
    </div>`;
  }

  viewRoot.innerHTML = `
    <div class="module-panel">
      <div class="module-panel-head">
        <h2>${mod.name}</h2>
        <span class="m-id-tag">${records.length} record${records.length!==1?'s':''}</span>
        <button class="btn btn-primary" id="add-record-btn" style="margin-left:auto;">+ Add Entry</button>
        <div class="desc">${mod.desc}</div>
      </div>
      ${extraHTML}
      <div id="record-body"></div>
    </div>`;

  document.getElementById('add-record-btn').addEventListener('click', () => openModal(mod, null));
  renderRecordBody(mod, records);
}

function renderRecordBody(mod, records){
  const body = document.getElementById('record-body');
  if(!records.length){
    body.innerHTML = `<div class="empty-state"><div class="glyph">◇</div><p>No entries yet in this register.</p>
      <button class="btn btn-primary" onclick="document.getElementById('add-record-btn').click()">+ Add the first entry</button></div>`;
    return;
  }

  if(mod.special === 'todo'){
    body.innerHTML = `<ul class="check-list">${records.map(r => `
      <li class="check-row ${r.done?'done':''}" data-id="${r._id}">
        <input type="checkbox" ${r.done?'checked':''} data-toggle="${r._id}">
        <span class="txt">${escapeHTML(r.task)}</span>
        <span class="tag ${r.priority==='High'?'rust':r.priority==='Medium'?'gold':''}">${r.priority}</span>
        <span class="cell-muted cell-mono">${r.due||''}</span>
        <div class="row-actions">
          <button class="btn btn-sm btn-ghost" data-del="${r._id}">Remove</button>
        </div>
      </li>`).join('')}</ul>`;
    body.querySelectorAll('[data-toggle]').forEach(cb => cb.addEventListener('change', e => toggleDone(mod, e.target.dataset.toggle)));
    body.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => deleteRecord(mod, b.dataset.del)));
    return;
  }

  if(mod.special === 'progress'){
    body.innerHTML = `<div style="padding:6px 20px 20px;">${records.map(r => `
      <div style="padding:14px 0; border-bottom:1px solid var(--border-soft);">
        <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:13.5px;">
          <strong>${escapeHTML(r.skill)}</strong>
          <span class="cell-mono">${r.progress}% · target ${r.target||'—'}</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100,r.progress)}%"></div></div>
        <div class="row-actions" style="margin-top:8px;">
          <button class="btn btn-sm" data-edit="${r._id}">Edit</button>
          <button class="btn btn-sm btn-ghost" data-del="${r._id}">Remove</button>
        </div>
      </div>`).join('')}</div>`;
    body.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => openModal(mod, b.dataset.edit)));
    body.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => deleteRecord(mod, b.dataset.del)));
    return;
  }

  // default: table
  const fields = mod.fields;
  body.innerHTML = `<div class="table-wrap"><table>
    <thead><tr>${fields.map(f=>`<th>${f.label}</th>`).join('')}<th></th></tr></thead>
    <tbody>${records.map(r => `<tr>
      ${fields.map(f => `<td class="${f.mono?'cell-mono':''}">${renderCell(r, f)}</td>`).join('')}
      <td><div class="row-actions">
        <button class="btn btn-sm" data-edit="${r._id}">Edit</button>
        <button class="btn btn-sm btn-ghost" data-del="${r._id}">Remove</button>
      </div></td>
    </tr>`).join('')}</tbody>
  </table></div>`;
  body.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => openModal(mod, b.dataset.edit)));
  body.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => deleteRecord(mod, b.dataset.del)));
}

function renderCell(r, f){
  let v = r[f.key];
  if(v === undefined || v === '') return '<span class="cell-muted">—</span>';
  if(f.type === 'number' && (f.key==='balance'||f.key==='value'||f.key==='amount')) v = '₹' + fmtNum(v);
  if(f.mask){
    const idAttr = `mask-${r._id}-${f.key}`;
    return `<span class="mask-value" id="${idAttr}" data-full="${escapeHTML(String(v))}">${maskStr(v)}</span><button class="reveal-btn" data-reveal="${idAttr}">show</button>`;
  }
  return escapeHTML(String(v));
}

document.addEventListener('click', e => {
  if(e.target.dataset && e.target.dataset.reveal){
    const el = document.getElementById(e.target.dataset.reveal);
    if(el.dataset.revealed){ el.textContent = maskStr(el.dataset.full); e.target.textContent='show'; delete el.dataset.revealed; }
    else { el.textContent = el.dataset.full; e.target.textContent='hide'; el.dataset.revealed='1'; }
  }
});

function toggleDone(mod, id){
  const records = loadRecords(mod);
  const r = records.find(x=>x._id===id);
  if(r){ r.done = !r.done; saveRecords(mod, records); renderRecordBody(mod, records); }
}
function deleteRecord(mod, id){
  let records = loadRecords(mod);
  records = records.filter(r => r._id !== id);
  saveRecords(mod, records);
  renderModule(mod);
}

/* ---------------------------------------------------------------------- */
/* 8. MODAL (add / edit)                                                   */
/* ---------------------------------------------------------------------- */
const overlay = document.getElementById('overlay');
const modalBody = document.getElementById('modal-body');
const modalTitle = document.getElementById('modal-title');
const modalForm = document.getElementById('modal-form');

function openModal(mod, id){
  editingId = id;
  const records = loadRecords(mod);
  const existing = id ? records.find(r=>r._id===id) : null;
  modalTitle.textContent = existing ? `Edit — ${mod.name}` : `New — ${mod.name}`;
  modalBody.innerHTML = mod.fields.map(f => {
    const val = existing ? (existing[f.key] ?? '') : '';
    if(f.type === 'select'){
      return `<div class="field"><label>${f.label}</label><select name="${f.key}">
        ${f.options.map(o=>`<option value="${o}" ${o===val?'selected':''}>${o}</option>`).join('')}
      </select></div>`;
    }
    if(f.type === 'textarea'){
      return `<div class="field"><label>${f.label}</label><textarea name="${f.key}">${escapeHTML(val)}</textarea></div>`;
    }
    return `<div class="field"><label>${f.label}</label><input name="${f.key}" type="${f.type}" value="${escapeHTML(String(val))}"></div>`;
  }).join('');
  overlay.classList.add('open');
}
function closeModal(){ overlay.classList.remove('open'); editingId = null; }
document.getElementById('modal-cancel').addEventListener('click', closeModal);
overlay.addEventListener('click', e => { if(e.target === overlay) closeModal(); });

modalForm.addEventListener('submit', e => {
  e.preventDefault();
  const mod = currentModule;
  const records = loadRecords(mod);
  const data = {};
  mod.fields.forEach(f => { data[f.key] = new FormData(modalForm).get(f.key); });
  if(editingId){
    const r = records.find(x=>x._id===editingId);
    Object.assign(r, data);
  } else {
    records.push({ _id: uid(), ...data, done:false });
  }
  saveRecords(mod, records);
  closeModal();
  renderModule(mod);
});

/* ---------------------------------------------------------------------- */
/* 9. HELPERS                                                              */
/* ---------------------------------------------------------------------- */
function computeBMI(weight, heightCm){
  if(!weight || !heightCm) return null;
  const h = heightCm/100;
  return (weight / (h*h)).toFixed(1);
}
function bmiLabel(bmi){
  bmi = Number(bmi);
  if(bmi < 18.5) return 'underweight';
  if(bmi < 25) return 'normal';
  if(bmi < 30) return 'overweight';
  return 'obese';
}
function fmtNum(n){ return Number(n||0).toLocaleString('en-IN'); }
function daysUntil(dateStr){
  if(!dateStr) return 999;
  const d = new Date(dateStr); const now = new Date('2026-07-02');
  return Math.round((d-now)/(1000*60*60*24));
}
function maskStr(v){
  v = String(v);
  if(v.length <= 4) return '••••';
  return v.slice(0,2) + '••••••' + v.slice(-2);
}
function escapeHTML(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function sparkline(values){
  if(values.length < 2) return `<div class="cell-muted" style="font-size:11px;">not enough data</div>`;
  const w=120, h=32, min=Math.min(...values), max=Math.max(...values), range=(max-min)||1;
  const pts = values.map((v,i)=> `${(i/(values.length-1))*w},${h-((v-min)/range)*h}`).join(' ');
  return `<svg width="${w}" height="${h}" style="overflow:visible;">
    <polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="1.5"/>
  </svg>`;
}

/* ---------------------------------------------------------------------- */
/* 10. INIT                                                                 */
/* ---------------------------------------------------------------------- */
buildSidebar();
renderRoute();
if(!window.location.hash) navigate('overview');

document.getElementById('menu-btn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});
document.getElementById('search-input').addEventListener('input', e => {
  const q = e.target.value.toLowerCase();
  sidebarNav.querySelectorAll('.nav-item').forEach(b => {
    b.style.display = b.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
});
