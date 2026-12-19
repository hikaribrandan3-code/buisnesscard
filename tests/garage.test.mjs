import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildDraft, photoProblem} from '../garage/garage.js';

test('two drafts use fixed Studio inboxes, separate subjects and correct fields',()=>{
  const feature=new URL(buildDraft('feature',{name:'João',vehicle:'Civic #1&?',availability:'Sábado'}).href);
  const business=new URL(buildDraft('business',{name:'Ana',company:'Oficina 01',email:'ana@example.com',project:'Vídeo promocional'}).href);
  assert.equal(feature.pathname,'hikaristudioai@gmail.com');
  assert.equal(business.pathname,feature.pathname);
  assert.notEqual(feature.searchParams.get('subject'),business.searchParams.get('subject'));
  assert.match(feature.searchParams.get('body'),/Civic #1&\?/);
  assert.match(business.searchParams.get('body'),/Oficina 01/);
  assert.doesNotMatch(business.searchParams.get('body'),/Foto|Disponibilidade/);
  const injected=new URL(buildDraft('feature',{name:'A\r\nBcc: x@y.test&cc=x'}).href);
  assert.deepEqual([...injected.searchParams.keys()],['subject','body']);
});

test('photo preflight permits only small common images',()=>{
  assert.equal(photoProblem(undefined),'');
  assert.equal(photoProblem({type:'image/webp',size:512}),'');
  assert.match(photoProblem({type:'image/gif',size:512}),/JPG/);
  assert.match(photoProblem({type:'image/png',size:2097153}),/2 MB/);
});
test('keeps the two forms independent and disables them until script loads',async()=>{
  const page=await readFile(new URL('../garage/index.html',import.meta.url),'utf8');
  assert.equal((page.match(/class="garage-form"/g)||[]).length,2);
  assert.match(page,/data-kind="feature"/);
  assert.match(page,/data-kind="business"/);
  assert.equal((page.match(/type="submit" disabled/g)||[]).length,2);
});
