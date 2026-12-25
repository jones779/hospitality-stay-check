import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
test('standalone demo drives the same engine for blocked and eligible requests',()=>{
  const html=fs.readFileSync(new URL('../demo.html',import.meta.url),'utf8');
  const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const values={arrival:'2027-02-07',departure:'2027-02-09',guests:'12',total:'34',music:'780'};
  const nodes=new Map();
  const get=id=>{
    if(!nodes.has(id)) nodes.set(id,{
      value:values[id]||'',checked:['event','caterer'].includes(id),children:[],callbacks:{},
      replaceChildren(){this.children=[]},append(li){this.children.push(li)},
      addEventListener(name,fn){this.callbacks[name]=fn}
    });
    return nodes.get(id);
  };
  vm.runInNewContext(code,{document:{getElementById:get,createElement:()=>({})}});
  assert.equal(get('status').textContent,'Blocked');
  assert.match(get('reasons').children[0].textContent,/22:00/);
  get('music').value='600';get('inquiry').callbacks.submit({preventDefault(){}});
  assert.equal(get('status').textContent,'Eligible for host review');
  get('stale').checked=true;get('inquiry').callbacks.submit({preventDefault(){}});
  assert.equal(get('status').textContent,'Needs more information');
});
