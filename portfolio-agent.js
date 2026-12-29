(() => {
  const VAVA_AGENT_CONFIG = window.VAVA_AGENT_CONFIG || {
    brandName: 'VAVA Harmonic Labs',
    founderName: 'G. Sakthivel',
    location: 'Karaikal, Puducherry, India',
    contactEmail: 'vavaharmonic@gmail.com',
    apiEndpoint: '/api/chat',
    // Optional: Paste a Google Apps Script Web App URL here to auto-log inquiries to Google Sheets
    googleSheetsWebhookUrl: '',
  };

  const STARTERS = [
    'Explore Services',
    'View Portfolio Projects',
    'Get a Project Quote',
    'Hire / Contact Sakthivel',
  ];

  const SERVICE_OPTIONS = [
    'Presentation',
    'Graphic & Brand',
    'Typesetting & Print',
    'Web Prototype',
  ];

  const state = {
    open: false,
    busy: false,
    lang: 'en',
    leadStep: null, // null | 'nameBrand' | 'service' | 'scopeTimeline' | 'contact'
    lead: {
      nameBrand: '',
      service: '',
      scopeTimeline: '',
      contact: '',
    },
    history: [], // { role: 'user' | 'bot', text, html?, chips?, summary? }
  };

  function hasTamil(str) {
    return /[\u0B80-\u0BFF]/.test(str) || /\btamil\b|\bvanakkam\b/i.test(str);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRichText(raw) {
    const escaped = escapeHtml(raw);
    const withLinks = escaped.replace(
      /(https?:\/\/[^\s<)]+|mailto:[^\s<)]+)/g,
      (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`
    );
    const withBold = withLinks.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    const lines = withBold.split('\n');
    let out = '';
    let inList = false;

    for (const line of lines) {
      const trimmed = line.trim();
      const bulletMatch = trimmed.match(/^(?:[-•*]|\d+\.)\s+(.*)$/);
      if (bulletMatch) {
        if (!inList) {
          out += '<ul>';
          inList = true;
        }
        out += `<li>${bulletMatch[1]}</li>`;
      } else {
        if (inList) {
          out += '</ul>';
          inList = false;
        }
        if (trimmed) out += `<p>${trimmed}</p>`;
      }
    }
    if (inList) out += '</ul>';
    return out || `<p>${withBold}</p>`;
  }

  function buildMailtoHref(lead) {
    const subject = `[VAVA Harmonic Labs] Project Inquiry — ${lead.service || 'Design / App Project'} (${lead.nameBrand || 'Client'})`;
    const body = [
      'Hi Sakthivel (VAVA Harmonic Labs),',
      '',
      'I would like to discuss a project:',
      `- Name & Brand: ${lead.nameBrand}`,
      `- Service Needed: ${lead.service}`,
      `- Scope & Timeline: ${lead.scopeTimeline}`,
      `- Contact: ${lead.contact}`,
      '',
      'Sent via VAVA Harmonic Labs Portfolio Assistant',
    ].join('\n');
    return `mailto:${VAVA_AGENT_CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function buildPlainSummary(lead) {
    return [
      'VAVA Harmonic Labs — Client Inquiry Summary',
      `Name & Company/Brand: ${lead.nameBrand}`,
      `Service Needed: ${lead.service}`,
      `Project Scope & Timeline: ${lead.scopeTimeline}`,
      `Email / WhatsApp: ${lead.contact}`,
      `Direct Email: ${VAVA_AGENT_CONFIG.contactEmail}`,
    ].join('\n');
  }

  async function logLeadToSheets(lead) {
    const webhook = (VAVA_AGENT_CONFIG.googleSheetsWebhookUrl || '').trim();
    if (!webhook) return;
    try {
      await fetch(webhook, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          source: window.location.href,
          ...lead,
        }),
      });
    } catch {
      // Optional webhook failure should never block user UX
    }
  }

  function parseLeadTag(text) {
    const match = text.match(/\[\[LEAD_SUMMARY\]\]([\s\S]*?)\[\[\/LEAD_SUMMARY\]\]/);
    if (!match) return { cleanText: text, summary: null };
    const cleanText = text.replace(match[0], '').trim();
    try {
      const parsed = JSON.parse(match[1]);
      if (parsed && parsed.nameBrand && parsed.contact) {
        return { cleanText, summary: parsed };
      }
    } catch {
      // Ignore malformed tag
    }
    return { cleanText, summary: null };
  }

  function getWelcomeMessage() {
    return {
      role: 'bot',
      text:
        "Hello! I'm the **VAVA Harmonic Labs** Studio Assistant for **G. Sakthivel** (19+ years total experience including Freelance experiences in Visual, Presentation, Print & Web App design from Karaikal, India).\n\nHow can I help you today? (நீங்கள் தமிழிலும் பேசலாம்!)",
      chips: STARTERS,
    };
  }

  function resetLeadFlow() {
    state.leadStep = null;
    state.lead = { nameBrand: '', service: '', scopeTimeline: '', contact: '' };
  }

  function startLeadCapture(lang, pricingHint = false) {
    state.leadStep = 'nameBrand';
    state.lead = { nameBrand: '', service: '', scopeTimeline: '', contact: '' };
    if (lang === 'ta') {
      const note = pricingHint
        ? 'திட்டத்தின் தேவை மற்றும் கால அளவைப் பொறுத்தே கட்டணம் அமையும் — நிலையான விலைப்பட்டியல் இல்லை.\n\n'
        : '';
      return {
        text: `${note}உங்களுக்கான தனிப்பயன் மதிப்பீடு (Custom Quote) தயார் செய்ய 4 சிறிய விவரங்கள் போதும்.\n\n1/4: உங்கள் **பெயர் மற்றும் நிறுவனம் / பிராண்ட் பெயர்** என்ன?`,
      };
    }
    const note = pricingHint
      ? 'Quotes are tailored to your exact project scope and timeline rather than fixed rates.\n\n'
      : '';
    return {
      text: `${note}I'd love to set up a custom quote with Sakthivel in 4 quick steps.\n\n1/4: May I have your **Name & Company/Brand**?`,
    };
  }

  function handleLeadStepInput(userText) {
    const clean = userText.trim();
    const ta = state.lang === 'ta';

    if (/^(cancel|stop|reset|back|ரத்து)/i.test(clean)) {
      resetLeadFlow();
      return {
        text: ta ? 'சரி, விசாரணை ரத்து செய்யப்பட்டது. வேறு எந்த விவரம் வேண்டும்?' : 'No problem — inquiry paused. What else would you like to explore?',
        chips: STARTERS,
      };
    }

    if (state.leadStep === 'nameBrand') {
      state.lead.nameBrand = clean;
      state.leadStep = 'service';
      return {
        text: ta
          ? `நன்றி **${clean}**! \n\n2/4: எந்த சேவை தேவைப்படுகிறது? கீழே தேர்வு செய்யவும் அல்லது தட்டச்சு செய்யவும்:`
          : `Nice to meet you, **${clean}**!\n\n2/4: Which **service** do you need? Tap an option or type it below:`,
        chips: SERVICE_OPTIONS,
      };
    }

    if (state.leadStep === 'service') {
      state.lead.service = clean;
      state.leadStep = 'scopeTimeline';
      return {
        text: ta
          ? '3/4: உங்கள் **திட்டத்தின் சுருக்கம் மற்றும் எதிர்பார்க்கும் கால அளவு (Timeline)** என்ன?'
          : '3/4: Please share a **brief project scope & expected timeline** (e.g., 20-slide pitch deck by Friday).',
      };
    }

    if (state.leadStep === 'scopeTimeline') {
      state.lead.scopeTimeline = clean;
      state.leadStep = 'contact';
      return {
        text: ta
          ? '4/4: உங்களைத் தொடர்பு கொள்ள **மின்னஞ்சல் (Email) அல்லது WhatsApp எண்**?'
          : '4/4: Lastly, what is your **Email address or WhatsApp number** so Sakthivel can reply cleanly?',
      };
    }

    if (state.leadStep === 'contact') {
      state.lead.contact = clean;
      const completed = { ...state.lead };
      resetLeadFlow();
      logLeadToSheets(completed);
      return {
        text: ta
          ? 'நன்றி! உங்கள் விவரங்கள் தயாராக உள்ளன. கீழே உள்ள **Send via Email** மூலம் உடனே அனுப்பலாம் அல்லது நகலெடுக்கலாம்:'
          : 'Everything is ready! Review your inquiry summary below and send it straight to Sakthivel in one click:',
        summary: completed,
        chips: ['Explore Services', 'View Portfolio Projects'],
      };
    }

    return null;
  }

  function ruleBasedReply(userText) {
    if (hasTamil(userText)) state.lang = 'ta';
    const q = userText.toLowerCase();
    const ta = state.lang === 'ta';

    // Continue active lead capture unless user explicitly clicks another top starter
    if (state.leadStep && !/^(explore services|view portfolio projects)$/i.test(userText.trim())) {
      return handleLeadStepInput(userText);
    }
    if (/^(explore services|view portfolio projects)$/i.test(userText.trim())) {
      resetLeadFlow();
    }

    // Lead Capture / Pricing / Hiring triggers
    if (/(quote|price|pricing|cost|rate|budget|hire|start a project|contact|book|விளக்கம்|விலை|தொடர்பு|வேலை|திட்டம்)/.test(q)) {
      const hasPricingWord = /(price|pricing|cost|rate|budget|விலை)/.test(q);
      return startLeadCapture(state.lang, hasPricingWord);
    }

    // Services
    if (/(service|what do you do|offer|presentation|ppt|typesetting|print|pwa|web app|prototype|சேவை)/.test(q)) {
      return ta
        ? {
            text:
              '**VAVA Harmonic Labs** வழங்கும் முக்கிய சேவைகள்:\n- **Presentation Design & Executive Decks:** PowerPoint, பிராண்ட் ஒழுங்கு, Automated QC.\n- **Visual & Graphic Design:** பிராண்ட் அடையாளம், மார்க்கெட்டிங் மெட்டீரியல்கள், Minimalist vector illustrations.\n- **Multilingual Typesetting & Print Production:** Pre-press அச்சுத் தயார் கோப்புகள்.\n- **AI-Assisted Web App & PWA Prototyping:** React / HTML / CSS / JS மூலம் Vercel-இல் வேகமான இணைய செயலிகள் (Google Drive/Sheets வசதியுடன்).',
            chips: ['Get a Project Quote', 'View Portfolio Projects'],
          }
        : {
            text:
              '**VAVA Harmonic Labs** Services by G. Sakthivel:\n- **Presentation Design & Executive Decks:** PowerPoint mastery, strict brand compliance & automated QC.\n- **Visual & Graphic Design:** Brand identity adaptation, marketing collaterals & minimalist vector illustrations.\n- **Multilingual Typesetting & Print Production:** Publication-grade, pre-press ready layouts.\n- **AI-Assisted Web App & PWA Prototyping:** Fast, zero-server React / HTML / CSS / JS builds on Vercel with Google Drive & Sheets backends.',
            chips: ['Get a Project Quote', 'View Portfolio Projects'],
          };
    }

    // Portfolio Projects
    if (/(portfolio|project|app|work|demo|sample|கதை|இசை|சித்திரை|நாட்காட்டி|ப்ராஜெக்ட்)/.test(q)) {
      return ta
        ? {
            text:
              'சக்திவேலின் முக்கிய நேரலை செயலிகள் (Live Apps):\n- **கதை உலகம்** (https://kathaiulagam.vercel.app/) — தமிழ் கதை PWA செயலி\n- **தமிழ் இசை மழை** (https://tamilisaimazhai.vercel.app/) — தமிழ் இசை இணைய செயலி\n- **சித்திரை தமிழ் நாட்காட்டி** (https://sithiraitamilcalendar.ai.studio/) — 2027 தமிழ் நாட்காட்டி மற்றும் பயன்பாட்டு செயலி',
            chips: ['Explore Services', 'Get a Project Quote'],
          }
        : {
            text:
              'Featured Apps & Builds by G. Sakthivel:\n- **கதை உலகம்** — https://kathaiulagam.vercel.app/ (Tamil storytelling PWA)\n- **தமிழ் இசை மழை** — https://tamilisaimazhai.vercel.app/ (Tamil music web app)\n- **சித்திரை தமிழ் நாட்காட்டி** — https://sithiraitamilcalendar.ai.studio/ (Upcoming 2027 Tamil calendar & utility app)',
            chips: ['Explore Services', 'Get a Project Quote'],
          };
    }

    // Technical Skills / Software Stack
    if (/(technical skill|skill|tool|software|illustrator|photoshop|indesign|after\s*effects|acrobat|powerpoint|figma|canva|adobe xd|antigravity|claude|திறன்)/.test(q)) {
      return ta
        ? {
            text:
              '**G. Sakthivel — Technical Skills:**\n- **Design & Print:** Adobe Illustrator, Adobe Photoshop, Adobe InDesign, Adobe After Effects, Adobe Acrobat Form Build, Adobe XD\n- **Presentations & UI:** PowerPoint 360, Figma, Canva\n- **AI Tools:** Google Antigravity, Claude',
            chips: ['Explore Services', 'Get a Project Quote'],
          }
        : {
            text:
              '**Technical Skills & Tools:**\n- **Design & Print:** Adobe Illustrator, Adobe Photoshop, Adobe InDesign, Adobe After Effects, Adobe Acrobat Form Build, Adobe XD\n- **Presentations & UI:** PowerPoint 360, Figma, Canva\n- **AI Tools:** Google Antigravity, Claude',
            chips: ['Explore Services', 'Get a Project Quote'],
          };
    }

    // Experience / About / Career
    if (/(experience|total experience|how many years|about|background|career|who|prezent|williams|rrd|pioneer|karaikal|freelance|அனுபவம்|எத்தனை வருடம்|யார்)/.test(q)) {
      return ta
        ? {
            text:
              '**G. Sakthivel** — நிறுவனர், VAVA Harmonic Labs (காரைக்கால், புதுச்சேரி).\n- **மொத்த அனுபவம்:** Freelance அனுபவங்கள் உட்பட **19+ ஆண்டுகள்** (Visual, Graphic, Presentation, Brand Identity, Multilingual Typesetting மற்றும் Pre-press Print Production).\n- **பணி அனுபவம்:** Prezent AI (Visual Specialist), Williams Lea Tag, RRD மற்றும் Pioneer Multilingual Pte (சிங்கப்பூர்).',
            chips: ['Explore Services', 'Get a Project Quote'],
          }
        : {
            text:
              '**G. Sakthivel** is the Founder of **VAVA Harmonic Labs** (Karaikal, Puducherry, India).\n- **Total Experience:** **19+ years including Freelance experiences** across Visual & Graphic Design, Executive Presentations, Brand Identity Consistency, Multilingual Typesetting & Pre-press Print Production.\n- **Career Background:** **Prezent AI** (Visual Specialist) → **Williams Lea Tag** → **RRD** → **Pioneer Multilingual Pte** (Singapore).',
            chips: ['Explore Services', 'View Portfolio Projects', 'Get a Project Quote'],
          };
    }

    // Email / direct contact query
    if (/(email|mail|whatsapp|reach|மின்னஞ்சல்)/.test(q)) {
      return {
        text: `You can email directly at **${VAVA_AGENT_CONFIG.contactEmail}**, or share 4 quick details here for an instant formatted brief:`,
        chips: ['Get a Project Quote', 'Explore Services'],
      };
    }

    // Default helpful response
    return ta
      ? {
          text:
            'வணக்கம்! **VAVA Harmonic Labs** சேவைகள், 19+ ஆண்டு அனுபவம் (Freelance உட்பட), நேரலை தமிழ் செயலிகள் அல்லது புதிய ப்ராஜெக்ட் மதிப்பீடு பற்றி என்னிடம் கேட்கலாம்.',
          chips: STARTERS,
        }
      : {
          text:
            "I can share details on Sakthivel's **19+ years** of experience (including Freelance experiences), **VAVA Harmonic Labs** services, live apps, or help prepare a custom project quote.\n\nDirect email: **vavaharmonic@gmail.com**",
          chips: STARTERS,
        };
  }

  async function requestGeminiReply(userText) {
    const endpoint = (VAVA_AGENT_CONFIG.apiEndpoint || '').trim();
    if (!endpoint || window.location.protocol === 'file:') return null;

    try {
      const apiMessages = state.history
        .filter((m) => m.text)
        .map((m) => ({ role: m.role === 'user' ? 'user' : 'model', text: m.text }));
      apiMessages.push({ role: 'user', text: userText });

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return null;

      const data = await res.json();
      if (!data || data.configured === false || data.fallback || !data.reply) {
        return null;
      }

      const { cleanText, summary } = parseLeadTag(data.reply);
      if (summary) logLeadToSheets(summary);

      const lowerReply = cleanText.toLowerCase();
      let chips;
      if (/(service needed|which service|presentation.*graphic)/i.test(lowerReply)) {
        chips = SERVICE_OPTIONS;
      } else if (summary) {
        chips = ['Explore Services', 'View Portfolio Projects'];
      }
      return { text: cleanText, summary, chips };
    } catch {
      return null;
    }
  }

  function mountWidget() {
    if (document.getElementById('vh-agent-root')) return;

    const root = document.createElement('div');
    root.id = 'vh-agent-root';
    root.className = 'vh-agent-root';
    root.innerHTML = `
      <div id="vh-agent-drawer" class="vh-agent-drawer" role="dialog" aria-label="VAVA Harmonic Labs Studio Assistant" aria-hidden="true">
        <div class="vh-agent-head">
          <div class="vh-head-brand">
            <div class="vh-head-logo" aria-hidden="true">VH</div>
            <div>
              <h2 class="vh-head-title">VAVA Harmonic Labs</h2>
              <p class="vh-head-sub">
                <span class="vh-launcher-dot" aria-hidden="true"></span>
                <span>Studio Assistant · G. Sakthivel</span>
              </p>
            </div>
          </div>
          <div class="vh-head-actions">
            <button id="vh-reset-btn" class="vh-icon-btn" type="button" title="Reset conversation" aria-label="Reset conversation">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
            </button>
            <button id="vh-close-btn" class="vh-icon-btn" type="button" title="Close assistant" aria-label="Close assistant">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        </div>
        <div id="vh-agent-messages" class="vh-agent-messages" aria-live="polite"></div>
        <form id="vh-agent-form" class="vh-agent-form">
          <input id="vh-agent-input" class="vh-agent-input" type="text" placeholder="Ask about services, apps, or a quote..." autocomplete="off" />
          <button id="vh-agent-send" class="vh-agent-send" type="submit" aria-label="Send message">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
          </button>
        </form>
        <div class="vh-agent-foot">VAVA Harmonic Labs · English &amp; தமிழ்</div>
      </div>
      <button id="vh-agent-launcher" class="vh-agent-launcher" type="button" aria-expanded="false" aria-controls="vh-agent-drawer">
        <span class="vh-launcher-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </span>
        <span class="vh-launcher-label">Ask Studio AI</span>
        <span class="vh-launcher-dot" aria-hidden="true"></span>
      </button>
    `;

    document.body.appendChild(root);

    const drawer = document.getElementById('vh-agent-drawer');
    const launcher = document.getElementById('vh-agent-launcher');
    const closeBtn = document.getElementById('vh-close-btn');
    const resetBtn = document.getElementById('vh-reset-btn');
    const msgWrap = document.getElementById('vh-agent-messages');
    const form = document.getElementById('vh-agent-form');
    const input = document.getElementById('vh-agent-input');
    const sendBtn = document.getElementById('vh-agent-send');

    function setOpen(nextOpen) {
      state.open = nextOpen;
      drawer.classList.toggle('open', nextOpen);
      drawer.setAttribute('aria-hidden', String(!nextOpen));
      launcher.setAttribute('aria-expanded', String(nextOpen));
      if (nextOpen && msgWrap.children.length === 0) {
        state.history = [getWelcomeMessage()];
        renderMessages();
      }
      if (nextOpen) {
        setTimeout(() => input.focus(), 160);
      }
    }

    function createSummaryElement(lead) {
      const card = document.createElement('div');
      card.className = 'vh-summary-card';
      card.innerHTML = `
        <p class="vh-summary-eyebrow">Project Inquiry Ready</p>
        <div class="vh-summary-grid">
          <div class="vh-summary-row"><span>Name &amp; Brand</span><strong>${escapeHtml(lead.nameBrand)}</strong></div>
          <div class="vh-summary-row"><span>Service Needed</span><strong>${escapeHtml(lead.service)}</strong></div>
          <div class="vh-summary-row"><span>Scope &amp; Timeline</span><strong>${escapeHtml(lead.scopeTimeline)}</strong></div>
          <div class="vh-summary-row"><span>Email / WhatsApp</span><strong>${escapeHtml(lead.contact)}</strong></div>
        </div>
        <div class="vh-summary-actions">
          <a class="vh-action-primary" href="${buildMailtoHref(lead)}">Send via Email ↗</a>
          <button type="button" class="vh-action-secondary">Copy Summary</button>
        </div>
      `;
      const copyBtn = card.querySelector('.vh-action-secondary');
      copyBtn.addEventListener('click', async () => {
        const summaryText = buildPlainSummary(lead);
        try {
          await navigator.clipboard.writeText(summaryText);
          copyBtn.textContent = 'Copied ✓';
          setTimeout(() => { copyBtn.textContent = 'Copy Summary'; }, 2000);
        } catch {
          copyBtn.textContent = VAVA_AGENT_CONFIG.contactEmail;
        }
      });
      return card;
    }

    function renderMessages() {
      msgWrap.innerHTML = '';
      state.history.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = `vh-msg-row ${item.role === 'user' ? 'is-user' : 'is-bot'}`;

        const bubble = document.createElement('div');
        bubble.className = 'vh-msg-bubble';
        bubble.innerHTML = item.role === 'user' ? `<p>${escapeHtml(item.text)}</p>` : formatRichText(item.text);
        row.appendChild(bubble);

        if (item.summary) {
          row.appendChild(createSummaryElement(item.summary));
        }

        const isLastBot = idx === state.history.length - 1 && item.role === 'bot';
        if (isLastBot && Array.isArray(item.chips) && item.chips.length > 0) {
          const chipsWrap = document.createElement('div');
          chipsWrap.className = 'vh-quick-list';
          item.chips.forEach((label) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'vh-quick-btn';
            btn.textContent = label;
            btn.addEventListener('click', () => handleSend(label));
            chipsWrap.appendChild(btn);
          });
          row.appendChild(chipsWrap);
        }

        msgWrap.appendChild(row);
      });

      if (state.busy) {
        const typingRow = document.createElement('div');
        typingRow.className = 'vh-msg-row is-bot';
        typingRow.innerHTML = '<div class="vh-msg-bubble"><div class="vh-typing"><span></span><span></span><span></span></div></div>';
        msgWrap.appendChild(typingRow);
      }

      msgWrap.scrollTop = msgWrap.scrollHeight;
    }

    async function handleSend(text) {
      const clean = (text || '').trim();
      if (!clean || state.busy) return;

      if (hasTamil(clean)) state.lang = 'ta';
      state.history.push({ role: 'user', text: clean });
      input.value = '';
      state.busy = true;
      sendBtn.disabled = true;
      renderMessages();

      let reply = null;
      // If actively walking through rule-based lead capture steps, handle deterministically unless Gemini manages whole conversation
      if (!state.leadStep) {
        reply = await requestGeminiReply(clean);
      }
      if (!reply) {
        reply = ruleBasedReply(clean);
      }

      state.busy = false;
      sendBtn.disabled = false;
      state.history.push({
        role: 'bot',
        text: reply.text,
        chips: reply.chips,
        summary: reply.summary || null,
      });
      renderMessages();
    }

    launcher.addEventListener('click', () => setOpen(!state.open));
    closeBtn.addEventListener('click', () => setOpen(false));
    resetBtn.addEventListener('click', () => {
      state.lang = 'en';
      resetLeadFlow();
      state.history = [getWelcomeMessage()];
      renderMessages();
      input.focus();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSend(input.value);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.open) {
        setOpen(false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountWidget);
  } else {
    mountWidget();
  }
})();
