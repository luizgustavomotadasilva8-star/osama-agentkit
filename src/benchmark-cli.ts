import { scoreFiles } from './benchmark.js';
const args=process.argv.slice(2);
if(args.length!==1){console.error('Usage: npm run benchmark -- <study.json>');process.exitCode=2;}
else {try{console.log(JSON.stringify(await scoreFiles(args[0],'benchmarks/cases.json'),null,2));}
catch(e){console.error(e instanceof Error?e.message:String(e));process.exitCode=1;}}
