import test from "node:test";
import {parseSchedule} from "../src/app/design-studio/schedule-import.ts";
import assert from "node:assert/strict";
import {budget, entry, checkDoc, convert, localDate, money, newDoc, schedule, total} from "../src/app/design-studio/documents.ts";

test("WhatsApp import keeps sections, time ranges, noon and bullets in order",()=>{
 const result=parseSchedule("**A & B | WEDDING DAY TIMELINE**\n30.12.2026 • Hall\n**Morning Ceremony**\n9:40–10:05 AM – Poruwa\n**Reception**\n12:20 PM – Dance\n1:00–2:00 PM – Change\n• Music\n**2:05 PM – Cake**");
 assert.deepEqual(result.errors,[]);
 assert.deepEqual(result.details,{couple:"A & B",date:"2026-12-30",venue:"Hall"});
 const t=result.tasks;
 assert.deepEqual(t.map(x=>x.time),["","09:40","","12:20","13:00","","14:05"]);
 assert.equal(t[4].end,"14:00");
 assert.deepEqual(schedule([t[0],t[1],t[2],t[4],t[5],t[3],t[6]]),t);
 assert.ok(parseSchedule("25:00 – Arrival").errors.length);
 assert.ok(parseSchedule("9:30 AM – Ceremony\nUnexpected text").errors.length);
 assert.ok(parseSchedule("2:00–1:00 PM – Change").errors.length);
});

test("budget uses estimates only for missing actuals and subtracts advances",()=>{
 const doc=newDoc("Wedding Budget Planner");
 doc.entries=[{...entry("Venue"),detail:"10000",value:"9000.50",note:"2000"},
   {...entry("Flowers"),detail:"500.25",note:"100"},
   {...entry("Cake"),detail:"500",value:"0"}];
 assert.equal(checkDoc(doc),"");
 assert.deepEqual(budget(doc.entries),{estimated:1100025,actual:900050,paid:210000,projected:950075,balance:740075});
 doc.entries[0].note="-1";
 assert.ok(checkDoc(doc));
});
test("projects stay separate, conversions keep the wedding, contacts require phone",()=>{
 const a=newDoc("Quotation"),b=newDoc("Quotation");
 assert.notEqual(a.weddingId,b.weddingId);
 assert.equal(convert(convert(a)).weddingId,a.weddingId);
 for(const kind of ["Vendor Contact Sheet","Emergency Contact Sheet"]){
  const doc=newDoc(kind);
  doc.entries=[{...entry("Venue"),detail:"Test"}];
  assert.ok(checkDoc(doc));
  doc.entries[0].value="0000000000";
  assert.equal(checkDoc(doc),"");
 }
});

test("guest agenda is independent of the team timeline",()=>{
 const a=newDoc("Wedding Agenda"), t=newDoc("Wedding Timeline");
 assert.match(a.number,/^AG-/);
 assert.equal(checkDoc(a),"");
 assert.ok(a.tasks.every(task=>!task.lead&&!task.notes));
 a.tasks[0].activity="";
 assert.ok(checkDoc(a));
 assert.equal(checkDoc(t),"");
 assert.ok(t.tasks[0].lead);
});
test("Sri Lankan midnight, tomorrow and year rollover",()=>{
 const now=Date.parse("2026-12-30T19:00:00Z");
 assert.equal(localDate(0,now),"2026-12-31");
 assert.equal(localDate(1,now),"2027-01-01");
});
test("Timeline sorts by time without reordering edits or losing simultaneous tasks",()=>{
 const doc=newDoc("Wedding Timeline");
 assert.equal(checkDoc(doc),"");
 const tasks=[doc.tasks[3],doc.tasks[0],{...doc.tasks[0],activity:"Flowers"}];
 assert.deepEqual(schedule(tasks),[tasks[1],tasks[2],tasks[0]]);
 assert.equal(tasks[0].time,"09:30");
 assert.ok(checkDoc({...doc,tasks:[]}));
 assert.ok(checkDoc({...doc,tasks:[{...tasks[0],time:""}]}));
});
test("Quote to invoice preserves exact LKR total and receipt requires real payment",()=>{
 const q=newDoc("Quotation");
 q.items=[{description:"Flowers",quantity:"3",rate:"1200.10"},{description:"Transport",quantity:"1",rate:"100.99"}];
 const invoice=convert(q), receipt=convert(invoice);
 assert.equal(invoice.kind,"Invoice");
 assert.equal(invoice.source,q.number);
 assert.notEqual(invoice.number,q.number);
 assert.equal(money(total(invoice.items)),"3,701.29");
 assert.equal(receipt.kind,"Payment Receipt");
 assert.equal(receipt.source,invoice.number);
 assert.ok(checkDoc(receipt));
 assert.equal(checkDoc({...receipt,paid:"500"}),"");
 for(const paid of ["0","-50","1.234","1e4"])assert.ok(checkDoc({...receipt,paid}));
 assert.ok(checkDoc({...invoice,items:[{...q.items[0],quantity:"0"}]}));
});
