import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inspect } from '../dist/core.js';
import { spawnSync } from 'node:child_process';
async function fixture(t,body,name='sample'){
  const root=await mkdtemp(join(tmpdir(),'agentkit-yaml-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const dir=join(root,'skills',name);
  await mkdir(dir,{recursive:true});
  await writeFile(join(dir,'SKILL.md'),body);
  return root;
}
test('quoted and folded YAML fields',async t=>{
  const root=await fixture(t,'---\nname: "sample"\ndescription: >-\n  First line\n  second line\n---\n# Instructions');
  assert.deepEqual((await inspect(root)).findings,[]);
});
test('duplicate keys rejected',async t=>{
  const root=await fixture(t,'---\nname: sample\nname: sample\ndescription: valid\n---\nBody');
  assert.equal((await inspect(root)).findings[0].message,'Invalid YAML mapping');
});
test('non-string description rejected',async t=>{
  const root=await fixture(t,'---\nname: sample\ndescription: [a, b]\n---\nBody');
  assert.equal((await inspect(root)).findings[0].message,'Missing description');
});
test('description limit',async t=>{
  const root=await fixture(t,'---\nname: sample\ndescription: '+ 'a'.repeat(1025)+'\n---\nBody');
  assert.equal((await inspect(root)).findings[0].message,'Description exceeds 1024 characters');
});
test('directory length limit',async t=>{
  const name='a'.repeat(65);
  const root=await fixture(t,'---\nname: '+name+'\ndescription: valid\n---\nBody',name);
  assert.equal((await inspect(root)).findings[0].message,'Invalid directory name');
});
test('oversized file rejected',async t=>{
  const root=await fixture(t,'a'.repeat(256*1024+1));
  assert.equal((await inspect(root)).findings[0].message,'SKILL.md exceeds local size limit');
});
test('symbolic skill directory rejected', {skip:process.platform==='win32'}, async t=>{
  const root=await fixture(t,'---\nname: sample\ndescription: valid\n---\nBody');
  await symlink(join(root,'skills','sample'),join(root,'skills','alias'),'dir');
  assert.ok((await inspect(root)).findings.some(f=>f.message==='Symbolic link is not a skill directory'));
});
test('JSON output is machine-readable',()=>{
  const r=spawnSync(process.execPath,['dist/cli.js','validate','--json'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);
  const result=JSON.parse(r.stdout);
  assert.equal(result.valid,true);
  assert.equal(result.names.length,10);
});
test('JSON error output has failure exit code',async t=>{
  const root=await fixture(t,'broken');
  const r=spawnSync(process.execPath,[join(process.cwd(),'dist','cli.js'),'validate','--json'],{cwd:root,encoding:'utf8'});
  assert.equal(r.status,1);
  assert.equal(JSON.parse(r.stdout).valid,false);
});
