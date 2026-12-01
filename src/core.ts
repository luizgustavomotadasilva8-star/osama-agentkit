import { readdir, readFile, lstat } from 'node:fs/promises';
import { join } from 'node:path';
import { parseDocument, isMap } from 'yaml';

export type Finding = { skill: string; message: string };
export type Inspection = { names: string[]; findings: Finding[] };
const MAX_BYTES = 256 * 1024;
const validName = (name: string) => name.length <= 64 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name);

export async function inspect(root: string): Promise<Inspection> {
  const catalog = join(root, 'skills');
  const entries = await readdir(catalog, { withFileTypes: true });
  const names: string[] = [], findings: Finding[] = [];
  for (const entry of entries.sort((a,b)=>a.name.localeCompare(b.name))) {
    if (entry.isSymbolicLink()) {
      findings.push({skill:entry.name,message:'Symbolic link is not a skill directory'});
      continue;
    }
    if (!entry.isDirectory()) continue;
    const skill = entry.name;
    names.push(skill);
    const report = (message: string) => findings.push({skill,message});
    if (!validName(skill)) report('Invalid directory name');
    let body: string;
    try {
      const file = join(catalog,skill,'SKILL.md');
      const stat = await lstat(file);
      if (!stat.isFile()) { report('SKILL.md must be a regular file'); continue; }
      if (stat.size > MAX_BYTES) { report('SKILL.md exceeds local size limit'); continue; }
      body = await readFile(file,'utf8');
    } catch { report('Cannot read SKILL.md'); continue; }
    const normalized = body.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
    const meta = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)([\s\S]*)$/.exec(normalized);
    if (!meta) { report('Missing front matter'); continue; }
    try {
      const doc = parseDocument(meta[1],{uniqueKeys:true,strict:true});
      if (doc.errors.length || doc.warnings.length || !isMap(doc.contents)) {
        report('Invalid YAML mapping'); continue;
      }
      // Read only the scalar fields; do not resolve aliases into JS objects.
      const name = doc.get('name');
      const description = doc.get('description');
      if (typeof name !== 'string' || name !== skill) report('Name must match directory');
      if (typeof description !== 'string' || !description.trim()) report('Missing description');
      else if ([...description].length > 1024) report('Description exceeds 1024 characters');
      if (!meta[2].trim()) report('Missing instructions');
    } catch { report('Invalid YAML mapping'); }
  }
  if (!names.length) findings.push({skill:'(catalog)',message:'No skill directories found'});
  return {names,findings};
}
