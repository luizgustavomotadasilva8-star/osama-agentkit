import {mkdtemp, mkdir, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../',import.meta.url));
const cli=resolve(root,'dist/cli.js');
const dir=await mkdtemp(join(tmpdir(),'agentkit-demo-'));
function invoke(args, expected=0) {
  const r=spawnSync(process.execPath,[cli,...args],{cwd:root,encoding:'utf8'});
  if(r.error) throw r.error;
  assert.equal(r.status,expected,r.stderr||r.stdout);
  return r.stdout;
}
try {
  const validation=JSON.parse(invoke(['validate','--json']));
  assert.equal(validation.valid,true);
  console.log('Catalog validated: '+validation.names.length+' skills');
  for(const provider of ['claude','codex']) {
    const project=join(dir,provider);
    await mkdir(project);
    const args=[provider,'project-architect',project];
    assert.equal(JSON.parse(invoke(['install',...args,'--dry-run'])).status,'would-install');
    const result=JSON.parse(invoke(['install',...args]));
    assert.equal(result.status,'installed');
    assert.equal(await readFile(join(result.path,'SKILL.md'),'utf8'),await readFile(join(root,'skills','project-architect','SKILL.md'),'utf8'));
    invoke(['install',...args],1);
    assert.equal(JSON.parse(invoke(['doctor',...args])).status,'installed-unmodified');
    assert.equal(JSON.parse(invoke(['remove',...args,'--dry-run'])).status,'would-remove');
    assert.equal(JSON.parse(invoke(['remove',...args])).status,'removed');
    assert.equal(JSON.parse(invoke(['doctor',...args])).status,'not-installed');
    console.log(provider+': dry-run, install, overwrite refusal, doctor and remove passed');
  }
  console.log('Demo passed. No model calls were made.');
} finally {
  await rm(dir,{recursive:true,force:true});
}
