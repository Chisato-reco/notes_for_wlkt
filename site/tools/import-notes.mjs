import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const git = (...args) => execFileSync('git', args, {encoding:'utf8'});
const staged = process.argv.includes('--staged');
const vault = '../大二/大二上资料/模电/笔记';
const folder = '模电/笔记与PDF';
const pics = '插入图片';
const files = new Map();
const names = staged
  ? git('diff','--cached','--name-only','--diff-filter=ACMR','-z','--','模电').split('\0').filter(n=>/\.md$/i.test(n))
  : process.argv.slice(2).map(n=>fs.existsSync('模电/'+path.basename(n)) ? '模电/'+path.basename(n) : folder+'/'+path.basename(n));
if (!names.length) process.exit(0);
const index = new Map();
function scan(dir) {
  for (const e of fs.readdirSync(vault+'/'+dir,{withFileTypes:true})) {
    const rel = dir+'/'+e.name;
    if (e.isDirectory()) scan(rel);
    else if (e.isFile() && /\.(png|jpe?g|gif|svg|webp|bmp)$/i.test(rel)) index.set(rel, vault+'/'+rel);
  }
}
if (fs.existsSync(vault+'/'+pics)) scan(pics);
for (const name of names) {
  if (!/\.md$/i.test(name)) throw Error('请选择 .md 文件');
  const source = vault+'/笔记与PDF/'+path.basename(name);
  const body = staged ? git('show',':'+name) : fs.readFileSync(source,'utf8');
  if (!staged) files.set(name,source);
  const content = body.replace(/^\s*[\x60]{3}[^]*?^[ \t]*[\x60]{3}.*$|\x60[^\x60\n]*\x60/gm,'');
  for (const m of content.matchAll(/!\[\[([^\]|\n]+)(?:\|[^\]\n]*)?\]\]|!\[[^\]\n]*\]\((<[^>\n]+>|[^)\n]+?)(?:\s+"[^"]*")?\)/g)) {
    const raw = (m[1]||m[2]).trim().replace(/^<|>$/g,'');
    if (/^(https?:|data:|\/)/i.test(raw)) continue;
    const ref = decodeURIComponent(raw).replaceAll('\\','/');
    if (!/\.(png|jpe?g|gif|svg|webp|bmp)$/i.test(ref)) continue;
    const key = path.posix.normalize('笔记与PDF/'+ref);
    const matches = index.has(key) ? [key] : index.has(ref) ? [ref] :
      [...index.keys()].filter(k=>k.endsWith('/'+path.posix.basename(ref)));
    if (!matches.length && fs.existsSync(path.join(path.dirname(name),ref)) &&
        path.resolve(path.dirname(name),ref).startsWith(path.resolve('模电')+path.sep)) continue;
    if (matches.length!==1) throw Error(name+' 图片缺失或重名，请指定路径 '+ref);
    const rel = matches[0];
    files.set('模电/'+rel,index.get(rel));
  }
}
for (const [dest,src] of files) {
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.copyFileSync(src,dest);
}
if (staged && files.size) git('add','--',...files.keys());
console.log('已同步 '+files.size+' 个文件');
