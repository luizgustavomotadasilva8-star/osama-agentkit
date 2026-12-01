#!/usr/bin/env node
import { inspect } from './core.js';
const args=process.argv.slice(2);
const [command, subcommand] = args;
if (args.length===0 || (args.length===1 && ['--help','-h'].includes(command))) {
  console.log('Usage: agentkit skills list | agentkit validate\nRun from the project root.');
} else if ((command==='skills' && subcommand==='list' && args.length===2) || (command==='validate' && args.length===1)) {
  try {
    const result=await inspect(process.cwd());
    if(command==='skills') console.log(result.names.join('\n'));
    else {
      for(const f of result.findings) console.error(`${f.skill}: ${f.message}`);
      if(result.findings.length) process.exitCode=1;
      else console.log(`Validated ${result.names.length} skill(s).`);
    }
  } catch(error) { console.error(error instanceof Error ? error.message : String(error)); process.exitCode=1; }
} else { console.error('Unknown command. Use --help.'); process.exitCode=2; }
