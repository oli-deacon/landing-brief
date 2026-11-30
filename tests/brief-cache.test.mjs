import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getCountryByCode } from '../src/data/countries/index.ts';
const data=new Map();
globalThis.window={localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
const brief={countryCode:'sg',countryName:'Singapore',lastReviewedDate:'2026-05-09'};
test('stored-copy date remains distinct from review date and survives offline fallback',async()=>{
  globalThis.fetch=async()=>({ok:true,json:async()=>brief});
  const online=await getCountryByCode('sg');
  assert.ok(online.cachedAt); assert.equal(online.data.lastReviewedDate,'2026-05-09');
  globalThis.fetch=async()=>{throw new Error('offline');};
  const offline=await getCountryByCode('sg');
  assert.equal(offline.cachedAt,online.cachedAt); assert.equal(offline.source,'cache');
});
test('storage failure still displays fetched brief without claiming persistence',async()=>{
  globalThis.fetch=async()=>({ok:true,json:async()=>brief});
  const original=window.localStorage.setItem; window.localStorage.setItem=()=>{throw new Error('quota');};
  try {const result=await getCountryByCode('sg'); assert.equal(result.cachedAt,null); assert.equal(result.data.countryCode,'sg');}
  finally {window.localStorage.setItem=original;}
});

test('Singapore replaces the old emergency label online and offline and matches the served asset', async () => {
  const { readFileSync } = await import('node:fs');
  const expected = {
    label: 'Police', number: '999',
    additionalContacts: [{ label: 'Ambulance and fire', number: '995' }], notes: []
  };
  for (const path of ['../public/data/countries/sg.json', '../src/data/countries/singapore.json']) {
    assert.deepEqual(JSON.parse(readFileSync(new URL(path, import.meta.url))).emergencyNumbers, expected);
  }
  const stale = { ...brief, emergencyNumbers: { label: 'Police, ambulance, and fire', number: '999', notes: [] } };
  globalThis.fetch = async () => ({ ok: true, json: async () => stale });
  assert.deepEqual((await getCountryByCode(' SG ')).data.emergencyNumbers, expected);
  globalThis.fetch = async () => { throw new Error('offline'); };
  const offline = await getCountryByCode('sg');
  assert.equal(offline.source, 'cache');
  assert.deepEqual(offline.data.emergencyNumbers, expected);
});

test('Other countries keep their original emergency label, number and notes', async () => {
  const emergencyNumbers = { label: 'Emergency services', number: '112', notes: ['Existing note'] };
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ countryCode: 'in', emergencyNumbers }) });
  assert.deepEqual((await getCountryByCode('in')).data.emergencyNumbers, emergencyNumbers);
});
