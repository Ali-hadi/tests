import test from "node:test";
import assert from "node:assert/strict";
import { localUtilities as tools } from "../src/lib/local-utilities.ts";
const run=(id,values)=>tools.find(t=>t.id===id).run(values);
test("119 distinct tools",()=>{assert.equal(tools.length,119);assert.equal(new Set(tools.map(t=>t.id)).size,tools.length);});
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
