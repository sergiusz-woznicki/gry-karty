// Industry (Femtitva): czy jest kilka dróg. node sim/industry.mjs [partie] [d|n: fabryka działa od razu / od następnej tury] [r|k: wyrównanie tur / koniec od razu] [limit ręki, 0 = brak]
// Gracz ocenia miasto wagami kolorów (na początku i na końcu stosu), wylicza wszystkie zakupy; wagi szukane w turnieju.
const N=+process.argv[2]||4000, OD=(process.argv[3]||'d')==='d', RO=(process.argv[4]||'r')==='r', LIM=+(process.argv[5]||0), WAR=process.argv[6]||'';
// warianty: b2 dwa biura na start, w5 ręka startowa 5, m3 dom 3 pkt, p+ biuro droższe o tyle, ile już ich masz (bez startowego), x4 najwyżej 4 karty na turę, d1 zawsze co najmniej 2 karty
let z=12345; const R=()=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// kolory: 0 kier 1 pik 2 trefl 3 karo; karta = kolor*13 + (1..13)-1
const K=c=>c/13|0, W=c=>Math.min(10,c%13+1);
const tas=a=>{for(let i=a.length;i>1;){const j=R()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pkt=(m,r)=>{let s=(WAR.includes('m3')?3:2)*m[0]+m[1]+m[2]+m[3];for(let i=0;i<4;i++)if(m[i]>r[i])s+=5;return s};
export const roz=()=>{const p=tas([...Array(13)].map((_,i)=>13+i)),k=tas([...Array(13)].map((_,i)=>39+i));
 const st=tas([...Array(52)].map((_,i)=>i).filter(c=>c!==p[0]&&c!==p[1]&&c!==k[0]&&c!==k[1]));
 return{m:[0,1].map(()=>[0,WAR.includes('b2')?2:1,0,1]),r:[0,1].map(()=>st.splice(0,WAR.includes('w5')?5:3)),st}};
const koszt=(b,kol,biur)=>{let s=0;if(WAR.includes('p+'))kol.filter(x=>x===1).forEach((_,i)=>s+=biur-1+i);const t=kol.filter(x=>x===2).length;for(let i=0;i<t;i++)s+=Math.max(0,10-b-i);return s+(kol.length-t)*Math.max(0,10-b-t)};
// zakupy: ile budynków którego koloru (z koloru najniższe karty, wysokie są pieniędzmi) + zapłata: najmniej kart, potem jak najmniej ponad cenę
export function zakupy(m,r){const g=[[],[],[],[]];r.slice().sort((a,b)=>W(a)-W(b)).forEach(c=>g[K(c)].push(c));const o=[[[],[]]],suma=r.reduce((a,c)=>a+W(c),0);
 const lim0=m[3];for(let d=0;d<=g[3].length;d++){const lim=lim0+(OD?d:0);if(d>lim0&&!OD)break;
  for(let t=0;t<=g[2].length&&d+t<=lim;t++)for(let p=0;p<=g[1].length&&d+t+p<=lim;p++)for(let h=0;h<=g[0].length&&d+t+p+h<=lim;h++){if(!(d+t+p+h))continue;
   const b=[...g[0].slice(0,h),...g[1].slice(0,p),...g[2].slice(0,t),...g[3].slice(0,d)],c=koszt(m[2],b.map(K),m[1]);if(suma-b.reduce((a,x)=>a+W(x),0)<c)continue;
   const re=r.filter(x=>!b.includes(x)).sort((x,y)=>W(y)-W(x));let s=0,k=0;while(s<c)s+=W(re[k++]);const q=re.slice(0,k),res=re.slice(k);
   for(let i=0;i<k;i++)for(let j=res.length-1;j>=0;j--)if(W(res[j])<W(q[i])&&s-W(q[i])+W(res[j])>=c){s+=W(res[j])-W(q[i]);[q[i],res[j]]=[res[j],q[i]];break}
   o.push([b,q])}}
 return o}
export function ruch(s,g,w){const f=Math.min(1,s.st.length/42),m=s.m[g],r=s.r[g],d=s.m[1-g];let bv=-1e9,bo=null;
 for(const[b,p]of zakupy(m,r)){const x=m.slice();b.forEach(c=>x[K(c)]++);let v=0;
  for(let i=0;i<4;i++)v+=(x[i]-m[i])*(w[i]*f+w[i+4]*(1-f));
  if(s.st.length<=m[1]+4)v=pkt(x,d)-pkt(d,x)+v*.01; // pod koniec same punkty
  const zost=r.filter(c=>!b.includes(c)&&!p.includes(c));v+=w[8]*zost.length+w[9]*zost.reduce((a,c)=>a+W(c),0)/10;
  if(v>bv){bv=v;bo=[b,p]}}
 return bo}
export function partia(w,st){const s=roz();let g=0,t=0;for(;;){if(st&&t===6){const d=s.m[0][1]-s.m[1][1],e=s.m[0].reduce((a,x)=>a+x)-s.m[1].reduce((a,x)=>a+x);st.bi=d;st.bu=e}const[b,p]=ruch(s,g,w[g]);b.forEach(c=>s.m[g][K(c)]++);s.r[g]=s.r[g].filter(c=>!b.includes(c)&&!p.includes(c));
  if(st){st.b+=b.length;st.t++;st.pas+=!b.length}
  const kon=s.st.length===0;if(!kon){let n=s.m[g][1];if(WAR.includes('x4'))n=Math.min(4,n);if(WAR.includes('d1'))n=Math.max(2,n);if(LIM)n=Math.min(n,Math.max(0,LIM-s.r[g].length));s.r[g].push(...s.st.splice(0,n))}
  t++;if(s.st.length===0){if(!RO||g===1)break}g=1-g;if(t>200)break}
 if(st)st.n=(st.n||0)+1;return[pkt(s.m[0],s.m[1]),pkt(s.m[1],s.m[0]),s,t]}
export const mecz=(a,b,n)=>{let w=0;for(let i=0;i<n;i++){const o=i&1,[x,y]=partia(o?[b,a]:[a,b]);w+=x===y?.5:(x>y)!==!!o?1:0}return w/n};
if(process.argv[1].endsWith('industry.mjs')){
 const M=N/8|0,W0=[2,4,2,2,4,2,2,2,.5,.3];
 // najlepszy gracz, a potem najlepszy, który dany kolor stawia najwyżej (waga na początku największa), i najlepszy bez biur (waga ♠ najwyżej 1,5)
 const szuk=(w,ok,ref,ile)=>{w=w.slice();for(let i=0;i<ile;i++){const q=w.map(x=>Math.max(-1,Math.min(10,x+(R()<.4?(R()-.5)*3:0))));if(!ok(q))continue;if(mecz(q,w,M)>.53&&(!ref||mecz(q,ref,M)>mecz(w,ref,M)-.02))w=q}return w};
 const B=szuk(W0,()=>true,null,150),wyn=[];
 for(let k=0;k<4;k++){const w=W0.slice();w[k]=7;const q=szuk(w,x=>[0,1,2,3].every(j=>j===k||x[j]<=x[k]-2),B,80);wyn.push('HSCD'[k]+' '+(100*mecz(q,B,N)).toFixed(0)+'%')}
 const bez=szuk([5,1,3,2,5,1,2,2,.5,.3],x=>x[1]<=1.5,B,80);wyn.push('bez biur '+(100*mecz(bez,B,N)).toFixed(0)+'%');
 let a=0,an=0,c=0,cn=0,ro=0,tu=0,pk=0,p0=0;const st={b:0,t:0,pas:0},sw=[0,0,0,0],sp=[0,0,0,0];
 for(let i=0;i<N;i++){st.bi=st.bu=0;const[x,y,s,t]=partia([B,B],st);if(st.bi&&x!==y){an++;a+=(st.bi>0)===(x>y)}if(st.bu&&x!==y){cn++;c+=(st.bu>0)===(x>y)}ro+=Math.abs(x-y);pk+=x+y;tu+=t;p0+=x>y?1:x===y?.5:0;const w=x>=y?0:1;s.m[w].forEach((v,j)=>sw[j]+=v);s.m[1-w].forEach((v,j)=>sp[j]+=v)}
 console.log(process.argv.slice(3).join(' '),'| przeciw najlepszemu:',wyn.join(', '),'| naiwny',(100*mecz([1,1,1,1,1,1,1,1,0,0],B,N)).toFixed(0)+'%','| po 3 turach więcej biur wygrywa',(100*a/an).toFixed(0)+'% (różne w '+(100*an/N).toFixed(0)+'%)','więcej budynków',(100*c/cn).toFixed(0)+'%','| zaczyn.',(100*p0/N).toFixed(0)+'%','tur',(tu/N/2).toFixed(1),'pkt',(pk/N/2).toFixed(1),'różnica',(ro/N).toFixed(1),'pas',(100*st.pas/st.t).toFixed(0)+'%','| HSCD wygr.',sw.map(v=>(v/N).toFixed(1)).join(' '),'przegr.',sp.map(v=>(v/N).toFixed(1)).join(' '),'| wagi',B.map(x=>x.toFixed(1)).join(' '))
}
