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

  const PRICE_FILTER_CHIPS = [
    'Web App / MVP Price',
    'Landing Page Price',
    'Pitch Deck Price',
    'Brand / Logo Kit Price',
    'Brochure / Print Price',
    'Google Sheets Portal Price',
    'Hourly Rate',
    'Get a Project Quote',
  ];

  const FALLBACK_TARIFF = [
    {
      category: 'Web Applications & Interactive Prototypes',
      title: 'Custom Interactive Web App / MVP Prototype',
      desc: 'Single-purpose functional web app (calculators, tools, booking forms) deployed live.',
      turnaround: '3 – 5 Days',
      inr: '₹12,000 – ₹25,000',
      usd: '$180 – $350',
      quoteService: 'Web Prototype',
      keywords: ['web', 'app', 'mvp', 'pwa', 'prototype', 'interactive', 'tool', 'calculator', 'booking', 'tamil', 'ஆப்', 'செயலி'],
    },
    {
      category: 'Web Applications & Interactive Prototypes',
      title: 'UI/UX Redesign & Frontend Polishing',
      desc: 'Visual overhaul fixing typography, colors, layout alignment & mobile responsiveness.',
      turnaround: '2 – 4 Days',
      inr: '₹8,000 – ₹18,000',
      usd: '$120 – $250',
      quoteService: 'Web Prototype',
      keywords: ['ui', 'ux', 'redesign', 'polish', 'frontend', 'responsive', 'fix', 'overhaul'],
    },
    {
      category: 'Web Applications & Interactive Prototypes',
      title: 'Google Sheets / Drive Workflow Web Portal',
      desc: 'Custom data-entry frontends, automated report generators & Google Workspace dashboards.',
      turnaround: '3 – 5 Days',
      inr: '₹10,000 – ₹20,000',
      usd: '$150 – $300',
      quoteService: 'Web Prototype',
      keywords: ['sheet', 'sheets', 'drive', 'portal', 'dashboard', 'workflow', 'crm', 'billing', 'inventory', 'attendance'],
    },
    {
      category: 'Web Applications & Interactive Prototypes',
      title: 'Landing Page & Portfolio Website',
      desc: 'High-clarity responsive website with custom visual assets, fast loading & domain setup.',
      turnaround: '2 – 3 Days',
      inr: '₹7,500 – ₹15,000',
      usd: '$100 – $220',
      quoteService: 'Web Prototype',
      keywords: ['landing', 'portfolio', 'website', 'site', 'web page', 'வெப்சைட்', 'இணையதளம்'],
    },
    {
      category: 'Presentation & Visual Communication Design',
      title: 'Executive Pitch Deck / Corporate Presentation',
      desc: '12–20 custom slides (PowerPoint, Google Slides or interactive deck) with data visualization.',
      turnaround: '2 – 4 Days',
      inr: '₹8,000 – ₹16,000',
      usd: '$120 – $240',
      quoteService: 'Presentation',
      keywords: ['pitch', 'deck', 'presentation', 'ppt', 'powerpoint', 'slide', 'slides', 'executive', 'ப்ரசன்டேஷன்'],
    },
    {
      category: 'Presentation & Visual Communication Design',
      title: 'Brand Identity & Collateral Kit',
      desc: 'Primary logo mark, typography system, colors, social templates & stationery guidelines.',
      turnaround: '4 – 6 Days',
      inr: '₹10,000 – ₹22,000',
      usd: '$150 – $320',
      quoteService: 'Graphic & Brand',
      keywords: ['brand', 'logo', 'identity', 'flyer', 'poster', 'banner', 'collateral', 'graphic', 'social', 'லோகோ', 'போஸ்டர்'],
    },
    {
      category: 'Presentation & Visual Communication Design',
      title: 'Editorial Report & Print Document Layout',
      desc: 'Multi-page whitepapers, brochures, catalogs & training manuals ready for print.',
      turnaround: '3 – 5 Days',
      inr: '₹9,000 – ₹18,000',
      usd: '$140 – $260',
      quoteService: 'Typesetting & Print',
      keywords: ['editorial', 'report', 'print', 'brochure', 'catalog', 'typesetting', 'whitepaper', 'manual', 'pdf', 'book', 'அச்சு'],
    },
    {
      category: 'Presentation & Visual Communication Design',
      title: 'Hourly Rate — Any Project (Design, Presentation & Web)',
      desc: 'Flexible hourly basis ($25 / hr) for any project — graphic & brand design, executive presentations, typesetting, UI/UX updates, web app builds, or retainer support.',
      turnaround: 'Flexible',
      inr: '$25 / hr (INR equiv.)',
      usd: '$25 / hr',
      quoteService: 'Hourly Basis ($25/hr — Any Project)',
      keywords: ['hour', 'hourly', 'per hr', 'per hour', 'hourly basis', 'basis', 'consult', 'consultation', 'retainer', 'support', 'quick fix', '$25', 'மணி'],
    },
  ];

  const TARIFF_PDF_URL = 'https://drive.google.com/file/d/1RaxpRzxiZ1NDX5hy2RaoQG9SCMxq6qWG/view';

  function collectLiveTariffItems() {
    const rows = document.querySelectorAll('#tariff .tariff-table tbody tr');
    if (!rows || rows.length === 0) return FALLBACK_TARIFF;
    const collected = [];
    rows.forEach((row) => {
      const title = row.querySelector('td:first-child strong')?.textContent?.trim();
      const desc = row.querySelector('td:first-child span')?.textContent?.trim() || '';
      const turnaround = row.querySelector('td[data-label="Turnaround"]')?.textContent?.trim() || '';
      const inr = row.querySelector('td[data-label="India (INR)"]')?.textContent?.trim() || '';
      const usd = row.querySelector('td[data-label="Global (USD)"]')?.textContent?.trim() || '';
      if (!title || !inr) return;
      const fallbackMeta = FALLBACK_TARIFF.find(
        (f) => f.title.toLowerCase() === title.toLowerCase() || (title.toLowerCase().includes('hourly') && f.keywords.includes('hourly'))
      );
      collected.push({
        category: fallbackMeta ? fallbackMeta.category : 'Service Tariff',
        title,
        desc,
        turnaround,
        inr,
        usd,
        quoteService: fallbackMeta ? fallbackMeta.quoteService : 'Web Prototype',
        keywords: fallbackMeta ? fallbackMeta.keywords : title.toLowerCase().split(/\s+/),
      });
    });
    return collected.length > 0 ? collected : FALLBACK_TARIFF;
  }

  function matchTariffItems(queryText) {
    const items = collectLiveTariffItems();
    const q = (queryText || '').toLowerCase();
    const isHourlyQuery = /(hour|hourly|per\s*hr|per\s*hour|hourly\s*basis|\$25|மணி)/.test(q);
    const scored = items
      .map((item) => {
        let score = 0;
        item.keywords.forEach((kw) => {
          if (q.includes(kw)) score += kw.length >= 5 ? 3 : 2;
        });
        if (q.includes(item.title.toLowerCase())) score += 5;
        if (isHourlyQuery && item.title.toLowerCase().includes('hourly')) score += 12;
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    if (scored.length > 0) {
      const matched = isHourlyQuery ? [scored[0].item] : scored.slice(0, 3).map((s) => s.item);
      return { matched, isSpecific: true, isHourly: isHourlyQuery };
    }
    return { matched: items, isSpecific: false, isHourly: false };
  }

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
    let cleanText = text;
    let summary = null;
    let rateQuery = null;

    const leadMatch = cleanText.match(/\[\[LEAD_SUMMARY\]\]([\s\S]*?)\[\[\/LEAD_SUMMARY\]\]/);
    if (leadMatch) {
      cleanText = cleanText.replace(leadMatch[0], '').trim();
      try {
        const parsed = JSON.parse(leadMatch[1]);
        if (parsed && parsed.nameBrand && parsed.contact) {
          summary = parsed;
        }
      } catch {
        // Ignore malformed tag
      }
    }

    const rateMatch = cleanText.match(/\[\[RATE_QUERY\]\]([\s\S]*?)\[\[\/RATE_QUERY\]\]/);
    if (rateMatch) {
      cleanText = cleanText.replace(rateMatch[0], '').trim();
      rateQuery = rateMatch[1].trim();
    }

    return { cleanText, summary, rateQuery };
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

  function startLeadCapture(lang, preselectedService = '') {
    if (preselectedService) {
      state.leadStep = 'nameBrand';
      state.lead = { nameBrand: '', service: preselectedService, scopeTimeline: '', contact: '' };
      return {
        text:
          lang === 'ta'
            ? `**${preselectedService}** சேவைக்கு தனிப்பயன் மதிப்பீடு தயார் செய்யலாம்.\n\n1/3: உங்கள் **பெயர் மற்றும் நிறுவனம் / பிராண்ட் பெயர்** என்ன?`
            : `Great choice — let's prepare a custom quote for **${preselectedService}**.\n\n1/3: May I have your **Name & Company/Brand**?`,
      };
    }
    state.leadStep = 'nameBrand';
    state.lead = { nameBrand: '', service: '', scopeTimeline: '', contact: '' };
    if (lang === 'ta') {
      return {
        text: 'உங்களுக்கான தனிப்பயன் மதிப்பீடு (Custom Quote) தயார் செய்ய 4 சிறிய விவரங்கள் போதும்.\n\n1/4: உங்கள் **பெயர் மற்றும் நிறுவனம் / பிராண்ட் பெயர்** என்ன?',
      };
    }
    return {
      text: "I'd love to set up a custom quote with Sakthivel in 4 quick steps.\n\n1/4: May I have your **Name & Company/Brand**?",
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
      if (state.lead.service) {
        state.leadStep = 'scopeTimeline';
        return {
          text: ta
            ? `நன்றி **${clean}**! (**${state.lead.service}**)\n\n2/3: உங்கள் **திட்டத்தின் சுருக்கம் மற்றும் எதிர்பார்க்கும் கால அளவு (Timeline)** என்ன?`
            : `Nice to meet you, **${clean}**! (**${state.lead.service}**)\n\n2/3: Please share a **brief project scope & expected timeline**.`,
        };
      }
      state.leadStep = 'service';
      return {
        text: ta
          ? `நன்றி **${clean}**!\n\n2/4: எந்த சேவை தேவைப்படுகிறது? கீழே தேர்வு செய்யவும் அல்லது தட்டச்சு செய்யவும்:`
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

    // Pricing / Tariff / Hourly / Payment Details -> Collect & show live matching package & payment data
    if (/(price|pricing|tariff|cost|rate|rates|fee|fees|budget|payment|pay|inr|usd|rupee|dollar|how much|charge|charges|billing|advance|milestone|hour|hourly|per\s*hr|per\s*hour|hourly\s*basis|\$25|மணி|விலை|கட்டணம்|பேமெண்ட்|எவ்வளவு)/.test(q)) {
      const { matched, isSpecific, isHourly } = matchTariffItems(userText);
      const text = isHourly
        ? (ta
            ? 'ஆம் — எந்தவொரு ப்ராஜெக்ட்டுக்கும் (Design, Presentation, Typesetting அல்லது Web App) நெகிழ்வான **மணிநேரக் கட்டணம் ($25 / hr)** அடிப்படையில் பணியாற்றத் தயார். விவரங்கள் கீழே:'
            : 'Yes! Sakthivel works on a flexible **hourly basis at $25 / hr** for **any project** (Graphic & Brand Design, Executive Presentations, Typesetting, UI/UX Updates, or Web Apps). Here are the hourly details & payment terms:')
        : isSpecific
          ? (ta
              ? 'உங்கள் தேவைக்குப் பொருத்தமான **VAVA Harmonic Labs** கட்டணம் மற்றும் பேமெண்ட் விவரங்கள் கீழே உள்ளன (விலைப்பட்டியல் பிரிவிலிருந்து நேரடியாக எடுக்கப்பட்டது):'
              : 'Here are the exact **VAVA Harmonic Labs** rate & payment details matching your request (pulled live from the Freelance Tariff):')
          : (ta
              ? '**VAVA Harmonic Labs** முழு கட்டண விவரங்கள் ($25/hr மணிநேரக் கட்டணம் உட்பட) மற்றும் பேமெண்ட் விதிமுறைகள் கீழே உள்ளன:'
              : "Here are Sakthivel's published **VAVA Harmonic Labs** rates (including **$25 / hr** hourly basis for any project), turnaround times & milestone payment terms:");
      return {
        text,
        rateCard: { items: matched, isSpecific, isHourly },
        chips: isSpecific ? ['Get a Project Quote', 'View All Price Details'] : PRICE_FILTER_CHIPS,
      };
    }

    if (/^view all price details$/i.test(userText.trim())) {
      return {
        text: "Here are all published **VAVA Harmonic Labs** packages, INR/USD pricing & billing terms:",
        rateCard: { items: collectLiveTariffItems(), isSpecific: false },
        chips: PRICE_FILTER_CHIPS,
      };
    }

    // Lead Capture / Hiring / Quote triggers
    if (/(quote|hire|start a project|contact|book|தொடர்பு|வேலை|திட்டம்)/.test(q)) {
      return startLeadCapture(state.lang);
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
    if (/(portfolio|project|app|work|demo|sample|physics|arcade|கதை|இசை|சித்திரை|நாட்காட்டி|ப்ராஜெக்ட்)/.test(q)) {
      return ta
        ? {
            text:
              'சக்திவேலின் முக்கிய நேரலை செயலிகள் (Live Apps — 2027):\n- **சித்திரை தமிழ் நாட்காட்டி 2027** (https://sithiraitamilcalendar.ai.studio/) — 2027 பஞ்சாங்கம், ராசி பலன், ஜாதகம் ஸ்கேன், திருமணப் பொருத்தம் & AI உதவியாளர்\n- **கதை உலகம்** (https://kathaiulagam.vercel.app/) — தமிழ் கதைகள் மற்றும் வாசிப்பு PWA செயலி\n- **இசை மழை** (https://tamilisaimazhai.vercel.app/) — 1,450+ பாடல்கள், AI Agent & ஆஃப்லைன் தமிழ் இசை பிளேயர்\n- **Physics Ground** (https://physicsground.vercel.app/) — 30-in-1 Physics Arcade & Sandbox Labs PWA',
            chips: ['Explore Services', 'Get a Project Quote'],
          }
        : {
            text:
              'Featured Live Apps by G. Sakthivel:\n- **சித்திரை தமிழ் நாட்காட்டி 2027** — https://sithiraitamilcalendar.ai.studio/ (2027 Tamil Panchangam, Jathagam Scan, Porutham & AI Assistant)\n- **கதை உலகம்** — https://kathaiulagam.vercel.app/ (Tamil stories & editorial reading hub PWA)\n- **இசை மழை (Isai Mazhai)** — https://tamilisaimazhai.vercel.app/ (1,450+ tracks, offline/Drive Tamil player, AI Agent & Ragam studio)\n- **Physics Ground** — https://physicsground.vercel.app/ (30-in-1 physics arcade, 1,605 stars & Sandbox Labs PWA)',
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

      const { cleanText, summary, rateQuery } = parseLeadTag(data.reply);
      if (summary) logLeadToSheets(summary);

      let rateCard = null;
      if (rateQuery) {
        const { matched, isSpecific } = matchTariffItems(rateQuery === 'all' ? '' : `${userText} ${rateQuery}`);
        rateCard = { items: matched, isSpecific };
      }

      const lowerReply = cleanText.toLowerCase();
      let chips;
      if (/(service needed|which service|presentation.*graphic)/i.test(lowerReply)) {
        chips = SERVICE_OPTIONS;
      } else if (summary) {
        chips = ['Explore Services', 'View Portfolio Projects'];
      } else if (rateCard) {
        chips = rateCard.isSpecific ? ['Get a Project Quote', 'View All Price Details'] : PRICE_FILTER_CHIPS;
      }
      return { text: cleanText, summary, rateCard, chips };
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

    function createRateCardElement(rateCard) {
      const card = document.createElement('div');
      card.className = 'vh-rate-card';
      const itemsHtml = rateCard.items
        .map((item) => {
          const isHourlyItem = item.usd === '$25 / hr' || item.title.toLowerCase().includes('hourly');
          const badgesHtml = isHourlyItem
            ? `<span class="vh-rate-badge">Hourly Rate: $25 / hr (Any Project)</span>
               <span class="vh-rate-badge is-muted">⏱ ${escapeHtml(item.turnaround)}</span>`
            : `<span class="vh-rate-badge">India: ${escapeHtml(item.inr)}</span>
               <span class="vh-rate-badge">Global: ${escapeHtml(item.usd)}</span>
               <span class="vh-rate-badge is-muted">⏱ ${escapeHtml(item.turnaround)}</span>`;
          return `
          <div class="vh-rate-item">
            <p class="vh-rate-item-title">${escapeHtml(item.title)}</p>
            ${item.desc ? `<p class="vh-rate-item-desc">${escapeHtml(item.desc)}</p>` : ''}
            <div class="vh-rate-metrics">${badgesHtml}</div>
          </div>`;
        })
        .join('');

      card.innerHTML = `
        <p class="vh-summary-eyebrow">Tariff &amp; Payment Details</p>
        <div class="vh-rate-list">${itemsHtml}</div>
        <div class="vh-billing-box">
          <strong>Payment Terms:</strong> 50% advance upon scope approval; 50% upon final review prior to handover. Includes 2 revision rounds &amp; free Vercel/GitHub setup.
        </div>
        <div class="vh-summary-actions">
          <button type="button" class="vh-action-primary vh-book-quote-btn">Book Custom Quote</button>
          <a class="vh-action-secondary" href="${TARIFF_PDF_URL}" target="_blank" rel="noopener noreferrer">Tariff PDF ↗</a>
        </div>
      `;

      const quoteBtn = card.querySelector('.vh-book-quote-btn');
      quoteBtn.addEventListener('click', () => {
        const preService = rateCard.isSpecific && rateCard.items[0] ? rateCard.items[0].quoteService : '';
        const promptReply = startLeadCapture(state.lang, preService);
        state.history.push({ role: 'user', text: preService ? `Quote for ${rateCard.items[0].title}` : 'Get a Project Quote' });
        state.history.push({ role: 'bot', text: promptReply.text, chips: promptReply.chips });
        renderMessages();
        input.focus();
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

        if (item.rateCard) {
          row.appendChild(createRateCardElement(item.rateCard));
        }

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
        rateCard: reply.rateCard || null,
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
