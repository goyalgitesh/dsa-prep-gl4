/* Editable practice source. Edits stay in memory; original file is unchanged. */
(function(){
'use strict';
const drafts=new Map();
function mount(body,path,raw){
if(!/\/04-practice\/problems\/day\d+.*\.(cpp|java|py)$/i.test(path))return;
const block=body.querySelector('.ap-code'),head=block?.querySelector('.ap-code-head');if(!head||head.querySelector('[data-edit-practice]'))return;
const lang=path.endsWith('.py')?'python':path.endsWith('.java')?'java':'cpp';
const button=document.createElement('button');button.type='button';button.dataset.editPractice='1';button.textContent='Edit & run';head.append(button);
const panel=document.createElement('section');panel.className='practice-editor';panel.hidden=true;
panel.innerHTML='<div class="practice-editor-top"><b>Practice workspace</b><span data-edit-state>Original source</span></div><p class="pat-muted">Edit a private working copy. The original solution and GitHub repository stay unchanged. Drafts are retained while this page session is open.</p><label>Editable source<textarea data-practice-code aria-label="Editable practice code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></label><label>Optional input<textarea data-practice-input aria-label="Practice program input" rows="2" spellcheck="false"></textarea></label><div class="actions"><button type="button" class="btn primary" data-practice-run>Run & visualize here</button><button type="button" class="btn" data-practice-full>Compile & run full program</button><button type="button" class="btn" data-practice-debug>Open in Visual Debugger</button><button type="button" class="btn" data-practice-copy>Copy edited code</button><button type="button" class="btn" data-practice-reset>Reset original</button><button type="button" class="btn" data-practice-close>Close editor</button></div><label class="practice-consent"><input type="checkbox" data-practice-consent> I agree to send this program to the selected external execution service (Python Tutor or OneCompiler).</label><p class="pat-muted">Short snippets support memory visualization. Longer programs open the embedded full-program compiler without shortening the source.</p><p data-practice-status role="status" class="pat-muted"></p><div data-practice-result></div>';
block.after(panel);const $=s=>panel.querySelector(s),code=$('[data-practice-code]'),input=$('[data-practice-input]'),consent=$('[data-practice-consent]'),status=$('[data-practice-status]'),result=$('[data-practice-result]');
code.value=drafts.get(path)?.code??raw;input.value=drafts.get(path)?.input??'';
function changed(){drafts.set(path,{code:code.value,input:input.value});$('[data-edit-state]').textContent=code.value===raw?'Original source':'Edited working copy';consent.checked=false;result.replaceChildren();status.textContent=''}
function show(on){panel.hidden=!on;button.textContent=on?'Close editor':'Edit & run';if(on){panel.scrollIntoView({block:'nearest'});code.focus({preventScroll:true})}}
button.onclick=()=>show(panel.hidden);$('[data-practice-close]').onclick=()=>show(false);code.oninput=input.oninput=changed;
code.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();let start=code.selectionStart,end=code.selectionEnd;code.setRangeText('    ',start,end,'end');changed()}};
$('[data-practice-reset]').onclick=()=>{code.value=raw;input.value='';changed();drafts.delete(path)};
$('[data-practice-copy]').onclick=()=>{if(typeof copyText==='function')copyText(code.value);else navigator.clipboard?.writeText(code.value)};
$('[data-practice-debug]').onclick=()=>window.AlgoPathDebugger?.openCode(code.value,lang);
$('[data-practice-full]').onclick=()=>{if(!consent.checked){status.textContent='Confirm the external execution notice before running.';return}window.AlgoPathFullRunner.open(result,code.value,lang,input.value,status)};
$('[data-practice-run]').onclick=()=>{try{if(!consent.checked)throw Error('Confirm the external execution notice before running.');let url=window.AlgoPathDebugger.liveURL(code.value,lang,input.value?input.value.replace(/\r\n/g,'\n').split('\n'):[],true);const frame=document.createElement('iframe');frame.className='dbg-iframe';frame.title='Practice code execution visualization';frame.referrerPolicy='no-referrer';frame.src=url;result.replaceChildren(frame);status.textContent='Execution requested. Results and errors are provided by Python Tutor.'}catch(e){if(consent.checked&&/link limit/.test(e.message)){window.AlgoPathFullRunner.open(result,code.value,lang,input.value,status);return}result.replaceChildren();status.textContent=e.message}};
changed();
}
window.AlgoPathPracticeEditor={mount};
})();
