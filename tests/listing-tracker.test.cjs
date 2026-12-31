"use strict";
const assert=require("node:assert/strict");
const C=require("../listing-tracker-core.js");
let i=0;
const times=["2026-12-01T01:00:00Z","2026-12-02T01:00:00Z","2026-12-03T01:00:00Z","2026-12-04T01:00:00Z","2026-12-05T01:00:00Z","2026-12-06T01:00:00Z","2026-12-07T01:00:00Z","2026-12-08T01:00:00Z","2026-12-09T01:00:00Z","2026-12-10T01:00:00Z"];
const row=(id,groupId,askManwon=75000,extra={})=>({id,groupId,dong:"104",floor:"15층",plan:"33평 84B",exclusiveM2:84.95,direction:"남향",askManwon,...extra});
const snap=(listings,extra={})=>({schema:1,source:"KB부동산",observedAt:times[i++],scopes:[{complexId:"hanwha",trade:"sale",complete:true,expectedCount:listings.length,listings,...extra}]});
const scope=s=>s.scopes["hanwha:sale"];
let state=C.apply(C.empty(),snap([row("a","unit1"),row("b","unit1"),row("c","unit2")]));
assert.equal(scope(state).records.length,2);assert.equal(scope(state).records[0].adCount,2);assert.equal(scope(state).events.length,0);
state=C.apply(state,snap([row("b","unit1"),row("c","unit2")])); // One duplicate ad disappears.
assert.equal(scope(state).events.length,0);assert.equal(scope(state).points.length,1);
state=C.apply(state,snap([row("new","unit1",74000),row("c","unit2"),row("d","unit3",77000)]));
assert.deepEqual(scope(state).events.map(e=>e.kind).sort(),["added","priceDown"]);
assert.equal(scope(state).records.length,3);assert.equal(scope(state).points.at(-1).count,3);
state=C.apply(state,snap([row("new","unit1",74000),row("d","unit3",77000)]));
assert.equal(scope(state).events.at(-1).kind,"removed");assert.equal(scope(state).events.at(-1).before[0].dong,"104동");
assert.equal(scope(state).events.at(-1).before[0].prices[0].askManwon,75000);
const saved=JSON.stringify(state);
assert.throws(()=>C.apply(state,snap([],{})),/confirmedEmpty/);
assert.throws(()=>C.apply(state,snap([row("d","unit3")],{complete:false})),/전체 매물 수/);
assert.equal(JSON.stringify(state),saved);
state=C.apply(state,snap([row("u1",null,76000),row("u2",null,76000)])); // Same floor/price, unverified: don't merge.
assert.equal(scope(state).records.length,2);assert.ok(scope(state).records.every(r=>r.identity==="ad"));
state=C.apply(state,snap([row("u1","verified",76000),row("u2","verified",76000)])); // Provider confirms grouped.
assert.equal(scope(state).records.length,1);assert.equal(scope(state).events.at(-1).kind,"regrouped");
const rent={schema:1,source:"KB부동산",observedAt:times[i++],scopes:[{complexId:"hanwha",trade:"rent",complete:true,expectedCount:1,listings:[row("rent","unit1",10000,{monthlyManwon:150})]}]};
state=C.apply(state,rent);assert.equal(state.scopes["hanwha:rent"].records[0].prices[0].monthlyManwon,150);assert.equal(scope(state).records.length,1);
assert.throws(()=>C.apply(state,rent),/기존 기록보다/);
assert.throws(()=>C.apply(state,{...rent,source:"네이버부동산"}),/출처가 다른/);
state=C.apply(state,snap([],{confirmedEmpty:true}));
assert.equal(scope(state).records.length,0);
assert.equal(scope(state).events.at(-1).kind,"removed");
assert.equal(state.scopes["hanwha:rent"].records.length,1);
console.log("PASS: baseline, grouped IDs, duplicate removal, price change, addition, disappearance, incomplete/zero safety, conservative ID matching, regrouping, rent, stale timestamp, isolated scopes, verified zero.");
