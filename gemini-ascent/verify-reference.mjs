import {readFileSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join, dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const root=join(dirname(fileURLToPath(import.meta.url)), 'reference');
const read=name=>readFileSync(join(root,name),'utf8');
const index=read('index.html'), css=read('style.css'), journey=read('journey.js'), orbit=read('orbits.js');
for(const js of ['journey.js','orbits.js']) execFileSync(process.execPath,['--check',join(root,js)]);
const names=['Base camp','Discovery','Prototype','Engineering','Testing','Launch','Earth','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
assert.deepEqual(Array.from(journey.matchAll(/\{name:'([^']+)'/g),m=>m[1]),names);
const assets=new Set(Array.from((index+' '+css).matchAll(/assets\/[\w.-]+/g),m=>m[0]));
for(const name of names.slice(6)){
  const planet=name.toLowerCase();
  assert(orbit.includes("['"+planet+"'"),'Missing world '+planet);
  for(const prefix of ['','gl-']) assets.add('assets/'+prefix+planet+'.webp');
}
for(const f of ['inter-OFL.txt','dm-mono-OFL.txt'])assets.add('assets/'+f);
for(const f of assets)assert(statSync(join(root,f)).size>0,'Missing or empty '+f);
for(const f of ['journey.js','orbits.js','style.css'])assert(index.includes('"'+f+'"'),'Missing entry point '+f);
console.log('OK: JavaScript syntax, 13 chapter names in order, 7 worlds, '+assets.size+' asset files. Browser checks are separate.');
