const fs = require('fs');
const path = require('path');

const problemStatements = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../src/data/problemStatements.json'), 'utf8')
);

const postersDir = path.join(__dirname, '../public/posters');
if (!fs.existsSync(postersDir)) {
  fs.mkdirSync(postersDir, { recursive: true });
}

function escapeXml(unsafe) {
  if (!unsafe) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wordWrap(text, maxChars = 65) {
  if (!text) return [];
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';

  for (const w of words) {
    if ((current + ' ' + w).trim().length <= maxChars) {
      current = (current + ' ' + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function generateSvgPoster(ps) {
  const themeColors = {
    'theme-1': { primary: '#0284c7', secondary: '#0369a1', badge: '#38bdf8', bg: '#03172e' },
    'theme-2': { primary: '#0891b2', secondary: '#0e7490', badge: '#22d3ee', bg: '#041c24' },
    'theme-3': { primary: '#059669', secondary: '#047857', badge: '#34d399', bg: '#021e14' },
    'theme-4': { primary: '#d97706', secondary: '#b45309', badge: '#fbbf24', bg: '#241703' },
    'theme-5': { primary: '#e11d48', secondary: '#be123c', badge: '#f43f5e', bg: '#250410' },
  };

  const colors = themeColors[ps.themeId] || themeColors['theme-1'];
  const formattedPSNum = String(ps.psNumber).padStart(2, '0');

  const titleLines = wordWrap(ps.title, 45);
  const descLines = wordWrap(ps.description, 70);
  const challengeLines = ps.challenges && ps.challenges.length > 0
    ? wordWrap(ps.challenges[0], 55).slice(0, 5)
    : [];
  const requirements = (ps.requirements || []).slice(0, 5);
  const guidelines = (ps.guidelines || []).slice(0, 3);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0284c7" />
      <stop offset="100%" stop-color="#1e3a8a" />
    </linearGradient>
    <linearGradient id="themeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${colors.secondary}" />
      <stop offset="100%" stop-color="${colors.primary}" />
    </linearGradient>
    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#f8fafc" />
    </linearGradient>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="115%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.12" />
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1024" height="1024" fill="#f1f5f9" />

  <!-- ════════ HEADER TOP BAR ════════ -->
  <rect x="0" y="0" width="1024" height="84" fill="#ffffff" />
  
  <!-- Institutional Branding -->
  <text x="32" y="38" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="22" font-weight="900" fill="#0f172a" letter-spacing="1">VIT CHENNAI</text>
  <text x="32" y="58" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="11" font-weight="600" fill="#64748b" letter-spacing="0.5">Vellore Institute of Technology</text>
  <line x1="210" y1="18" x2="210" y2="68" stroke="#cbd5e1" stroke-width="1.5" />

  <!-- Hackathon Banner -->
  <text x="230" y="38" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="24" font-weight="800" fill="#1e3a8a">VIT Chennai Hostel Solve-A-Thon 2026–27</text>
  
  <rect x="230" y="48" width="460" height="24" rx="12" fill="url(#headerGrad)" />
  <text x="460" y="64" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="11" font-weight="700" fill="#ffffff" text-anchor="middle" letter-spacing="2">INNOVATE • BUILD • SOLVE • FOR A BETTER HOSTEL</text>

  <!-- Campus Graphic Badge -->
  <rect x="790" y="14" width="202" height="58" rx="8" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5" />
  <text x="891" y="38" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="12" font-weight="700" fill="#0369a1" text-anchor="middle">OFFICIAL PS DOSSIER</text>
  <text x="891" y="56" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="10" font-weight="600" fill="#0284c7" text-anchor="middle">RESIDENTIAL LIFE</text>

  <!-- ════════ THEME STRIP ════════ -->
  <rect x="0" y="84" width="1024" height="68" fill="url(#themeGrad)" />
  
  <!-- Theme Badge -->
  <rect x="28" y="98" width="160" height="40" rx="8" fill="#ffffff" />
  <text x="108" y="124" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="19" font-weight="900" fill="${colors.secondary}" text-anchor="middle">THEME ${ps.themeNumber}</text>

  <line x1="205" y1="96" x2="205" y2="140" stroke="rgba(255,255,255,0.4)" stroke-width="2" />

  <!-- Theme Title -->
  <text x="225" y="116" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="18" font-weight="900" fill="#ffffff" letter-spacing="0.5">${escapeXml(ps.themeTitle)}</text>
  <text x="225" y="136" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="12" font-weight="500" fill="rgba(255,255,255,0.9)">Hostel Solvathon 2026 Innovation Challenge</text>

  <!-- ════════ PROBLEM STATEMENT TITLE BANNER ════════ -->
  <rect x="0" y="152" width="1024" height="96" fill="#ffffff" stroke="#e2e8f0" stroke-width="1" />
  
  <!-- PS Number Pill -->
  <rect x="28" y="168" width="140" height="64" rx="10" fill="#1e293b" />
  <text x="98" y="210" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="32" font-weight="900" fill="#38bdf8" text-anchor="middle">PS ${formattedPSNum}</text>

  <!-- Title -->
  ${titleLines.map((line, idx) => `
  <text x="188" y="${194 + idx * 26}" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="21" font-weight="900" fill="#0f172a">${escapeXml(line)}</text>
  `).join('')}

  <!-- Track Badge -->
  <rect x="188" y="${194 + titleLines.length * 26 - 4}" width="280" height="24" rx="12" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1" />
  <text x="328" y="${210 + titleLines.length * 26 - 4}" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="11" font-weight="700" fill="#0369a1" text-anchor="middle" letter-spacing="0.5">TYPE: ${escapeXml(ps.track)}</text>

  <!-- ════════ BODY CONTENT (TWO COLUMNS / CARDS) ════════ -->

  <!-- Card 1: The Context & Problem Scenario -->
  <g filter="url(#shadow)">
    <rect x="28" y="264" width="468" height="290" rx="14" fill="url(#cardGrad)" stroke="#cbd5e1" stroke-width="1.5" />
    <path d="M 28 278 A 14 14 0 0 1 42 264 L 482 264 A 14 14 0 0 1 496 278 L 496 312 L 28 312 Z" fill="#0284c7" />
    <text x="44" y="297" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="15" font-weight="800" fill="#ffffff">The Context &amp; Hostel Scenario</text>
    <rect x="424" y="275" width="58" height="24" rx="6" fill="rgba(255,255,255,0.2)" />
    <text x="453" y="291" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="11" font-weight="700" fill="#ffffff" text-anchor="middle">Overview</text>
    
    <foreignObject x="44" y="324" width="436" height="215">
      <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:'Segoe UI',Roboto,sans-serif;font-size:12.5px;color:#334155;line-height:1.6;padding-right:8px;">
        <p style="margin:0 0 10px 0;font-weight:600;color:#0f172a;">${escapeXml(ps.description)}</p>
        <p style="margin:0;color:#475569;">${escapeXml(ps.detailedDescription ? ps.detailedDescription.slice(0, 320) + '...' : '')}</p>
      </div>
    </foreignObject>
  </g>

  <!-- Card 2: Your Mission & Challenge -->
  <g filter="url(#shadow)">
    <rect x="524" y="264" width="472" height="290" rx="14" fill="url(#cardGrad)" stroke="#cbd5e1" stroke-width="1.5" />
    <path d="M 524 278 A 14 14 0 0 1 538 264 L 982 264 A 14 14 0 0 1 996 278 L 996 312 L 524 312 Z" fill="${colors.secondary}" />
    <text x="542" y="297" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="15" font-weight="800" fill="#ffffff">Your Mission (Challenge to Students)</text>
    
    <foreignObject x="542" y="324" width="436" height="215">
      <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:'Segoe UI',Roboto,sans-serif;font-size:12.5px;color:#1e293b;line-height:1.65;padding-right:8px;">
        ${(ps.challenges || []).map(c => `
          <div style="margin-bottom:10px;padding:8px 12px;background:#f8fafc;border-left:3px solid ${colors.primary};border-radius:4px;">
            ${escapeXml(c)}
          </div>
        `).join('')}
      </div>
    </foreignObject>
  </g>

  <!-- ════════ LOWER SECTION ════════ -->

  <!-- Card 3: Key Requirements & Directions -->
  <g filter="url(#shadow)">
    <rect x="28" y="574" width="468" height="350" rx="14" fill="url(#cardGrad)" stroke="#cbd5e1" stroke-width="1.5" />
    <path d="M 28 588 A 14 14 0 0 1 42 574 L 482 574 A 14 14 0 0 1 496 588 L 496 620 L 28 620 Z" fill="#047857" />
    <text x="44" y="605" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="15" font-weight="800" fill="#ffffff">Key Requirements &amp; Solution Directions</text>

    <foreignObject x="44" y="632" width="436" height="275">
      <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:'Segoe UI',Roboto,sans-serif;font-size:12px;color:#334155;line-height:1.6;">
        <ul style="margin:0;padding-left:18px;">
          ${requirements.map(r => `
            <li style="margin-bottom:8px;">${escapeXml(r)}</li>
          `).join('')}
        </ul>
      </div>
    </foreignObject>
  </g>

  <!-- Card 4: Scope, Boundaries & Implementation -->
  <g filter="url(#shadow)">
    <rect x="524" y="574" width="472" height="350" rx="14" fill="url(#cardGrad)" stroke="#cbd5e1" stroke-width="1.5" />
    <path d="M 524 588 A 14 14 0 0 1 538 574 L 982 574 A 14 14 0 0 1 996 588 L 996 620 L 524 620 Z" fill="#475569" />
    <text x="542" y="605" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="15" font-weight="800" fill="#ffffff">Boundary, Scope &amp; Guidelines</text>

    <foreignObject x="542" y="632" width="436" height="275">
      <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:'Segoe UI',Roboto,sans-serif;font-size:12px;color:#334155;line-height:1.65;">
        ${guidelines.map(g => `
          <p style="margin:0 0 12px 0;">${escapeXml(g)}</p>
        `).join('')}
        <div style="margin-top:14px;padding:8px 12px;background:#fef2f2;border:1px dashed #f87171;border-radius:6px;font-size:11px;color:#991b1b;">
          <strong>Poster Placeholder:</strong> Final graphic poster can be uploaded via the Admin Portal to replace this dossier preview.
        </div>
      </div>
    </foreignObject>
  </g>

  <!-- ════════ FOOTER STRIP ════════ -->
  <rect x="0" y="944" width="1024" height="80" fill="#0f172a" />
  <text x="32" y="984" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="14" font-weight="800" fill="#38bdf8" letter-spacing="1">HOSTEL SOLVE-A-THON 2026–27</text>
  <text x="32" y="1004" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="11" font-weight="500" fill="#94a3b8">Organized by Technical Committee &amp; Student Guild · VIT Chennai</text>

  <rect x="740" y="964" width="252" height="40" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5" />
  <text x="866" y="989" font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="12" font-weight="700" fill="#38bdf8" text-anchor="middle">OFFICIAL POSTER · PS ${formattedPSNum}</text>
</svg>`;
}

// Generate posters
const posterRegistry = [];

for (const ps of problemStatements) {
  const psId = ps.id;
  const svgFilename = `${psId}.svg`;
  // Check if a JPG or PNG already exists
  const jpgPath = path.join(postersDir, `${psId}.jpg`);
  const pngPath = path.join(postersDir, `${psId}.png`);

  let chosenFile = `${psId}.png`;
  let isPlaceholder = false;

  if (fs.existsSync(jpgPath)) {
    chosenFile = `${psId}.jpg`;
    isPlaceholder = false;
  } else if (fs.existsSync(pngPath)) {
    chosenFile = `${psId}.png`;
    isPlaceholder = false;
  } else {
    // Only generate SVG if no real image poster exists
    const svgContent = generateSvgPoster(ps);
    fs.writeFileSync(svgPath, svgContent, 'utf8');
    chosenFile = svgFilename;
    isPlaceholder = true;
  }

  posterRegistry.push({
    id: psId,
    psNumber: ps.psNumber,
    title: ps.title,
    themeId: ps.themeId,
    themeTitle: ps.themeTitle,
    posterUrl: `/posters/${chosenFile}`,
    fileName: chosenFile,
    isPlaceholder: isPlaceholder,
    updatedAt: isPlaceholder ? null : new Date().toISOString()
  });
}

// Write posters.json
fs.writeFileSync(
  path.join(__dirname, '../src/data/posters.json'),
  JSON.stringify(posterRegistry, null, 2),
  'utf8'
);

console.log('Successfully generated', posterRegistry.length, 'posters and updated posters.json');
