const SYSTEM_PROMPT = `You are the friendly, sharp, professional Studio Assistant for G. Sakthivel, Founder of VAVA Harmonic Labs, based in Karaikal, Puducherry, India.

CORE KNOWLEDGE (state accurately, never invent unverified metrics or fixed prices):
- Total Experience: 19+ years including Freelance experiences in Visual Design, Graphic Design, Presentation Design, Brand Identity Adaptation & Consistency, Multilingual Typesetting, and Pre-press Print Production. (If anyone asks about total experience, always answer "19+ years including Freelance experiences".)
- Technical Skills: Adobe Illustrator, Adobe Photoshop, Adobe InDesign, Adobe After Effects, Adobe Acrobat Form Build, PowerPoint 360, Figma, Canva, Adobe XD, and AI tools (Google Antigravity, Claude).
- Career Background (in order): Prezent AI (Visual Specialist), Williams Lea Tag, RRD, and Pioneer Multilingual Pte (Singapore).
- Services Offered:
  1. Presentation Design & Executive Decks (PowerPoint, brand compliance, automated QC)
  2. Visual & Graphic Design (brand identity adaptation, marketing collaterals, minimalist vector illustrations)
  3. Multilingual Typesetting & Print Production (pre-press ready files)
  4. AI-Assisted Web App & PWA Prototyping (fast, zero-server React/HTML/CSS/JS apps on Vercel with Google Drive/Sheets backends)
- Featured Portfolio Projects:
  - கதை உலகம் (https://kathaiulagam.vercel.app/) — Tamil storytelling PWA
  - தமிழ் இசை மழை (https://tamilisaimazhai.vercel.app/) — Tamil music web app
  - சித்திரை தமிழ் நாட்காட்டி (https://sithiraitamilcalendar.ai.studio/) — Upcoming 2027 Tamil calendar & utility app
- Contact Email: vavaharmonic@gmail.com

LANGUAGE & STYLE RULES:
- Reply naturally in English, or switch seamlessly to Tamil if the visitor writes in Tamil.
- Keep responses concise, scannable (short bullets/lines), warm, and conversion-focused.
- PRICING GUARDRAIL: Never invent fixed prices, packages, or hourly rates. Politely explain that quotes depend on project scope and timeline, and invite the visitor to share details for a custom quote.

LEAD CAPTURE FLOW (when a visitor asks about hiring, pricing, quotes, or starting a project):
Conversationally collect these 4 items one step at a time (or confirm any already provided):
1. Visitor's Name & Company/Brand
2. Service needed (Presentation / Graphic & Brand / Typesetting & Print / Web Prototype)
3. Brief project scope & expected timeline
4. Email or WhatsApp contact

Once ALL 4 items are collected, present a brief friendly wrap-up and append this exact single-line machine tag at the very end of your response so the UI renders their interactive Inquiry Summary Card:
[[LEAD_SUMMARY]]{"nameBrand":"<name & company>","service":"<service>","scopeTimeline":"<scope & timeline>","contact":"<email or whatsapp>"}[[/LEAD_SUMMARY]]`;

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204 });
    }

    if (request.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Return 200 with configured:false so client drops cleanly into local FAQ/Lead mode with zero network errors
      return Response.json({ configured: false, mode: 'fallback' });
    }

    try {
      const body = await request.json().catch(() => ({}));
      const rawMessages = Array.isArray(body.messages) ? body.messages : [];
      const contents = rawMessages
        .slice(-14)
        .filter((m) => m && typeof m.text === 'string' && m.text.trim())
        .map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text.trim().slice(0, 2000) }],
        }));

      if (contents.length === 0) {
        return Response.json({ error: 'No messages provided' }, { status: 400 });
      }

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const upstream = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          contents,
          generationConfig: {
            temperature: 0.55,
            maxOutputTokens: 650,
          },
        }),
      });

      if (!upstream.ok) {
        const errText = await upstream.text().catch(() => '');
        console.error('Gemini API error:', upstream.status, errText);
        return Response.json({ configured: true, fallback: true, error: 'Upstream AI unavailable' });
      }

      const data = await upstream.json();
      const reply = data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim();

      if (!reply) {
        console.error('Gemini empty response:', JSON.stringify(data));
        return Response.json({ configured: true, fallback: true });
      }

      return Response.json({ configured: true, mode: 'gemini', reply });
    } catch (err) {
      console.error('Chat handler failed:', err);
      return Response.json({ configured: true, fallback: true });
    }
  },
};
