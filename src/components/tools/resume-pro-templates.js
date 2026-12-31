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
export const ADDITIONAL_TEMPLATE_PRESETS = presets.map(([id,name,desc,header,layout,heading,density,skills,titleFont,order='experience']) =>
  ({id,name,desc,header,layout,heading,density,skills,titleFont,order,pro:true}));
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
`;
export function buildProResumeMarkup(resume, template, color, font) {
  if (!template) return '';
  const info = resume.personalInfo || {};
  const accent = hex(color?.primary, '#246958');
  const dark = hex(color?.secondary, '#17352f');
  const name = txt(info.fullName) || 'Your Name';
  const contact = [info.email,info.phone,info.location,info.website,info.linkedin].filter(v=>txt(v)).map(v=>'<span>'+escape(v)+'</span>').join('');
  const header = '<header class="pro-header '+template.header+'"><div><h2>'+escape(name)+'</h2>'+p(info.jobTitle,'pro-role')+'</div><div class="pro-contact">'+contact+'</div></header>';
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
  const vars='--pro-accent:'+accent+';--pro-dark:'+dark+';font-family:'+safeFont(font);
  return '<div dir="auto" data-resume-font="'+resumeFont(font?.id).id+'" class="rb-pro-template layout-'+template.layout+' heading-'+template.heading+' density-'+template.density+' title-'+template.titleFont+'" data-resume-template="'+template.id+'" style="'+escape(vars)+'">'+header+'<div class="pro-summary">'+section('Professional summary',p(resume.summary))+'</div><div class="pro-content"><div class="pro-column pro-main">'+primary+'</div><div class="pro-column pro-aside">'+secondary+'</div></div></div>';
}
export function buildProResumePrintHtml(resume,template,color,font,mode='print') {
  const label=mode==='pdf'?'Save as PDF':'Print Resume';
  const name=escape(resume.personalInfo?.fullName || 'Resume');
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+label+' - '+name+'</title>'+resumeFontLink(font)+'<style>@page{size:A4;margin:13mm}body{margin:0;background:#eef2f7;-webkit-print-color-adjust:exact;print-color-adjust:exact}.print-sheet{width:210mm;margin:24px auto;background:white;box-shadow:0 12px 36px #172f2533}@media print{body{background:white}.print-sheet{margin:0;width:auto;box-shadow:none}}'+PRO_RESUME_CSS+'</style></head><body><main class="print-sheet">'+buildProResumeMarkup(resume,template,color,font)+'</main></body></html>';
}
