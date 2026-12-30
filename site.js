const samples = {"hello": {"source": "fn main() {\n    let name = get(args(), 0) or \"world\"\n    println(\"Hello, \", name, \"!\")\n}", "commands": ["./cox build hello.cox -o hello", "./hello Cox"], "output": "Hello, Cox!", "target": "Native x86-64", "meta": "6,356 bytes (ELF)"}, "count": {"source": "fn main() {\n    var counts: map[int] = {}\n    while true {\n        let row = line() or break\n        for word in strings.words(strings.lower(row)) {\n            counts[word] = (get(counts, word) or 0) + 1\n        }\n    }\n    for word, count in counts {\n        println(word, \"\\t\", count)\n    }\n}", "commands": ["printf 'Blue green BLUE\\n' | ./cox run count.cox"], "output": "blue    2\ngreen    1", "target": "Bytecode VM", "meta": "stdin / stdout"}, "sum": {"source": "fn main() {\n    let numbers = [for s in args() => s |> trim() |> parse_int() or continue]\n    var total = 0\n    for n in numbers { total += n }\n    println(total)\n}", "commands": ["./cox run sum.cox 10 bad 20 12"], "output": "42", "target": "Bytecode VM", "meta": "42 (integer sum)"}};

const $ = (selector) => document.querySelector(selector);
const escape = (text) => text.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function syntax(text) {
  // The examples are fixed, local Cox source. Escape every token before display.
  const pattern = /"(?:\\.|[^"\\])*"|\/\/[^\n]*|\b(?:fn|let|var|or|while|for|in|true|false|break|continue|return|test|export|assert)\b|\b\d+(?:\.\d+)?\b/g;
  let result='', offset=0;
  for (const match of text.matchAll(pattern)) {
    const token=match[0], pos=match.index;
    result+=escape(text.slice(offset,pos));
    const kind=token.startsWith('"')?'str':token.startsWith('//')?'comment':/^\d/.test(token)?'num':'kw';
    result+='<span class="'+kind+'">'+escape(token)+'</span>';
    offset=pos+token.length;
  }
  return result+escape(text.slice(offset));
}
let active='hello';
function select(name) {
  const sample=samples[name]; if(!sample) return;
  active=name;
  document.querySelectorAll('.sample').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.sample===name)));
  $('#sample-code code').innerHTML=syntax(sample.source);
  $('#sample-command code').innerHTML=sample.commands.map(command=>'<span class="prompt">$</span> '+escape(command)).join('\n')+'\n<span class="value">'+escape(sample.output)+'</span>';
  $('#target-name').textContent=sample.target;
  $('#sample-meta').textContent=sample.meta;
}
document.querySelectorAll('.sample').forEach(button=>button.addEventListener('click',()=>select(button.dataset.sample)));
let noticeTimer;
function announce(message) {
  const notice=$('#notice'); if(!notice) return;
  notice.hidden=false; notice.textContent=message;
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{notice.hidden=true},2400);
}
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
  }
  const field=document.createElement('textarea');
  field.value=text;field.style.cssText='position:fixed;left:-9999px;top:0';
  document.body.append(field);field.select();
  let copied=false; try { copied=document.execCommand('copy'); } catch {}
  field.remove(); return copied;
}
document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{
  const text=button.dataset.copy==='sample'?samples[active].source:$('#install-code').innerText;
  const success=await copyText(text);button.focus();
  announce(success?'Copied to clipboard':'Could not copy. Select the text and copy it manually.');
}));
