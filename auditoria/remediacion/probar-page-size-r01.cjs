'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const {canonicalPageSize} = require('./page-size-r01.cjs');

function checkControls(){
  assert.deepEqual(canonicalPageSize('letter'), ['letter','portrait']);
  assert.deepEqual(canonicalPageSize('portrait letter'), ['letter','portrait']);
  assert.deepEqual(canonicalPageSize('letter landscape'), ['landscape','letter']);
  for(const invalid of ['', 'auto', 'a4 portrait', 'a4 landscape', 'portrait', 'letter letter', 'letter landscape portrait', 'letter landscape']){
    assert.notDeepEqual(canonicalPageSize(invalid), ['letter','portrait']);
  }
  for(const invalid of ['', 'auto', 'letter', 'letter portrait', 'a4 landscape', 'landscape', 'letter landscape landscape']){
    assert.notDeepEqual(canonicalPageSize(invalid), ['landscape','letter']);
  }
}

function readSingleMediaBox(buffer){
  const raw=buffer.toString('latin1');
  assert.ok(raw.startsWith('%PDF-'), 'Expected a PDF');
  const found=[...raw.matchAll(/\/MediaBox\s*\[([^\]]+)\]/g)];
  assert.equal(found.length, 1, 'One explicit MediaBox expected in this one-page synthetic fixture');
  const numbers=found[0][1].trim().split(/\s+/).map(Number);
  assert.equal(numbers.length, 4);
  assert.ok(numbers.every(Number.isFinite), 'Non-numeric MediaBox');
  assert.equal(numbers[0], 0);
  assert.equal(numbers[1], 0);
  return [numbers[2], numbers[3]];
}

(async()=>{
  checkControls();
  const browser=await chromium.launch();
  const results=[];
  try {
    for (const [specified, orientation, expected] of [
      ['letter','portrait',[612,792]],
      ['letter portrait','portrait',[612,792]],
      ['letter landscape','landscape',[792,612]]
    ]) {
      const page=await browser.newPage();
      try{
        await page.setContent('<!doctype html><meta charset="utf-8"><style id="page">@page{size:'+specified+';margin:12mm}</style><p>R01 synthetic page</p>');
        const observed=await page.evaluate(()=>{
          const rules=[...document.getElementById('page').sheet.cssRules];
          return {rules:rules.length, raw:rules[0]?.style?.getPropertyValue('size')||''};
        });
        assert.equal(observed.rules, 1);
        assert.deepEqual(canonicalPageSize(observed.raw), ['letter',orientation].sort());
        const pdf=await page.pdf({preferCSSPageSize:true,printBackground:false});
        const points=readSingleMediaBox(pdf);
        assert.ok(points.every((v,i)=>Math.abs(v-expected[i])<=0.5),
          'Unexpected PDF geometry '+JSON.stringify({specified,observed,points,expected}));
        results.push({specified,raw:observed.raw,points});
      }finally{await page.close()}
    }
    console.log('R01_PAGE_SIZE_PDF_OK '+JSON.stringify({browser:browser.version(),cases:results,negativeControls:true,realData:false,physicalPrint:false,applicationPdf:false}));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
