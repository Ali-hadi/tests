import assert from 'node:assert/strict';
import { ADDITIONAL_TEMPLATE_PRESETS, findProResumeTemplate, PRO_RESUME_CSS, buildProResumeMarkup, buildProResumePrintHtml } from '../src/components/tools/resume-pro-templates.js';

const fixture = {
  personalInfo: { fullName: 'Jane Example', jobTitle: 'Software engineer', email: 'example@example.test', phone: '+1 555 0101', location: 'Example City', website: 'https://example.test', linkedin: 'https://linkedin.com/in/example' },
  summary: 'Professional profile with verified experience.',
  experience: [{ id:'exp', company:'Example Company', position:'Developer', duration:'2021–2025', location:'Remote', achievements:['Created a reliable integration.'] }],
  education: [{ id:'edu', degree:'BSc Computer Science', institution:'Example College', location:'Example City', duration:'2017–2021' }],
  projects: [{ id:'project', title:'Example project', role:'Engineer', link:'example.test/project', description:'Built an accessible application.' }],
  skills:['TypeScript','Accessibility'], certifications:['Example certification'], languages:['English'],
};
const color = {primary:'#246958',secondary:'#17352f'};
const font = {id:'merriweather'};
assert.equal(ADDITIONAL_TEMPLATE_PRESETS.length,20);
assert.equal(new Set(ADDITIONAL_TEMPLATE_PRESETS.map(t=>t.id)).size,20);
assert.equal(new Set(ADDITIONAL_TEMPLATE_PRESETS.map(t=>[t.header,t.layout,t.heading,t.density,t.skills,t.titleFont,t.order].join('|'))).size,20);
const uniqueMarkup=new Set();
for(const t of ADDITIONAL_TEMPLATE_PRESETS) {
  assert.strictEqual(findProResumeTemplate(t.id),t);
  const markup = buildProResumeMarkup(fixture,t,color,font);
  assert.equal((markup.match(/<h2>/g)||[]).length,1);
  assert(!/<h1\b/.test(markup),'Document heading must not duplicate site H1');
  assert(markup.includes('data-resume-template="'+t.id+'"'));
  assert(markup.includes('layout-'+t.layout));
  assert(markup.includes('pro-header '+t.header));
  assert(PRO_RESUME_CSS.includes('.pro-header.'+t.header));
  assert(PRO_RESUME_CSS.includes('.heading-'+t.heading));
  assert(markup.includes('--pro-accent:#246958'));
  assert(markup.includes('Merriweather'));
  for(const field of ['Jane Example','Software engineer','example@example.test','+1 555 0101','Example City','https://example.test','https://linkedin.com/in/example','Professional profile','Example Company','Developer','2021–2025','Remote','Created a reliable integration.','BSc Computer Science','Example College','2017–2021','Example project','Engineer','example.test/project','Built an accessible application.','TypeScript','Accessibility','Example certification','English']) assert(markup.includes(field),t.id+' missing '+field);
  for(const mode of ['print','pdf']) {
    const printed=buildProResumePrintHtml(fixture,t,color,font,mode);
    assert(printed.includes(markup),'Printed document must use exact live markup');
    assert(printed.includes(PRO_RESUME_CSS),'Print uses preview styles');
    assert(printed.includes(mode==='print'?'Print Resume':'Save as PDF'));
  }
  uniqueMarkup.add(markup.replace(/ data-resume-template="[^"]*"/,''));
  const malicious={...fixture,personalInfo:{...fixture.personalInfo,fullName:'<img src=x onerror=alert(1)> & "Name"'},summary:'</style><script>alert(1)</script>'};
  const escaped=buildProResumeMarkup(malicious,t,{primary:'red; background:url(evil)'},{id:'bad; color:red'});
  assert(!escaped.includes('<img')&&!escaped.includes('<script>'));
  assert(escaped.includes('&lt;img')&&escaped.includes('&lt;script&gt;')&&escaped.includes('--pro-accent:#246958'));
}
assert.equal(uniqueMarkup.size,20);
assert.equal(findProResumeTemplate('ats'),undefined);
assert.equal(findProResumeTemplate('unknown'),undefined);
console.log('PASS: 20 distinct professional templates; all content fields, design styles, safe escaping, heading semantics, and matching print/PDF markup verified.');
