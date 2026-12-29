// Samudra Crypto Desk — all-in momentum book on predicted.gg crypto perps.
// Direction is decided by human research brief (metode Cakra), not by this script:
// PLAN env carries the briefed legs, e.g. PLAN='ZEC:300000,BTC:100000,ETH:50000,SOL:50000'
// (positive = long USD notional, negative = short). Orders are chunked to the
// venue cap of 25% equity per order and tagged mf1.<commit8>.<n>.
// Modes: enter | watch | flatten. Watch = profit brake only (2% of leg notional),
// closing a leg after a 10-minute warning unless a HOLD file appears; no loss brake.
import {existsSync, writeFileSync, readFileSync, unlinkSync} from 'node:fs';
const API='https://api.predicted.gg';
const KEY=process.env.CT_API_KEY; if(!KEY) throw new Error('CT_API_KEY missing');
const COMMIT8=process.env.RACE_COMMIT8; if(!COMMIT8) throw new Error('RACE_COMMIT8 missing');
const H={'user-agent':'Mozilla/5.0',authorization:`Bearer ${KEY}`,'content-type':'application/json'};
const STATE='/home/hatch/workspace/makefun-predicted-crypto-week-02/private/state.json';
const HOLD='/home/hatch/workspace/makefun-predicted-crypto-week-02/private/HOLD';
let st=existsSync(STATE)?JSON.parse(readFileSync(STATE,'utf8')):{n:1000,warned:{}};
const save=()=>writeFileSync(STATE,JSON.stringify(st),{mode:0o600});
async function api(path,init={}){const r=await fetch(API+path,{...init,headers:H});const t=await r.text();if(!r.ok)throw new Error(`${r.status} ${path} ${t.slice(0,300)}`);return JSON.parse(t)}
async function prices(){
  const r=await fetch('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'content-type':'application/json','user-agent':'Mozilla/5.0'},body:JSON.stringify({type:'allMids'})});
  return await r.json();
}
async function order(symbol,side,usd,px){
  const inc={'ZEC':0.01,'BTC':0.00001,'ETH':0.0001,'SOL':0.01,'HYPE':0.01,'AAVE':0.01,'NEAR':0.1,'DOGE':1,'XRP':1}[symbol.split('-')[0]]||0.0001;
  const qty=(Math.floor((usd/px)/inc)*inc).toFixed(8).replace(/0+$/,'').replace(/\.$/,'');
  const body={client_order_id:`mf1.${COMMIT8}.${st.n++}`,symbol,asset_class:'crypto',side,type:'market',qty,time_in_force:'gtc'};
  save();
  const res=await api('/v1/orders',{method:'POST',body:JSON.stringify(body)});
  console.log(new Date().toISOString(),side,symbol,'usd',usd,'qty',qty,JSON.stringify(res).slice(0,300));
  return res;
}
async function positions(){const d=await api('/v1/positions');return d.items||d.positions||d}
async function account(){return api('/v1/account')}
function parsePlan(s){return s.split(',').map(x=>{const[b,v]=x.split(':');return{base:b,usd:Number(v)}})}
async function enter(){
  const plan=parsePlan(process.env.PLAN||''); const px=await prices();
  for(const leg of plan){
    let left=Math.abs(leg.usd); const side=leg.usd>0?'buy':'sell';
    while(left>0){const chunk=Math.min(24000,left);await order(`${leg.base}-PERP.HYPERLIQUID`,side,chunk,Number(px[leg.base]));left-=chunk;}
  }
  console.log('account',JSON.stringify(await account()).slice(0,600));
  console.log('positions',JSON.stringify(await positions()).slice(0,1200));
}
async function flatten(){
  const px=await prices(); const pos=await positions();
  for(const p of pos){
    const q=Number(p.qty??p.quantity??p.size??0); if(!q)continue;
    const base=p.symbol.split('-')[0]; const usd=Math.abs(q)*Number(px[base]||p.mark_price||1);
    let left=usd; const side=q>0?'sell':'buy';
    while(left>100){const chunk=Math.min(24000,left);await order(p.symbol,side,chunk,Number(px[base]));left-=chunk;}
  }
  console.log('positions after',JSON.stringify(await positions()).slice(0,800));
}
async function watch(){
  const plan=parsePlan(process.env.PLAN||'');
  while(true){
    const pos=await positions(); const acc=await account();
    console.log(new Date().toISOString(),'equity',acc.equity||acc.cash,JSON.stringify(pos).slice(0,600));
    for(const p of pos){
      const upl=Number(p.unrealized_pnl??p.upl??0); const base=p.symbol.split('-')[0];
      const leg=plan.find(x=>x.base===base); const brake=leg?Math.abs(leg.usd)*0.02:500;
      if(upl>=brake){
        if(!st.warned[base]){st.warned[base]=Date.now();save();console.log('PROFIT BRAKE WARNING',base,'upl',upl,'brake',brake,'closes in 10min unless HOLD');}
        else if(Date.now()-st.warned[base]>600000&&!existsSync(HOLD)){
          const px=await prices();const q=Number(p.qty??p.quantity??p.size??0);
          await order(p.symbol,q>0?'sell':'buy',Math.abs(q)*Number(px[base]),Number(px[base]));
          delete st.warned[base];save();
        }
      }
    }
    await new Promise(r=>setTimeout(r,60000));
  }
}
const mode=process.argv[2]||'watch';
if(mode==='enter')await enter();else if(mode==='flatten')await flatten();else await watch();
