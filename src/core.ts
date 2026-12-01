import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
export type Finding = { skill: string; message: string };
export async function inspect(root: string): Promise<{ names: string[]; findings: Finding[] }> {
  const entries = await readdir(join(root, 'skills'), { withFileTypes: true });
  const names: string[] = [], findings: Finding[] = [];
  for (const entry of entries.sort((a,b)=>a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const skill = entry.name;
    names.push(skill);
    const report = (message: string) => findings.push({skill,message});
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill)) report('Invalid directory name');
    try {
      const body = await readFile(join(root,'skills',skill,'SKILL.md'),'utf8');
      const normalized = body.replace(/\r\n/g,'\n');
      const meta = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(normalized);
      if (!meta) { report('Missing front matter'); continue; }
      // Intentionally limited to simple, single-line scalar fields in v0.1.
      const name = /^name: ([a-z0-9-]+)$/m.exec(meta[1])?.[1];
      const description = /^description: (\S.*)$/m.exec(meta[1])?.[1];
      if (name !== skill) report('Name must match directory');
      if (!description?.trim()) report('Missing description');
      if (!meta[2].trim()) report('Missing instructions');
    } catch { report('Cannot read SKILL.md'); }
  }
  if (!names.length) findings.push({skill:'(catalog)',message:'No skill directories found'});
  return {names,findings};
}
