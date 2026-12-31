import test from "node:test";
import assert from "node:assert/strict";
import { localUtilities as tools } from "../src/lib/local-utilities.ts";
const run=(id,values)=>tools.find(t=>t.id===id).run(values);
test("174 distinct tools",()=>{assert.equal(tools.length,174);assert.equal(new Set(tools.map(t=>t.id)).size,tools.length);});
for(const t of tools)test(t.title,()=>assert.equal(t.run(t.fields.map(f=>f.initial)),t.expected));
test("invalid inputs rejected",()=>{
  for(const v of ["","NaN","Infinity","1abc","1e999"])assert.throws(()=>run("percentage-of-a-number",[v,"10"]));
  assert.throws(()=>run("percentage-change",["0","100"]));
  assert.throws(()=>run("square-root",["-1"]));
  assert.throws(()=>run("temperature-converter",["-1","K","C"]));
  assert.throws(()=>run("temperature-converter",["0","X","C"]));
  assert.throws(()=>run("length-converter",["1","toString","cm"]));
  assert.throws(()=>run("factorial-calculator",["171"]));
  assert.throws(()=>run("json-formatter",["error"]));
  assert.throws(()=>run("rgb-to-hex-color",["-1,0,0"]));
  assert.throws(()=>run("utm-campaign-link-builder",["javascript:alert(1)","a","b","c"]));
});
test("additional numeric boundary and round trip",()=>{
  assert.equal(run("percentage-of-a-number",["0","100"]),"0");
  assert.equal(run("temperature-converter",["100","C","F"]),"212 F");
  assert.equal(run("temperature-converter",["212","F","C"]),"100 C");
  assert.equal(run("length-converter",["1","in","cm"]),"2.54 cm");
  assert.equal(run("base64-text-decoder",[run("base64-text-encoder",["مرحبا 🌍"])]),"مرحبا 🌍");
  assert.equal(run("binary-to-decimal",[run("decimal-to-binary",["-123456789123456789123456789"])]),"-123456789123456789123456789");
});
test("day 2: calendar boundaries, leap birthdays, weekends and ISO weeks",()=>{
 assert.equal(run("age-calculator",["2000-02-29","2025-02-28"]),"25 years, 0 months, 0 days");
 assert.equal(run("age-calculator",["2026-01-31","2026-02-28"]),"0 years, 1 month, 0 days");
 assert.equal(run("business-days-calculator",["2027-01-01","2027-01-11"]),"6 weekdays");
 assert.equal(run("iso-week-number",["2021-01-04"]),"2021-W01");
 assert.equal(run("add-days-to-date",["2024-03-01","-1"]),"2024-02-29");
 assert.equal(run("birthday-countdown",["2000-01-05","2027-01-05"]),"0 days");
 assert.throws(()=>run("age-calculator",["2027-02-29","2027-03-01"]));
 assert.throws(()=>run("days-between-dates",["2027-01-02","2027-01-01"]));
 assert.throws(()=>run("time-duration-calculator",["24:00","01:00"]));
});
test("day 2: exact arithmetic, loan examples and invalid input handling",()=>{
 assert.equal(run("fraction-simplifier",["42/-56"]),"-3/4");
 assert.equal(run("fraction-arithmetic",["-2/3","*","3/5"]),"-2/5");
 assert.equal(run("decimal-to-fraction",["-0.125"]),"-1/8");
 assert.equal(run("monthly-loan-payment-calculator",["100000","4","360"]),"477.42");
 assert.equal(run("loan-total-interest-calculator",["100000","4","360"]),"71869.51");
 assert.throws(()=>run("fraction-arithmetic",["1/2","/","0/1"]));
 assert.throws(()=>run("weighted-average-calculator",["1,2","0,0"]));
 assert.throws(()=>run("proportion-calculator",["3","4","0"]));
 assert.throws(()=>run("monthly-loan-payment-calculator",["1000","2","0"]));
 assert.throws(()=>run("conversion-funnel-yield",["100","101","20"]));
});
test("day 2: CSV quotes, escaped quotes, multiline cells and trailing fields",()=>{
 const source='name,note,empty\r\nAda,"one, two\nthree ""quoted""",';
 const converted=run("csv-to-json-converter",[source]);
 assert.deepEqual(JSON.parse(converted),[{name:"Ada",note:'one, two\nthree "quoted"',empty:""}]);
 assert.equal(run("json-to-csv-converter",[converted]),source.replace("\r\n","\n"));
 assert.throws(()=>run("csv-to-json-converter",['a,a\n1,2']));
 assert.throws(()=>run("csv-to-json-converter",['a,b\n"unclosed,2']));
 assert.throws(()=>run("csv-column-extractor",['a,b\n1,2','missing']));
});
test("day 2: structural JSON checks and Unicode encoding round trip",()=>{
 assert.equal(run("json-pointer-lookup",['{"a/b":{"x~y":"yes"}}','/a~1b/x~0y']),'"yes"');
 assert.throws(()=>run("json-pointer-lookup",['{}','/constructor']));
 assert.throws(()=>run("json-pointer-lookup",['[1]','/00']));
 assert.equal(run("json-equality-checker",['[1,2]','[2,1]']),"Different JSON values");
 assert.equal(run("utf-8-hexadecimal-to-text",[run("text-to-utf-8-hexadecimal",["مرحبا 🌍"])]),"مرحبا 🌍");
 assert.throws(()=>run("utf-8-hexadecimal-to-text",["ff"]));
 assert.throws(()=>run("url-query-builder",["javascript:alert(1)",'{"x":"1"}']));
});
test("day 2: contrast threshold, color round trips, safe markup generation",()=>{
 assert.equal(run("WCAG-contrast-checker".toLowerCase(),["#777","#fff"]),"4.48:1 | AA normal fail | AA large pass | AAA normal fail | AAA large fail");
 assert.equal(run("hsl-to-hex-color",["-120","100","50"]),"#0000ff");
 assert.equal(run("hex-color-to-hsl",["#888"]),"hsl(0, 0%, 53.3333333333%)");
 assert.equal(run("canonical-tag-generator",["https://example.com/a?a=1&b=2"]),'<link rel="canonical" href="https://example.com/a?a=1&amp;b=2">');
 assert.throws(()=>run("robots-txt-generator",["*","/path\nAllow: /",""]));
 assert.throws(()=>run("xml-sitemap-generator",["https://one.example/a\nhttps://two.example/b"]));
 const og=run("open-graph-tag-generator",['A" <title>','A & B','https://example.com/a','https://example.com/']);
 assert(og.includes('A&quot; &lt;title&gt;')&&og.includes('A &amp; B'));
});
