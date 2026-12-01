import { readFile } from 'node:fs/promises';
type Obj = Record<string, unknown>;
type Case = { id:string; prompt:string; criteria:string[] };
type Side = { passed:number; completed:boolean; regressions:number; tokens:number|null };
function obj(v:unknown, label:string):Obj {
  if (!v || typeof v!=='object' || Array.isArray(v)) throw new Error(label+' must be an object');
  return v as Obj;
}
function str(v:unknown,label:string):string {
  if (typeof v!=='string'||!v.trim()) throw new Error(label+' must be a nonempty string'); return v;
}
function count(v:unknown,label:string):number {
  if (typeof v!=='number'||!Number.isSafeInteger(v)||v<0) throw new Error(label+' must be a nonnegative integer'); return v;
}
function bool(v:unknown,label:string):boolean {
  if(typeof v!=='boolean') throw new Error(label+' must be boolean'); return v;
}
export function readCases(raw:unknown):Case[] {
  if(!Array.isArray(raw)||!raw.length) throw new Error('Empty case catalog');
  const seen=new Set<string>();
  return raw.map(x=>{const c=obj(x,'case'),id=str(c.id,'case.id'),prompt=str(c.prompt,'case.prompt');
    if(seen.has(id)) throw new Error('Duplicate case '+id); seen.add(id);
    if(!Array.isArray(c.criteria)||!c.criteria.length) throw new Error('Missing criteria');
    const criteria=c.criteria.map(y=>str(y,'criterion'));
    if(new Set(criteria).size!==criteria.length) throw new Error('Duplicate criterion');
    return {id,prompt,criteria};
  });
}
function side(raw:unknown,n:number):Side {
  const s=obj(raw,'trial side');
  str(s.artifact,'artifact reference'); str(s.completionEvidence,'completion evidence'); str(s.regressionEvidence,'regression evidence');
  const completed=bool(s.completed,'completed'),regressions=count(s.regressions,'regressions');
  const tokens=s.tokens===null?null:count(s.tokens,'tokens');
  if(!Array.isArray(s.ratings)||s.ratings.length!==n) throw new Error('Ratings must match criteria count');
  let passed=0;
  for(const v of s.ratings){const r=obj(v,'rating');if(bool(r.pass,'rating.pass')) passed++;str(r.evidence,'rating evidence');}
  return {passed,completed,regressions,tokens};
}
export function score(raw:unknown,cases:Case[]) {
  const r=obj(raw,'study');
  if(r.format!==1) throw new Error('Unsupported study format');
  const meta=obj(r.metadata,'metadata');
  for(const field of ['agent','model','settings','environment','revision','date','reviewer','tokenSource']) str(meta[field],field);
  if(!Array.isArray(r.pairs)||!r.pairs.length) throw new Error('No measured pairs; nothing to score');
  const byId=new Map(cases.map(c=>[c.id,c])),seen=new Set<string>();
  let total=0,aPass=0,bPass=0,aDone=0,bDone=0,aReg=0,bReg=0,aTok=0,bTok=0,tokenPairs=0,wins=0,ties=0,losses=0;
  const covered=new Set<string>();
  for(const rawPair of r.pairs){
    const p=obj(rawPair,'pair'),id=str(p.caseId,'caseId'),rep=count(p.repetition,'repetition');
    const c=byId.get(id);if(!c)throw new Error('Unknown case: '+id);
    if(rep<1)throw new Error('Repetition must start at 1');
    const key=JSON.stringify([id,rep]);if(seen.has(key))throw new Error('Duplicate pair');seen.add(key);covered.add(id);
    if(p.order!=='AB'&&p.order!=='BA')throw new Error('Order must be AB or BA');
    const a=side(p.control,c.criteria.length),b=side(p.agentkit,c.criteria.length);
    total+=c.criteria.length;aPass+=a.passed;bPass+=b.passed;
    aDone+=Number(a.completed);bDone+=Number(b.completed);aReg+=Number(a.regressions>0);bReg+=Number(b.regressions>0);
    if(b.passed>a.passed)wins++;else if(b.passed===a.passed)ties++;else losses++;
    if(a.tokens!==null&&b.tokens!==null){aTok+=a.tokens;bTok+=b.tokens;tokenPairs++;}
  }
  const n=r.pairs.length;
  return {format:1,metadata:meta,pairs:n,coverage:{tested:covered.size,available:cases.length},criteria:{total,controlPassed:aPass,agentkitPassed:bPass,deltaPercentagePoints:100*(bPass-aPass)/total},completion:{control:aDone/n,agentkit:bDone/n},regressionRate:{control:aReg/n,agentkit:bReg/n},pairedRubric:{wins,ties,losses},tokens:{pairedObservations:tokenPairs,control:tokenPairs?aTok:null,agentkit:tokenPairs?bTok:null,relativeChange:tokenPairs&&aTok>0?(bTok-aTok)/aTok:null},limitations:'Aggregates submitted human ratings; does not independently verify evidence, experimental conditions or causality.'};
}
export async function scoreFiles(study:string,catalog:string){return score(JSON.parse(await readFile(study,'utf8')),readCases(JSON.parse(await readFile(catalog,'utf8'))));}
