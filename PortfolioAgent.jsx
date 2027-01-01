import React, { useEffect, useRef, useState } from 'react';

const DEFAULT_CONFIG = {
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

const TARIFF_ITEMS = [
  {
    title: 'Custom Interactive Web App / MVP Prototype',
    turnaround: '3 – 5 Days',
    inr: '₹12,000 – ₹25,000',
    usd: '$180 – $350',
    keywords: ['web', 'app', 'mvp', 'pwa', 'prototype', 'interactive', 'tool'],
  },
  {
    title: 'UI/UX Redesign & Frontend Polishing',
    turnaround: '2 – 4 Days',
    inr: '₹8,000 – ₹18,000',
    usd: '$120 – $250',
    keywords: ['ui', 'ux', 'redesign', 'polish', 'frontend', 'responsive'],
  },
  {
    title: 'Google Sheets / Drive Workflow Web Portal',
    turnaround: '3 – 5 Days',
    inr: '₹10,000 – ₹20,000',
    usd: '$150 – $300',
    keywords: ['sheet', 'sheets', 'drive', 'portal', 'dashboard', 'workflow'],
  },
  {
    title: 'Landing Page & Portfolio Website',
    turnaround: '2 – 3 Days',
    inr: '₹7,500 – ₹15,000',
    usd: '$100 – $220',
    keywords: ['landing', 'portfolio', 'website', 'site'],
  },
  {
    title: 'Executive Pitch Deck / Corporate Presentation',
    turnaround: '2 – 4 Days',
    inr: '₹8,000 – ₹16,000',
    usd: '$120 – $240',
    keywords: ['pitch', 'deck', 'presentation', 'ppt', 'powerpoint', 'slide'],
  },
  {
    title: 'Brand Identity & Collateral Kit',
    turnaround: '4 – 6 Days',
    inr: '₹10,000 – ₹22,000',
    usd: '$150 – $320',
    keywords: ['brand', 'logo', 'identity', 'flyer', 'poster', 'banner', 'graphic'],
  },
  {
    title: 'Editorial Report & Print Document Layout',
    turnaround: '3 – 5 Days',
    inr: '₹9,000 – ₹18,000',
    usd: '$140 – $260',
    keywords: ['editorial', 'report', 'print', 'brochure', 'catalog', 'typesetting'],
  },
  {
    title: 'Hourly Rate — Any Project (Design, Presentation & Web)',
    turnaround: 'Flexible',
    inr: '$25 / hr (INR equiv.)',
    usd: '$25 / hr',
    keywords: ['hour', 'hourly', 'per hr', 'per hour', 'hourly basis', 'consult', 'retainer', 'support', '$25', 'மணி'],
  },
];

const WIDGET_STYLES = `
.vh-agent-root {
  --vh-bg: #0b0f17;
  --vh-surface: #111827;
  --vh-surface-2: #182235;
  --vh-border: rgba(255, 255, 255, 0.1);
  --vh-border-strong: rgba(249, 115, 22, 0.45);
  --vh-text: #f8fafc;
  --vh-muted: #94a3b8;
  --vh-accent: #f97316;
  --vh-accent-hover: #ea580c;
  --vh-accent-soft: rgba(249, 115, 22, 0.14);
  font-family: 'Space Grotesk', 'Noto Sans Tamil', system-ui, -apple-system, sans-serif;
  position: fixed;
  right: 1.25rem;
  bottom: 1.25rem;
  z-index: 95;
}
.vh-agent-launcher {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  height: 48px;
  padding: 0 1rem 0 0.85rem;
  border-radius: 999px;
  border: 1px solid var(--vh-border-strong);
  background: linear-gradient(135deg, #0b0f17 0%, #172033 100%);
  color: #fff;
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.36);
}
.vh-launcher-badge {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: linear-gradient(135deg, #f97316, #ea580c);
  display: grid;
  place-items: center;
}
.vh-launcher-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.22);
}
.vh-agent-drawer {
  position: fixed;
  right: 1.25rem;
  bottom: 4.95rem;
  width: min(392px, calc(100vw - 1.5rem));
  height: min(560px, calc(100vh - 6.75rem));
  display: flex;
  flex-direction: column;
  background: var(--vh-bg);
  color: var(--vh-text);
  border: 1px solid var(--vh-border);
  border-radius: 14px;
  box-shadow: 0 22px 54px rgba(0, 0, 0, 0.48);
  overflow: hidden;
}
.vh-agent-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.85rem 1rem;
  background: linear-gradient(135deg, #0b0f17 0%, #161f30 100%);
  border-bottom: 1px solid var(--vh-border);
}
.vh-head-brand { display: flex; align-items: center; gap: 0.65rem; }
.vh-head-logo {
  width: 34px; height: 34px; border-radius: 9px;
  background: linear-gradient(135deg, #f97316, #ea580c);
  color: #fff; display: grid; place-items: center; font-weight: 700; font-size: 0.85rem;
}
.vh-head-title { margin: 0; font-size: 0.92rem; font-weight: 700; color: #fff; }
.vh-head-sub { margin: 0.15rem 0 0; display: flex; align-items: center; gap: 0.38rem; font-size: 0.73rem; color: var(--vh-muted); }
.vh-head-actions { display: flex; gap: 0.35rem; }
.vh-icon-btn {
  width: 30px; height: 30px; border-radius: 7px; border: 1px solid var(--vh-border);
  background: rgba(255, 255, 255, 0.04); color: var(--vh-muted); display: grid; place-items: center; cursor: pointer;
}
.vh-icon-btn:hover { background: rgba(255, 255, 255, 0.1); color: #fff; }
.vh-agent-messages {
  flex: 1; overflow-y: auto; padding: 0.95rem; background: var(--vh-surface);
  display: flex; flex-direction: column; gap: 0.75rem;
}
.vh-msg-row { display: flex; flex-direction: column; gap: 0.35rem; max-width: 90%; }
.vh-msg-row.is-user { align-self: flex-end; align-items: flex-end; }
.vh-msg-row.is-bot { align-self: flex-start; align-items: flex-start; }
.vh-msg-bubble { padding: 0.68rem 0.85rem; border-radius: 12px; font-size: 0.84rem; line-height: 1.5; }
.vh-msg-row.is-bot .vh-msg-bubble { background: var(--vh-surface-2); color: var(--vh-text); border: 1px solid var(--vh-border); border-bottom-left-radius: 4px; }
.vh-msg-row.is-user .vh-msg-bubble { background: linear-gradient(135deg, #f97316, #ea580c); color: #fff; border-bottom-right-radius: 4px; }
.vh-msg-bubble p { margin: 0 0 0.45rem; }
.vh-msg-bubble p:last-child { margin-bottom: 0; }
.vh-msg-bubble ul { margin: 0.3rem 0 0.45rem; padding-left: 1.1rem; }
.vh-msg-bubble a { color: #fb923c; font-weight: 600; }
.vh-quick-list { display: flex; flex-wrap: wrap; gap: 0.42rem; }
.vh-quick-btn {
  padding: 0.38rem 0.72rem; border-radius: 999px; border: 1px solid var(--vh-border-strong);
  background: var(--vh-accent-soft); color: #fdba74; font-family: inherit; font-size: 0.76rem; font-weight: 600; cursor: pointer;
}
.vh-quick-btn:hover { background: var(--vh-accent); color: #fff; border-color: var(--vh-accent); }
.vh-summary-card, .vh-rate-card { width: 100%; padding: 0.85rem; border-radius: 10px; background: #0d1421; border: 1px solid var(--vh-border-strong); }
.vh-rate-list { display: grid; gap: 0.52rem; margin-bottom: 0.65rem; }
.vh-rate-item { padding: 0.58rem 0.68rem; border-radius: 8px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08); }
.vh-rate-item-title { margin: 0 0 0.28rem; font-size: 0.8rem; font-weight: 700; color: #fff; }
.vh-rate-metrics { display: flex; flex-wrap: wrap; gap: 0.35rem; }
.vh-rate-badge { display: inline-flex; padding: 0.18rem 0.48rem; border-radius: 5px; background: rgba(249, 115, 22, 0.14); color: #fdba74; font-size: 0.71rem; font-weight: 700; }
.vh-rate-badge.is-muted { background: rgba(255, 255, 255, 0.07); color: #cbd5e1; font-weight: 600; }
.vh-billing-box { padding: 0.52rem 0.65rem; margin-bottom: 0.7rem; border-radius: 7px; background: rgba(255, 255, 255, 0.03); border-left: 2px solid var(--vh-accent); font-size: 0.72rem; color: #cbd5e1; }
.vh-summary-eyebrow { margin: 0 0 0.45rem; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #fb923c; }
.vh-summary-grid { display: grid; gap: 0.42rem; margin-bottom: 0.75rem; }
.vh-summary-row { display: grid; font-size: 0.79rem; }
.vh-summary-row span { color: var(--vh-muted); font-size: 0.71rem; }
.vh-summary-row strong { color: #fff; font-weight: 600; }
.vh-summary-actions { display: flex; flex-wrap: wrap; gap: 0.45rem; }
.vh-action-primary, .vh-action-secondary {
  flex: 1; min-width: 120px; display: inline-flex; align-items: center; justify-content: center;
  padding: 0.48rem 0.7rem; border-radius: 7px; font-family: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer; text-decoration: none;
}
.vh-action-primary { background: var(--vh-accent); color: #fff; border: none; }
.vh-action-secondary { background: rgba(255, 255, 255, 0.06); color: #f8fafc; border: 1px solid var(--vh-border); }
.vh-agent-form { display: flex; gap: 0.5rem; padding: 0.72rem 0.85rem; background: var(--vh-bg); border-top: 1px solid var(--vh-border); }
.vh-agent-input {
  flex: 1; min-width: 0; padding: 0.56rem 0.78rem; border-radius: 9px; border: 1px solid var(--vh-border);
  background: var(--vh-surface-2); color: #fff; font-family: inherit; font-size: 0.84rem; outline: none;
}
.vh-agent-input:focus { border-color: var(--vh-accent); }
.vh-agent-send {
  width: 36px; height: 36px; border-radius: 9px; border: none;
  background: var(--vh-accent); color: #fff; display: grid; place-items: center; cursor: pointer;
}
.vh-agent-foot { padding: 0.32rem 0.85rem 0.48rem; background: var(--vh-bg); text-align: center; font-size: 0.68rem; color: #64748b; }
@media (max-width: 520px) {
  .vh-agent-drawer { right: 0.65rem; left: 0.65rem; width: auto; bottom: 4.5rem; height: min(76vh, 540px); }
}
`;

function hasTamil(str) {
  return /[\u0B80-\u0BFF]/.test(str) || /\btamil\b|\bvanakkam\b/i.test(str);
}

function renderFormattedLine(line, idx) {
  const parts = line.split(/(https?:\/\/[^\s)]+|\*\*[^*]+\*\*)/g);
  return (
    <React.Fragment key={idx}>
      {parts.map((part, i) => {
        if (part.startsWith('http://') || part.startsWith('https://')) {
          return (
            <a key={i} href={part} target="_blank" rel="noopener noreferrer">
              {part}
            </a>
          );
        }
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        return part;
      })}
    </React.Fragment>
  );
}

function MessageContent({ text }) {
  const lines = text.split('\n');
  const blocks = [];
  let listItems = [];

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    const bulletMatch = trimmed.match(/^(?:[-•*]|\d+\.)\s+(.*)$/);
    if (bulletMatch) {
      listItems.push(bulletMatch[1]);
    } else {
      if (listItems.length) {
        blocks.push(
          <ul key={`ul-${idx}`}>
            {listItems.map((li, j) => (
              <li key={j}>{renderFormattedLine(li, j)}</li>
            ))}
          </ul>
        );
        listItems = [];
      }
      if (trimmed) {
        blocks.push(<p key={`p-${idx}`}>{renderFormattedLine(trimmed, idx)}</p>);
      }
    }
  });

  if (listItems.length) {
    blocks.push(
      <ul key="ul-last">
        {listItems.map((li, j) => (
          <li key={j}>{renderFormattedLine(li, j)}</li>
        ))}
      </ul>
    );
  }
  return <>{blocks}</>;
}

export default function PortfolioAgent({ config = {} }) {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lang, setLang] = useState('en');
  const [input, setInput] = useState('');
  const [leadStep, setLeadStep] = useState(null);
  const [lead, setLead] = useState({ nameBrand: '', service: '', scopeTimeline: '', contact: '' });
  const [copiedId, setCopiedId] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: "Hello! I'm the **VAVA Harmonic Labs** Studio Assistant for **G. Sakthivel** (19+ years total experience including Freelance experiences in Visual, Presentation, Print & Web App design from Karaikal, India).\n\nHow can I help you today? (நீங்கள் தமிழிலும் பேசலாம்!)",
      chips: STARTERS,
    },
  ]);

  const msgEndRef = useRef(null);

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy, open]);

  async function logToGoogleSheets(completedLead) {
    const webhook = (cfg.googleSheetsWebhookUrl || '').trim();
    if (!webhook) return;
    try {
      await fetch(webhook, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          source: typeof window !== 'undefined' ? window.location.href : '',
          ...completedLead,
        }),
      });
    } catch {
      // Optional webhook failure should not interrupt user flow
    }
  }

  function buildMailtoHref(item) {
    const subject = `[VAVA Harmonic Labs] Project Inquiry — ${item.service || 'Project'} (${item.nameBrand || 'Client'})`;
    const body = [
      'Hi Sakthivel (VAVA Harmonic Labs),',
      '',
      `- Name & Brand: ${item.nameBrand}`,
      `- Service Needed: ${item.service}`,
      `- Scope & Timeline: ${item.scopeTimeline}`,
      `- Contact: ${item.contact}`,
    ].join('\n');
    return `mailto:${cfg.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function getRuleReply(userText, activeLang) {
    const q = userText.toLowerCase();
    const ta = activeLang === 'ta';

    if (leadStep && !/^(explore services|view portfolio projects)$/i.test(userText.trim())) {
      if (leadStep === 'nameBrand') {
        setLead((prev) => ({ ...prev, nameBrand: userText }));
        setLeadStep('service');
        return {
          text: ta
            ? `நன்றி **${userText}**!\n\n2/4: எந்த சேவை தேவைப்படுகிறது?`
            : `Nice to meet you, **${userText}**!\n\n2/4: Which **service** do you need?`,
          chips: SERVICE_OPTIONS,
        };
      }
      if (leadStep === 'service') {
        setLead((prev) => ({ ...prev, service: userText }));
        setLeadStep('scopeTimeline');
        return {
          text: ta
            ? '3/4: உங்கள் **திட்டத்தின் சுருக்கம் மற்றும் கால அளவு (Timeline)**?'
            : '3/4: Brief **project scope & expected timeline**?',
        };
      }
      if (leadStep === 'scopeTimeline') {
        setLead((prev) => ({ ...prev, scopeTimeline: userText }));
        setLeadStep('contact');
        return {
          text: ta
            ? '4/4: உங்களைத் தொடர்பு கொள்ள **Email அல்லது WhatsApp எண்**?'
            : '4/4: What is your **Email or WhatsApp contact**?',
        };
      }
      if (leadStep === 'contact') {
        const finalLead = { ...lead, contact: userText };
        setLead({ nameBrand: '', service: '', scopeTimeline: '', contact: '' });
        setLeadStep(null);
        logToGoogleSheets(finalLead);
        return {
          text: ta
            ? 'நன்றி! உங்கள் விசாரணை விவரங்கள் தயாராக உள்ளன:'
            : 'Everything is ready! Use the buttons below to send or copy your brief:',
          summary: finalLead,
          chips: ['Explore Services', 'View Portfolio Projects'],
        };
      }
    }

    setLeadStep(null);
    if (/(price|pricing|tariff|cost|rate|rates|fee|budget|payment|how much|charge|billing|hour|hourly|per\s*hr|per\s*hour|hourly\s*basis|\$25|மணி|விலை|கட்டணம்|பேமெண்ட்)/.test(q)) {
      const isHourly = /(hour|hourly|per\s*hr|per\s*hour|hourly\s*basis|\$25|மணி)/.test(q);
      const matched = TARIFF_ITEMS.filter((it) => it.keywords.some((kw) => q.includes(kw)));
      const showItems = isHourly
        ? TARIFF_ITEMS.filter((it) => it.usd === '$25 / hr')
        : matched.length > 0
          ? matched.slice(0, 3)
          : TARIFF_ITEMS;
      return {
        text: isHourly
          ? 'Yes — Sakthivel works on a flexible **hourly basis at $25 / hr** for **any project** (Design, Presentations, Typesetting, or Web Apps). Here are the hourly details & payment terms:'
          : 'Here are the matching **VAVA Harmonic Labs** tariff & payment details:',
        rateItems: showItems,
        chips: ['Get a Project Quote', 'Explore Services'],
      };
    }

    if (/(quote|hire|contact|தொடர்பு)/.test(q)) {
      setLeadStep('nameBrand');
      return {
        text: "Let's prepare your custom quote in 4 quick steps.\n\n1/4: What is your **Name & Company/Brand**?",
      };
    }

    if (/(service|presentation|ppt|typesetting|print|pwa|web app|சேவை)/.test(q)) {
      return {
        text: '**VAVA Harmonic Labs** Services:\n- **Presentation Design & Executive Decks:** PowerPoint, brand compliance, automated QC\n- **Visual & Graphic Design:** brand identity adaptation, marketing collaterals, minimalist vector illustrations\n- **Multilingual Typesetting & Print Production:** pre-press ready files\n- **AI-Assisted Web App & PWA Prototyping:** fast, zero-server React/HTML/CSS/JS apps on Vercel with Google Drive/Sheets backends',
        chips: ['Get a Project Quote', 'View Portfolio Projects'],
      };
    }

    if (/(portfolio|project|app|work|physics|arcade|கதை|இசை|சித்திரை)/.test(q)) {
      return {
        text: 'Featured Live Apps by G. Sakthivel:\n- **சித்திரை தமிழ் நாட்காட்டி 2027** (https://sithiraitamilcalendar.ai.studio/) — 2027 Tamil Panchangam, Jathagam Scan & AI Assistant\n- **கதை உலகம்** (https://kathaiulagam.vercel.app/) — Tamil stories & reading hub PWA\n- **இசை மழை (Isai Mazhai)** (https://tamilisaimazhai.vercel.app/) — 1,450+ tracks offline Tamil audio player, AI Agent & Ragam studio\n- **Physics Ground** (https://physicsground.vercel.app/) — 30-in-1 Physics Arcade & Sandbox Labs PWA',
        chips: ['Explore Services', 'Get a Project Quote'],
      };
    }

    if (/(technical skill|skill|tool|software|illustrator|photoshop|indesign|after\s*effects|acrobat|powerpoint|figma|canva|adobe xd|antigravity|claude|திறன்)/.test(q)) {
      return {
        text: '**Technical Skills & Tools:**\n- **Design & Print:** Adobe Illustrator, Adobe Photoshop, Adobe InDesign, Adobe After Effects, Adobe Acrobat Form Build, Adobe XD\n- **Presentations & UI:** PowerPoint 360, Figma, Canva\n- **AI Tools:** Google Antigravity, Claude',
        chips: ['Explore Services', 'Get a Project Quote'],
      };
    }

    return {
      text: '**G. Sakthivel** (Founder, VAVA Harmonic Labs · Karaikal, India) brings **19+ years total experience including Freelance experiences** across **Prezent AI**, **Williams Lea Tag**, **RRD**, and **Pioneer Multilingual Pte (Singapore)**.\n\nContact: **vavaharmonic@gmail.com**',
      chips: STARTERS,
    };
  }

  async function handleSend(rawText) {
    const clean = rawText.trim();
    if (!clean || busy) return;
    const nextLang = hasTamil(clean) ? 'ta' : lang;
    if (nextLang !== lang) setLang(nextLang);

    const nextMessages = [...messages, { role: 'user', text: clean }];
    setMessages(nextMessages);
    setInput('');
    setBusy(true);

    let reply = null;
    if (!leadStep && cfg.apiEndpoint) {
      try {
        const res = await fetch(cfg.apiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: nextMessages.map((m) => ({
              role: m.role === 'user' ? 'user' : 'model',
              text: m.text,
            })),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.reply && !data.fallback && data.configured !== false) {
            const match = data.reply.match(/\[\[LEAD_SUMMARY\]\]([\s\S]*?)\[\[\/LEAD_SUMMARY\]\]/);
            const cleanText = match ? data.reply.replace(match[0], '').trim() : data.reply;
            let summary = null;
            if (match) {
              try {
                summary = JSON.parse(match[1]);
                logToGoogleSheets(summary);
              } catch {
                summary = null;
              }
            }
            reply = { text: cleanText, summary };
          }
        }
      } catch {
        reply = null;
      }
    }

    if (!reply) {
      reply = getRuleReply(clean, nextLang);
    }

    setBusy(false);
    setMessages((prev) => [...prev, { role: 'bot', ...reply }]);
  }

  return (
    <div className="vh-agent-root">
      <style>{WIDGET_STYLES}</style>
      {open && (
        <div className="vh-agent-drawer" role="dialog" aria-label="VAVA Harmonic Labs Assistant">
          <div className="vh-agent-head">
            <div className="vh-head-brand">
              <div className="vh-head-logo">VH</div>
              <div>
                <h2 className="vh-head-title">{cfg.brandName}</h2>
                <p className="vh-head-sub">
                  <span className="vh-launcher-dot" />
                  <span>Studio Assistant · {cfg.founderName}</span>
                </p>
              </div>
            </div>
            <div className="vh-head-actions">
              <button
                type="button"
                className="vh-icon-btn"
                title="Close"
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>
          </div>

          <div className="vh-agent-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`vh-msg-row ${m.role === 'user' ? 'is-user' : 'is-bot'}`}>
                <div className="vh-msg-bubble">
                  <MessageContent text={m.text} />
                </div>
                {m.rateItems && (
                  <div className="vh-rate-card">
                    <p className="vh-summary-eyebrow">Tariff &amp; Payment Details</p>
                    <div className="vh-rate-list">
                      {m.rateItems.map((it) => (
                        <div key={it.title} className="vh-rate-item">
                          <p className="vh-rate-item-title">{it.title}</p>
                          <div className="vh-rate-metrics">
                            <span className="vh-rate-badge">India: {it.inr}</span>
                            <span className="vh-rate-badge">Global: {it.usd}</span>
                            <span className="vh-rate-badge is-muted">⏱ {it.turnaround}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="vh-billing-box">
                      <strong>Payment Terms:</strong> 50% advance upon scope approval; 50% upon final review. Includes 2 revisions.
                    </div>
                  </div>
                )}
                {m.summary && (
                  <div className="vh-summary-card">
                    <p className="vh-summary-eyebrow">Project Inquiry Ready</p>
                    <div className="vh-summary-grid">
                      <div className="vh-summary-row"><span>Name &amp; Brand</span><strong>{m.summary.nameBrand}</strong></div>
                      <div className="vh-summary-row"><span>Service</span><strong>{m.summary.service}</strong></div>
                      <div className="vh-summary-row"><span>Scope &amp; Timeline</span><strong>{m.summary.scopeTimeline}</strong></div>
                      <div className="vh-summary-row"><span>Contact</span><strong>{m.summary.contact}</strong></div>
                    </div>
                    <div className="vh-summary-actions">
                      <a className="vh-action-primary" href={buildMailtoHref(m.summary)}>
                        Send via Email ↗
                      </a>
                      <button
                        type="button"
                        className="vh-action-secondary"
                        onClick={async () => {
                          const txt = `VAVA Harmonic Labs Inquiry\nName/Brand: ${m.summary.nameBrand}\nService: ${m.summary.service}\nScope/Timeline: ${m.summary.scopeTimeline}\nContact: ${m.summary.contact}`;
                          await navigator.clipboard.writeText(txt);
                          setCopiedId(idx);
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                      >
                        {copiedId === idx ? 'Copied ✓' : 'Copy Summary'}
                      </button>
                    </div>
                  </div>
                )}
                {idx === messages.length - 1 && m.role === 'bot' && m.chips?.length > 0 && (
                  <div className="vh-quick-list">
                    {m.chips.map((label) => (
                      <button key={label} type="button" className="vh-quick-btn" onClick={() => handleSend(label)}>
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="vh-msg-row is-bot">
                <div className="vh-msg-bubble">Typing...</div>
              </div>
            )}
            <div ref={msgEndRef} />
          </div>

          <form
            className="vh-agent-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
          >
            <input
              className="vh-agent-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services, apps, or a quote..."
            />
            <button type="submit" className="vh-agent-send" disabled={busy}>
              ➤
            </button>
          </form>
          <div className="vh-agent-foot">{cfg.brandName} · English &amp; தமிழ்</div>
        </div>
      )}

      <button type="button" className="vh-agent-launcher" onClick={() => setOpen((o) => !o)}>
        <span className="vh-launcher-badge">AI</span>
        <span>Ask Studio AI</span>
        <span className="vh-launcher-dot" />
      </button>
    </div>
  );
}
