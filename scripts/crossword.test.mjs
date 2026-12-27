import test from "node:test";
import assert from "node:assert/strict";
import {examples, generate, letters} from "../src/app/design-studio/crossword.ts";

test("shuffled puzzles contain exactly the supplied words, numbered in reading order",()=>{
  for(let variant=0;variant<40;variant++){
    const puzzle={entries:examples,variant,paper:"A4"};
    const {grid:g}=generate(puzzle);
    assert.ok(g);
    assert.deepEqual(generate(JSON.parse(JSON.stringify(puzzle))).grid,g);
    const at=(x,y)=>g.cells.find(c=>c.x===x&&c.y===y);
    const runs=[];
    let number=0;
    for(let y=0;y<g.height;y++)for(let x=0;x<g.width;x++){
      const cell=at(x,y);
      if(!cell)continue;
      let start=false;
      for(const [dx,dy] of [[0,1],[1,0]]){
        if(at(x-dx,y-dy)||!at(x+dx,y+dy))continue;
        start=true;
        let run="";
        while(at(x+dx*run.length,y+dy*run.length))run+=at(x+dx*run.length,y+dy*run.length).char;
        runs.push(run);
        assert.ok(g.clues.some(c=>c.number===cell.number&&c.down===!!dy&&letters(examples[c.id].answer)===run));
      }
      if(start)assert.equal(cell.number,++number);
    }
    assert.deepEqual(runs.sort(),examples.map(e=>letters(e.answer)).sort());
  }
});
test("rejects duplicates, disconnected answers and missing clues",()=>{
  for(const list of [["Sea View","SEAVIEW","Waves"],["ABC","ZZZ","CAB"],["a","ab","abc"]]){
    assert.ok(generate({variant:0,entries:list.map(answer=>({answer,clue:"Test"}))}).error);
  }
  assert.ok(generate({variant:0,entries:[...examples,{clue:"",answer:"TOWN"}]}).error);
});
