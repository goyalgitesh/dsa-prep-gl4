(function(){
const origin='https://onecompiler.com',names={cpp:'main.cpp',java:'Main.java',python:'main.py'};
function open(host,code,lang,input,status){
if(!names[lang]||!code.trim())throw Error('Enter a program first.');
const frame=document.createElement('iframe');frame.className='dbg-iframe';frame.title='Full program compiler (OneCompiler)';frame.referrerPolicy='no-referrer';frame.src=origin+'/embed/'+lang+'?listenToEvents=true&hideLanguageSelection=true&hideTitle=true'+(document.documentElement.dataset.theme==='dark'?'&theme=dark':'');
let name=names[lang];if(lang==='java'){let m=code.match(/\bpublic\s+(?:final\s+)?class\s+([A-Za-z_$][\w$]*)/);if(m)name=m[1]+'.java'}
const payload={eventType:'populateCode',language:lang,files:[{name,content:code}]};
const controls=document.createElement('div');controls.className='actions';const send=document.createElement('button');send.type='button';send.className='btn';send.textContent='Reload code into compiler';send.onclick=()=>frame.contentWindow?.postMessage(payload,origin);controls.append(send);
const note=document.createElement('p');note.className='pat-muted';note.textContent='Click Run inside the compiler. '+(input?'Paste your input into its STDIN field (shown below). ':'')+'This mode compiles/runs the complete source; it does not provide line-by-line memory diagrams.';
if(input){const pre=document.createElement('pre');pre.textContent=input;controls.append(pre)}
frame.addEventListener('load',()=>{if(!frame.isConnected)return;frame.contentWindow?.postMessage(payload,origin);status.textContent='Compiler loaded; click Run inside it. If code has not appeared, use Reload code into compiler.'});
host.replaceChildren(note,controls,frame);status.textContent='Opening full-program compiler…';
}
window.AlgoPathFullRunner={open};
})();