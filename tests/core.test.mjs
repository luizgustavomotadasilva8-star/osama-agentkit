import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inspect } from '../dist/core.js';
import { spawnSync } from 'node:child_process';
async function fixture(t,body){const root=await mkdtemp(join(tmpdir(),'agentkit-'));t.after(()=>rm(root,{recursive:true,force:true}));await mkdir(join(root,'skills','sample'),{recursive:true});if(body!==null)await writeFile(join(root,'skills','sample','SKILL.md'),body);return root;}
test('valid catalog',async()=>{const r=await inspect(process.cwd());assert.deepEqual(r.findings,[]);assert.ok(r.names.includes('project-architect'));});
test('name mismatch',async t=>{const root=await fixture(t,'---\nname: wrong\ndescription: sample\n---\nInstructions');assert.equal((await inspect(root)).findings[0].message,'Name must match directory');});
test('missing file',async t=>{const root=await fixture(t,null);assert.equal((await inspect(root)).findings[0].message,'Cannot read SKILL.md');});
test('missing front matter',async t=>{const root=await fixture(t,'hello');assert.equal((await inspect(root)).findings[0].message,'Missing front matter');});
test('missing description and body',async t=>{const root=await fixture(t,'---\nname: sample\n---\n');assert.equal((await inspect(root)).findings.length,2);});
test('CLI invalid command exits 2',()=>{assert.equal(spawnSync(process.execPath,['dist/cli.js','bad']).status,2);});
test('CLI validate succeeds',()=>{assert.equal(spawnSync(process.execPath,['dist/cli.js','validate']).status,0);});
