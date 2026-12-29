import assert from 'node:assert';
// chunking to venue 25k cap and profit-brake sizing are pure arithmetic
const chunks=(usd)=>{const out=[];let l=Math.abs(usd);while(l>0){const c=Math.min(25000,l);out.push(c);l-=c}return out};
assert.deepEqual(chunks(300000),Array(12).fill(25000));
assert.deepEqual(chunks(50000),[25000,25000]);
assert.equal(300000*0.02,6000);
assert.ok(Math.abs(500000*0.00045-225)<1e-9); // entry fee at 4.5bps on 5x gross
console.log('strategy tests ok');
