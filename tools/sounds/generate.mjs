#!/usr/bin/env node
// Generates ONE sound from tools/sounds/catalog.json via the ElevenLabs API and prints the catalog entry (path:line) and the file path (last stdout line).
//   node tools/sounds/generate.mjs <id>   generate <id>, overwriting the existing file (re-run to re-roll)
//   node tools/sounds/generate.mjs        generate the first catalog entry that has no file yet
//   node tools/sounds/generate.mjs --list list ids: whether a file exists
// Output: assets/audio/{sfx,ambience,music}/<id>.mp3 + assets/audio/manifest.json
// API key: ELEVEN_LABS_API_KEY from the environment or .env in the repo root.
import {readFile,writeFile,mkdir,access} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const AUDIO=path.join(ROOT,'assets/audio');
const API='https://api.elevenlabs.io/v1';
const FORMAT='mp3_44100_128';
const exists=f=>access(f).then(()=>true,()=>false);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fileOf=s=>path.join(AUDIO,s.category==='music'||s.category==='ambience'?s.category:'sfx',s.id+'.mp3');

async function apiKey(){
  if(process.env.ELEVEN_LABS_API_KEY)return process.env.ELEVEN_LABS_API_KEY;
  try{const m=(await readFile(path.join(ROOT,'.env'),'utf8')).match(/^\s*ELEVEN_LABS_API_KEY\s*=\s*["']?([^"'\r\n]+)/m);if(m)return m[1].trim()}catch{}
  throw new Error('ELEVEN_LABS_API_KEY not found (env or .env)');
}

async function request(key,s,attempt=1){
  const sfx=s.type==='sfx';
  const body=sfx
    ?{text:s.prompt,duration_seconds:s.duration,prompt_influence:s.influence??0.5,...(s.loop?{loop:true}:{})}
    :{prompt:s.prompt,music_length_ms:Math.round(s.duration*1000),force_instrumental:true};
  const res=await fetch(`${API}/${sfx?'sound-generation':'music'}?output_format=${FORMAT}`,{method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(res.ok)return Buffer.from(await res.arrayBuffer());
  if((res.status===429||res.status>=500)&&attempt<=3){await sleep(2000*attempt);return request(key,s,attempt+1)}
  throw new Error(`${res.status} ${(await res.text()).slice(0,300)}`);
}

const catalog=JSON.parse(await readFile(path.join(ROOT,'tools/sounds/catalog.json'),'utf8')).sounds;
const arg=process.argv.slice(2).find(a=>!a.startsWith('--'));

if(process.argv.includes('--list')){
  for(const s of catalog)console.log(`${await exists(fileOf(s))?'[x]':'[ ]'} ${s.id.padEnd(16)} ${s.type.padEnd(5)} ${s.duration}s  ${s.used}`);
  process.exit(0);
}

let s;
if(arg){s=catalog.find(x=>x.id===arg);if(!s){console.error(`Unknown id "${arg}". Try --list`);process.exit(1)}}
else{for(const x of catalog)if(!await exists(fileOf(x))){s=x;break}if(!s){console.error('All sounds already exist. Pass an id to regenerate one.');process.exit(0)}}

const file=fileOf(s);
console.error(`${await exists(file)?'overwriting':'generating'} ${s.id} (${s.type}, ${s.duration}s)...`);
try{
  await mkdir(path.dirname(file),{recursive:true});
  await writeFile(file,await request(await apiKey(),s));
}catch(e){console.error('FAILED: '+e.message);process.exit(1)}

const mp=path.join(AUDIO,'manifest.json');
const manifest=await exists(mp)?JSON.parse(await readFile(mp,'utf8')):{};
manifest[s.id]={file:path.relative(AUDIO,file),type:s.type,category:s.category,status:s.status,used:s.used,prompt:s.prompt,duration:s.duration,loop:!!s.loop};
await writeFile(mp,JSON.stringify(manifest,null,2)+'\n');
const catPath=path.join(ROOT,'tools/sounds/catalog.json');
const catLine=(await readFile(catPath,'utf8')).split('\n').findIndex(l=>l.includes(`"id":"${s.id}"`))+1;
console.log(`prompt: ${catPath}:${catLine}`);
console.log(file);
