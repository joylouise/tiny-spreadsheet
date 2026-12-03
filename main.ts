import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const EL='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ').map((c)=>({e:c}));
const[ED,EV,,EA,EN,EU]=EL;
const M=Math,isE=(v)=>v!==null&&typeof v==='object'&&'e'in v,fl=M.floor;
function parse(src,PD){
const ts=[];let m;TOK.lastIndex=0;
while((m=TOK.exec(src)))ts.push(m);
let i=0;
const op=(v)=>ts[i]?.[5]===v;
const prim=()=>{const t=ts[i++];
if(t[1])return[0,+t[1]];
if(t[2])return[0,t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q]=t[3].replaceAll('$','').split(':').map((s)=>[s.charCodeAt(0)-64,+s.slice(1)]);const r=q?[2,M.min(p[0],q[0]),M.min(p[1],q[1]),M.max(p[0],q[0]),M.max(p[1],q[1])]:[1,p[0],p[1]];PD.add(r);return r;}
if(t[4]){const w=t[4].toUpperCase(),args=[];if(!op('('))return w==='TRUE'?[0,true]:w==='FALSE'?[0,false]:[3,w];for(i++;!op(')');op(',')&&i++)args.push(cmp());i++;return[6,w,args];}
const e=cmp();i++;return e;};
const un=()=>(op('-')||op('+')?[4,ts[i++][5],un()]:prim());
const pct=()=>{let a=un();for(;op('%');i++)a=[4,'%',a];return a;};
let cmp=pct;
for(const ops of[['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']]){const nx=cmp;cmp=()=>{let a=nx();while(ts[i]&&ops.includes(ts[i][5]))a=[7,ts[i++][5],a,nx()];return a;};}
return cmp();}
function workbook(text){
const C=new Map();
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),x={};
if(s[0]==='='){const pd=new Set();x.ast=parse(s.slice(1),pd);x.pd=pd;}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
C.set(+ref.slice(1)*32+ref.charCodeAt(0)-64,x);}
const fs=[...C].filter(([,x])=>x.ast),deps=new Map(),circ=new Set();
for(const[,x]of fs){const ds=new Set();
for(const n of x.pd){
if(n[0]===1){const g=C.get(n[2]*32+n[1]);if(g&&g.ast)ds.add(g);}
else for(const[gk,g]of fs){const gc=gk%32;if(gc>=n[1]&&gc<=n[3]&&(gk/32|0)>=n[2]&&(gk/32|0)<=n[4])ds.add(g);}}
deps.set(x,ds);}
for(const[,x]of fs){const S=new Set(),st=[...deps.get(x)];
while(st.length){const g=st.pop();if(g===x){circ.add(x);break;}if(S.has(g))continue;S.add(g);for(const d of deps.get(g))st.push(d);}}
const G=(c,r)=>{const x=C.get(r*32+c);return!x?null:!x.ast?x.v:circ.has(x)?EL[6]:(x.v===undefined&&(x.v=ev(x.ast)??0),x.v);};
const NRE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=(v)=>typeof v==='number'?v:v===null?0:isE(v)?v:typeof v==='boolean'?(v?1:0):((m)=>m===null?EV:m[2]==='%'?+m[1]/100:+m[1])(NRE.exec(v));
const T=(v)=>typeof v==='string'?v:v===null?'':isE(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):v===0?'0':String(Number(v.toPrecision(15)));
const B=(v)=>typeof v==='boolean'?v:isE(v)?v:v===null?false:typeof v==='number'?v!==0:(v=v.toUpperCase())==='TRUE'?true:v==='FALSE'?false:EV;
const RK=(v)=>(typeof v==='number'?0:typeof v==='string'?1:2);
const df=(v)=>(typeof v==='number'?0:typeof v==='string'?'':false);
const OR=(a,b)=>{if(a===null)a=b===null?0:df(b);if(b===null)b=df(a);const ra=RK(a),rb=RK(b);if(ra!==rb)return ra<rb?-1:1;if(ra===1){a=a.toLowerCase();b=b.toLowerCase();}else{a=Number(a);b=Number(b);}return a<b?-1:a>b?1:0;};
const FN=(x)=>(Number.isFinite(x)?x:EU),WH=(v)=>(isE(v)?v:M.trunc(v)),cnt=(a,l,h)=>a.length>=l&&a.length<=h,sm=(xs)=>xs.reduce((s,x)=>s+x,0);
const R=(n)=>(n[0]===2?n.slice(1):n[0]===1?[n[1],n[2],n[1],n[2]]:null);
const CO=(q)=>{const out=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)out.push(G(c,r));return out;};
const NS=(args)=>{const out=[];for(const a of args){const q=R(a);if(q)for(const v of CO(q)){if(isE(v))return v;if(typeof v==='number')out.push(v);}else{const v=N(ev(a));if(isE(v))return v;out.push(v);}}return out;};
const LK=(v,L,t)=>{const rv=RK(v);let f=-1;for(let k=0;k<L.length;k++){const x=L[k];if(x===null||isE(x)||RK(x)!==rv)continue;const o=OR(x,v);if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}return f;};
const W=(x)=>WH(N(ev(x)));
const side=(a,lf)=>{if(!cnt(a,1,2))return EV;const t=T(ev(a[0]));if(isE(t))return t;const n=a.length===2?W(a[1]):1;if(isE(n))return n;if(n<0)return EV;return lf?t.slice(0,n):n===0?'':t.slice(-n);};
const part=(a,k)=>{if(!cnt(a,1,1))return EV;let n=N(ev(a[0]));if(isE(n))return n;n=fl(n);if(n<61||n>2958465)return EU;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const agg=(a,f)=>{const xs=NS(a);return isE(xs)?xs:f(xs);};
const lk=(a)=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return EN;const q=R(a[1]);return q===null?EV:[v,q];};
const F={
SUM:(a)=>agg(a,(x)=>FN(sm(x))),
AVERAGE:(a)=>agg(a,(x)=>(x.length?FN(sm(x)/x.length):ED)),
MIN:(a)=>agg(a,(x)=>(x.length?M.min(...x):0)),
MAX:(a)=>agg(a,(x)=>(x.length?M.max(...x):0)),
COUNT:(a)=>{let n=0;for(const x of a){const q=R(x);if(q){for(const v of CO(q))if(typeof v==='number')n++;continue;}const v=ev(x);if(typeof v==='number'||typeof v==='boolean'||(typeof v==='string'&&!isE(N(v))))n++;}return n;},
IF:(a)=>{if(!cnt(a,2,3))return EV;const c=B(ev(a[0]));return isE(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:(a)=>{if(!cnt(a,3,4))return EV;const s=lk(a);if(isE(s))return s;const[v,q]=s,col=W(a[2]);if(isE(col))return col;const ap=a.length===4?B(ev(a[3])):true;if(isE(ap))return ap;if(col<1)return EV;if(col>q[2]-q[0]+1)return EL[2];const k=LK(v,CO([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?EN:G(q[0]+col-1,q[1]+k);},
INDEX:(a)=>{if(!cnt(a,2,3))return EV;const q=R(a[0]);if(q===null)return EV;let row=W(a[1]);if(isE(row))return row;let col=1;if(a.length===3){col=W(a[2]);if(isE(col))return col;}else if(q[1]===q[3]&&q[2]>q[0]){col=row;row=1;}return row<1||col<1?EV:row>q[3]-q[1]+1||col>q[2]-q[0]+1?EL[2]:G(q[0]+col-1,q[1]+row-1);},
MATCH:(a)=>{if(!cnt(a,2,3))return EV;const s=lk(a);if(isE(s))return s;const[v,q]=s;let t=1;if(a.length===3){t=W(a[2]);if(isE(t))return t;t=M.sign(t);}if(q[1]!==q[3]&&q[0]!==q[2])return EN;const k=LK(v,CO(q),t);return k<0?EN:k+1;},
CONCAT:(a)=>{let s='';for(const x of a){const q=R(x);for(const v of q?CO(q):[ev(x)]){const t=T(v);if(isE(t))return t;s+=t;}}return s;},
LEFT:(a)=>side(a,true),
RIGHT:(a)=>side(a,false),
LEN:(a)=>{if(!cnt(a,1,1))return EV;const t=T(ev(a[0]));return isE(t)?t:t.length;},
DATE:(a)=>{if(!cnt(a,3,3))return EV;const p=a.map(W);const bad=p.find(isE);if(bad)return bad;const[y,m,d]=p;if(y<1900||y>9999)return EU;const ms=y*12+(m-1),yy=fl(ms/12),s=Date.UTC(yy,ms-yy*12,1)/864e5+(d-1)+25569;return s<61||s>2958465?EU:s;},
YEAR:(a)=>part(a,0),
MONTH:(a)=>part(a,1),
DAY:(a)=>part(a,2)};
function ev(n){
if(n[0]<4)return n[0]===0?n[1]:n[0]===1?G(n[1],n[2]):n[0]===2?EV:EA;
if(n[0]===4){const v=ev(n[2]);if(n[1]==='+')return v;const x=N(v);return isE(x)?x:n[1]==='%'?x/100:x===0?0:-x;}
if(n[0]===6)return F[n[1]]?F[n[1]](n[2]):EA;
const a=ev(n[2]),b=ev(n[3]),o=n[1];
if(o==='&'){const s=T(a);if(isE(s))return s;const t=T(b);return isE(t)?t:s+t;}
if(!'+-*/^'.includes(o)){if(isE(a))return a;if(isE(b))return b;const d=OR(a,b);return o==='='?d===0:o==='<>'?d!==0:o==='<'?d<0:o==='>'?d>0:o==='<='?d<=0:d>=0;}
const x=N(a);if(isE(x))return x;const y=N(b);if(isE(y))return y;
if(o==='/')return y===0?ED:FN(x/y);
if(o==='^'){if(x===0&&y===0)return EU;if(x===0&&y<0)return ED;const p=M.pow(x,y);return Number.isNaN(p)?EU:FN(p);}
return FN(o==='+'?x+y:o==='-'?x-y:x*y);}
const fmt=(v)=>(isE(v)?v.e:typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):v===null?'0':String(v||0));
let out='';
for(const[k,x]of C)if(x.ast)out+=`${String.fromCharCode(64+k%32)}${k/32|0}\t${fmt(G(k%32,k/32|0))}\n`;
return out;}
for(const id of readdirSync(I)){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',workbook(readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
