import {test} from 'node:test';
import assert from 'node:assert/strict';
import {score,readCases} from '../dist/benchmark.js';
import {readFile} from 'node:fs/promises';
// Synthetic fixtures test arithmetic only. They are not evidence of model performance.
const cases=readCases([{id:'demo',prompt:'synthetic',criteria:['one','two']}]);
const side=(passes,tokens=null,completed=true,regressions=0)=>({artifact:'synthetic fixture',completionEvidence:'fixture',regressionEvidence:'fixture',completed,regressions,tokens,ratings:passes.map(pass=>({pass,evidence:'fixture'}))});
const pair={caseId:'demo',repetition:1,order:'AB',control:side([true,false],100,false,1),agentkit:side([true,true],120)};
const study={format:1,metadata:{agent:'fixture',model:'fixture',settings:'fixture',environment:'fixture',revision:'fixture',date:'fixture',reviewer:'fixture',tokenSource:'fixture'},pairs:[pair]};
test('paired arithmetic and coverage',()=>{const r=score(study,cases);assert.equal(r.criteria.deltaPercentagePoints,50);assert.equal(r.completion.agentkit,1);assert.equal(r.regressionRate.control,1);assert.equal(r.tokens.relativeChange,.2);assert.equal(r.pairedRubric.wins,1);});
test('missing paired tokens excluded',()=>{const r=score({...study,pairs:[{...pair,control:side([true,false])}]},cases);assert.equal(r.tokens.pairedObservations,0);assert.equal(r.tokens.relativeChange,null);});
test('empty studies refused',()=>assert.throws(()=>score({...study,pairs:[]},cases),/No measured pairs/));
test('duplicate repetitions refused',()=>assert.throws(()=>score({...study,pairs:[pair,pair]},cases),/Duplicate pair/));
test('missing evidence refused',()=>assert.throws(()=>score({...study,pairs:[{...pair,control:{...pair.control,artifact:''}}]},cases),/artifact reference/));
test('incomplete rubrics refused',()=>assert.throws(()=>score({...study,pairs:[{...pair,control:side([true])}]},cases),/Ratings must match/));
test('unknown cases refused',()=>assert.throws(()=>score({...study,pairs:[{...pair,caseId:'unknown'}]},cases),/Unknown case/));
test('catalog has ten unique cases',async()=>{const catalog=readCases(JSON.parse(await readFile('benchmarks/cases.json','utf8')));assert.equal(catalog.length,10);});
