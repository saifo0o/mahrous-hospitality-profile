// Images are stored as base64 text (assets-src/*.b64) so they can be committed
// through text-only tooling; this step writes the real binary files into dist/.
import { readdirSync, readFileSync, mkdirSync, writeFileSync, statSync } from 'fs';
import { join, dirname, relative } from 'path';
const src='assets-src', out='dist';
function walk(d){return readdirSync(d).flatMap(f=>{const p=join(d,f);return statSync(p).isDirectory()?walk(p):[p];});}
for(const f of walk(src)){
  if(!f.endsWith('.b64')) continue;
  const dest=join(out, relative(src,f).slice(0,-4));
  mkdirSync(dirname(dest),{recursive:true});
  writeFileSync(dest, Buffer.from(readFileSync(f,'utf8'),'base64'));
  console.log('materialized',dest);
}
