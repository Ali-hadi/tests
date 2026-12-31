// @ts-nocheck
import { resumeFontFamily, resumeFontLink, resumeFont } from "./resume-fonts.js";
// Original, configurable resume layouts. The same escaped document markup is
// used for the live canvas and PDF/print so selected designs cannot drift.
const presets = [
  ['heritage','Heritage Serif','Classic centered typography with rules','centered','single','rule','airy','plain','serif'],
  ['metro','Metro Professional','Split contact header and structured experience','split','single','accent','normal','tags','sans'],
  ['atlas','Atlas Consulting','Dark identity header and left credentials rail','dark','left','rule','normal','plain','sans'],
  ['echelon','Echelon Executive','Editorial heading and right credentials rail','editorial','right','minimal','airy','plain','serif'],
  ['folio','Folio Portfolio','Accent border, projects up front, and a right profile rail','stripe','right','accent','normal','tags','sans','projects'],
  ['harbor','Harbor Business','Offset contact header and compact skills rail','split','left','filled','compact','tags','sans'],
  ['zenith','Zenith Leader','Large dark header, horizontal profile, balanced columns','dark','balanced','accent','airy','plain','sans'],
  ['linen','Linen Academic','Understated serif header, education first, generous whitespace','centered','single','minimal','airy','plain','serif','education'],
  ['circuit','Circuit Developer','Monospaced identity and compact experience with skill tags','terminal','right','rule','compact','tags','mono'],
  ['mosaic','Mosaic Designer','Editorial name treatment with two equal content columns','editorial','balanced','filled','normal','tags','sans','projects'],
  ['slatework','Slatework Operations','Slim identity band, experience priority, restrained lines','stripe','single','rule','compact','plain','sans'],
  ['nova','Nova Product','Modern accent identity, bold headings, right skills column','band','right','filled','normal','tags','sans'],
  ['avenue','Avenue Sales','Centered accent identity and left supporting credentials','band','left','accent','normal','plain','sans'],
  ['parchment','Parchment Research','Serif name and degree-first main column','editorial','left','rule','airy','plain','serif','education'],
  ['studio','Studio Creative','Large split identity, project-first, filled labels','split','balanced','filled','normal','tags','sans','projects'],
  ['pulse','Pulse Analyst','Compact terminal header and balanced evidence columns','terminal','balanced','accent','compact','plain','mono'],
  ['bridge','Bridge Generalist','Thin color stripe and left supporting column','stripe','left','minimal','normal','tags','sans'],
  ['crest','Crest Director','Centered name, formal rules, experience and credentials columns','centered','balanced','rule','normal','plain','serif'],
  ['signal','Signal Engineer','Dark identity and right compact technical credentials','dark','right','accent','compact','tags','mono'],
  ['daybreak','Daybreak Graduate','Bright identity band and education-led single column','band','single','minimal','airy','tags','sans','education'],
];
const styledPresets = [
  [
    "obsidian-profile",
    "Obsidian Profile",
    "Black portrait rail, clean white body",
    "split",
    "left",
    "rule",
    "normal",
    "tags",
    "sans",
    "experience",
    "rail-dark",
    "#bc8737",
    "#1f2937",
    "#ffffff",
    "#ecedf0",
    "circle",
    false
  ],
  [
    "marigold-editorial",
    "Marigold Editorial",
    "Warm mustard masthead and formal white body",
    "band",
    "single",
    "accent",
    "normal",
    "plain",
    "serif",
    "experience",
    "masthead",
    "#c98e20",
    "#46351e",
    "#fffdfa",
    "#f7edcc",
    "none",
    false
  ],
  [
    "coal-gold",
    "Coal & Gold",
    "Charcoal panel and restrained golden accents",
    "dark",
    "right",
    "rule",
    "compact",
    "tags",
    "sans",
    "experience",
    "rail-dark",
    "#d1a13b",
    "#25282c",
    "#ffffff",
    "#f4eee1",
    "square",
    false
  ],
  [
    "rosewater-profile",
    "Rosewater Profile",
    "Blush pink sidebar and soft round identity badge",
    "split",
    "left",
    "minimal",
    "airy",
    "plain",
    "serif",
    "experience",
    "rail-tint",
    "#ad6571",
    "#69404b",
    "#fffafa",
    "#f3dce0",
    "circle",
    false
  ],
  [
    "sand-executive",
    "Sand Executive",
    "Cream stationery with elegant editorial type",
    "editorial",
    "right",
    "rule",
    "airy",
    "plain",
    "serif",
    "experience",
    "frame",
    "#a37d4f",
    "#58432f",
    "#f9f4e9",
    "#eee1ca",
    "none",
    false
  ],
  [
    "petrol-wave",
    "Petrol Wave",
    "Rounded petrol-teal header with aqua curve",
    "dark",
    "right",
    "accent",
    "normal",
    "tags",
    "sans",
    "experience",
    "curve",
    "#2aa89a",
    "#124d55",
    "#ffffff",
    "#e2f3f0",
    "circle",
    false
  ],
  [
    "teal-twin",
    "Teal Twin",
    "Twin teal-and-white columns for modern CVs",
    "split",
    "balanced",
    "filled",
    "normal",
    "tags",
    "sans",
    "projects",
    "rail-tint",
    "#00897e",
    "#15524d",
    "#ffffff",
    "#d9eeeb",
    "square",
    false
  ],
  [
    "navy-counsel",
    "Navy Counsel",
    "Deep navy executive masthead with clean details",
    "dark",
    "single",
    "rule",
    "normal",
    "plain",
    "serif",
    "experience",
    "masthead",
    "#5f87b5",
    "#182e51",
    "#ffffff",
    "#dfe8f5",
    "none",
    false
  ],
  [
    "white-line",
    "White Line",
    "Minimal white stationery and fine gray rules",
    "centered",
    "single",
    "minimal",
    "airy",
    "plain",
    "sans",
    "experience",
    "fine",
    "#80928d",
    "#293c36",
    "#ffffff",
    "#f4f6f5",
    "none",
    false
  ],
  [
    "onyx-gilded",
    "Onyx Gilded",
    "Charcoal canvas and sophisticated gold framework",
    "editorial",
    "left",
    "accent",
    "normal",
    "tags",
    "serif",
    "experience",
    "dark-paper",
    "#e0b45a",
    "#171d25",
    "#1c232d",
    "#333d49",
    "square",
    true
  ],
  [
    "sage-studio",
    "Sage Studio",
    "Muted sage background and airy personal brand",
    "split",
    "right",
    "minimal",
    "airy",
    "tags",
    "sans",
    "projects",
    "rail-tint",
    "#5b8368",
    "#2e5040",
    "#f0f5ed",
    "#dce9d9",
    "circle",
    false
  ],
  [
    "diagonal-petrol",
    "Diagonal Petrol",
    "Geometric diagonal trim and clear contact column",
    "split",
    "left",
    "accent",
    "compact",
    "tags",
    "sans",
    "experience",
    "diagonal",
    "#42a6a3",
    "#12545d",
    "#ffffff",
    "#e2f2f1",
    "none",
    false
  ],
  [
    "coral-card",
    "Coral Card",
    "Soft peach section cards and circular identity",
    "centered",
    "balanced",
    "filled",
    "normal",
    "plain",
    "sans",
    "projects",
    "cards",
    "#bd6a56",
    "#6b3d34",
    "#fff8f3",
    "#f8dfd4",
    "circle",
    false
  ],
  [
    "evergreen-crest",
    "Evergreen Crest",
    "Forest-green header and subtle credentials rail",
    "dark",
    "left",
    "rule",
    "airy",
    "plain",
    "serif",
    "experience",
    "arch",
    "#7cb596",
    "#245843",
    "#ffffff",
    "#dfefe4",
    "square",
    false
  ],
  [
    "cobalt-grid",
    "Cobalt Grid",
    "Blue ruled header and two balanced content panels",
    "split",
    "balanced",
    "accent",
    "compact",
    "tags",
    "mono",
    "experience",
    "grid",
    "#426ab0",
    "#253c66",
    "#f8fbff",
    "#e3eaf8",
    "none",
    false
  ],
  [
    "terracotta-column",
    "Terracotta Column",
    "Warm terracotta profile rail and neutral paper",
    "split",
    "left",
    "filled",
    "normal",
    "plain",
    "serif",
    "experience",
    "rail-dark",
    "#e1a28a",
    "#944e3c",
    "#fffaf4",
    "#f2e3d9",
    "circle",
    false
  ],
  [
    "lilac-ribbon",
    "Lilac Ribbon",
    "Lavender color ribbon and rounded skill blocks",
    "band",
    "right",
    "minimal",
    "normal",
    "tags",
    "sans",
    "projects",
    "ribbon",
    "#8069bc",
    "#51417f",
    "#fbf9ff",
    "#ebe4f9",
    "none",
    false
  ],
  [
    "copper-profile",
    "Copper Profile",
    "Copper split identity and dark charcoal accents",
    "dark",
    "balanced",
    "accent",
    "normal",
    "plain",
    "serif",
    "experience",
    "curve",
    "#bd8358",
    "#342b27",
    "#fffcf8",
    "#f3e4d7",
    "circle",
    false
  ],
  [
    "mint-ledger",
    "Mint Ledger",
    "Fresh mint timeline and structured experience",
    "stripe",
    "left",
    "rule",
    "compact",
    "tags",
    "sans",
    "experience",
    "timeline",
    "#219b78",
    "#206050",
    "#f6fcf9",
    "#daf3e9",
    "none",
    false
  ],
  [
    "midnight-sidebar",
    "Midnight Sidebar",
    "Navy name panel and deep executive credentials",
    "split",
    "right",
    "filled",
    "normal",
    "plain",
    "sans",
    "experience",
    "rail-dark",
    "#73acd2",
    "#172f4d",
    "#ffffff",
    "#e0edf8",
    "circle",
    false
  ],
  [
    "graphite-folio",
    "Graphite Folio",
    "Black and gray graphic blocks for portfolios",
    "terminal",
    "single",
    "minimal",
    "compact",
    "tags",
    "mono",
    "projects",
    "frame",
    "#656d76",
    "#252b32",
    "#f8f8f7",
    "#e0e2e3",
    "none",
    false
  ],
  [
    "ivory-timeline",
    "Ivory Timeline",
    "Warm ivory page with an understated brass timeline",
    "editorial",
    "single",
    "rule",
    "airy",
    "plain",
    "serif",
    "education",
    "timeline",
    "#aa8954",
    "#655235",
    "#faf6ed",
    "#efe3cd",
    "none",
    false
  ],
  [
    "ocean-arc",
    "Ocean Arc",
    "Blue arc identity and an airy aqua content rail",
    "dark",
    "left",
    "minimal",
    "normal",
    "tags",
    "sans",
    "experience",
    "arch",
    "#56b7cf",
    "#165c82",
    "#f8fcfe",
    "#dff2f9",
    "circle",
    false
  ],
  [
    "amber-modern",
    "Amber Modern",
    "Black typography with confident golden blocks",
    "band",
    "right",
    "filled",
    "compact",
    "tags",
    "sans",
    "projects",
    "diagonal",
    "#e2b237",
    "#3c3320",
    "#fffdfa",
    "#f8eac0",
    "square",
    false
  ],
  [
    "mauve-letter",
    "Mauve Letter",
    "Dusty mauve stationery and editorial credentials",
    "editorial",
    "balanced",
    "minimal",
    "airy",
    "plain",
    "serif",
    "experience",
    "cards",
    "#a36b8c",
    "#61445c",
    "#fcf7fb",
    "#f1e1eb",
    "none",
    false
  ]
];
export const ADDITIONAL_TEMPLATE_PRESETS = [
  ...presets.map(([id,name,desc,header,layout,heading,density,skills,titleFont,order='experience'])=>({id,name,desc,header,layout,heading,density,skills,titleFont,order,pro:true})),
  ...styledPresets.map(([id,name,desc,header,layout,heading,density,skills,titleFont,order,motif,primary,secondary,paper,surface,avatar,darkPaper])=>({id,name,desc,header,layout,heading,density,skills,titleFont,order,motif,paper,surface,avatar,darkPaper,pro:true,palette:{id:'preset-'+id,name:name+' palette',primary,secondary}})),
];
export const findProResumeTemplate = (id) => ADDITIONAL_TEMPLATE_PRESETS.find(item => item.id === id);
const escape = (value) => String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
const txt = (value) => String(value ?? '').trim();
const arr = (value) => Array.isArray(value) ? value : [];
const hex = (value, fallback) => /^#[\da-f]{6}$/i.test(value) ? value : fallback;
const safeFont = (font) => resumeFontFamily(font);
const section = (heading, html) => html ? '<section class="pro-section"><h3>' + escape(heading) + '</h3>' + html + '</section>' : '';
const p = (value, cls='') => txt(value) ? '<p class="' + cls + '">' + escape(value) + '</p>' : '';
const join = (...values) => values.filter(v => txt(v)).map(escape).join(' · ');
const textItems = (values) => arr(values).filter(v => txt(v));
export const PRO_RESUME_CSS = `
.rb-pro-template { --pro-accent:#246958;--pro-dark:#17352f;--pro-gap:17px; color:#26352e;background:white; min-height:297mm;padding:13mm 13mm 12mm;box-sizing:border-box;line-height:1.5;overflow-wrap:anywhere;font-size:11.5px; }
.rb-pro-template *, .rb-pro-template *::before { box-sizing:border-box; }
.rb-pro-template h2,.rb-pro-template h3,.rb-pro-template p,.rb-pro-template ul { margin:0; }
.rb-pro-template :is(h2,h3,p,li,strong,span){unicode-bidi:plaintext;overflow-wrap:anywhere;}
.rb-pro-template[data-resume-font=nastaliq],.rb-pro-template[data-resume-font=urdu-system]{line-height:2;}
.rb-pro-template[data-resume-font=nastaliq] :is(h2,h3),.rb-pro-template[data-resume-font=urdu-system] :is(h2,h3){line-height:1.9;letter-spacing:0;}
.rb-pro-template h2 { font-size:28px;line-height:1.12;font-weight:800;letter-spacing:-.035em; color:var(--pro-dark);overflow-wrap:anywhere; }
.rb-pro-template .pro-header { display:flex; flex-direction:column;gap:7px;padding-bottom:15px;margin-bottom:18px;border-bottom:1px solid #d8e2dc; }
.rb-pro-template .pro-role { font-weight:700;font-size:13px;margin-top:5px;color:#42544b;letter-spacing:.035em; }
.rb-pro-template .pro-contact { display:flex;flex-wrap:wrap;align-content:start;gap:4px 10px;font-size:10px;color:#506358; }
.rb-pro-template .pro-contact span { max-width:100%; }
.rb-pro-template .pro-contact span + span::before {content:"·";margin-right:8px;color:var(--pro-accent);}
.rb-pro-template .pro-header.centered { text-align:center;align-items:center; }
.rb-pro-template .pro-header.centered .pro-contact { justify-content:center; }
.rb-pro-template .pro-header.split { display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);align-items:start;gap:18px; }
.rb-pro-template .pro-header.split .pro-contact { display:flex;flex-direction:column;align-items:flex-end;text-align:right;gap:3px; }
.rb-pro-template .pro-header.split .pro-contact span::before {content:none;}
.rb-pro-template .pro-header.dark { padding:18px 20px;background:var(--pro-dark);color:#fff;border:0; }
.rb-pro-template .pro-header.dark h2,.rb-pro-template .pro-header.dark .pro-role,.rb-pro-template .pro-header.dark .pro-contact,.rb-pro-template .pro-header.dark .pro-contact span::before { color:#fff; }
.rb-pro-template .pro-header.editorial { border-bottom:2px double var(--pro-accent); }
.rb-pro-template .pro-header.editorial h2 { font-size:33px;font-weight:600;letter-spacing:-.04em; }
.rb-pro-template .pro-header.stripe { border-left:6px solid var(--pro-accent);padding-left:14px; }
.rb-pro-template .pro-header.band { border-top:9px solid var(--pro-accent);border-bottom:0;padding-top:12px; }
.rb-pro-template .pro-header.terminal { border-bottom:2px dashed var(--pro-accent); }
.rb-pro-template .pro-header.terminal h2 { font-size:25px;letter-spacing:-.05em; }
.rb-pro-template.title-serif h2 {font-family:inherit;font-weight:650;letter-spacing:-.035em;}
.rb-pro-template.title-mono h2 {font-family:inherit;font-weight:800;letter-spacing:.015em;}
.rb-pro-template .pro-summary { margin-bottom:var(--pro-gap); }
.rb-pro-template .pro-content { display:grid;grid-template-columns:minmax(0,1fr);gap:var(--pro-gap); }
.rb-pro-template.layout-left .pro-content { grid-template-columns:minmax(0,.72fr) minmax(0,1.5fr); }
.rb-pro-template.layout-left .pro-aside { grid-column:1;grid-row:1;border-right:1px solid #e1e8df;padding-right:12px; }
.rb-pro-template.layout-left .pro-main {grid-column:2;grid-row:1;}
.rb-pro-template.layout-right .pro-content {grid-template-columns:minmax(0,1.5fr) minmax(0,.72fr);}
.rb-pro-template.layout-right .pro-aside {border-left:1px solid #e1e8df;padding-left:12px;}
.rb-pro-template.layout-balanced .pro-content {grid-template-columns:repeat(2,minmax(0,1fr));}
.rb-pro-template .pro-column {min-width:0;display:flex;flex-direction:column;gap:var(--pro-gap);}
.rb-pro-template .pro-section {min-width:0;}
.rb-pro-template h3 {font-size:12px;color:#294638;font-weight:800;line-height:1.4;letter-spacing:.08em;text-transform:uppercase;padding-bottom:4px;margin-bottom:7px;border-bottom:1px solid #dce3dc;}
.rb-pro-template.heading-accent h3{border-left:3px solid var(--pro-accent);padding-left:7px;border-bottom:0;}
.rb-pro-template.heading-filled h3 {background:#eef3ee;border-left:3px solid var(--pro-accent);border-bottom:0;padding:5px 7px;}
.rb-pro-template.heading-minimal h3 {border:0;letter-spacing:.045em;text-transform:none;font-size:14px;}
.rb-pro-template.heading-rule h3 {border-bottom:2px solid var(--pro-accent);}
.rb-pro-template .pro-entry {margin-bottom:9px;break-inside:avoid;page-break-inside:avoid;}
.rb-pro-template .pro-entry:last-child{margin-bottom:0;}
.rb-pro-template .pro-entry-heading{display:flex;justify-content:space-between;gap:8px;align-items:start;flex-wrap:wrap;}
.rb-pro-template .pro-entry-heading strong{font-size:12px;color:#233b30;font-weight:750;}
.rb-pro-template .pro-date{font-size:10px;color:#56695d;}
.rb-pro-template .pro-meta{font-size:10px;color:#56695d;font-weight:600;}
.rb-pro-template .pro-bullets{padding-left:15px;margin-top:4px;}
.rb-pro-template .pro-bullets li{margin-bottom:3px;}
.rb-pro-template .pro-tags{display:flex;flex-wrap:wrap;gap:4px;}
.rb-pro-template .pro-tag{border:1px solid #cfdcd1;border-radius:4px;padding:3px 6px;max-width:100%;font-size:10px;}
.rb-pro-template .pro-list{padding-left:15px;}
.rb-pro-template .pro-list li{margin-bottom:3px;}
.rb-pro-template.density-compact{--pro-gap:12px;font-size:10.8px;padding:11mm 12mm;}
.rb-pro-template.density-compact .pro-entry{margin-bottom:6px;}
.rb-pro-template.density-compact .pro-header{margin-bottom:12px;padding-bottom:10px;}
.rb-pro-template.density-airy{--pro-gap:21px;font-size:12px;padding:15mm 14mm;}
.rb-pro-template.density-airy .pro-entry{margin-bottom:12px;}
.rb-pro-template.density-airy .pro-header{margin-bottom:22px;}
@media print{
  .rb-pro-template{min-height:auto;padding:0!important;}
  .rb-pro-template .pro-section{break-inside:auto;}
  .rb-pro-template h3{break-after:avoid;}
  .rb-pro-template .pro-header,.rb-pro-template .pro-entry{break-inside:avoid;}
}
/* Reference-inspired original motif families. Preset inks and paper are intentional,
   and explicit palette overrides change the identity/accents without losing layout. */
.rb-pro-template.pro-styled{background:var(--pro-paper);position:relative;isolation:isolate;--pro-gap:17px;}
.rb-pro-template.pro-styled .pro-section h3{color:var(--pro-dark);}
.rb-pro-template.pro-styled .pro-header:not(.dark) h2{color:var(--pro-dark);}
.rb-pro-template.pro-styled .pro-header:not(.dark) .pro-role{color:var(--pro-dark);}
.rb-pro-template.pro-styled.heading-filled h3{background:var(--pro-surface);}
.rb-pro-template.pro-styled .pro-identity{display:flex;gap:13px;align-items:center;min-width:0;}
.rb-pro-template.pro-styled .pro-identity > div{min-width:0;}
.rb-pro-template.pro-styled .pro-avatar{display:grid;place-items:center;flex:none;width:65px;height:65px;border-radius:50%;background:var(--pro-surface);border:3px solid var(--pro-accent);color:var(--pro-dark);font-size:24px;line-height:1.2;font-weight:850;letter-spacing:-.05em;}
.rb-pro-template.pro-styled .pro-avatar-square{border-radius:12px;}
.rb-pro-template.pro-styled .pro-header.centered .pro-identity{flex-direction:column;justify-content:center;}
.rb-pro-template.pro-styled .pro-header.dark .pro-avatar{background:#fff;color:var(--pro-dark);}
.rb-pro-template.pro-styled .pro-header.split{grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);}
.rb-pro-template.pro-styled .pro-header:not(.dark){border-color:var(--pro-accent);}
.rb-pro-template.pro-styled .pro-tag{background:var(--pro-paper);border-color:var(--pro-accent);color:var(--pro-dark);}
.rb-pro-template.motif-rail-dark .pro-aside{background:var(--pro-dark);border:0;padding:14px;color:#fff;border-radius:4px;}
.rb-pro-template.motif-rail-dark .pro-aside :is(h3,strong,p,span,li){color:#fff;}
.rb-pro-template.motif-rail-dark .pro-aside h3{border-color:var(--pro-accent);background:transparent;}
.rb-pro-template.motif-rail-dark .pro-aside .pro-tag{background:transparent;border-color:var(--pro-accent);}
.rb-pro-template.motif-rail-tint .pro-aside{background:var(--pro-surface);padding:14px;border:0;border-radius:8px;}
.rb-pro-template.motif-masthead .pro-header{background:var(--pro-surface);border-top:10px solid var(--pro-accent);padding:16px;border-bottom:0;}
.rb-pro-template.motif-masthead .pro-header.dark{background:var(--pro-dark);}
.rb-pro-template.motif-frame{box-shadow:inset 0 0 0 8px var(--pro-surface);}
.rb-pro-template.motif-frame .pro-header{padding-bottom:17px;border-bottom:3px double var(--pro-accent);}
.rb-pro-template.motif-frame .pro-section{border-bottom:1px solid var(--pro-surface);padding-bottom:5px;}
.rb-pro-template.motif-fine .pro-header{border-top:1px solid var(--pro-accent);border-bottom:1px solid var(--pro-accent);padding-top:10px;}
.rb-pro-template.motif-fine h3{border-bottom:1px solid var(--pro-accent);font-size:11px;text-transform:uppercase;letter-spacing:.1em;}
.rb-pro-template.motif-curve .pro-header,.rb-pro-template.motif-arch .pro-header{position:relative;isolation:isolate;overflow:hidden;padding:22px 20px;}
.rb-pro-template.motif-curve .pro-header::after,.rb-pro-template.motif-arch .pro-header::after{content:"";position:absolute;z-index:-1;width:220px;height:220px;inset-inline-end:-145px;bottom:-150px;border-radius:50%;background:var(--pro-accent);}
.rb-pro-template.motif-arch .pro-header{border-radius:0 0 45px 0;}
.rb-pro-template.motif-arch .pro-header::after{width:180px;height:180px;inset-inline-end:-90px;bottom:-140px;}
.rb-pro-template.motif-diagonal .pro-header{background:linear-gradient(135deg,var(--pro-surface) 0 72%,var(--pro-accent) 72% 76%,var(--pro-surface) 76%);border-top:6px solid var(--pro-dark);padding:16px;border-bottom:0;}
.rb-pro-template.motif-diagonal .pro-aside{border-top:4px solid var(--pro-accent);}
.rb-pro-template.motif-cards .pro-section{border:1px solid var(--pro-surface);background:#ffffffa0;padding:10px;border-radius:10px;}
.rb-pro-template.motif-cards .pro-header{border-bottom:0;background:var(--pro-surface);padding:18px;border-radius:13px;}
.rb-pro-template.motif-grid .pro-header{border-top:5px solid var(--pro-accent);}
.rb-pro-template.motif-grid .pro-column{border:1px solid var(--pro-surface);padding:10px;}
.rb-pro-template.motif-ribbon .pro-header{background:var(--pro-surface);border-top:10px solid var(--pro-accent);border-radius:0 15px 15px 0;padding:15px;}
.rb-pro-template.motif-ribbon .pro-aside{border-inline-start:5px solid var(--pro-surface);}
.rb-pro-template.motif-timeline .pro-main .pro-entry{border-inline-start:2px solid var(--pro-accent);padding-inline-start:10px;position:relative;}
.rb-pro-template.motif-timeline .pro-main .pro-entry::before{content:"";position:absolute;width:7px;height:7px;border:1px solid var(--pro-accent);border-radius:50%;inset-inline-start:-5px;top:5px;background:var(--pro-paper);}
.rb-pro-template.pro-dark-paper{color:#edf1f4;background:var(--pro-paper);}
.rb-pro-template.pro-dark-paper :is(h2,h3,p,strong,span,li),.rb-pro-template.pro-dark-paper .pro-header:not(.dark) :is(h2,.pro-role),.rb-pro-template.pro-dark-paper .pro-section h3,.rb-pro-template.pro-dark-paper .pro-contact,.rb-pro-template.pro-dark-paper .pro-entry-heading strong{color:#edf1f4;}
.rb-pro-template.pro-dark-paper .pro-section h3{border-color:var(--pro-accent);}
.rb-pro-template.pro-dark-paper .pro-tag{background:var(--pro-surface);color:#fff;}
.rb-pro-template.pro-dark-paper .pro-avatar{background:var(--pro-surface);color:#fff;}
.rb-pro-template.motif-dark-paper{box-shadow:inset 0 0 0 8px var(--pro-surface);}
.rb-pro-template.motif-dark-paper .pro-header{border-top:6px solid var(--pro-accent);padding-top:10px;}
@media print{.rb-pro-template.pro-styled{padding:6mm!important;}}

`;
export function buildProResumeMarkup(resume, template, color, font) {
  if (!template) return '';
  const info = resume.personalInfo || {};
  const accent = hex(color?.primary, template.palette?.primary || '#246958');
  const dark = hex(color?.secondary, template.palette?.secondary || '#17352f');
  const paper = hex(template.paper, '#ffffff');
  const surface = hex(template.surface, '#eef3ee');
  const name = txt(info.fullName) || 'Your Name';
  const contact = [info.email,info.phone,info.location,info.website,info.linkedin].filter(v=>txt(v)).map(v=>'<span>'+escape(v)+'</span>').join('');
  const initials = name.split(/\s+/).filter(Boolean).slice(0,2).map(part=>Array.from(part)[0]?.toUpperCase() || '').join('');
  const avatar = template.avatar && template.avatar !== 'none' ? '<span class="pro-avatar pro-avatar-'+template.avatar+'" aria-hidden="true">'+escape(initials)+'</span>' : '';
  const identity = avatar ? '<div class="pro-identity">'+avatar+'<div><h2>'+escape(name)+'</h2>'+p(info.jobTitle,'pro-role')+'</div></div>' : '<div><h2>'+escape(name)+'</h2>'+p(info.jobTitle,'pro-role')+'</div>';
  const header = '<header class="pro-header '+template.header+'">'+identity+'<div class="pro-contact">'+contact+'</div></header>';
  const exp = arr(resume.experience).map(item => '<article class="pro-entry"><div class="pro-entry-heading"><strong>'+escape(item.position)+'</strong><span class="pro-date">'+escape(item.duration)+'</span></div><p class="pro-meta">'+join(item.company,item.location)+'</p>'+(textItems(item.achievements).length?'<ul class="pro-bullets">'+textItems(item.achievements).map(a=>'<li>'+escape(a)+'</li>').join('')+'</ul>':'')+'</article>').join('');
  const edu = arr(resume.education).map(item=>'<article class="pro-entry"><div class="pro-entry-heading"><strong>'+escape(item.degree)+'</strong><span class="pro-date">'+escape(item.duration)+'</span></div><p class="pro-meta">'+join(item.institution,item.location)+'</p></article>').join('');
  const projects = arr(resume.projects).map(item=>'<article class="pro-entry"><div class="pro-entry-heading"><strong>'+escape(item.title)+'</strong></div><p class="pro-meta">'+join(item.role,item.link)+'</p>'+p(item.description)+'</article>').join('');
  const skills = textItems(resume.skills);
  const certs = textItems(resume.certifications);
  const languages = textItems(resume.languages);
  const list = (items) => items.length ? '<ul class="pro-list">'+items.map(item=>'<li>'+escape(item)+'</li>').join('')+'</ul>' : '';
  const skillMarkup = template.skills === 'tags' ? (skills.length ? '<div class="pro-tags">'+skills.map(item=>'<span class="pro-tag">'+escape(item)+'</span>').join('')+'</div>' : '') : list(skills);
  const experienceSection=section('Experience',exp), educationSection=section('Education',edu), projectsSection=section('Projects',projects), skillsSection=section('Skills',skillMarkup), certSection=section('Certifications',list(certs)), languageSection=section('Languages',list(languages));
  let primary = experienceSection+projectsSection;
  let secondary = educationSection+skillsSection+certSection+languageSection;
  if(template.order==='projects') primary=projectsSection+experienceSection;
  if(template.order==='education') { primary=educationSection+experienceSection+projectsSection;secondary=skillsSection+certSection+languageSection; }
  const vars='--pro-accent:'+accent+';--pro-dark:'+dark+';--pro-paper:'+paper+';--pro-surface:'+surface+';font-family:'+safeFont(font);
  const styledClass=template.motif ? ' pro-styled motif-'+template.motif+(template.darkPaper?' pro-dark-paper':'') : '';
  return '<div dir="auto" data-resume-font="'+resumeFont(font?.id).id+'" class="rb-pro-template layout-'+template.layout+' heading-'+template.heading+' density-'+template.density+' title-'+template.titleFont+styledClass+'" data-resume-template="'+template.id+'" style="'+escape(vars)+'">'+header+'<div class="pro-summary">'+section('Professional summary',p(resume.summary))+'</div><div class="pro-content"><div class="pro-column pro-main">'+primary+'</div><div class="pro-column pro-aside">'+secondary+'</div></div></div>';
}
export function buildProResumePrintHtml(resume,template,color,font,mode='print') {
  const label=mode==='pdf'?'Save as PDF':'Print Resume';
  const name=escape(resume.personalInfo?.fullName || 'Resume');
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+label+' - '+name+'</title>'+resumeFontLink(font)+'<style>@page{size:A4;margin:13mm}body{margin:0;background:#eef2f7;-webkit-print-color-adjust:exact;print-color-adjust:exact}.print-sheet{width:210mm;margin:24px auto;background:white;box-shadow:0 12px 36px #172f2533}@media print{body{background:white}.print-sheet{margin:0;width:auto;box-shadow:none}}'+PRO_RESUME_CSS+'</style></head><body><main class="print-sheet">'+buildProResumeMarkup(resume,template,color,font)+'</main></body></html>';
}

// Small, synthetic CV content for the gallery only; never the visitor's resume.
const THUMBNAIL_RESUME = {
  personalInfo:{fullName:'Avery Morgan',jobTitle:'Product Designer',email:'avery@example.test',phone:'+1 555 0100',location:'New York',website:'avery.example'},
  summary:'Creative professional focused on thoughtful solutions, collaborative work and measurable outcomes.',
  experience:[
    {position:'Senior Designer',company:'North Studio',duration:'2022 — Present',location:'New York',achievements:['Led product design and delivered accessible experiences.','Built reusable design systems for growing teams.']},
    {position:'Design Associate',company:'Paperworks',duration:'2019 — 2022',location:'Remote',achievements:['Designed customer journeys and validated prototypes.']},
  ],
  education:[{degree:'BA, Design',institution:'Example College',duration:'2016 — 2019',location:'New York'}],
  projects:[{title:'Studio Portal',role:'Lead designer',description:'A responsive workspace designed for small teams.'}],
  skills:['Design systems','Research','Prototyping','Accessibility','Collaboration'],
  certifications:['Design foundations'],languages:['English','Spanish'],
};
const legacyThumbnailLayouts = {
  ats:{header:'centered',layout:'single',heading:'rule',density:'normal',skills:'tags',titleFont:'sans',order:'experience'},
  modern:{header:'stripe',layout:'right',heading:'accent',density:'normal',skills:'tags',titleFont:'sans',order:'experience'},
  executive:{header:'dark',layout:'single',heading:'rule',density:'airy',skills:'plain',titleFont:'serif',order:'experience'},
  tech:{header:'dark',layout:'single',heading:'accent',density:'compact',skills:'plain',titleFont:'mono',order:'experience'},
  creative:{header:'dark',layout:'single',heading:'filled',density:'normal',skills:'tags',titleFont:'sans',order:'experience'},
};
export const LEGACY_TEMPLATE_IDS = Object.keys(legacyThumbnailLayouts);
export function buildResumeThumbnail(template, selectedPalette) {
  const design = template.pro ? template : {id:template.id,...legacyThumbnailLayouts[template.id]};
  const palette = template.palette || selectedPalette;
  return buildProResumeMarkup(THUMBNAIL_RESUME,design,palette,{id:'inter'});
}
