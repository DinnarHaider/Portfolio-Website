import {z} from "zod"
import {revalidatePath} from "next/cache"
import {authorized,database,denied,limit,reply,sameSite} from "@/lib/cms/server"
import {all,media,rows,write} from "@/lib/cms/data"
import {blank,change,effective,operations,rowSchema} from "@/lib/cms/model"
import {tools} from "@/lib/cms/tools"
export async function POST(req:Request){
 if(!sameSite(req)||!await authorized())return denied()
 try{
 if(!await limit("dashboard",240))return reply({error:"Too many requests. Wait a minute."},429)
 if(Number(req.headers.get("content-length"))>4000000)throw Error("Request exceeds 4 MB.")
 const a=await req.json()
 if(a.action==="history")return reply({history:await all("study_history",z.uuid().parse(a.id))})
 const list=await rows()
 const current=list.map(r=>effective(r))
 if(a.action==="list")return reply({items:current,assets:await media()})
 if(a.action==="save"){
 const input=rowSchema.parse(a.item)
 const prev=current.find(r=>r.id===input.id)??{...blank(input.kind),id:input.id}
 const item=change(prev,input,z.enum(operations).parse(a.operation),z.iso.datetime().optional().parse(a.due))
 await write([item])
 revalidatePath("/","layout")
 return reply({item:{...item,version:item.version+1,updated_at:new Date().toISOString()}})
 }
 if(a.action==="delete"){
 const id=z.uuid().parse(a.id)
 const {data,error}=await database().from("study_items").delete().eq("id",id).eq("state","trashed").eq("version",z.int32().parse(a.version)).select("id")
 if(error||!data?.length)throw Error("Restore or move dependent items first, then refresh.")
 }else if(a.action==="order"){
 const ids=z.array(z.uuid()).parse(a.ids)
 await write(ids.map((id,i)=>{
 const r=current.find(v=>v.id===id)
 if(!r||r.kind!=="lesson"||r.version!==a.versions[id])throw Error("Lesson changed. Refresh first.")
 return {...r,position:i,live:r.live&&{...r.live,position:i},queued:r.queued&&{...r.queued,position:i}}
 }))
 }else{
 const result=await tools(a,current)
 if(result)return reply(result)
 }
 revalidatePath("/","layout")
 return reply({ok:true})
 }catch(e){
 const message=e instanceof z.ZodError?e.issues.slice(0,3).map(v=>v.path.join(".")+" – "+v.message).join(" · "):e instanceof Error?e.message:"Could not complete the request."
 return reply({error:message.slice(0,400)},400)
 }
}
