const {registerHooks}=require('node:module');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=process.cwd();
const ts=require(root+'/node_modules/typescript');
const ensureTs=p=>fs.existsSync(p+'.ts')?p+'.ts':p;
registerHooks({
 resolve(specifier,context,next) {
  if(specifier.startsWith('@/')) return next(ensureTs(path.join(root,'src',specifier.slice(2))),context);
  if(specifier.startsWith('.') && context.parentURL?.startsWith('file://'+root+'/src/')) {
    const resolved=new URL(specifier,context.parentURL).pathname;
    if(fs.existsSync(resolved+'.ts')) return next(resolved+'.ts',context);
  }
  return next(specifier,context);
 },
 load(url,context,next) {
  if(url.startsWith('file://'+root+'/src/')&&url.endsWith('.ts')) {
   return {format:'commonjs',shortCircuit:true,source:ts.transpileModule(fs.readFileSync(new URL(url),'utf8'),{compilerOptions:{esModuleInterop:true,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText};
  }
  return next(url,context);
 }
});

process.env.FUNNEL_ENABLED = "false";
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://turnstile-qa.invalid";
process.env.METROPARC_BUILDING_ID = "86be9efb-5aa2-466e-b502-9a1234858971";
process.env.METROPARC_FORM_LIMIT_MODE = "observe";
const {POST}=require(root+'/src/app/api/lead/route.ts');
const {readContactPreferences}=require(root+'/src/lib/contact-preferences.ts');
const form={firstName:"Local",lastName:"Fixture",email:"turnstile@example.test",phone:"3055550123",formType:"general_inquiry",turnstileToken:"valid-token"};
let behavior, calls, saved, funnelPayload;
global.fetch=async(url,init)=>{
 const parsed=new URL(url);
 calls.push(parsed.pathname);
 if(parsed.hostname==="api.funnelleasing.com"){
  assert.equal(parsed.pathname,"/api/v2/clients");
  funnelPayload=JSON.parse(init.body).client;
  return Response.json({data:{client:{id:12345}}});
 }
 if(parsed.hostname==="challenges.cloudflare.com"){
  assert.equal(JSON.parse(init.body).secret,process.env.TURNSTILE_SECRET_KEY);
  if(behavior==="outage") throw Error("offline");
  if(behavior==="http-error") return new Response("error",{status:500});
  if(behavior==="malformed") return Response.json({});
  return Response.json({
   success:behavior!=="rejected"&&behavior!=="spent",
   hostname:behavior==="wrong-host"?"attacker.example":"metroparchialeah.com",
   action:behavior==="wrong-action"?"other":"general_inquiry",
   "error-codes":behavior==="spent"?["timeout-or-duplicate"]:[],
  });
 }
 if(parsed.pathname.endsWith("/capture-lead")){
  saved=JSON.parse(init.body);
  assert.equal(saved.turnstileToken,undefined);
  assert.equal(saved.secret,undefined);
  return Response.json({activity_id:"stub",lead_id:"lead",customer_id:"customer"});
 }
 if(parsed.pathname.endsWith("/get-listings"))return Response.json({buildings:[{id:process.env.METROPARC_BUILDING_ID,units:[{id:"2a89f800-1f95-4ad9-a856-a51e774f8570"}]}]});
 throw Error("Unexpected outbound call");
};
async function check(name,body,status,mode="valid",secret="test-private-key",enabled="true"){
 process.env.TURNSTILE_ENABLED=enabled;
 process.env.TURNSTILE_SECRET_KEY=secret;
 behavior=mode;calls=[];saved=undefined;funnelPayload=undefined;
 const response=await POST(new Request("http://localhost/api/lead",{method:"POST",body:JSON.stringify(body)}));
 assert.equal(response.status,status,name);
 assert.match(response.headers.get("x-request-id"),/^[0-9a-f-]{36}$/);
 if(status!==201){
  assert.equal(saved,undefined,name);
  assert.ok(calls.every(p=>p==="/turnstile/v0/siteverify"),name);
 }
 console.log("PASS",name);
}
(async()=>{
 const controls=new FormData();
 controls.set("bedrooms","");controls.set("priceRange","");
 assert.deepEqual(readContactPreferences(controls),{bedrooms:undefined,budgetMin:undefined,budgetMax:undefined});
 controls.set("bedrooms","0");controls.set("priceRange","2500-3000");
 assert.deepEqual(readContactPreferences(controls),{bedrooms:0,budgetMin:2500,budgetMax:3000});
 controls.set("bedrooms","");controls.set("priceRange","");
 const visibleAny=readContactPreferences(controls);
 assert.deepEqual(JSON.parse(JSON.stringify(visibleAny)),{});
 console.log("PASS visible Any preferences stay blank after selecting and clearing");
 await check("missing token blocks all writes",{...form,turnstileToken:undefined},403);
 assert.equal(calls.length,0);
 await check("forged token",form,403,"rejected");
 await check("expired or spent token",form,403,"spent");
 await check("wrong hostname",form,403,"wrong-host");
 await check("wrong action",form,403,"wrong-action");
 await check("service outage",form,503,"outage");
 await check("HTTP failure",form,503,"http-error");
 await check("malformed verifier response",form,503,"malformed");
 await check("missing secret",form,503,"valid","");
 assert.equal(calls.length,0);
 await check("invalid token type",{...form,turnstileToken:{}},400);
 assert.equal(calls.length,0);
 await check("oversized token",{...form,turnstileToken:"x".repeat(2049)},400);
 await check("bad phone blocks before verifier",{...form,phone:"8511888566"},400);
 assert.equal(calls.length,0);
 await check("valid verified inquiry",form,201);
 assert.deepEqual(calls,["/turnstile/v0/siteverify","/functions/v1/capture-lead"]);
 await check("gate disabled preserves existing rollout",{...form,turnstileToken:undefined},201,"valid","", "false");
 assert.deepEqual(calls,["/functions/v1/capture-lead"]);
 await check("unit inquiry keeps existing behavior",{...form,formType:"contact",unitId:"2a89f800-1f95-4ad9-a856-a51e774f8570",turnstileToken:undefined},201);
 assert.ok(!calls.includes("/turnstile/v0/siteverify"));
 process.env.FUNNEL_ENABLED="true";
 await check("unselected preferences omitted from both CRM writes",{...form,...visibleAny},201);
 for(const field of ["layout","price_floor","price_ceiling"]) assert.ok(!Object.hasOwn(funnelPayload,field));
 for(const field of ["bedrooms","budget_min","budget_max"]) assert.ok(!Object.hasOwn(saved,field));
 assert.equal(saved.funnel_client_id,12345);
 await check("explicit Studio and budget preserved",{...form,bedrooms:0,budgetMin:2500,budgetMax:3000},201);
 assert.deepEqual(funnelPayload.layout,["studio"]);
 assert.equal(funnelPayload.price_floor,"2500");
 assert.equal(funnelPayload.price_ceiling,"3000");
 assert.equal(saved.bedrooms,0);
 assert.equal(saved.budget_min,2500);
 assert.equal(saved.budget_max,3000);
 await check("selected bedroom does not invent budget",{...form,bedrooms:1},201);
 assert.deepEqual(funnelPayload.layout,["1br"]);
 assert.ok(!Object.hasOwn(funnelPayload,"price_floor"));
 assert.ok(!Object.hasOwn(saved,"budget_min"));
 await check("selected budget does not invent bedroom",{...form,budgetMin:3000,budgetMax:3500},201);
 assert.ok(!Object.hasOwn(funnelPayload,"layout"));
 assert.ok(!Object.hasOwn(saved,"bedrooms"));
 process.env.FUNNEL_ENABLED="false";
 process.env.VERCEL_ENV="production";
 await check("official test secret prohibited in production",form,503,"valid","1x0000000000000000000000000000000AA");
 assert.equal(calls.length,0);
 console.log("PASS all local Turnstile route regressions; no live requests");
})().catch(error=>{console.error(error);process.exitCode=1});
