(function(){
  "use strict";
  const C=window.ListingTrackerCore, KEY="changwon-listing-tracker-local-v1";
  const $=id=>document.getElementById(id);
  const panel="page-listing-history";
  const esc=v=>String(v??"—").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const dates=new Intl.DateTimeFormat("ko-KR",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false});
  const date=t=>t?dates.format(new Date(t)):"—";
  const format=n=>n==null?"—":n===0?"0원":n>=10000?(Math.floor(n/10000)+"억"+(n%10000?" "+(n%10000).toLocaleString("ko-KR")+"만":"")):n.toLocaleString("ko-KR")+"만";
  const onePrice=p=>format(p.askManwon)+(p.monthlyManwon!=null?" / "+p.monthlyManwon.toLocaleString("ko-KR")+"만 원/월":"");
  const prices=r=>!r?.prices?.length?"—":r.prices.map(onePrice).join(" · ");
  const details=r=>[r.plan,r.exclusiveM2!=null?"전용 "+r.exclusiveM2+"㎡":null,r.supplyM2!=null?"공급 "+r.supplyM2+"㎡":null].filter(Boolean).join(" / ")||"미공개";
  const position=r=>[r.dong||"동 미공개",r.floor||"층 미공개",r.direction||"향 미공개"].join(" · ");
  let server=null,local=C.empty(),serverError="",loaded=false,mode="server",chart=null;
  const colors=["#059669","#7c3aed","#d97706","#2563eb","#64748b"];
  const colorKind={added:"bg-emerald-100 text-emerald-800",removed:"bg-slate-200 text-slate-800",priceUp:"bg-rose-100 text-rose-800",priceDown:"bg-blue-100 text-blue-800",priceChanged:"bg-amber-100 text-amber-800",details:"bg-slate-100 text-slate-700",regrouped:"bg-violet-100 text-violet-800"};
  const tableClass="w-full text-left text-xs whitespace-nowrap";
  const tableHead="bg-slate-100 text-slate-700";
  const td="px-3 py-3 border-b border-slate-100 align-top";
  const sel="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
  const btn="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-100";
  const card="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm";
  const opt=(value,label)=>'<option value="'+esc(value)+'">'+esc(label)+'</option>';
  function validState(s) {
    const known=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
    const time=t=>typeof t==="string"&&Number.isFinite(Date.parse(t));
    const n=v=>Number.isSafeInteger(v)&&v>=0;
    const rec=r=>r&&typeof r.key==="string"&&Array.isArray(r.ids)&&r.ids.every(id=>typeof id==="string")&&n(r.adCount)&&Array.isArray(r.prices)&&r.prices.length>0&&r.prices.every(p=>p&&n(p.askManwon)&&(p.monthlyManwon==null||n(p.monthlyManwon)))&&["ad","group"].includes(r.identity)&&["dong","floor","plan","direction"].every(k=>r[k]==null||typeof r[k]==="string")&&["supplyM2","exclusiveM2"].every(k=>r[k]==null||Number.isFinite(r[k]));
    return !!(s&&s.schema===1&&(s.source==null||C.sources.includes(s.source))&&s.scopes&&typeof s.scopes==="object"&&!Array.isArray(s.scopes)&&Object.entries(s.scopes).every(([key,v])=>v&&known(C.complexes,v.complexId)&&known(C.trades,v.trade)&&key===v.complexId+":"+v.trade&&time(v.checkedAt)&&time(v.baselineAt)&&Array.isArray(v.records)&&v.records.every(rec)&&Array.isArray(v.points)&&v.points.every(p=>p&&time(p.at)&&n(p.count))&&Array.isArray(v.events)&&v.events.every(e=>e&&time(e.at)&&known(C.kinds,e.kind)&&Array.isArray(e.before)&&e.before.every(rec)&&Array.isArray(e.after)&&e.after.every(rec))));
  }
  function init(){
    try {const saved=JSON.parse(localStorage.getItem(KEY)||"null");if(validState(saved))local=saved;}catch(e){/* unusable local file */ }
    $(panel).innerHTML =
      '<div class="'+card+'"><div class="flex flex-wrap items-start justify-between gap-3"><div><h2 class="text-lg font-bold text-slate-900">매물 변화 추이</h2><p class="mt-1 text-xs text-slate-600">5개 단지 · 매매 / 전세 / 월세 · 동일 세대 확인 광고 통합</p></div><div class="flex gap-2 items-center"><label class="text-xs text-slate-600">이력 저장소 <select id="lh-mode" class="'+sel+'">'+opt("server","서버 이력")+opt("local","내 기기 관측 이력")+'</select></label><button type="button" id="lh-refresh" class="'+btn+'">새로고침</button></div></div>'+
      '<p class="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700" id="lh-status" role="status"></p>'+
      '<div class="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2" id="lh-summary"></div>'+
      '<p class="mt-3 text-[11px] leading-relaxed text-slate-500">매물 ID 또는 확인된 동일 세대 그룹 ID로만 통합합니다. 정확한 세대 식별 정보가 없는 광고는 따로 표시하며 실제 매물 수가 더 적을 수 있습니다. 게시 미확인은 계약 완료를 의미하지 않습니다.</p></div>'+
      '<div class="'+card+'"><div class="flex flex-wrap items-end justify-between gap-2"><h3 class="text-base font-bold text-slate-900">매물 수 추이</h3><label class="text-xs font-semibold text-slate-700">거래 유형 <select id="lh-chart-trade" class="'+sel+'">'+Object.entries(C.trades).map(([k,v])=>opt(k,v)).join("")+'</select></label></div><p id="lh-chart-empty" class="py-8 text-center text-sm text-slate-500"></p><div id="lh-chart-box" class="relative h-72 hidden"><canvas id="lh-chart" aria-label="단지별 매물 수 변화"></canvas></div></div>'+
      '<div class="'+card+'"><div class="flex flex-wrap items-end justify-between gap-2"><h3 class="text-base font-bold text-slate-900">변경 이력 <span class="ml-1 text-xs font-normal text-slate-500" id="lh-event-count"></span></h3><button type="button" id="lh-csv" class="'+btn+'">CSV 내보내기</button></div><div class="mt-3 flex flex-wrap gap-2">'+
      '<label class="text-xs font-semibold text-slate-600">단지 <select id="lh-complex" class="'+sel+'">'+opt("all","전체 단지")+Object.entries(C.complexes).map(([k,v])=>opt(k,v.name)).join("")+'</select></label>'+
      '<label class="text-xs font-semibold text-slate-600">거래 <select id="lh-trade" class="'+sel+'">'+opt("all","전체")+Object.entries(C.trades).map(([k,v])=>opt(k,v)).join("")+'</select></label>'+
      '<label class="text-xs font-semibold text-slate-600">변화 <select id="lh-kind" class="'+sel+'">'+opt("all","전체")+Object.entries(C.kinds).map(([k,v])=>opt(k,v)).join("")+'</select></label></div><div class="mt-3 overflow-x-auto" id="lh-events"></div><button type="button" id="lh-more" class="hidden mt-3 '+btn+'">이력 더 보기</button></div>'+
      '<details class="'+card+'" open><summary class="cursor-pointer text-base font-bold text-slate-900">현재 매물</summary><p class="mt-2 text-xs text-slate-600">위 단지·거래 필터가 함께 적용됩니다. 대표 호가는 최저 광고가이며, 여러 호가가 확인되면 모두 표시합니다.</p><div class="mt-3 overflow-x-auto" id="lh-current"></div></details>'+
      '<details class="'+card+'"><summary class="cursor-pointer text-sm font-bold text-slate-900">직접 확인한 매물 가져오기 (내 기기 전용)</summary><p class="my-2 text-xs text-slate-600 leading-relaxed">사용 권한이 있는 전체 매물 스냅샷(JSON)만 사용하세요. 자동 수집기가 아닙니다. 단지·거래유형별 모든 페이지를 확인한 입력만 허용되며, 최초 입력은 비교 기준점입니다. 서버 이력과 별도로 브라우저에 저장됩니다. 브라우저 삭제나 다른 기기에서는 자동 동기화되지 않습니다.</p><div class="flex flex-wrap gap-2 items-center"><button type="button" id="lh-template" class="'+btn+'">입력 양식(JSON)</button><label class="text-xs font-semibold text-slate-700">확인된 스냅샷 <input type="file" id="lh-file" accept=".json,application/json" class="block mt-1 max-w-full text-xs"/></label><button type="button" id="lh-local-export" class="'+btn+'">내 기기 이력 백업</button><label class="text-xs font-semibold text-slate-700">이력 복원 <input type="file" id="lh-restore" accept=".json,application/json" class="block mt-1 max-w-full text-xs"/></label></div><p role="status" id="lh-import-status" class="mt-3 text-xs font-semibold text-slate-700"></p></details>';
    $("lh-mode").value=mode;
    $("lh-mode").onchange=e=>{mode=e.target.value;limit=40;render();};
    $("lh-refresh").onclick=()=>refresh();
    $("lh-chart-trade").onchange=renderChart;
    ["lh-complex","lh-trade","lh-kind"].forEach(id=>$(id).onchange=()=>{limit=40;renderTables();});
    $("lh-more").onclick=()=>{limit+=40;renderTables();};
    $("lh-csv").onclick=exportCsv;
    $("lh-template").onclick=()=>{
      const template={schema:1,source:"직접 확인",observedAt:new Date().toISOString(),scopes:[{complexId:"hanwha",trade:"sale",complete:false,expectedCount:0,confirmedEmpty:false,listings:[]}]};
      download("listing-snapshot-template.json",JSON.stringify(template,null,2),"application/json");
    };
    $("lh-file").onchange=e=>importFile(e,false);
    $("lh-restore").onchange=e=>importFile(e,true);
    $("lh-local-export").onclick=()=>download("listing-history-local.json",JSON.stringify(local,null,2),"application/json");
  }
  function state(){return mode==="local"?local:server||C.empty();}
  function lastChecked(s){return Object.values(s.scopes).map(x=>x.checkedAt).sort().at(-1);}
  function byScope(s,complex,trade){return s.scopes[complex+":"+trade];}
  function render(){
    const s=state(),checked=lastChecked(s);
    let status=mode==="server"?(serverError?"서버 이력을 읽지 못했습니다: "+serverError:checked?"서버 이력 · "+s.source+" · 마지막 확인 "+date(checked)+" (KST)":"자동 수집 미연결 · 승인된 매물 데이터 연동 대기. 현재 매물 수는 미확인입니다."):(checked?"직접 기록 · "+s.source+" · 마지막 확인 "+date(checked)+" (KST)":"내 기기 관측 기록 없음 · 직접 확인 자료를 가져올 수 있습니다.");
    $("lh-status").textContent=status;
    $("lh-summary").innerHTML=Object.entries(C.complexes).map(([key,c],i)=>{
      let groups=Object.keys(C.trades).map(k=>byScope(s,key,k));
      return '<div class="rounded-xl border border-slate-200 p-3 min-w-0"><div class="flex gap-1 items-start"><span style="background:'+colors[i]+'" class="mt-1.5 inline-block shrink-0 w-2 h-2 rounded-full"></span><h4 class="text-xs font-bold text-slate-900">'+esc(c.name)+'</h4></div><div class="mt-2 space-y-1">'+Object.entries(C.trades).map(([k,v],j)=>{
        const scope=groups[j];
        return '<div class="flex justify-between gap-1 text-xs"><span class="text-slate-600">'+esc(v)+'</span><b class="text-slate-900">'+(scope?scope.records.length+"건":"미확인")+'</b></div>';
      }).join("")+'</div><a class="mt-3 inline-block text-[11px] text-blue-700 underline" target="_blank" rel="noopener noreferrer" href="https://kbland.kr/se/c/'+c.kb+'">KB 원문 확인</a></div>';
    }).join("");
    renderChart();renderTables();
  }
  function renderChart(){
    const s=state(), trade=$("lh-chart-trade").value;
    const entries=Object.entries(C.complexes).map(([key,c],i)=>({c,i,scope:byScope(s,key,trade)})).filter(x=>x.scope&&x.scope.points.length);
    const times=[...new Set(entries.flatMap(x=>x.scope.points.map(p=>p.at).concat(x.scope.checkedAt)))].sort();
    if(chart){chart.destroy();chart=null;}
    $("lh-chart-empty").classList.toggle("hidden",!!times.length&&!!window.Chart);
    $("lh-chart-box").classList.toggle("hidden",!times.length||!window.Chart);
    $("lh-chart-empty").textContent=times.length?"차트 라이브러리를 불러오지 못했습니다. 표를 확인하세요.":"확인된 기준선이 쌓이면 매물 수 변화가 표시됩니다.";
    if(!times.length||!window.Chart)return;
    chart=new window.Chart($("lh-chart"),{type:"line",data:{labels:times.map(date),datasets:entries.map(({c,i,scope})=>{
      return {label:c.name,data:times.map(t=>t>scope.checkedAt?null:scope.points.filter(p=>p.at<=t).at(-1)?.count??null),borderColor:colors[i],backgroundColor:colors[i],stepped:"after",pointRadius:3,tension:0,spanGaps:false};
    })},options:{responsive:true,maintainAspectRatio:false,scales:{y:{beginAtZero:true,ticks:{precision:0}},x:{ticks:{maxTicksLimit:6}}},plugins:{legend:{position:"bottom"}}}});
  }
  let limit=40;
  function filteredScopes(){
    const all=Object.values(state().scopes),cx=$("lh-complex").value,trade=$("lh-trade").value;
    return all.filter(x=>(cx==="all"||cx===x.complexId)&&(trade==="all"||trade===x.trade));
  }
  function selectedEvents(){
    const type=$("lh-kind").value;
    return filteredScopes().flatMap(s=>s.events.map(e=>({...e,complexId:s.complexId,trade:s.trade}))).filter(e=>type==="all"||e.kind===type).sort((a,b)=>b.at.localeCompare(a.at));
  }
  const cell=v=>'<td class="'+td+'">'+v+'</td>';
  function table(headers,rows,empty){return rows.length?'<table class="'+tableClass+'"><thead class="'+tableHead+'"><tr>'+headers.map(h=>'<th scope="col" class="px-3 py-2">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table>':'<p class="py-6 text-center text-sm text-slate-500">'+esc(empty)+'</p>';}
  function renderTables(){
    const events=selectedEvents();
    $("lh-event-count").textContent=events.length+"건";
    $("lh-events").innerHTML=table(["확인 일시(KST)","변경","단지·거래","평형·동·층·향","이전 호가","현재 호가"],events.slice(0,limit).map(e=>{
      const rs=e.after.length?e.after:e.before;
      return "<tr>"+cell(esc(date(e.at)))+cell('<span class="rounded-md px-2 py-1 font-bold '+colorKind[e.kind]+'">'+esc(C.kinds[e.kind])+'</span>')+cell(esc(C.complexes[e.complexId].name)+'<br><span class="text-slate-500">'+esc(C.trades[e.trade])+'</span>')+cell(rs.map(r=>esc(details(r))+'<br><span class="text-slate-500">'+esc(position(r))+'</span>').join("<br>"))+cell(esc(e.before.map(prices).join(" | ")||"—"))+cell(esc(e.after.map(prices).join(" | ")||"—"))+"</tr>";
    }),"기록된 변화가 없습니다. 첫 관측은 신규 매물이 아닌 비교 기준점입니다.");
    $("lh-more").classList.toggle("hidden",events.length<=limit);
    const scopes=filteredScopes();
    const rows=scopes.flatMap(s=>s.records.map(r=>({r,s})));
    $("lh-current").innerHTML=table(["단지·거래","평형","동·층·향","광고 호가","동일 세대","확인 광고 수"],rows.map(({r,s})=>"<tr>"+cell(esc(C.complexes[s.complexId].name)+"<br>"+esc(C.trades[s.trade]))+cell(esc(details(r)))+cell(esc(position(r)))+cell('<span class="font-bold">'+esc(prices(r))+'</span>')+cell(r.identity==="group"?"그룹 확인":"그룹 미확인")+cell(esc(r.adCount)+"건")+"</tr>"),scopes.length?"선택 범위에서 확인된 매물 0건":"선택 범위 기준선 없음 (미확인)");
  }
  async function refresh(){
    if(mode==="local"){render();return;}
    $("lh-refresh").disabled=true;$("lh-status").textContent="서버 기록 확인 중…";
    try {
      const res=await fetch("./data/listing-history.json",{cache:"no-store"});
      if(!res.ok)throw new Error("HTTP "+res.status);
      const next=await res.json();
      if(!validState(next))throw new Error("데이터 형식 불일치");
      server=next;serverError="";
    }catch(e){serverError=e.message;}
    finally{$("lh-refresh").disabled=false;render();}
  }
  function download(name,body,type){
    const url=URL.createObjectURL(new Blob([body],{type}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function exportCsv(){
    const safe=v=>'"'+String(v??"").replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';
    const rows=[["확인 시각(KST)","단지","거래","변화","동·층·향","평형","이전 호가","현재 호가"]];
    for(const e of selectedEvents()){
      const rs=e.after.length?e.after:e.before;
      rows.push([date(e.at),C.complexes[e.complexId].name,C.trades[e.trade],C.kinds[e.kind],rs.map(position).join(" | "),rs.map(details).join(" | "),e.before.map(prices).join(" | "),e.after.map(prices).join(" | ")]);
    }
    download("listing-change-history.csv","\uFEFF"+rows.map(r=>r.map(safe).join(",")).join("\r\n"),"text/csv;charset=utf-8");
  }
  async function importFile(e,restore){
    const f=e.target.files[0];e.target.value="";if(!f)return;
    try{
      if(f.size>10*1024*1024)throw new Error("파일 10MB 초과");
      const data=JSON.parse(await f.text());
      let next;
      if(restore){
        // Restore is explicit and restricted to the app's own saved format.
        if(!validState(data))throw new Error("이력 파일 형식 불일치");
        if(Object.keys(local.scopes).length&&!confirm("기존 내 기기 이력을 이 백업 파일로 교체할까요?"))return;
        next=data;
      }else next=C.apply(local,data);
      // Fail closed on quota errors: don't report a save if local storage failed.
      localStorage.setItem(KEY,JSON.stringify(next));local=next;mode="local";$("lh-mode").value=mode;limit=40;
      $("lh-import-status").textContent="내 기기 이력 저장 완료. 동일한 범위의 다음 관측과 비교합니다.";
      render();
    }catch(err){$("lh-import-status").textContent="저장하지 않았습니다: "+err.message;}
  }
  window.ListingTrackerUI={open(){if(!loaded){loaded=true;init();refresh();}else render();}};
})();
