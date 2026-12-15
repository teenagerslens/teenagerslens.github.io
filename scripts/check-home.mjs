import fs from 'node:fs';
import assert from 'node:assert/strict';
const s=fs.readFileSync('index.html','utf8');
const block=s.match(/<section class="editorial-strip"[\s\S]*?<\/section>/)?.[0];
assert(block,'Home editorial evidence section is missing');
assert.equal((block.match(/<li>/g)||[]).length,3,'Keep the three editorial standards in the initial HTML');
const domains=new Set([...block.matchAll(/href="(https:\/\/[^\"]+)"/g)].map(x=>new URL(x[1]).hostname));
assert(domains.size>=2,'Home needs direct links to at least two source domains');
assert(/<time datetime="\d{4}-\d{2}-\d{2}">/.test(block),'Source example must have a date');
assert.equal((s.match(/<h1\b/g)||[]).length,1);
assert(s.includes('<div class="hero-answer">'),'Keep the opening answer');
assert.equal((s.match(/<details>/g)||[]).length,5);
const graph=JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const faq=graph['@graph'].find(x=>x['@type']==='FAQPage');assert.equal(faq.mainEntity.length,5);
for(const q of faq.mainEntity){assert(s.includes(q.name));assert(s.includes(q.acceptedAnswer.text));}
console.log('홈 소개·목록·출처·날짜·FAQ 회귀 검사 통과');
