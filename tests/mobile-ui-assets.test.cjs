const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const manifest=()=>JSON.parse(fs.readFileSync('asset-sources/mobile-ui-manifest.json','utf8'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
test('mobile contours retain source geometry and remove all SVG filter work',()=>{
 const frames=manifest().assets.filter(x=>x.kind==='unfiltered-svg');assert.equal(frames.length,7);
 for(const f of frames){const source=fs.readFileSync(f.source,'utf8'),plain=fs.readFileSync(f.output,'utf8');assert.equal(f.sourceHashMode,'utf8-lf');assert.equal(hash(source.replace(/\r\n/g,'\n')),f.sourceSha256);assert.equal(hash(plain),f.sha256);assert.equal(plain.match(/viewBox="[^"]+"/)[0],source.match(/viewBox="[^"]+"/)[0]);assert.doesNotMatch(plain,/<filter\b|\bfilter=|feGaussianBlur/);assert.match(plain,/<path\b/);}
});
test('self-hosted font faces contain valid WOFF2 assets and their redistribution licenses',()=>{
 const fonts=manifest().assets.filter(x=>x.kind==='font'),css=fs.readFileSync('dist/style.css','utf8');assert(fonts.length>=4);assert.doesNotMatch(css,/@import|fonts\.googleapis\.com|fonts\.gstatic\.com/);
 for(const f of fonts){const b=fs.readFileSync(f.output);assert.equal(hash(b),f.sha256);assert.equal(b.toString('ascii',0,4),'wOF2');assert.equal(b.readUInt32BE(8),b.length);assert(css.includes(f.output.replace(/^dist\//,'')));assert.match(fs.readFileSync(f.license,'utf8'),/SIL OPEN FONT LICENSE/);}
});
