/* Book Bag - illustrations (inline SVG, no downloads needed) */
'use strict';
const Art = (() => {
  const star = (x, y, r, c, o = 1) => { const p = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? r * .35 : r; p.push((x + Math.cos(a) * rr).toFixed(1) + ',' + (y + Math.sin(a) * rr).toFixed(1)); } return `<polygon points="${p.join(' ')}" fill="${c}" opacity="${o}"/>`; };
  const dia = (x, y, r, c) => `<polygon points="${x},${y - r} ${x + r * .7},${y} ${x},${y + r} ${x - r * .7},${y}" fill="${c}" opacity=".7"/>`;
  const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".8"/>`;
  const bookStack = (x, y, cs = ['#ef5350', '#ffb300', '#42a5f5']) => cs.map((c, i) => `<rect x="${x - i * 4 + (i % 2) * 8}" y="${y - (i + 1) * 22}" width="${110 - i * 10}" height="20" rx="4" fill="${c}"/><rect x="${x - i * 4 + (i % 2) * 8 + 8}" y="${y - (i + 1) * 22 + 6}" width="${90 - i * 10}" height="4" rx="2" fill="#fff" opacity=".7"/>`).join('');
  const bubble = (x, y, w, h, c, t, tc = '#fff', fs = 24) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${c}"/><polygon points="${x + 18},${y + h - 2} ${x + 14},${y + h + 16} ${x + 36},${y + h - 2}" fill="${c}"/><text x="${x + w / 2}" y="${y + h / 2 + fs / 3}" font-size="${fs}" font-weight="700" text-anchor="middle" fill="${tc}" font-family="Segoe UI,Roboto,sans-serif">${t}</text>`;
  const globe = (cx, cy, r, ocean, land, ring) => `<circle cx="${cx}" cy="${cy}" r="${r + 9}" fill="none" stroke="${ring}" stroke-width="7" stroke-dasharray="${r * 3.4} 40" transform="rotate(-30 ${cx} ${cy})"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${ocean}"/><ellipse cx="${cx - r * .3}" cy="${cy - r * .2}" rx="${r * .38}" ry="${r * .3}" fill="${land}"/><ellipse cx="${cx + r * .35}" cy="${cy + r * .25}" rx="${r * .32}" ry="${r * .4}" fill="${land}"/><rect x="${cx - 18}" y="${cy + r + 8}" width="36" height="8" rx="4" fill="${ring}"/>`;
  const magnifier = (cx, cy, r, c) => `<line x1="${cx - r * .7}" y1="${cy + r * .7}" x2="${cx - r * 1.7}" y2="${cy + r * 1.7}" stroke="${c}" stroke-width="13" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff6c9" fill-opacity=".75" stroke="${c}" stroke-width="8"/>`;

  const SCENES = {
    history: { bg: '#fde8de', ink: '#7a3b1f', accent: '#e8710a', art: () => globe(320, 82, 52, '#4dd0c4', '#2ecc71', '#e6a700') + magnifier(225, 96, 34, '#e6a700') +
      `<path d="M64 98h86c0 44-20 64-43 64s-43-20-43-64z" fill="#ffab76"/><rect x="56" y="88" width="102" height="14" rx="7" fill="#ff8a3d"/><path d="M62 118h90" stroke="#fff" stroke-width="5" stroke-dasharray="10 6" opacity=".8"/>` +
      `<rect x="168" y="20" width="60" height="34" rx="6" fill="#fff3c4" transform="rotate(-8 198 37)"/><path d="M178 32h40M178 42h30" stroke="#e6a700" stroke-width="4" stroke-linecap="round" transform="rotate(-8 198 37)"/>` + star(40, 40, 18, '#ffcc80') + star(370, 30, 12, '#ffcc80') },
    geography: { bg: '#def3e4', ink: '#1b5e3b', accent: '#0b8043', art: () => globe(310, 86, 54, '#42a5f5', '#66bb6a', '#ef6c00') +
      `<polygon points="30,170 100,60 170,170" fill="#78909c"/><polygon points="100,60 78,98 92,92 100,102 112,90 122,98" fill="#fff"/><polygon points="120,170 175,90 230,170" fill="#90a4ae"/>` +
      `<circle cx="372" cy="150" r="26" fill="#fff" stroke="#ef6c00" stroke-width="6"/><polygon points="372,130 379,150 372,170 365,150" fill="#e53935"/><polygon points="352,150 372,143 392,150 372,157" fill="#546e7a" opacity=".5"/>` + star(240, 28, 12, '#a5d6a7') },
    maths: { bg: '#e3edfd', ink: '#1a3f8f', accent: '#3367d6', art: () =>
      `<polygon points="40,170 40,50 180,170" fill="#ffd54f"/><polygon points="62,152 62,100 124,152" fill="#e3edfd"/>` +
      `<rect x="220" y="30" width="96" height="130" rx="12" fill="#37474f"/><rect x="232" y="42" width="72" height="26" rx="5" fill="#b2ebf2"/>` + [0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${232 + c * 26}" y="${80 + r * 24}" width="20" height="17" rx="4" fill="${['#ef5350', '#ffb300', '#66bb6a'][c]}"/>`).join('')).join('') +
      `<text x="355" y="85" font-size="72" font-weight="700" fill="#3367d6" opacity=".85" font-family="Georgia,serif">&#960;</text><text x="190" y="40" font-size="34" font-weight="700" fill="#e8005f" opacity=".8">+</text><text x="345" y="150" font-size="38" font-weight="700" fill="#0b8043" opacity=".8">&#215;</text><text x="130" y="38" font-size="30" font-weight="700" fill="#8e24aa" opacity=".7">&#247;</text>` + dia(350, 28, 10, '#90caf9') },
    science: { bg: '#e0f4f2', ink: '#00574f', accent: '#00897b', art: () =>
      `<path d="M255 40h34v40l36 66c6 12-2 22-14 22h-78c-12 0-20-10-14-22l36-66z" fill="#fff" stroke="#00897b" stroke-width="7" stroke-linejoin="round"/><path d="M232 128l-18 34c-4 8 2 14 10 14h78c8 0 14-6 10-14l-18-34z" fill="#7cb342"/><circle cx="262" cy="118" r="7" fill="#c5e1a5"/><circle cx="286" cy="104" r="5" fill="#c5e1a5"/><circle cx="276" cy="90" r="4" fill="#c5e1a5"/>` +
      `<g transform="translate(110 95)"><ellipse rx="62" ry="22" fill="none" stroke="#e8005f" stroke-width="5"/><ellipse rx="62" ry="22" fill="none" stroke="#3367d6" stroke-width="5" transform="rotate(60)"/><ellipse rx="62" ry="22" fill="none" stroke="#ffb300" stroke-width="5" transform="rotate(-60)"/><circle r="12" fill="#00897b"/></g>` +
      `<rect x="360" y="60" width="20" height="100" rx="10" fill="#fff" stroke="#8e24aa" stroke-width="5"/><rect x="363" y="110" width="14" height="47" rx="7" fill="#ce93d8"/>` + star(190, 30, 12, '#80cbc4') + dot(40, 40, 6, '#4db6ac') },
    english: { bg: '#fdeaf1', ink: '#8a1c4a', accent: '#e8005f', art: () => bookStack(130, 172) +
      bubble(60, 20, 90, 52, '#3367d6', 'Aa') + `<path d="M350 30c-30 20-50 60-60 120l16-6c6-24 18-44 30-58-4 20-4 30 0 44 22-30 30-70 14-100z" fill="#ffb300"/><line x1="296" y1="150" x2="282" y2="172" stroke="#8a1c4a" stroke-width="4" stroke-linecap="round"/>` +
      `<g transform="rotate(35 380 120)"><rect x="372" y="60" width="16" height="90" fill="#ffd54f"/><polygon points="372,150 388,150 380,168" fill="#ffe0b2"/><rect x="372" y="52" width="16" height="12" fill="#ef9a9a"/></g>` + star(30, 150, 12, '#f48fb1') },
    irish: { bg: '#e3f6e6', ink: '#14532d', accent: '#0b8043', art: () =>
      [[300, 70], [336, 100], [264, 100], [300, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="#2e9e55"/>`).join('') + `<path d="M300 112c0 30-8 44-26 56" stroke="#14532d" stroke-width="8" fill="none" stroke-linecap="round"/>` +
      `<path d="M40 160l70 14 70-14V70l-70 14-70-14z" fill="#ffb300"/><path d="M110 84v90" stroke="#fff" stroke-width="3"/><path d="M52 92l58 12 58-12M52 112l58 12 58-12M52 132l58 12 58-12" stroke="#fff3c4" stroke-width="3" fill="none"/>` +
      bubble(170, 30, 70, 44, '#ef6c00', 'Dia', '#fff', 20) + star(380, 40, 14, '#a5d6a7') + dot(40, 40, 8, '#66bb6a') },
    business: { bg: '#ece6fa', ink: '#3b2a7a', accent: '#5e35b1', art: () =>
      [[60, 60, '#ef5350'], [120, 95, '#ffb300'], [180, 125, '#66bb6a'], [240, 150, '#42a5f5']].map(([x, h, c], i) => `<rect x="${60 + i * 62}" y="${170 - [50, 85, 115, 140][i]}" width="46" height="${[50, 85, 115, 140][i]}" rx="6" fill="${c}"/>`).join('') +
      `<polyline points="50,100 120,80 190,60 270,24" fill="none" stroke="#3b2a7a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><polygon points="270,14 290,30 264,38" fill="#3b2a7a" opacity=".6"/>` +
      [[340, 60], [372, 90], [345, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="#ffc107" stroke="#e6a700" stroke-width="5"/><text x="${x}" y="${y + 9}" font-size="26" font-weight="700" text-anchor="middle" fill="#b57f00">&#8364;</text>`).join('') + star(30, 30, 12, '#b39ddb') },
    cspe: { bg: '#fff0d9', ink: '#7a4a00', accent: '#e37400', art: () =>
      `<rect x="146" y="34" width="8" height="120" fill="#7a4a00"/><rect x="110" y="150" width="80" height="12" rx="6" fill="#7a4a00"/><rect x="66" y="44" width="168" height="7" rx="3" fill="#7a4a00"/><path d="M66 50l-28 50h56zM234 50l-28 50h56z" fill="#ffb300"/><circle cx="150" cy="30" r="10" fill="#e8005f"/>` +
      bubble(270, 24, 110, 52, '#3367d6', 'Vote!', '#fff', 22) + `<rect x="290" y="105" width="80" height="58" rx="8" fill="#0b8043"/><rect x="310" y="97" width="40" height="8" rx="3" fill="#06512b"/><path d="M308 134l12 12 24-26" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M30 40c-10-14 8-26 16-12 8-14 26-2 16 12l-16 16z" fill="#ef5350"/>` + star(400, 120, 12, '#ffcc80') },
    languages: { bg: '#e6f0ff', ink: '#14397a', accent: '#1a73e8', art: () =>
      `<polygon points="120,160 135,90 150,60 165,90 180,160 165,160 150,110 135,160" fill="#37474f"/><rect x="128" y="96" width="44" height="8" fill="#37474f"/><rect x="138" y="58" width="24" height="6" fill="#37474f"/><line x1="150" y1="30" x2="150" y2="58" stroke="#37474f" stroke-width="5"/><rect x="100" y="160" width="100" height="8" rx="4" fill="#37474f"/>` +
      bubble(230, 28, 150, 56, '#e8005f', 'Bonjour!', '#fff', 24) + `<rect x="250" y="120" width="120" height="30" rx="15" fill="#e0a458" transform="rotate(-12 310 135)"/>` + `<path d="M270 128l8-10M290 126l8-10M310 124l8-10M330 122l8-10" stroke="#b5762c" stroke-width="4" stroke-linecap="round" transform="rotate(-0 0 0)"/>` + star(40, 40, 14, '#90caf9') + dot(60, 130, 7, '#64b5f6') },
    religion: { bg: '#fdf3d0', ink: '#6b4e00', accent: '#c79100', art: () =>
      star(300, 70, 62, '#ffd54f', .6) + `<path d="M180 150l60 14 60-14V80l-60 14-60-14z" fill="#8e24aa"/><path d="M240 94v70" stroke="#fff" stroke-width="3"/><path d="M186 90l54 12 54-12" stroke="#ce93d8" stroke-width="3" fill="none"/>` +
      `<rect x="96" y="90" width="26" height="72" rx="4" fill="#fff" stroke="#c79100" stroke-width="3"/><path d="M109 58c-12 12-12 26 0 32 12-6 12-20 0-32z" fill="#ff8f00"/><path d="M109 70c-5 6-5 12 0 16 5-4 5-10 0-16z" fill="#ffee58"/>` + dot(40, 50, 7, '#ffcc80') + star(380, 130, 12, '#ffe082') },
    homeec: { bg: '#fde9e7', ink: '#8a2318', accent: '#d93025', art: () =>
      `<circle cx="90" cy="70" r="26" fill="#fff" stroke="#d93025" stroke-width="5"/><circle cx="125" cy="58" r="26" fill="#fff" stroke="#d93025" stroke-width="5"/><circle cx="62" cy="84" r="22" fill="#fff" stroke="#d93025" stroke-width="5"/><rect x="62" y="90" width="90" height="62" rx="6" fill="#fff" stroke="#d93025" stroke-width="5"/>` +
      `<circle cx="250" cy="110" r="42" fill="#e53935"/><path d="M250 72c2-14 12-24 24-24-1 14-10 24-24 24z" fill="#43a047"/><ellipse cx="236" cy="96" rx="8" ry="14" fill="#fff" opacity=".35"/>` +
      `<rect x="320" y="104" width="76" height="52" rx="8" fill="#546e7a"/><rect x="310" y="112" width="14" height="8" rx="4" fill="#546e7a"/><rect x="392" y="112" width="14" height="8" rx="4" fill="#546e7a"/><rect x="328" y="96" width="60" height="10" rx="5" fill="#78909c"/>` + star(200, 28, 12, '#ef9a9a') },
    art: { bg: '#fce8f6', ink: '#7a1b66', accent: '#ab47bc', art: () =>
      `<path d="M150 40c-60 0-100 40-100 80 0 30 24 44 50 40 14-2 14 12 30 16 40 8 80-20 80-60 0-44-24-76-60-76z" fill="#ffcc80"/>` + [[100, 90, '#ef5350'], [140, 70, '#42a5f5'], [190, 80, '#66bb6a'], [90, 130, '#8e24aa']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="13" fill="${c}"/>`).join('') +
      `<g transform="rotate(30 330 100)"><rect x="322" y="30" width="16" height="110" rx="4" fill="#ffb300"/><rect x="322" y="140" width="16" height="22" fill="#cfd8dc"/><path d="M322 162h16l-8 20z" fill="#e8005f"/></g>` + star(240, 40, 14, '#f48fb1') },
    music: { bg: '#e6f4ff', ink: '#0d3b66', accent: '#0277bd', art: () =>
      `<g fill="#0277bd"><ellipse cx="120" cy="140" rx="24" ry="17"/><rect x="138" y="40" width="9" height="100"/><path d="M147 40c24 4 30 20 24 44-6-16-14-22-24-24z"/></g>` + `<g fill="#e8005f"><ellipse cx="230" cy="124" rx="20" ry="14"/><rect x="246" y="52" width="8" height="72"/><ellipse cx="300" cy="136" rx="20" ry="14"/><rect x="316" y="64" width="8" height="72"/><polygon points="246,52 324,64 324,78 246,66"/></g>` + star(380, 50, 14, '#81d4fa') + dot(40, 50, 8, '#4fc3f7') },
    default: { bg: '#e8f0fe', ink: '#174ea6', accent: '#1a73e8', art: () => bookStack(210, 172) + `<g transform="rotate(30 340 100)"><rect x="332" y="30" width="16" height="100" rx="3" fill="#ffd54f"/><polygon points="332,130 348,130 340,152" fill="#ffe0b2"/><rect x="332" y="22" width="16" height="12" rx="3" fill="#ef9a9a"/></g>` + globe(110, 100, 40, '#4dd0c4', '#66bb6a', '#e6a700') + star(380, 40, 14, '#90caf9') + dot(40, 40, 8, '#64b5f6') + dia(280, 22, 11, '#f48fb1') }
  };
  const pick = (name, ov) => {
    if (ov && ov.scene && SCENES[ov.scene]) return SCENES[ov.scene];
    const n = (name || '').toLowerCase();
    if (/hist/.test(n)) return SCENES.history;  if (/geo/.test(n)) return SCENES.geography; if (/math|maths/.test(n)) return SCENES.maths;
    if (/sci|physic|chem|bio/.test(n)) return SCENES.science; if (/irish|gaeil|gaelg/.test(n)) return SCENES.irish; if (/engl|lit/.test(n)) return SCENES.english;
    if (/home ec|cook|food|home/.test(n)) return SCENES.homeec; if (/business|account|econ/.test(n)) return SCENES.business; if (/cspe|civic|sphe|wellbeing/.test(n)) return SCENES.cspe;
    if (/french|german|spanish|language|latin/.test(n)) return SCENES.languages; if (/relig/.test(n)) return SCENES.religion; if (/home ec|cook|food/.test(n)) return SCENES.homeec;
    if (/art|design|craft/.test(n)) return SCENES.art; if (/music/.test(n)) return SCENES.music;
    return SCENES.default;
  };
  const shelf = ink => { let x = -10, s = ''; const hs = [70, 100, 60, 120, 85, 95, 55, 110]; let i = 0;
    while (x < 1500) { const w = 26 + (i * 13) % 22, h = hs[i % hs.length]; s += `<rect x="${x}" y="${190 - h}" width="${w}" height="${h}" rx="4" fill="${ink}" opacity=".07"/>`; x += w + 6; i++; } return s; };
  return {
    theme: pick,
    accent: (name, ov) => pick(name, ov).accent,
    list: () => [['history', 'History - globe & urn'], ['geography', 'Geography - mountains & compass'], ['maths', 'Maths - calculator & shapes'], ['science', 'Science - flask & atom'],
      ['english', 'English - books & quill'], ['irish', 'Irish - shamrock'], ['business', 'Business - charts & coins'], ['cspe', 'CSPE - scales & voting'], ['languages', 'Languages - Eiffel Tower & speech bubble'],
      ['religion', 'Religion - candle & book'], ['homeec', 'Home Economics - chef hat & apple'], ['art', 'Art - paint palette'], ['music', 'Music - notes'], ['default', 'General - books & globe']],
    banner(name, title, sub, ov) {
      const t = pick(name, ov);
      if (ov && ov.image) return `<div class="banner photo" style="background:#37474f url('${ov.image}') center/cover"><div class="shade"></div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>`;
      return `<div class="banner" style="background:${t.bg};color:${t.ink}"><svg class="shelf" viewBox="0 0 1500 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${shelf(t.ink)}</svg>
        <h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}<svg class="scene" viewBox="0 0 420 190" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">${t.art()}</svg></div>`;
    },
    splash() {
      const cols = ['#ef5350', '#ffb300', '#42a5f5', '#66bb6a', '#ab47bc', '#ff7043', '#26c6da', '#ec407a'];
      const hs = [92, 118, 80, 134, 100, 112, 86, 124];
      const books = cols.map((c, i) => `<div class="sbook b${i}" style="--c:${c};--h:${hs[i]}px;--d:${i * .12}s"><i></i><b></b></div>`).join('');
      const bits = Array.from({ length: 22 }, (_, i) => { const k = i % 4, c = cols[i % cols.length], l = (i * 47) % 100, d = (i * .37) % 4, s = 14 + (i * 7) % 18;
        const shape = [`<svg viewBox="-12 -12 24 24"><polygon points="0,-11 3,-3 11,0 3,3 0,11 -3,3 -11,0 -3,-3" fill="${c}"/></svg>`, `<svg viewBox="-12 -12 24 24"><circle r="8" fill="${c}"/></svg>`,
          `<svg viewBox="-12 -12 24 24"><polygon points="0,-10 10,8 -10,8" fill="${c}"/></svg>`, `<svg viewBox="-12 -12 24 24"><rect x="-8" y="-8" width="16" height="16" rx="3" fill="${c}" transform="rotate(20)"/></svg>`][k];
        return `<span class="bit" style="left:${l}%;width:${s}px;height:${s}px;animation-delay:${d}s;animation-duration:${5 + i % 4}s">${shape}</span>`; }).join('');
      return `<div class="bits">${bits}</div><div class="shelf-row">${books}<div class="plank"></div></div>`;
    }
  };
})();
