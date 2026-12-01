import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,mkdir,readFile,writeFile,symlink,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {manage} from '../dist/install.js';
import {spawnSync} from 'node:child_process';
const root=process.cwd(), name='project-architect';
async function project(t){const dir=await mkdtemp(join(tmpdir(),'agentkit-install-'));t.after(()=>rm(dir,{recursive:true,force:true}));return dir;}
test('Claude project install and remove',async t=>{
 const p=await project(t);
 const r=await manage(root,'install','claude',name,p);
 assert.equal(r.status,'installed');
 assert.equal(r.path,join(await import('node:fs/promises').then(m=>m.realpath(p)),'.claude','skills',name));
 assert.equal(await readFile(join(r.path,'SKILL.md'),'utf8'),await readFile(join(root,'skills',name,'SKILL.md'),'utf8'));
 assert.equal((await manage(root,'doctor','claude',name,p)).status,'installed-unmodified');
 assert.equal((await manage(root,'remove','claude',name,p)).status,'removed');
 assert.equal((await manage(root,'doctor','claude',name,p)).status,'not-installed');
});
test('Codex dry run creates no files',async t=>{
 const p=await project(t); assert.equal((await manage(root,'install','codex',name,p,true)).status,'would-install');
 await assert.rejects(lstat(join(p,'.agents')),{code:'ENOENT'});
 const r=await manage(root,'install','codex',name,p);assert.ok(r.path.endsWith(join('.agents','skills',name)));
 assert.equal((await manage(root,'remove','codex',name,p,true)).status,'would-remove');
 assert.equal((await manage(root,'doctor','codex',name,p)).status,'installed-unmodified');
});
test('refuses existing unowned destination',async t=>{
 const p=await project(t),dest=join(p,'.claude','skills',name);await mkdir(dest,{recursive:true});await writeFile(join(dest,'SKILL.md'),'mine');
 await assert.rejects(manage(root,'install','claude',name,p),/refusing overwrite/);
 await assert.rejects(manage(root,'remove','claude',name,p),/Refusing removal/);
 assert.equal(await readFile(join(dest,'SKILL.md'),'utf8'),'mine');
});
test('refuses modified installation',async t=>{
 const p=await project(t),r=await manage(root,'install','codex',name,p);await writeFile(join(r.path,'SKILL.md'),'edited');
 assert.equal((await manage(root,'doctor','codex',name,p)).status,'unmanaged-or-modified');
 await assert.rejects(manage(root,'remove','codex',name,p),/Refusing removal/);
});
test('refuses extra files',async t=>{
 const p=await project(t),r=await manage(root,'install','claude',name,p);await writeFile(join(r.path,'notes.md'),'keep');
 await assert.rejects(manage(root,'remove','claude',name,p),/Refusing removal/);
 assert.equal(await readFile(join(r.path,'notes.md'),'utf8'),'keep');
});
test('rejects traversal and unknown provider',async t=>{
 const p=await project(t);await assert.rejects(manage(root,'install','claude','../escape',p),/Invalid skill name/);
 await assert.rejects(manage(root,'install','toString',name,p),/Unknown provider/);
});
test('rejects symlinked provider directory',{skip:process.platform==='win32'},async t=>{
 const p=await project(t),outside=await project(t);await symlink(outside,join(p,'.claude'),'dir');
 await assert.rejects(manage(root,'install','claude',name,p),/Unsafe directory/);
});
test('CLI dry run returns JSON',async t=>{
 const p=await project(t);const r=spawnSync(process.execPath,['dist/cli.js','install','codex',name,p,'--dry-run'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).status,'would-install');
});
