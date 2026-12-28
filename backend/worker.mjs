const SITE='https://atom6150-cmd.github.io'
const CALLBACK=SITE+'/island-english/'
const owner=282172352,repo=1514779282
const enc=new TextEncoder()
function check(ok,status=403){if(!ok)throw Object.assign(Error('Denied'),{status})}
async function digest(value){return new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(value)))}
async function seal(env,value){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const key=await crypto.subtle.importKey('raw',await digest(env.WRAP_KEY),'AES-GCM',false,['encrypt'])
 const output=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(value))
 return btoa(String.fromCharCode(...iv,...new Uint8Array(output)))
}
async function unseal(env,ticket){
 try{
 const buf=Uint8Array.from(atob(ticket),c=>c.charCodeAt(0))
 const key=await crypto.subtle.importKey('raw',await digest(env.WRAP_KEY),'AES-GCM',false,['decrypt'])
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12)))
 }catch{check(false,401)}
}
async function exchange(env,params){
 const response=await fetch('https://github.com/login/oauth/access_token',{method:'POST',redirect:'error',headers:{Accept:'application/json','Content-Type':'application/json','User-Agent':'island-english-sync'},body:JSON.stringify({client_id:env.CLIENT_ID,client_secret:env.CLIENT_SECRET,...params})})
 check(response.ok,502)
 const data=await response.json()
 check(data.access_token&&!data.error,401)
 return data
}
async function github(token,path){
 const r=await fetch('https://api.github.com/'+path,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','User-Agent':'island-english-sync'},redirect:'error'})
 check(r.ok,r.status===401?401:403)
 return r.json()
}
export default {async fetch(request,env){
 const headers={'Cache-Control':'no-store','Access-Control-Allow-Origin':SITE,'Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin','X-Content-Type-Options':'nosniff'}
 const reply=(v,status=200)=>Response.json(v,{status,headers})
 try{
 const path=new URL(request.url).pathname
 if(request.method==='GET'&&path==='/health')return reply({ready:!!(env.CLIENT_SECRET&&env.CLIENT_ID&&env.WRAP_KEY)})
 check(request.headers.get('Origin')===SITE)
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers})
 check(request.method==='POST'&&request.headers.get('content-type')==='application/json',400)
 check(Number(request.headers.get('content-length'))<4096,413)
 const input=await request.json()
 let grant
 if(path==='/login'){
 check(/^[a-z0-9]{10,128}$/i.test(input.code)&&/^[\w-]{43,128}$/.test(input.verifier),400)
 grant={code:input.code,redirect_uri:CALLBACK,code_verifier:input.verifier}
 }else if(path==='/refresh'){
 check(typeof input.ticket==='string'&&input.ticket.length<2048,400)
 grant={grant_type:'refresh_token',refresh_token:await unseal(env,input.ticket)}
 }else return reply({},404)
 const token=await exchange(env,grant)
 check((await github(token.access_token,'user')).id===owner)
 const target=await github(token.access_token,'repos/atom6150-cmd/island-english-progress')
 check(target.id===repo&&target.private===true&&target.permissions?.push!==false)
 return reply({access:token.access_token,expires:token.expires_in?Date.now()+token.expires_in*1000:0,ticket:token.refresh_token?await seal(env,token.refresh_token):null})
 }catch(e){return reply({error:'authorization_failed'},e.status||502)}
}}
