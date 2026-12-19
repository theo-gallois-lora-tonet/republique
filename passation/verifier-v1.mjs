// Ce contrôle cible la V1 d’origine. Les JSON sont des données de test.
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {engine} from '../build.mjs'
const ref = 'passation/reference-v1/'
const json = file => JSON.parse(read(ref + file, 'utf8'))
const expected = json('attendus.json')
assert.equal(expected.length, 6)
assert.ok(read('dist/index.html').equals(read(ref + 'Republique.html')), 'Le fichier construit diffère de la version originale. Ce contrôle compare uniquement la V1.')
console.log('V1 · HTML identique à la référence')
const play = new Function('assert','cases', engine + `
for (const {name, expect, data} of cases) {
 const s=unpack(data)
 invariant(s)
 assert.deepStrictEqual(pack(s),data)
 const observed={phase:s.phase,t:s.t,date:date(s.t),revision:s.revision,party:s.parties[s.me].tag,accountCount:s.accounts.length,debt:s.m.debt,seats:s.parties.map(p=>p.seats),leg:s.leg,pres:s.pres,ap:s.parties[s.me].ap,pm:s.gov?.pm??null,seed:s.config.seed}
 assert.deepStrictEqual(observed,expect,name)
 const cmd=(type,value=null)=>command(s,type,value)
 let c
 switch(name.slice(0,2)){
  case '01': assert.equal(s.offer.term,8); c=cmd('negotiate',s.offer);break
  case '02': assert.equal(s.amendment.id,'aide'); assert.equal(s.amendment.fund,1); c=cmd('cast',0);break
  case '03': assert.equal(s.race.duo.length,2); c=cmd('signal',-1);break
  case '04': assert.equal(sum(s.result.seats),100); c=cmd('next');break
  case '05': assert.equal(s.mode,3); assert.ok(s.archive.length); c=cmd('oppose');break
  case '06': assert(!inPower(s));assert(s.queue.some(b=>b.actor===s.me&&b.id==='pme')); c=cmd('end');break
  default: throw Error('Cas inconnu')
 }
 const next=reduce(s,c)
 assert.deepStrictEqual(next,unpack(pack(next)))
 assert.deepStrictEqual(next,reduce(unpack(data),c))
 assert.throws(()=>reduce(next,c))
 if (name.startsWith('04')) assert.deepStrictEqual(pack(next),cases[4].data)
 console.log('OK · '+name+' · '+date(s.t)+' · '+s.phase+' · reprise et commande suivante')
}
`)
play(assert,expected.map(row=>({...row,data:json('cas/'+row.name+'.json')})))
