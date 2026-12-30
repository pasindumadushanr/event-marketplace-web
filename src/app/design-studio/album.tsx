import {useEffect,useState} from "react";
import {QRCodeSVG} from "qrcode.react";
import {studioRequest} from "./session";

type Album={storage?:string;token?:string;setup?:string;folder?:string;files:number;bytes:number;active?:boolean};
export function AlbumPanel({id,storage,couple,sample,lock}:{id:string;storage:string;couple:string;sample:boolean;lock:()=>void}){
 const [album,set]=useState<Album>();
 const [error,warn]=useState("");
 const [busy,wait]=useState(false);
 const path="/design-studio/projects/"+id+"/memories";
 async function request(action=""){
 wait(true);warn("");
 try{
 const data=sample?{token:"demo-"+id}:await studioRequest(path+(action?"/"+action+"?storage="+storage:""),action?{method:"POST"}:{});
 if(data.storage)lock();
 set(data);
 }catch(e){warn(e instanceof Error?e.message:"Could not load album.")}
 finally{wait(false)}
 }
 useEffect(()=>{
   let cancelled=false;
   Promise.resolve().then(()=>{if(!cancelled)void request()});
   return ()=>{cancelled=true};
 },[id]); // eslint-disable-line react-hooks/exhaustive-deps
 const link=album?.token?window.location.origin+"/memories#"+album.token+(sample?"?"+new URLSearchParams({couple}):""):"";
 return <div className="album-tools">
 {sample?<p>Sample QR · preview only, no files saved.</p>:album&&<>
 <p>{album.active?"Collecting memories":album.storage?"Uploads off":"Ready for setup"} · {album.files||0} files · {((album.bytes||0)/1048576).toFixed(1)} / 100 MB</p>
 {album.folder&&<p>{storage==="drive"?"Drive connected · verify the folder with the couple before activation.":"Private R2 folder"} <code>{album.folder}</code></p>}
 {album.setup&&<label>Private couple link · single use, 30 min. Never print this.
 <input readOnly onFocus={e=>e.target.select()} value={album.setup}/></label>}
 <button disabled={busy} className="primary" onClick={()=>request(album.active?"pause":"enable")}>{album.active?"Pause uploads":storage==="drive"&&!album.folder?"Create Drive permission link":"Activate guest QR"}</button>
 {album.storage==="drive"&&!album.folder&&<button disabled={busy} onClick={()=>request()}>Check connection</button>}
 </>}
 {error&&<p role="alert">{error} <button disabled={busy} onClick={()=>request()}>Refresh</button></p>}
 {link&&<>
 <div className="memory-print">
 <small>Nakathata.lk · {sample?"SAMPLE ONLY":"Wedding memories"}</small>
 <h2>{couple}</h2>
 <QRCodeSVG value={link} size={208} level="M" marginSize={4}/>
 <p>Scan to share your photos &amp; videos</p>
 </div>
 <a href={link} target="_blank" rel="noreferrer">Open guest page ↗</a>
 <button onClick={()=>navigator.clipboard.writeText(link).catch(()=>warn("Open the guest page to copy its address."))}>Copy guest link</button>
 <button onClick={()=>window.print()}>Print QR card</button>
 </>}
 </div>
}
