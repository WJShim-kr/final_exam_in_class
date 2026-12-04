(() => {
  const root=document.getElementById("practice");
  if(!root)return;
  const bank=window.PRACTICE||[];
  const storageKey="finalExamPractice20261204:"+document.body.dataset.chapter;
  let store={};
  try{store=JSON.parse(localStorage.getItem(storageKey)||"{}")||{}}catch(e){}
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const norm=s=>String(s??"").toLowerCase().trim().replace(/[’‘]/g,"'").replace(/[.,!?;:“”"]/g,"").replace(/\s+/g," ");
  const letters=["①","②","③","④","⑤"];
  const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(store))}catch(e){}};
  // Stable order across reloads; the first authored option is the key.
  const options=(q,i)=>{
    const a=q[3].map((o,j)=>({en:o[0],ko:o[1],why:o[2],correct:j===0}));
    let seed=(i+1)*7919+q[0].split("").reduce((n,c)=>n+c.charCodeAt(0),0);
    for(let j=a.length-1;j>0;j--){seed=(seed*16807)%2147483647;const k=seed%(j+1);[a[j],a[k]]=[a[k],a[j]]}
    return a;
  };
  const isWriting=q=>q[1]==="조건부 영작";
  const key=i=>"p"+(i+1);
  const all=bank.map((q,i)=>({q,i,id:key(i),opts:isWriting(q)?null:options(q,i)}));
  const groups=[...new Set(bank.map(q=>q[0]))];
  let filter="all",mode="all";
  root.innerHTML='<div class="section-head"><div><span class="tag">PRACTICE</span><h2>실전 내신 대비</h2></div><span class="type-pill">새로운 변형문제 '+bank.length+'개</span></div><article class="card practice-intro"><h3>혼자 풀고, 해설까지 읽기</h3><p>원문은 교재·프린트에서 확인하세요. 답안을 확정하면 정답 근거, 모든 선지의 해석과 판단 이유, 시험 포인트가 나타납니다. 영작은 모범답안과 채점 기준으로 스스로 확인하세요.</p><div class="practice-stats" id="practiceStats"></div><div class="practice-controls"><label>범위 <select id="practiceRange"><option value="all">전체</option>'+groups.map(g=>'<option value="'+esc(g)+'">'+esc(g)+'</option>').join("")+'</select></label><label>보기 <select id="practiceMode"><option value="all">모든 문제</option><option value="unanswered">미풀이</option><option value="wrong">객관식 오답</option><option value="flag">선생님께 질문할 문제</option><option value="writing">영작 문제</option></select></label></div><div class="practice-actions"><button class="ghost-btn" id="practiceReport">질문 목록 복사</button><button class="ghost-btn" id="practiceReset">실전 답안 초기화</button></div><p class="muted" id="practiceMessage" aria-live="polite"></p></article><div id="practiceQuestions"></div>';
  const el=id=>document.getElementById(id);
  function stats(){const a=all.filter(x=>store[x.id]?.done),mc=a.filter(x=>!isWriting(x.q)),wr=a.length-mc.length,correct=mc.filter(x=>store[x.id].ok).length,flag=all.filter(x=>store[x.id]?.flag).length;el("practiceStats").innerHTML='<b>풀이 '+a.length+' / '+all.length+'</b><span>객관식 '+correct+' / '+mc.length+' 정답</span><span>영작 '+wr+'개 제출</span><span>질문 '+flag+'개</span>';}
  function feedback(x,s){const q=x.q;
    if(!s?.done)return "";
    if(isWriting(q))return '<div class="practice-explanation"><h4>모범답안 · 직접 비교</h4><p class="practice-model">'+esc(q[3][0])+'</p><h4>채점 기준</h4><p>'+esc(q[3][1])+'</p><h4>문장 구조와 주의점</h4><p>'+esc(q[4])+'</p><h4>원문 근거 / 시험 포인트</h4><p>'+esc(q[5])+'</p><p class="muted">다른 문장도 조건과 의미를 충족하면 정답일 수 있습니다. 자동 정오 판정에 포함하지 않습니다.</p><p><b>내 답안:</b> '+esc(s.value)+'</p></div>';
    const ci=x.opts.findIndex(o=>o.correct);
    return '<div class="practice-explanation"><h4 class="'+(s.ok?"practice-good":"practice-bad")+'">'+(s.ok?"정답입니다":"오답입니다")+' · 정답 '+letters[ci]+' / 선택 '+letters[s.value]+'</h4><h4>정답 근거 · '+esc(q[0])+'</h4><p>'+esc(q[4])+'</p><h4>선지별 해석 및 분석</h4>'+x.opts.map((o,j)=>'<div class="practice-option-explain"><b class="'+(o.correct?"practice-good":"")+'">'+letters[j]+' '+(o.correct?"정답 선지":"오답 선지")+'</b><p>'+esc(o.ko)+'</p><p>→ '+esc(o.why)+'</p></div>').join("")+'<h4>시험 대비 포인트</h4><p>'+esc(q[5])+'</p>'+(q[6]?'<p class="practice-vocab"><b>핵심 어휘:</b> '+esc(q[6])+'</p>':"")+'</div>';
  }
  function card(x){const {q,id,i,opts}=x,s=store[id]||{};
    return '<article class="card practice-question" data-practice-id="'+id+'"><div class="practice-meta"><span>'+esc(q[0])+' · '+esc(q[1])+'</span><span>Q'+(i+1)+' / '+bank.length+'</span></div><h3>'+esc(q[2])+'</h3>'+(isWriting(q)?'<textarea class="practice-writing" rows="3" placeholder="조건에 맞추어 영어 문장을 입력하세요." '+(s.done?"disabled":"")+'>'+esc(s.value||"")+'</textarea>':'<div class="practice-options">'+opts.map((o,j)=>'<button type="button" data-option="'+j+'" class="'+(s.value===j?"chosen ":"")+(s.done&&o.correct?"right ":"")+(s.done&&s.value===j&&!s.ok?"incorrect":"")+'" '+(s.done?"disabled":"")+'><span>'+letters[j]+'</span><span>'+esc(o.en)+'</span></button>').join("")+'</div>')+(!s.done?'<button class="practice-submit" type="button">답안 확정 · 해설 보기</button>':'')+feedback(x,s)+'<div class="practice-actions"><button type="button" class="ghost-btn practice-flag" aria-pressed="'+!!s.flag+'">'+(s.flag?"✓ 질문할 문제로 표시됨":"선생님께 질문할 문제")+'</button>'+(s.done?'<button type="button" class="ghost-btn practice-retry">이 문제 다시 풀기</button>':'')+'</div><p class="muted practice-error" aria-live="polite"></p></article>';
  }
  function render(){stats();const visible=all.filter(x=>(filter==="all"||filter===x.q[0])&&(mode==="all"||mode==="unanswered"&&!store[x.id]?.done||mode==="wrong"&&store[x.id]?.done&&!isWriting(x.q)&&!store[x.id]?.ok||mode==="flag"&&store[x.id]?.flag||mode==="writing"&&isWriting(x.q)));el("practiceQuestions").innerHTML=visible.length?visible.map(card).join(""):'<article class="card">해당하는 문제가 없어요.</article>';}
  el("practiceRange").onchange=e=>{filter=e.target.value;render()};
  el("practiceMode").onchange=e=>{mode=e.target.value;render()};
  el("practiceQuestions").addEventListener("click",e=>{
    const btn=e.target.closest("button"),c=btn?.closest("[data-practice-id]");if(!c)return;
    const x=all.find(y=>y.id===c.dataset.practiceId),s=store[x.id]||{};
    if(btn.hasAttribute("data-option")&&!s.done){c.querySelectorAll("[data-option]").forEach(b=>b.classList.toggle("chosen",b===btn));c.dataset.selected=btn.dataset.option;return;}
    if(btn.classList.contains("practice-submit")&&!s.done){
      const writing=isWriting(x.q),v=writing?c.querySelector("textarea").value.trim():c.dataset.selected;
      if(v===undefined||v===""){c.querySelector(".practice-error").textContent="먼저 답을 입력하거나 선택하세요.";return;}
      store[x.id]={...s,done:true,value:writing?v:Number(v),ok:writing?null:x.opts[Number(v)].correct};save();c.outerHTML=card(x);stats();return;
    }
    if(btn.classList.contains("practice-flag")){store[x.id]={...s,flag:!s.flag};save();btn.textContent=store[x.id].flag?"✓ 질문할 문제로 표시됨":"선생님께 질문할 문제";btn.setAttribute("aria-pressed",String(!!store[x.id].flag));stats();return;}
    if(btn.classList.contains("practice-retry")){store[x.id]={flag:!!s.flag};save();c.outerHTML=card(x);stats();}
  });
  el("practiceReset").onclick=()=>{if(confirm("실전 탭 답안과 질문 표시만 초기화할까요? 기존 학습 답안은 유지됩니다.")){store={};save();render();}};
  el("practiceReport").onclick=async()=>{const rows=all.filter(x=>store[x.id]?.flag).map(x=>"Q"+(x.i+1)+" | "+x.q[0]+" | "+x.q[1]+" | "+x.q[2]);const report=document.title+"\n"+(rows.length?rows.join("\n"):"질문 표시 없음");try{await navigator.clipboard.writeText(report);el("practiceMessage").textContent="질문 목록을 복사했어요."}catch(e){el("practiceMessage").textContent=report;el("practiceMessage").style.whiteSpace="pre-wrap"}};
  render();
})();