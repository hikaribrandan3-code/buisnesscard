import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import test from 'node:test';
import { createGarageHandler } from '../api/garage-inquiry.mjs';

const base = 'https://watch-hikari.example';
const env = {GARAGE_APPS_SCRIPT_URL:'https://script.google.com/macros/s/mock_web_app/exec',GARAGE_APPS_SCRIPT_SECRET:'simulated-secret-for-unit-tests-only'};
const feature = {kind:'feature', name:'Ana', instagram:'@ana', vehicle:'Civic', availability:'Sábado', city:'Itajaí'};
const business = {kind:'business',name:'Ana',company:'Oficina',email:'reply@example.com',project:'Reel',websiteUrl:'https://example.com'};
function request(fields=feature, {origin=base,id=randomUUID()}={}) {
  const body = new FormData();
  for (const [k,v] of Object.entries(fields)) body.append(k,v);
  return new Request(base+'/api/garage-inquiry',{method:'POST',body,headers:{origin,'x-garage-request':id}});
}
const jpg = new File([Buffer.from('ffd8ffe00000ffd9','hex')],'original.jpg',{type:'image/jpeg'});

test('fails closed when Gmail is unconfigured', async () => {
  const r = await createGarageHandler({env:{}})(request());
  assert.equal(r.status,503);
  assert.equal((await r.json()).code,'gmail_unconfigured');
});
test('valid photo attaches with checked MIME; business fields are independent',async () => {
  const calls=[];
  const go=createGarageHandler({sender:async x=>{calls.push(x);return {ok:true};}});
  assert.deepEqual(await (await go(request({...feature,photo:jpg}))).json(),{ok:true});
  assert.deepEqual(await (await go(request(business))).json(),{ok:true});
  assert.equal(calls[0].photo.mime,'image/jpeg');
  assert.equal(calls[0].fields.vehicle,'Civic');
  assert.equal(calls[1].kind,'business');
  assert.equal(calls[1].fields.websiteUrl,'https://example.com');
  assert.equal(calls[1].photo,undefined);
});
test('rejects cross-origin, invalid ids, wrong fields, fake MIME, and oversized files', async () => {
  const go=createGarageHandler({sender:async()=>assert.fail('not allowed to send')});
  assert.equal((await go(request(feature,{origin:'https://outsider.example'}))).status,403);
  assert.equal((await go(request(feature,{id:'invalid'}))).status,400);
  assert.equal((await go(request({...business,photo:jpg}))).status,400);
  assert.equal((await go(request({...business,websiteUrl:'javascript:alert(1)'}))).status,400);
  assert.equal((await go(request({...feature,photo:new File(['<html>'],'fake.jpg',{type:'image/jpeg'})}))).status,400);
  assert.equal((await go(request({...feature,photo:new File([new Uint8Array(2*1024*1024+1)],'big.jpg',{type:'image/jpeg'})}))).status,413);
});
test('guards the honeypot and duplicate browser retries',async () => {
  let sends=0;
  const go=createGarageHandler({sender:async()=>{sends++;return {ok:true};}});
  const id=randomUUID();
  assert.equal((await go(request({...feature,website:'bot'}))).status,200);
  assert.equal(sends,0);
  assert.equal((await go(request(feature,{id}))).status,200);
  assert.equal((await go(request(feature,{id}))).status,200);
  assert.equal(sends,1);
});
test('rate-limits repeat attempts and never reports upstream failure as sent',async () => {
  const go=createGarageHandler({sender:async()=>({ok:false})});
  for(let i=0;i<6;i++) assert.equal((await go(request())).status,502);
  assert.equal((await go(request())).status,429);
});
test('signs the server-side Apps Script payload and requires provider confirmation',async () => {
  const go=createGarageHandler({env, fetchImpl:async (url,options)=>{
    assert.equal(url, env.GARAGE_APPS_SCRIPT_URL);
    const {payload,sig} = JSON.parse(options.body);
    assert.equal(sig,createHmac('sha256',env.GARAGE_APPS_SCRIPT_SECRET).update(payload).digest('hex'));
    assert.deepEqual(JSON.parse(payload).fields,{name:'Ana',instagram:'@ana',vehicle:'Civic',availability:'Sábado',city:'Itajaí'});
    return Response.json({ok:true});
  }});
  assert.equal((await go(request())).status,200);
});
