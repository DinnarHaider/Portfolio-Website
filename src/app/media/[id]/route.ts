import {configured,database,authorized} from "@/lib/cms/server"
import {z} from "zod"
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params
 const missing=()=>new Response(null,{status:404,headers:{"Cache-Control":"private,no-store"}})
 if(!configured||!z.uuid().safeParse(id).success)return missing()
 const db=database()
 const {data:m}=await db.from("study_media").select("mime,path,visible").eq("id",id).maybeSingle()
 if(!m||(!m.visible&&!await authorized()))return missing()
 const {data}=await db.storage.from("study-files").download(m.path)
 if(!data)return missing()
 return new Response(data,{headers:{"Cache-Control":"private,no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; sandbox","Content-Type":m.mime,"Content-Disposition":m.mime==="application/pdf"||new URL(req.url).searchParams.has("download")?"attachment":"inline"}})
}
