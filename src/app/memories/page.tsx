"use client";
import {useEffect,useState} from "react";
import {Camera} from "lucide-react";

const api=(process.env.NEXT_PUBLIC_API_URL||"http://localhost:3001").replace(/\/$/,"")+"/memories";
type Wedding={couple:string;date:string;message:string};
export default function Memories(){
 const [event,set]=useState<Wedding>();
 const [token,key]=useState("");
 const [status,say]=useState("Opening your invitation…");
 const [busy,wait]=useState(false);
 const demo=token.startsWith("demo-");
 useEffect(()=>{
 const read=()=>{
 const value=location.hash.slice(1);
 key(value);
 if(value.startsWith("demo-")){
 set({couple:new URLSearchParams(value.split("?")[1]).get("couple")||"Sample wedding",date:"",message:"Help us remember the moments we missed."});
 say("Sample only · no files will be sent.");return;
 }
 if(!/^[\w-]{43}$/.test(value)){say("Scan the wedding QR to open this page.");return}
 fetch(api,{headers:{Authorization:"Album "+value},cache:"no-store"}).then(async r=>{
 if(!r.ok)throw Error();
 set(await r.json());say("");
 }).catch(()=>say("Album unavailable. Check your connection or ask the couple."));
 };
 const timer=setTimeout(read,0);
 const reload=()=>location.reload();
 window.addEventListener("hashchange",reload);
 return ()=>{clearTimeout(timer);window.removeEventListener("hashchange",reload)};
 },[]);
 async function send(files:File[]){
 if(!files.length)return;
 wait(true);
 let count=0;
 const errors:string[]=[];
 for(const file of files){
 say("Checking "+file.name+"…");
 if(file.size>5242880||!file.size){errors.push(file.name+": choose a file up to 5 MB.");continue}
 if(demo)continue;
 const body=new FormData();body.append("file",file);
 try{
 say("Sending "+file.name+"…");
 const r=await fetch(api,{method:"POST",headers:{Authorization:"Album "+token},body});
 if(r.ok)count++;
 else errors.push(file.name+": "+((await r.json()).message||"Please try again."));
 }catch{errors.push(file.name+": check your connection and retry.")}
 }
 say([demo?"Preview only · nothing uploaded.":count+" of "+files.length+" uploaded."+(count?" Thank you!":""),...errors].join("\n"));
 wait(false);
 }
 return <main className="min-h-screen bg-[#fff7eb] px-4 py-12 text-center text-[#503528]">
 <section className="mx-auto max-w-md rounded-t-full rounded-b-3xl border-4 border-double border-[#bf964f] bg-white px-6 pt-24 pb-10">
 <Camera className="mx-auto mb-6 text-[#a37a3e]" size={40}/>
 <small className="uppercase tracking-widest">Nakathata.lk · Memories</small>
 {event&&<>
 <h1 className="my-5 break-words font-serif text-4xl italic text-[#803d52]">{event.couple}</h1>
 <time>{event.date}</time>
 <p className="my-5 break-words">{event.message}</p>
 <label className="block cursor-pointer rounded-xl bg-[#803d52] p-4 font-semibold text-white focus-within:ring-2">
 {busy?"Please wait…":"Choose photos or videos"}
 <input className="sr-only" type="file" multiple disabled={busy} accept="image/jpeg,image/png,image/webp,video/mp4" onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value="";void send(files)}}/>
 </label>
 <p className="my-4 text-sm">JPG, PNG, WebP or MP4 · up to 5 MB each.<br/>Selecting files sends them to the wedding album. Only share files you have permission to share.</p>
 </>}
 <p role="status" className="whitespace-pre-line break-words">{status}</p>
 </section></main>
}
