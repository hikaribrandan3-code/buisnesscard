import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {buildDraft} from '../garage/garage.js';

test('uses the fixed studio inbox and encodes every entered field', () => {
  const draft=buildDraft({name:'João & Ana',instagram:'@joao.crx',vehicle:'CR-X #1?',availability:'Sábado à tarde'});
  const url=new URL(draft.href);
  assert.equal(url.protocol,'mailto:');
  assert.equal(url.pathname,'hikaristudioai@gmail.com');
  assert.equal(url.searchParams.get('subject'),'Collab | Quero mostrar meu carro ou moto');
  assert.equal(url.searchParams.get('body'),draft.body);
  assert.match(draft.body,/Nome: João & Ana\r\nInstagram: @joao\.crx\r\nCarro ou moto: CR-X #1\?\r\nDisponibilidade: Sábado à tarde/);
  assert.match(draft.body,/anexe aqui antes de enviar/);
});
test('user text cannot create headers or override the destination', () => {
  const u=new URL(buildDraft({name:'A\r\nBcc: other@example.test&cc=no',vehicle:'x'.repeat(300)}).href);
  assert.deepEqual([...u.searchParams.keys()],['subject','body']);
  assert.match(u.searchParams.get('body'),/Nome: A  Bcc: other@example.test&cc=no/);
  assert.equal(u.searchParams.get('body').match(/Carro ou moto: (x+)/)[1].length,100);
  assert.doesNotThrow(()=>buildDraft({vehicle:'a'.repeat(99)+'🚙'}));
});
test('valid form submit opens a draft and copy provides the same message without a send', async () => {
  const handlers={}; let destination, clipboard;
  const button={disabled:true};
  const form={querySelector:()=>button,reportValidity:()=>true,addEventListener:(e,f)=>handlers[e]=f};
  const actions={hidden:true}; const status={};const reopen={};
  const copy={addEventListener:(e,f)=>handlers.copy=f};const manual={hidden:true};
  const nodes={'garage-form':form,'draft-actions':actions,'draft-status':status,'reopen-draft':reopen,'copy-draft':copy,'manual-draft':manual,'draft-text':{}};
  const js=await readFile(new URL('../garage/garage.js',import.meta.url),'utf8');
  runInNewContext(js,{
    document:{getElementById:id=>nodes[id]},
    FormData:class { *[Symbol.iterator](){yield ['name','Teste'];yield ['vehicle','Fiat Uno'];} },
    window:{location:{assign:url=>destination=url}},
    navigator:{clipboard:{writeText:async value=>{clipboard=value;}}}
  });
  assert.equal(button.disabled,false);
  handlers.submit({preventDefault(){}});
  assert.equal(destination,reopen.href);
  assert.equal(actions.hidden,false);
  assert.match(status.textContent,/anexe a foto/i);
  await handlers.copy();
  assert.match(clipboard,/Para: hikaristudioai@gmail.com/);
  assert.match(clipboard,/Carro ou moto: Fiat Uno/);
});
