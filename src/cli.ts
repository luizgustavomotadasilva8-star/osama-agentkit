#!/usr/bin/env node
import { inspect } from './core.js';
import { manage, type Provider } from './install.js';
const args=process.argv.slice(2);
const [command, subcommand, name, project, option] = args;
const json = command==='validate' && args.length===2 && subcommand==='--json';
const usage='Usage: agentkit skills list | agentkit validate [--json] | agentkit install|remove|doctor claude|codex <skill> <project> [--dry-run]';
if (args.length===0 || (args.length===1 && ['--help','-h'].includes(command))) {
  console.log(usage+'\nRun from the AgentKit root. Project must already exist.');
} else if ((command==='skills' && subcommand==='list' && args.length===2) || (command==='validate' && (args.length===1 || json))) {
  try {
    const result=await inspect(process.cwd());
    if(command==='skills') console.log(result.names.join('\n'));
    else {
      if(json) console.log(JSON.stringify({ ...result, valid: result.findings.length===0 },null,2));
      else {
        for(const f of result.findings) console.error(f.skill+': '+f.message);
        if(!result.findings.length) console.log('Validated '+result.names.length+' skill(s).');
      }
      if(result.findings.length) process.exitCode=1;
    }
  } catch(error) {
    const message=error instanceof Error ? error.message : String(error);
    if(json) console.log(JSON.stringify({names:[],findings:[{skill:'(catalog)',message}],valid:false}));
    else console.error(message);
    process.exitCode=1;
  }
} else if ((command==='install'||command==='remove'||command==='doctor') &&
  (subcommand==='claude'||subcommand==='codex') && name && project &&
  (args.length===4 || (args.length===5 && option==='--dry-run' && command!=='doctor'))) {
  try { console.log(JSON.stringify(await manage(process.cwd(),command,subcommand as Provider,name,project,option==='--dry-run'),null,2)); }
  catch(error) { console.error(error instanceof Error ? error.message : String(error)); process.exitCode=1; }
} else { console.error('Unknown command. Use --help.'); process.exitCode=2; }
