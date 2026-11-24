// teoria: ile kosztuje zla wycena o 1, i kto wygrywa gdy licytujesz ostrzej / ostrozniej niz dobrze
const E=require('./engine.js'),C=require('./comp.js');const sc=C.SC.P11;E.setSeed(5);
const N=+process.argv[2];const avg=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
// przy danym najlepszym atu: rozklad wzietych lew w kontrakcie K dobranym na srednia m i wynik +-1
const out={};
for(let g=0;g<N;g++){const d=E.shuffle(E.deck(7)),H=[d.slice(0,8),d.slice(8,16)],hid=d.slice(24);const ev=C.evTable(0,H,hid,8,4,sc,24);let best=-1,bv=-99;for(const k in ev[0])if(ev[0][k]>bv){bv=ev[0][k];best=+k;}const s=best%5,K0=Math.floor(best/5);if(K0<5||K0>6)continue;
 for(const dK of [-1,0,1,2]){const K=K0+dK;if(K<4||K>8)continue;const st=C.mkState(H,hid,s,K,0,8,0);const u=(z,t)=>{const p=sc(z.K,z.tricks[0]);return t===0?p[0]-p[1]:p[1]-p[0];};while(st.done<8){const q=st.turn;E.applyCard(st,q,E.mcPlay(st,q,12,u));}const p=sc(K,st.tricks[0]);(out[dK]=out[dK]||[]).push(p[0]-p[1]);}}
console.log('wynik netto wg odchylenia od najlepszej wysokosci:',Object.entries(out).map(([k,v])=>k+': '+avg(v).toFixed(2)+' (n='+v.length+')').join('  '));
