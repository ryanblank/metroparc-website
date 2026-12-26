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


process.env.FUNNEL_ENABLED="true";
process.env.NEXT_PUBLIC_SUPABASE_URL="https://booking-qa.invalid";
process.env.METROPARC_FORM_LIMIT_MODE="observe";
process.env.TURNSTILE_ENABLED="true";
process.env.TURNSTILE_SECRET_KEY="local-mock-secret";
process.env.TURNSTILE_ALLOWED_HOSTNAMES="metroparchialeah.com,www.metroparchialeah.com";
const {POST}=require(root+'/src/app/api/booking/route.ts');
const {easternSlot}=require(root+'/src/lib/tour-slot.ts');
const start=easternSlot(new Date(Date.now()+3*86400000)).slice(0,10)+'T13:00:00';
const form={firstName:"Local",lastName:"Fixture",email:"booking@example.test",phone:"3055550123",start,turnstileToken:"mock-booking-token"};
let mode,calls,saved;
global.fetch=async(url,init)=>{
 const u=new URL(url);calls.push(u.pathname);
 if(u.hostname==="challenges.cloudflare.com"){
  if(mode==="outage")throw Error("offline");
  if(mode==="malformed")return Response.json({});
  return Response.json({success:mode!=="invalid"&&mode!=="expired",hostname:mode==="wrong-host"?"other.example":"metroparchialeah.com",action:mode==="contact-token"?"general_inquiry":"book_tour"});
 }
 if(u.pathname.endsWith('/available-times')) return Response.json({available_times:mode==="unavailable"?[]:[start]});
 if(u.pathname.endsWith('/book')){
  const payload=JSON.parse(init.body);
  assert.ok(!JSON.stringify(payload).includes(form.turnstileToken));
  if(mode==="booking-error")return Response.json({errors:{}},{status:500});
  if(mode==="conflict")return Response.json({errors:{appointment:{start:["Conflicting appointment"]}}},{status:400});
  return Response.json({data:{client:{id:321},appointment:{id:987,start,status:mode==="unconfirmed"?10:30}}});
 }
 if(u.pathname.endsWith('/capture-lead')){
  saved=JSON.parse(init.body);
  assert.ok(!Object.hasOwn(saved,"turnstileToken"));
  if(mode==="intake-error")throw Error("intake offline");
  return Response.json({activity_id:"activity-stub",lead_id:"lead-stub",customer_id:"customer-stub"});
 }
 throw Error("Unexpected outbound request");
};
async function check(name,body,status,behavior="valid"){
 mode=behavior;calls=[];saved=undefined;
 const response=await POST(new Request('http://localhost/api/booking',{method:'POST',body:JSON.stringify(body)}));
 assert.equal(response.status,status,name);
 const result=await response.json();
 if(status===403||status===503){
  assert.ok(calls.every(p=>p==='/turnstile/v0/siteverify'));
  assert.equal(saved,undefined);
 }
 console.log('PASS',name);
 return result;
}
(async()=>{
 await check('missing verification blocks every upstream call',{...form,turnstileToken:undefined},403);
 assert.deepEqual(calls,[]);
 await check('forged token blocks booking and intake',form,403,'invalid');
 await check('expired or reused token blocks booking and intake',form,403,'expired');
 await check('Contact token cannot authorize tour booking',form,403,'contact-token');
 await check('wrong hostname blocks booking',form,403,'wrong-host');
 await check('verification outage fails closed',form,503,'outage');
 await check('malformed verifier fails closed',form,503,'malformed');
 process.env.TURNSTILE_SECRET_KEY='';
 await check('missing secret fails closed',form,503);
 process.env.TURNSTILE_SECRET_KEY='local-mock-secret';
 let result=await check('confirmed booking retains appointment and activity IDs',form,201);
 assert.equal(result.tour_booked,true);assert.equal(result.appointment_id,987);assert.equal(result.activity_id,'activity-stub');
 assert.equal(saved.form_type,'book_tour');assert.equal(saved.funnel_client_id,321);
 assert.match(saved.notes,/Funnel appointment confirmed/);assert.match(saved.notes,/#987/);
 assert.equal(calls[0],'/turnstile/v0/siteverify');
 assert.deepEqual(calls.slice(1).map(p=>p.split('/').pop()),['available-times','book','capture-lead']);
 result=await check('unconfirmed booking remains a saved request',form,207,'unconfirmed');
 assert.equal(result.tour_booked,false);assert.match(saved.notes,/not confirmed/);assert.match(saved.notes,/#987/);
 result=await check('Funnel failure records follow-up request',form,207,'booking-error');
 assert.equal(result.tour_booked,false);assert.equal(saved.funnel_client_id,null);
 result=await check('conflict preserves follow-up outcome',form,207,'conflict');
 assert.equal(result.error_type,'time_conflict');
 result=await check('confirmed booking survives intake outage without replay',form,201,'intake-error');
 assert.equal(result.appointment_id,987);assert.equal(calls.filter(p=>p.endsWith('/book')).length,1);
 await check('unavailable slot performs no booking or intake',form,400,'unavailable');
 assert.equal(saved,undefined);assert.ok(!calls.some(p=>p.endsWith('/book')));
 await check('invalid phone stops before verification',{...form,phone:'bad'},400);
 assert.deepEqual(calls,[]);
 process.env.TURNSTILE_ENABLED='false';
 await check('disabled switch preserves booking rollout',{...form,turnstileToken:undefined},201);
 assert.ok(!calls.includes('/turnstile/v0/siteverify'));
 console.log('PASS all booking verification regressions; all network calls mocked');
})().catch(error=>{console.error(error);process.exitCode=1});
