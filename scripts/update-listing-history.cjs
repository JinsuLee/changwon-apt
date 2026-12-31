"use strict";
// Only consumes a feed explicitly authorized for redistribution to this public website.
// No direct website scraping; no authentication bypass or internal endpoints.
const fs=require("node:fs");
const path=require("node:path");
const C=require("../listing-tracker-core.js");
const file=path.join(__dirname,"../data/listing-history.json");
async function main(){
  const feed=process.env.APPROVED_LISTINGS_FEED_URL;
  let snapshot;
  if(process.argv[2]){
    // Operator-supplied permitted JSON snapshot, useful when a provider supplies files instead of an API.
    snapshot=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
  }else{
    if(!feed){console.log("No approved listing feed configured. No data changed.");return;}
    const u=new URL(feed);
    if(u.protocol!=="https:"||u.username||u.password)throw new Error("Feed URL must use HTTPS.");
    const token=process.env.APPROVED_LISTINGS_FEED_TOKEN;
    const res=await fetch(u,{redirect:"error",headers:{Accept:"application/json",...(token?{Authorization:"Bearer "+token}:{})},signal:AbortSignal.timeout(30000)});
    if(!res.ok)throw new Error("Feed HTTP "+res.status);
    if(!res.headers.get("content-type")?.toLowerCase().includes("json"))throw new Error("Feed did not return JSON.");
    const reader=res.body.getReader(); let size=0;const chunks=[];
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>15*1024*1024){await reader.cancel();throw new Error("Feed exceeds 15 MB.");}chunks.push(Buffer.from(value));}
    snapshot=JSON.parse(Buffer.concat(chunks).toString("utf8"));
  }
  const prev=JSON.parse(fs.readFileSync(file,"utf8"));
  // An incomplete scope is a hard failure, never a synthetic 0 or withdrawal.
  const norm=C.normalizeSnapshot(snapshot);
  const fresh=norm.scopes.filter(s=>!prev.scopes[s.key]||norm.at>prev.scopes[s.key].checkedAt);
  if(fresh.length===0){console.log("No newer observation. No data changed.");return;}
  if(fresh.length!==norm.scopes.length)throw new Error("Feed mixes old and new scopes. Nothing written.");
  const next=C.apply(prev,snapshot);
  const tmp=file+".tmp";fs.writeFileSync(tmp,JSON.stringify(next,null,2)+"\n");fs.renameSync(tmp,file);
  console.log("Validated listing scopes: "+fresh.length+"; recorded only changes after baseline.");
}
main().catch(()=>{console.error("Authorized feed unavailable or failed validation. Previous listing history left unchanged.");process.exitCode=1;});
