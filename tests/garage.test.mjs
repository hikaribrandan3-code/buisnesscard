import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {buildHandler} from '../api/garage-submission.mjs';

const env={GARAGE_ALLOWED_ORIGIN:'https://example.test',GARAGE_FROM:'Test <review@example.test>',GARAGE_RESEND_API_KEY:'not-real'};
const photo=new File([await readFile(new URL('../garage/hero.webp',import.meta.url))],'vehicle.webp',{type:'image/webp'});
function req({image=photo,origin=env.GARAGE_ALLOWED_ORIGIN, fields={},id=randomUUID()}={}) {
  const f=new FormData();
  Object.entries({name:'Synthetic Test',instagram:'@test_vehicle',vehicle:'Carro teste',availability:'Sábado',...fields}).forEach(([k,v])=>f.append(k,v));
  f.append('photo',image);
  return new Request(origin+'/api/garage-submission',{method:'POST',headers:{Origin:origin,'X-Garage-Request':id},body:f});
}
test('valid collab goes to the studio address with attachment, regardless of client email field', async()=>{
  const id=randomUUID();
  const response=await buildHandler({env,send:async(url,opts)=>{
    assert.equal(url,'https://api.resend.com/emails');
    const json=JSON.parse(opts.body);
    assert.deepEqual(json.to,['hikaristudioai@gmail.com']);
    assert.match(json.text,/@test_vehicle/);
    assert.equal(json.attachments[0].filename,'garage-foto.webp');
    assert.equal(Buffer.from(json.attachments[0].content,'base64').length,photo.size);
    assert.equal(opts.headers['Idempotency-Key'],'garage/'+id);
    return Response.json({id:'fake-id'});
  }})(req({id,fields:{to:'nobody@example.test'}}));
  assert.deepEqual(await response.json(),{ok:true});
});
test('unconfigured mode never contacts email provider', async()=>{
  assert.equal((await buildHandler({env:{},send:()=>assert.fail('unexpected send')})(req())).status,503);
});
test('rejects fake images, foreign origins, oversized images, honeypot and invalid handles',async()=>{
  const handle=buildHandler({env,send:()=>assert.fail('unexpected send')});
  assert.equal((await handle(req({image:new File(['bad'],'bad.webp',{type:'image/webp'})}))).status,422);
  assert.equal((await handle(req({origin:'https://other.test'}))).status,403);
  assert.equal((await handle(req({image:new File([Buffer.alloc(2097152+9000)],'large.png',{type:'image/png'})}))).status,413);
  assert.equal((await handle(req({fields:{website:'bot'}}))).status,400);
  assert.equal((await handle(req({fields:{instagram:'not a handle'}}))).status,422);
});
test('provider failure never claims success',async()=>{
  const res=await buildHandler({env,send:()=>Response.json({message:'failure'},{status:429})})(req());
  assert.equal(res.status,502);assert.notEqual((await res.json()).ok,true);
});
