import { lstat, mkdir, readFile, readdir, realpath, writeFile, unlink, rmdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { inspect } from './core.js';
const providers = { claude: '.claude', codex: '.agents' } as const;
export type Provider = keyof typeof providers;
type Mode = 'install' | 'remove' | 'doctor';
const marker = '.agentkit-install.json';
const hash = (data: Buffer) => createHash('sha256').update(data).digest('hex');
function missing(e: unknown): boolean { return (e as NodeJS.ErrnoException)?.code === 'ENOENT'; }
async function stat(path: string) { try { return await lstat(path); } catch(e) { if(missing(e)) return undefined; throw e; } }
async function directory(path: string, create: boolean): Promise<boolean> {
  const s = await stat(path);
  if (s) { if (!s.isDirectory() || s.isSymbolicLink()) throw new Error('Unsafe directory: '+path); return true; }
  if (!create) return false;
  await mkdir(path);
  return true;
}
async function regular(path: string): Promise<Buffer> {
  const s = await lstat(path);
  if (!s.isFile() || s.size > 256*1024) throw new Error('Unsafe or oversized file: '+path);
  return readFile(path);
}
export async function manage(root: string, mode: Mode, provider: Provider, name: string, target: string, dryRun = false) {
  if (!Object.hasOwn(providers,provider)) throw new Error('Unknown provider');
  if (name.length>64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) throw new Error('Invalid skill name');
  const destRoot = await realpath(target);
  if (!(await lstat(destRoot)).isDirectory()) throw new Error('Target must be an existing directory');
  const config = join(destRoot,providers[provider]), catalog = join(config,'skills'), dest = join(catalog,name);
  const report = (status: string) => ({provider,name,path:dest,status});
  const configExists = await directory(config,false);
  const catalogExists = configExists && await directory(catalog,false);
  const exists = catalogExists && await directory(dest,false);
  if (mode === 'install') {
    if (exists) throw new Error('Destination already exists; refusing overwrite');
    const sourceCatalog = join(await realpath(root),'skills');
    if (!await directory(sourceCatalog,false)) throw new Error('Missing source catalog');
    const source = join(sourceCatalog,name);
    if (!await directory(source,false)) throw new Error('Unknown skill');
    const checked = await inspect(root);
    if (!checked.names.includes(name) || checked.findings.some(f=>f.skill===name)) throw new Error('Source skill failed validation');
    if ((await readdir(source)).sort().join('\n') !== 'SKILL.md') throw new Error('Only single-file skills are supported');
    const data = await regular(join(source,'SKILL.md'));
    if (dryRun) return report('would-install');
    await directory(config,true);
    await directory(catalog,true);
    await mkdir(dest); // exclusive directory creation
    await writeFile(join(dest,'SKILL.md'),data,{flag:'wx'});
    await writeFile(join(dest,marker),JSON.stringify({format:1,provider,name,sha256:hash(data)})+'\n',{flag:'wx'});
    return report('installed');
  }
  if (!exists) {
    if (mode==='doctor') return report('not-installed');
    throw new Error('Skill is not installed');
  }
  let owned = false;
  try {
    const names = (await readdir(dest)).sort();
    const m = JSON.parse((await regular(join(dest,marker))).toString('utf8'));
    owned = names.length===2 && names.includes(marker) && names.includes('SKILL.md') &&
      m.format===1 && m.provider===provider && m.name===name &&
      m.sha256===hash(await regular(join(dest,'SKILL.md')));
  } catch { owned=false; }
  if (mode==='doctor') return report(owned?'installed-unmodified':'unmanaged-or-modified');
  if (!owned) throw new Error('Refusing removal: unmanaged, changed or extra files');
  if (dryRun) return report('would-remove');
  // No recursive deletion. Assumes a trusted project without concurrent filesystem mutation.
  await unlink(join(dest,'SKILL.md'));
  await unlink(join(dest,marker));
  await rmdir(dest);
  return report('removed');
}
