// Minify classic scripts in their original order, without renaming shared globals.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),esbuild=require('esbuild');
const root=process.argv[2],page=path.join(root,'index.html');
(async()=>{
let html=fs.readFileSync(page,'utf8'),assets=path.join(root,'assets');
const scripts=[...html.matchAll(/<script src="\.\/assets\/([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)],styles=[...html.matchAll(/<link rel="stylesheet" href="\.\/assets\/([^"?]+\.css)(?:\?[^"]*)?">/g)];
if(!scripts.length||!styles.length)throw Error('Asset tags missing');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
let js='',css='',jsBefore=0,cssBefore=0;
// Transform separately to preserve classic-script semantics and initialization order.
// Do not bundle untrusted source or change the embedded offline practice manifest.
for(const m of scripts){const raw=fs.readFileSync(path.join(assets,m[1]),'utf8');jsBefore+=Buffer.byteLength(raw);const out=await esbuild.transform(raw,{loader:'js',minifyWhitespace:true,minifySyntax:true,minifyIdentifiers:false,legalComments:'inline',target:'es2022'});js+=out.code+';\n'}
for(const m of styles){const raw=fs.readFileSync(path.join(assets,m[1]),'utf8');cssBefore+=Buffer.byteLength(raw);const out=await esbuild.transform(raw,{loader:'css',minify:true,legalComments:'inline'});css+=out.code+'\n'}
const j='app-'+hash(js)+'.js',c='app-'+hash(css)+'.css';
fs.writeFileSync(path.join(assets,j),js);fs.writeFileSync(path.join(assets,c),css);
for(let i=0;i<scripts.length;i++)html=html.replace(scripts[i][0],i===0?'<script src="./assets/'+j+'"></script>':'');
for(let i=0;i<styles.length;i++)html=html.replace(styles[i][0],i===0?'<link rel="stylesheet" href="./assets/'+c+'">':'');
fs.writeFileSync(page,html);
const result={scriptsBefore:scripts.length,scriptsAfter:1,stylesBefore:styles.length,stylesAfter:1,jsBefore,jsAfter:Buffer.byteLength(js),cssBefore,cssAfter:Buffer.byteLength(css),note:'Uncompressed frontend subresource bytes; originals retained for tests and diagnostics. Embedded practice payload and initial HTML unchanged.'};
fs.writeFileSync(path.join(root,'frontend-build-report.json'),JSON.stringify(result,null,2));console.log('Packed frontend:',JSON.stringify(result));
})().catch(e=>{console.error(e);process.exitCode=1});
