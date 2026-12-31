/* Shared change detection for authorized complete listing snapshots. */
(function(root, factory) {
  const core = factory();
  if (typeof module === "object" && module.exports) module.exports = core;
  else root.ListingTrackerCore = core;
})(typeof globalThis !== "undefined" ? globalThis : this, function() {
  "use strict";
  const complexes = {
    hanwha: {name:"가음한화꿈에그린", kb:"30357"},
    prugio: {name:"창원센텀푸르지오", kb:"39031"},
    thesharp1: {name:"더샵 센트럴파크 1단지", kb:"29998"},
    thesharp2: {name:"더샵 센트럴파크 2단지", kb:"29999"},
    thesharp3: {name:"더샵 센트럴파크 3단지", kb:"30000"}
  };
  const trades = {sale:"매매", jeonse:"전세", rent:"월세"};
  const kinds = {added:"신규", removed:"게시 미확인", priceUp:"호가 상승", priceDown:"호가 하락", priceChanged:"호가 변경", details:"정보 변경", regrouped:"중복 분류 정정"};
  const sources = ["KB부동산","네이버부동산","직접 확인","승인된 매물정보"];
  const empty = () => ({schema:1, source:null, scopes:{}});
  const fail = msg => {throw new Error(msg);};
  const obj = o => o !== null && typeof o === "object" && !Array.isArray(o);
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  function txt(value, name, max=100, required=false) {
    if (value == null || value === "") {
      if (required) fail(name+" 누락");
      return null;
    }
    if (typeof value !== "string" && typeof value !== "number") fail(name+" 형식 오류");
    const s = String(value).trim().replace(/\s+/g," ");
    if (!s && required) fail(name+" 누락");
    if (s.length > max || /[\x00-\x1f]/.test(s)) fail(name+" 형식 오류");
    return s || null;
  }
  function ident(value, name, required=false) {
    const s = txt(value,name,120,required);
    if (s && !/^[\p{L}\p{N}._:-]+$/u.test(s)) fail(name+" 식별자 형식 오류");
    return s;
  }
  function money(v,name,min=1) {
    if (!Number.isSafeInteger(v) || v < min || v > 100000000) fail(name+"는 만원 단위 정수여야 합니다.");
    return v;
  }
  function area(v,name) {
    if(v == null || v === "") return null;
    if(typeof v !== "number" || !Number.isFinite(v) || v<=0 || v>1000) fail(name+" 면적 오류");
    return Math.round(v*100)/100;
  }
  function timestamp(v) {
    if(typeof v !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(v) || !Number.isFinite(Date.parse(v))) fail("observedAt은 시간대가 명시된 ISO 날짜·시간이어야 합니다.");
    if(Date.parse(v)>Date.now()+300000) fail("미래 관측 시각");
    return new Date(v).toISOString();
  }
  function normalizeRow(raw,trade) {
    if(!obj(raw)) fail("매물 행 형식 오류");
    const dong=txt(raw.dong,"동",20);
    const floor=txt(raw.floor,"층",30);
    const plan=txt(raw.plan,"평형/타입",50);
    const exclusiveM2=area(raw.exclusiveM2,"전용");
    const supplyM2=area(raw.supplyM2,"공급");
    if (!plan && exclusiveM2 == null && supplyM2 == null) fail("평형 또는 면적이 필요합니다.");
    return {id:ident(raw.id,"매물 ID",true), groupId:ident(raw.groupId,"확인된 중복 그룹 ID"), dong: dong ? dong.replace(/^(\d+)\s*동?$/,"$1동") : null, floor, plan, exclusiveM2, supplyM2, direction:txt(raw.direction,"방향",30),
      askManwon:money(raw.askManwon,"호가",trade==="rent"?0:1),
      monthlyManwon:trade==="rent"?money(raw.monthlyManwon,"월세",1):null};
  }
  const detailKeys=["dong","floor","plan","exclusiveM2","supplyM2","direction"];
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function groupRows(rows,trade) {
    const grouped = new Map();
    for(const row of rows){
      const key=row.groupId?"g:"+row.groupId:"a:"+row.id;
      if(!grouped.has(key)) grouped.set(key,[]);
      grouped.get(key).push(row);
    }
    return Array.from(grouped,([key,ads])=>{
      ads.sort((a,b)=>a.id.localeCompare(b.id));
      // A common verified provider group ID means one dwelling. Never infer from price or floor alone.
      const facts={};
      for(const f of detailKeys) {
        const distinct=[...new Set(ads.map(a=>a[f]).filter(v=>v!=null))];
        facts[f]=distinct.length===1?distinct[0]:distinct.length>1?null:null;
      }
      const prices=Array.from(new Map(ads.map(a=>[a.askManwon+":"+a.monthlyManwon,{askManwon:a.askManwon,monthlyManwon:a.monthlyManwon}])).values())
        .sort((a,b)=>a.askManwon-b.askManwon||(a.monthlyManwon||0)-(b.monthlyManwon||0));
      return {key,ids:ads.map(a=>a.id),groupId:ads[0].groupId,adCount:ads.length,
        identity:ads[0].groupId?"group":"ad",...facts, prices};
    }).sort((a,b)=>a.key.localeCompare(b.key));
  }
  function normalizeSnapshot(raw) {
    if(!obj(raw) || raw.schema!==1 || !sources.includes(raw.source) || !Array.isArray(raw.scopes) || !raw.scopes.length || raw.scopes.length>15) fail("스냅샷 형식/출처/범위 오류");
    const at=timestamp(raw.observedAt), seen=new Set();
    const scopes=raw.scopes.map(s=>{
      if(!obj(s) || !own(complexes,s.complexId) || !own(trades,s.trade)) fail("추적 단지 또는 거래유형 오류");
      const key=s.complexId+":"+s.trade;
      if(seen.has(key)) fail("같은 단지·거래 유형이 중복됩니다: "+key);
      seen.add(key);
      if(s.complete!==true || !Array.isArray(s.listings) || s.listings.length>10000 || !Number.isSafeInteger(s.expectedCount) || s.expectedCount!==s.listings.length) fail(key+": 전체 매물 수·페이지 검증 불일치 (저장 안 함)");
      if(s.expectedCount===0 && s.confirmedEmpty!==true) fail(key+": 0건은 confirmedEmpty 확인 필요");
      const ids=new Map();
      for(const r of s.listings){
        const row=normalizeRow(r,s.trade);
        if(ids.has(row.id) && !eq(ids.get(row.id),row)) fail(key+": 같은 매물 ID에 상충하는 정보");
        ids.set(row.id,row);
      }
      return {key, complexId:s.complexId,trade:s.trade,rawCount:s.listings.length,records:groupRows([...ids.values()],s.trade)};
    });
    return {schema:1,source:raw.source,at,scopes};
  }
  // Match only proven keys or overlapping ad IDs. A changed floor or price never creates a new ID by itself.
  function components(before,after) {
    const nodes=[...before.map(x=>({side:0,x})),...after.map(x=>({side:1,x}))];
    const parents=nodes.map((_,i)=>i), find=i=>parents[i]===i?i:(parents[i]=find(parents[i]));
    const refs=new Map();
    nodes.forEach(({x},i)=>{
      const keys=[...x.ids.map(id=>"a:"+id), ...(x.groupId?["g:"+x.groupId]:[])];
      for(const k of keys){if(refs.has(k)){const a=find(i),b=find(refs.get(k)); if(a!==b)parents[a]=b;}else refs.set(k,i);}
    });
    const groups=new Map();
    nodes.forEach(({side,x},i)=>{
      const k=find(i); if(!groups.has(k))groups.set(k,{before:[],after:[]});
      groups.get(k)[side===0?"before":"after"].push(x);
    });
    return [...groups.values()];
  }
  function eventsFor(before,after,at) {
    const events=[];
    for(const c of components(before,after)){
      let kind;
      if(!c.before.length)kind="added";
      else if(!c.after.length)kind="removed";
      else if(c.before.length!==1||c.after.length!==1)kind="regrouped";
      else {
        const p=c.before[0],n=c.after[0];
        if(!eq(p.prices,n.prices)){
          const a=p.prices[0], b=n.prices[0];
          if(a.askManwon!==b.askManwon && (a.monthlyManwon==null || a.monthlyManwon===b.monthlyManwon))kind=b.askManwon>a.askManwon?"priceUp":"priceDown";
          else if(a.askManwon===b.askManwon && a.monthlyManwon!==b.monthlyManwon)kind=b.monthlyManwon>a.monthlyManwon?"priceUp":"priceDown";
          else kind="priceChanged";
        }else if(detailKeys.some(k=>p[k]!==n[k]))kind="details";
      }
      // A duplicate ad count/ID churn is not a new/removal event.
      if(kind) events.push({at,kind,before:c.before,after:c.after});
    }
    return events;
  }
  function apply(state,raw){
    const incoming=normalizeSnapshot(raw);
    if(!obj(state)||state.schema!==1||!obj(state.scopes))fail("기존 추적 데이터 형식 오류");
    if(state.source && incoming.source!==state.source)fail("출처가 다른 자료는 별도 기준선으로 관리해야 합니다.");
    const next=JSON.parse(JSON.stringify(state));
    next.source=incoming.source;
    for(const s of incoming.scopes){
      const prev=next.scopes[s.key];
      if(prev && incoming.at<=prev.checkedAt)fail(s.key+": 기존 기록보다 늦은 관측 시각만 허용합니다.");
      const changes=prev?eventsFor(prev.records,s.records,incoming.at):[];
      const points=prev?[...prev.points]:[];
      if(!prev||prev.records.length!==s.records.length)points.push({at:incoming.at,count:s.records.length});
      next.scopes[s.key]={complexId:s.complexId,trade:s.trade,checkedAt:incoming.at,baselineAt:prev?.baselineAt||incoming.at,rawCount:s.rawCount,records:s.records,points,events:[...(prev?.events||[]),...changes]};
    }
    return next;
  }
  return {complexes,trades,kinds,sources,empty,normalizeSnapshot,apply};
});
