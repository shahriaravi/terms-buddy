document.addEventListener('DOMContentLoaded', () => {
  const analyzeBtn = document.getElementById('analyzeBtn');
  const confirmScanBtn = document.getElementById('confirmScanBtn');
  const retryBtn = document.getElementById('retryBtn');
  const settingsBtn = document.getElementById('settingsBtn');
  const tabs = document.querySelectorAll('.tab');
  
  if (analyzeBtn) analyzeBtn.addEventListener('click', startAnalysis);
  if (confirmScanBtn) confirmScanBtn.addEventListener('click', startAnalysis);
  if (retryBtn) retryBtn.addEventListener('click', startAnalysis);
  if (settingsBtn) settingsBtn.addEventListener('click', () => chrome.runtime.openOptionsPage());
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      const targetId = tab.dataset.target;
      document.querySelectorAll('.pane').forEach(p => {
        p.classList.remove('active');
        if (p.id === targetId) p.classList.add('active');
      });
    });
  });

  checkForPolicyPage();
});

function showView(viewName) {
  const views = ['initialState', 'promptState', 'loadingState', 'resultsState', 'errorState'];
  views.forEach(v => {
    const el = document.getElementById(v);
    if (el) el.classList.add('hidden');
  });
  const active = document.getElementById(viewName + 'State');
  if (active) active.classList.remove('hidden');
}

async function checkForPolicyPage() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url) return;

    const keywords = ['privacy', 'terms', 'legal', 'policy', 'agreement', 'tos', 'gdpr', 'conditions'];
    const url = tab.url.toLowerCase();
    const title = (tab.title || '').toLowerCase();

    if (keywords.some(k => url.includes(k) || title.includes(k))) {
      showView('prompt');
    } else {
      showView('initial');
    }
  } catch (e) {
    showView('initial');
  }
}

async function startAnalysis() {
  showView('loading');
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab.id || tab.url.startsWith('chrome://') || tab.url.startsWith('edge://')) {
      throw new Error("Cannot analyze internal browser pages.");
    }

    const injection = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const selectors = ['article', 'main', '.content', '#content', 'body'];
        for (let s of selectors) {
          const el = document.querySelector(s);
          if (el && el.innerText.length > 500) return el.innerText;
        }
        return document.body.innerText;
      }
    });

    if (!injection || !injection[0] || !injection[0].result) {
      throw new Error("Failed to read page content.");
    }

    const content = injection[0].result;
    const wordCount = content.split(/\s+/).length;

    if (wordCount < 50) {
      throw new Error("Page content is too short to analyze.");
    }

    await new Promise(r => setTimeout(r, 800));
    
    const results = analyzeText(content);
    renderResults(results, wordCount);
    showView('results');

  } catch (err) {
    const msg = document.getElementById('errorMessage');
    if (msg) msg.textContent = err.message;
    showView('error');
  }
}


function isNegated(text, keywordIndex) {
  const start = Math.max(0, keywordIndex - 60);
  const snippet = text.substring(start, keywordIndex);
  return /\b(not|no|never|neither|nor|don['’]t|won['’]t|doesn['’]t)\b/i.test(snippet);
}

function analyzeText(text) {
  text = text.toLowerCase();
  
  let score = 70; 
  let summary = [];
  let concerns = [];
  let rights = [];

  // --- 1. CONTRADICTION CHECKS ---
  const mentionsCloud = text.includes('server') || text.includes('cloud') || text.includes('data center') || text.includes('upload');

  const goldenFlags = [
    { keys: ['stored locally', 'local storage', 'on your device'], boost: 20, title: 'Local Storage', desc: 'Data stays on your device (Private).', requiresLocalOnly: true },
    { keys: ['do not collect', 'no account', 'no servers', 'we do not have'], boost: 15, title: 'No Data Collection', desc: 'App collects minimal to no data.', requiresLocalOnly: false },
    { keys: ['do not sell', 'never sell', 'no ads'], boost: 10, title: 'No Sales', desc: 'Explicitly states they do not sell data.', requiresLocalOnly: false }
  ];

  goldenFlags.forEach(flag => {
    if (flag.keys.some(k => text.includes(k))) {

      if (flag.requiresLocalOnly && mentionsCloud) {
        return; 
      }
      score += flag.boost;
      summary.push({ type: 'security', title: flag.title, desc: flag.desc });
    }
  });

  // --- 3. DATA COLLECTION SUMMARY ---
  const summaryKeywords = [
    { keys: ['email', 'contact info', 'personal information'], type: 'data', title: 'Contact Info', desc: 'Collects names, emails, or phone numbers.' },
    { keys: ['gps', 'location', 'geographic'], type: 'data', title: 'Location Tracking', desc: 'Tracks physical location data.' },
    { keys: ['cookie', 'beacon', 'pixel', 'tracker'], type: 'data', title: 'Cookies & Trackers', desc: 'Uses digital trackers to monitor activity.' },
    { keys: ['device', 'ip address', 'browser type', 'unique identifier'], type: 'data', title: 'Device Fingerprinting', desc: 'Logs device ID and IP address.' },
    { keys: ['social', 'facebook', 'google login'], type: 'share', title: 'Social Integration', desc: 'Connects with social media accounts.' },
    { keys: ['third party', 'affiliates', 'partners'], type: 'share', title: 'Third-Party Sharing', desc: 'Shares data with external companies.' },
    { keys: ['payment', 'credit card', 'billing', 'financial'], type: 'data', title: 'Financial Data', desc: 'Processes payment or billing information.' },
    { keys: ['encrypt', 'ssl', 'secure socket', 'tls'], type: 'data', title: 'Security', desc: 'Mentions encryption or security measures.' }
  ];

  summaryKeywords.forEach(d => {
    if (d.keys.some(k => text.includes(k))) {
      if (!summary.some(s => s.title === d.title)) {
        summary.push({ type: d.type, title: d.title, desc: d.desc });
      }
    }
  });

  if (summary.length === 0) summary.push({ type: 'data', title: 'General Data', desc: 'Standard collection practices detected.' });

  const riskKeywords = [
    // DATA MONETIZATION (High Impact)
    { keys: ['sell your data', 'sell your personal', 'sale of data'], level: 'high', score: -20, text: 'Explicitly mentions selling data' },
    { keys: ['personalized ads', 'show you ads', 'deliver advertising', 'tailored ads'], level: 'high', score: -15, text: 'Uses data for personalized advertising' },
    { keys: ['combine data', 'combine information', 'across services'], level: 'medium', score: -10, text: 'Combines data across different services' },
    
    // LEGAL TRAPS
    { keys: ['waive', 'jury trial', 'class action', 'no class action'], level: 'high', score: -15, text: 'Waives right to Class Action/Jury' },
    { keys: ['arbitration', 'dispute resolution', 'binding arbitration'], level: 'high', score: -10, text: 'Forced Binding Arbitration' },
    { keys: ['sole discretion', 'without notice', 'modify at any time'], level: 'medium', score: -5, text: 'Can change terms without notice' },
    
    // PRIVACY LEAKS
    { keys: ['advertising partners', 'marketing purposes'], level: 'medium', score: -5, text: 'Shares data with advertisers' },
    { keys: ['indefinitely', 'as long as necessary', 'perpetual'], level: 'medium', score: -5, text: 'Data retained indefinitely' },
    { keys: ['track', 'monitor', 'activity', 'behavior'], level: 'medium', score: -5, text: 'Monitors user behavior/activity' }
  ];

  riskKeywords.forEach(r => {
    const foundKey = r.keys.find(k => text.includes(k));
    if (foundKey) {
      const idx = text.indexOf(foundKey);

      if (!isNegated(text, idx)) {
        score += r.score;
        concerns.push({ level: r.level, text: r.text });
      }
    }
  });

  concerns.sort((a, b) => (a.level === 'high' ? -1 : 1));


  const allRights = [
    { key: ['access', 'request a copy'], text: 'Right to Access' },
    { key: ['delete', 'erasure', 'remove account'], text: 'Right to Delete' },
    { key: ['opt out', 'unsubscribe'], text: 'Right to Opt-Out' },
    { key: ['correct', 'rectify'], text: 'Right to Correct' },
    { key: ['portability', 'export'], text: 'Data Portability' }
  ];

  allRights.forEach(r => {
    const hasRight = r.key.some(k => text.includes(k));
    const isLocalApp = score > 90;
    
    if (hasRight || isLocalApp) {
      if(hasRight) score += 3;
      rights.push({ available: true, text: r.text });
    } else {
      score -= 3; 
      rights.push({ available: false, text: r.text });
    }
  });

  score = Math.max(0, Math.min(100, score));
  

  const hasAdRisk = concerns.some(c => c.text.includes('advertising'));
  if (hasAdRisk && score > 65) score = 65;

  let grade = score >= 90 ? 'A+' : (score >= 80 ? 'A' : (score >= 70 ? 'B' : (score >= 50 ? 'C' : 'D')));
  let desc = score >= 90 ? 'Excellent Privacy' : (score >= 70 ? 'Average Privacy' : (score >= 50 ? 'Privacy Concerns' : 'Poor Privacy'));

  return { type: text.includes('privacy') ? 'Privacy Policy' : 'Terms of Service', score, grade, desc, summary, concerns, rights };
}

function renderResults(data, words) {
  document.getElementById('docType').textContent = data.type;
  document.getElementById('docMeta').textContent = `${Math.ceil(words/200)} min read`;
  document.getElementById('scoreValue').textContent = data.grade;
  document.getElementById('scoreDesc').textContent = data.desc;
  
  const fill = document.getElementById('scoreFill');
  fill.style.strokeDasharray = `${data.score}, 100`;
  fill.setAttribute('class', 'ring-fill ' + (data.score >= 80 ? 'good' : (data.score >= 50 ? 'moderate' : 'poor')));

  const iconSvg = (t) => {
    if(t==='data') return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 7h-9M20 11h-9M20 15h-5M4 7h.01M4 11h.01M4 15h.01"/></svg>`;
    if(t==='security') return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>`;
  };

  document.getElementById('summaryList').innerHTML = data.summary.map(s => `
    <div class="summary-item">
      <div class="summary-icon">${iconSvg(s.type)}</div>
      <div class="summary-content"><h4>${s.title}</h4><p>${s.desc}</p></div>
    </div>
  `).join('');

  if (data.concerns.length === 0) {
    document.getElementById('concernsList').innerHTML = `
      <div class="summary-item" style="border-left: 3px solid #34d399;">
        <div class="summary-content"><p style="color:#34d399; font-weight:500;">No major risks detected.</p>
        <p style="font-size:11px; opacity:0.8;">Key legal terms checked.</p></div>
      </div>`;
  } else {
    document.getElementById('concernsList').innerHTML = data.concerns.map(c => `
      <div class="concern-item ${c.level}">
        <span class="concern-level">${c.level}</span>
        <span class="concern-text">${c.text}</span>
      </div>
    `).join('');
  }

  document.getElementById('rightsList').innerHTML = data.rights.map(r => `
    <div class="right-item">
      <div class="right-icon ${r.available ? 'available' : 'unavailable'}">
        ${r.available ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M18 6L6 18M6 6l12 12"/></svg>'}
      </div>
      <div class="right-text">
        <span>${r.text}</span>
        ${r.available ? '' : '<span class="right-meta">Not explicitly found</span>'}
      </div>
    </div>
  `).join('');
}