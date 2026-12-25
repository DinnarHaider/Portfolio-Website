import {it,expect} from "vitest"
import {PGlite} from "@electric-sql/pglite"
import {readFileSync,readdirSync} from "node:fs"
import {blank,change,publicationTime,rss,documentSchema,effective} from "../src/lib/cms/model"
import {blockSchema} from "../src/lib/cms/blocks"
it("validates social links, feed destinations and interactive blocks",()=>{
 const d=blank("socials").work
 expect(documentSchema.safeParse(d).success).toBe(true)
 d.links[0].url="javascript:alert(1)"
 expect(documentSchema.safeParse(d).success).toBe(false)
 for(const url of ["http://localhost/feed","https://x.substack.com.bad.test/feed","https://admin@x.substack.com/feed","https://x.substack.com:8000/feed"])expect(rss.safeParse(url).success).toBe(false)
 expect(rss.safeParse("https://example.substack.com/feed").success).toBe(true)
 expect(blockSchema.safeParse({type:"Script",text:"alert(1)"}).success).toBe(false)
 expect(blockSchema.safeParse({type:"Quiz",options:["A","B"],answer:2,text:"?"}).success).toBe(false)
})
it("publishes a separate visible snapshot and interprets Karachi time",()=>{
 const r=blank("socials")
 r.work.links[0].hidden=true
 r.work.fields.feed="https://example.substack.com/feed"
 const published=change(r,r,"publish")
 expect(published.live?.links).toHaveLength(0)
 expect(published.live?.fields.feed).toBeUndefined()
 const due=publicationTime("2035-05-11T13:15","Asia/Karachi")
 expect(due).toBe("2035-05-11T08:15:00.000Z")
 const next=change(published,{...published,work:{...r.work,title:"Later"}},"schedule",due,1)
 expect(effective(next,Date.parse(due)-1).live?.title).not.toBe("Later")
 expect(effective(next,Date.parse(due)).live?.title).toBe("Later")
 expect(()=>change(next,{...next,version:9},"save")).toThrow(/newer/)
})
it("applies all migrations, enforces roles, revisions, timing and atomic restores",async()=>{
 const db=new PGlite()
 try{
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema storage;create table storage.objects(bucket_id text);
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit integer,allowed_mime_types text[]);`)
 for(const name of readdirSync("supabase/migrations").sort())await db.exec(readFileSync("supabase/migrations/"+name,"utf8"))
 await db.exec("set role service_role")
 const write=(v:unknown)=>db.query("select public.study_write($1::jsonb)",[JSON.stringify([v])])
 const read=async()=> (await db.query<{title:string}>("select data->>'title' as title from public.study_public")).rows
 const r=blank("article");r.slug="hello";r.work.title="First"
 await write(r);expect(await read()).toEqual([])
 r.version=1
 const live=change(r,r,"publish")
 await write(live);expect(await read()).toEqual([{title:"First"}])
 await expect(write(live)).rejects.toThrow(/Stale/)
 live.version=2
 const scheduled=change(live,{...live,work:{...live.work,title:"Future"}},"schedule","2099-01-01T00:00:00Z")
 await write(scheduled);expect(await read()).toEqual([{title:"First"}])
 await db.exec("update public.study_items set due=now()-interval '1 minute'")
 expect(await read()).toEqual([{title:"Future"}])
 expect((await db.query("select * from public.study_history")).rows.length).toBe(3)
 const restore=(rows:unknown[])=>db.query("select public.study_restore($1::jsonb,'[]','[]')",[JSON.stringify(rows)])
 await expect(restore([{...live,version:4},live])).rejects.toThrow()
 expect(await read()).toEqual([{title:"Future"}])
 await restore([{...live,version:4}]);expect(await read()).toEqual([{title:"First"}])
 for(const role of ["anon","authenticated"]){
 await db.exec("reset role;set role "+role)
 for(const t of ["study_public","study_items","study_history","study_media","study_limits"])await expect(db.query("select * from public."+t)).rejects.toThrow(/permission denied/)
 await expect(write(r)).rejects.toThrow(/permission denied/)
 }
 }finally{await db.close()}
},90000)
