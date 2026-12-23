/* 주보 자동 읽기: 사진(글자 인식), PDF, 한글(HWP/HWPX), 워드(DOCX)에서 예배 순서를 찾아냅니다.
   교회 소식, 교회 계좌, 목회 일정도 읽습니다.
   모두 관리자의 기기 안에서 처리하고, 사진이나 파일을 다른 곳으로 보내지 않습니다. */
const CDN='https://cdn.jsdelivr.net/npm/';
const LABELS=['경배와찬양','교독문','대표기도','성경봉독','주일안내','찬양','기도','특송','간증','본문','제목','설교','봉헌','축도','광고','찬송','신앙고백','사도신경','파송'];
const NICE={경배와찬양:'경배와 찬양'};
const BOOK=Object.fromEntries('창 창세기,출 출애굽기,레 레위기,민 민수기,신 신명기,수 여호수아,삿 사사기,룻 룻기,삼상 사무엘상,삼하 사무엘하,왕상 열왕기상,왕하 열왕기하,대상 역대상,대하 역대하,스 에스라,느 느헤미야,에 에스더,욥 욥기,시 시편,잠 잠언,전 전도서,아 아가,사 이사야,렘 예레미야,애 예레미야애가,겔 에스겔,단 다니엘,호 호세아,욜 요엘,암 아모스,옵 오바댜,욘 요나,미 미가,나 나훔,합 하박국,습 스바냐,학 학개,슥 스가랴,말 말라기,마 마태복음,막 마가복음,눅 누가복음,요 요한복음,행 사도행전,롬 로마서,고전 고린도전서,고후 고린도후서,갈 갈라디아서,엡 에베소서,빌 빌립보서,골 골로새서,살전 데살로니가전서,살후 데살로니가후서,딤전 디모데전서,딤후 디모데후서,딛 디도서,몬 빌레몬서,히 히브리서,약 야고보서,벧전 베드로전서,벧후 베드로후서,요일 요한일서,요이 요한이서,요삼 요한삼서,유 유다서,계 요한계시록'.split(',').map(x=>x.split(' ')));
const sq=s=>s.replace(/\s+/g,'');
/* "다 같 이"처럼 벌려 쓴 글자를 붙입니다 */
const tidy=s=>s.replace(/[|ㅣ「」『』_~`'"‘’“”。、=]+/g,' ').replace(/[·․‥…]{2,}|\.{3,}/g,' ').replace(/(?<=^|\s)([가-힣])\s+(?=[가-힣](\s|$))/g,'$1').replace(/\s*:\s*/g,':').replace(/\s*,\s*/g,', ').replace(/^(\d+)\.\s*(?=[가-힣])/,'$1. ').replace(/[\[\]?]/g,' ').replace(/([가-힣]{2,})(\d+(?:부|편|장))/g,'$1 $2').replace(/(\d)\s+(?=(편|부|장|절)(\s|,|$))/g,'$1').replace(/([가-힣]{2,4})(목사|전도사|간사|권사|집사|장로|형제|자매|선교사)(?=\s|,|$)/g,'$1 $2').replace(/\s+/g,' ').replace(/^[\s,.\-*]+|[\s,.\-]+$/g,'').trim();
export const scripture=s=>{const t=sq(s).replace(/[（\[]/g,'(').replace(/[）\]]/g,')');const m=t.match(/^\(?[구신]\)?([가-힣]{1,2})(\d+:\d+.*)$/)||t.match(/^([가-힣]{1,2})(\d+:\d+.*)$/);return m&&BOOK[m[1]]?`${BOOK[m[1]]} ${m[2].replace(/,/g,', ')}`:null};
const dist=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]!==b[j-1]));p=t}}return d[b.length]};
const label=(s,loose)=>{const t=sq(s).replace(/^[^가-힣]+|[^가-힣\d]+$/g,'');if(!t)return null;if(LABELS.includes(t))return t;if(!loose)return null;if(t.length>2){const e=LABELS.filter(l=>l.endsWith(t)&&l.length-t.length===1);if(e.length===1)return e[0]}const c=LABELS.filter(l=>l.length===t.length&&dist(l,t)===1);return c.length===1||(c.length&&t.length===2)?c[0]:null};
const heading=s=>{if(/^\s*\d+\s*[.,]|[:;]\s*$/.test(s))return null;const t=sq(s).replace(/^[^가-힣]+/,'');if(/^예배봉사자/.test(t))return'예배 봉사자';const m=t.match(/^((?:주일|수요|목요|금요|토요|성탄절|대학처|송구영신|신년|송년|부활절|추수감사|고난주간|새벽|[가-힣]{2,4}절)예배)/);return m?m[1]:null};
const finish=l=>l.map(o=>({name:o.name,info:tidy(o.info||'').replace(/집례[자차].*$/,'').replace(/(오전|오후)\s*(\d)/,'$1 $2').replace(/(\d{1,2}:\d\d)\s*(?=\S)/,'$1 ').trim(),rows:o.rows.map(r=>{let v=tidy(r.v||''),by=tidy(r.by||'');if(/^(본문|성경봉독)$/.test(sq(r.k)))v=scripture(v)||v;if(r.k==='제목'||r.k==='설교')v=v.replace(/\s+[iIl1]*\s*(?=\(\d+\)$)/,'');return{k:(r.star?'*':'')+(NICE[r.k]||r.k),v,by}})})).filter(o=>o.rows.some(r=>r.v||r.by));

/* 글자 인식은 낱자를 따로 내놓기도 해서, 간격이 좁은 것끼리 다시 묶습니다 */
function join(ws,g=.42){const hs=ws.map(w=>w.y1-w.y0).sort((a,b)=>a-b),H=hs[hs.length>>1]||1,out=[];
  for(const w of [...ws].sort((a,b)=>a.x0-b.x0)){const c=(w.y0+w.y1)/2,p=out.filter(o=>Math.abs((o.y0+o.y1)/2-c)<H*.45&&w.x0-o.x1<H*g&&w.x0>o.x0).sort((a,b)=>b.x1-a.x1)[0];
    if(p){p.t+=w.t;p.x1=Math.max(p.x1,w.x1);const n=p.n++;p.y0=(p.y0*n+w.y0)/(n+1);p.y1=(p.y1*n+w.y1)/(n+1)}else out.push({...w,n:1})}
  return out}

/* ---- 낱말의 자리로 읽기 (사진, PDF) ---- */
export function fromWords(words,W,seps=[],loose=false){
  words=words.filter(w=>/[가-힣\d*]/.test(w.t)&&w.y1-w.y0>3);if(loose)words=join(words,loose===true?.42:loose);words=words.filter(w=>/[가-힣\d]/.test(w.t));if(!words.length)return[];
  const hs=words.map(w=>w.y1-w.y0).sort((a,b)=>a-b),H=hs[hs.length>>1];
  /* 1. 예배 이름 찾기 */
  const heads=[];
  for(const w of words){const cy=(w.y0+w.y1)/2,right=words.filter(v=>v!==w&&v.x0>=w.x1-4&&v.x0-w.x1<H*1.6&&Math.abs((v.y0+v.y1)/2-cy)<H*.6).sort((a,b)=>a.x0-b.x0).slice(0,2);
    let used=[w],n=heading(w.t);if(!n)for(let k=1;k<=right.length&&!n;k++){n=heading([w,...right.slice(0,k)].map(v=>v.t).join(''));used=[w,...right.slice(0,k)]}
    if(n&&!heads.some(h=>h.name===n))heads.push({name:n,x0:w.x0,x1:used.at(-1).x1,y0:w.y0,y1:w.y1,cy,used})}
  heads.sort((a,b)=>a.cy-b.cy);const out=[],taken=new Set(heads.flatMap(h=>h.used));
  for(const h of heads){
    const same=heads.filter(o=>o!==h&&Math.abs(o.cy-h.cy)<H*2.5&&o.x0>h.x1).sort((a,b)=>a.x0-b.x0)[0],xl=h.x0-H*2.2,xr=same?same.x0-H*.6:W;
    const below=heads.filter(o=>o.cy>h.cy+H*2.5&&(o.x0<xr&&o.x1>xl||o.name==='예배 봉사자')).sort((a,b)=>a.cy-b.cy)[0],yb=below?below.y0-H*.3:1e9;
    const inn=words.filter(w=>!taken.has(w)&&w.x0>=xl&&(w.x0+w.x1)/2<xr&&(w.y0+w.y1)/2<yb),cyc=w=>(w.y0+w.y1)/2;
    const info=inn.filter(w=>Math.abs(cyc(w)-h.cy)<H*.9&&w.x0>h.x1).sort((a,b)=>a.x0-b.x0),lines=[];
    for(const w of inn.filter(w=>cyc(w)>h.cy+H*.9).sort((a,b)=>cyc(a)-cyc(b))){const l=lines.at(-1);if(l&&Math.abs(cyc(w)-l.cy)<H*.62){l.w.push(w);l.cy=l.w.reduce((s,v)=>s+cyc(v),0)/l.w.length}else lines.push({cy:cyc(w),w:[w]})}
    const o={name:h.name,info:info.map(w=>w.t).join(' '),rows:[]};let dates=null;
    for(const l of lines){l.w.sort((a,b)=>a.x0-b.x0);const T=l.w.map(w=>w.t);
      if(/표는.*일어나|바랍니다/.test(sq(T.join(''))))continue;
      if(o.name==='예배 봉사자'){const ds=l.w.filter(w=>/^\d{1,2}\/\d{1,2}$/.test(w.t.replace(/[^\d/]/g,'')));if(ds.length>1){dates=ds.map(w=>({t:w.t.replace(/[^\d/]/g,''),x:(w.x0+w.x1)/2}));continue}}
      /* 2. 줄 앞의 순서 이름 */
      let k=null,n=0;for(let c=Math.min(T.length,6);c>0&&!k;c--){const f=label(T.slice(0,c).join(''),c<4);if(f&&(l.w[0].x0<h.x0+H*3.5)){k=f;n=c}}
      const m=!k&&sq(T[0]).replace(/^[^가-힣*]+/,'').match(new RegExp('^\\*?('+LABELS.join('|')+')(.+)$'));if(m&&l.w[0].x0<h.x0+H*3.5){k=m[1];T[0]=m[2];n=0}
      let rest=l.w.slice(n).map((w,i)=>({...w,t:n?w.t:T[i]}));const star=/^[*"“'‘`+”’]/.test(l.w[0].t)&&h.name==='주일예배',prev=o.rows.at(-1);
      let txt=rest.map(w=>w.t).join(' ');
      if(!k){const cols=l.w[0].x0<h.x0+H*1.2&&rest.length>1&&sq(rest[0].t).length<=2;if(cols){rest=rest.slice(1);txt=rest.map(w=>w.t).join(' ')}
        const has=x=>o.rows.some(r=>r.k===x),p=prev?.k;
        if(scripture(tidy(txt))&&!has('본문')&&h.name!=='주일예배')k='본문';
        else if(/임헌규/.test(txt)&&!has('설교')&&(has('제목')||has('본문')))k='설교';
        else if(p==='본문')k='제목';else if(!p)k=o.name==='예배 봉사자'?'대표기도':'찬양';else if(p==='찬양')k='기도';else if(p==='기도'&&h.name!=='주일예배')k='특송';else if(p==='대표기도')k='특송';
        else if(p==='특송'&&(cols||o.name==='예배 봉사자'))k=o.name==='예배 봉사자'?'주일안내':'간증';else if(p==='주일안내')k='봉헌';
        else if(prev){prev.v=[prev.v,txt].filter(Boolean).join(' ');continue}else continue}
      if(k===prev?.k){prev.v=[prev.v,txt].filter(Boolean).join(' ');continue}
      const r={k,star,v:txt,by:''};
      if(dates&&/^(대표기도|특송)$/.test(k)){const g=dates.map(()=>[]);for(const w of rest){const c=(w.x0+w.x1)/2,i=dates.reduce((b,d,i)=>Math.abs(d.x-c)<Math.abs(dates[b].x-c)?i:b,0);if(!/^\d+$/.test(w.t))g[i].push(w.t)}r.v=dates.map((d,i)=>g[i].length?`${d.t} ${tidy(g[i].join(' '))}`:'').filter(Boolean).join(', ')}
      else if(o.name==='예배 봉사자')r.v=tidy(txt).split(' ').flatMap(n=>/^[가-힣]+$/.test(n)&&n.length>3&&n.length%3===0?n.match(/.{3}/g):n).join(', ');
      else if(h.name==='주일예배'){/* 점선을 기준으로 내용과 맡은 분을 나눕니다 */
        const sp=seps.filter(s=>Math.abs(s.y-l.cy)<H*.8).sort((a,b)=>a.x0-b.x0),last=sp.at(-1);
        if(last&&rest.some(w=>w.x0>last.x0)){r.by=rest.filter(w=>(w.x0+w.x1)/2>last.x1-H*.3).map(w=>w.t).join(' ');r.v=rest.filter(w=>(w.x0+w.x1)/2<=last.x1-H*.3).map(w=>w.t).join(' ')}
        else splitBy(r,txt)}
      o.rows.push(r)}
    out.push(o)}
  return finish(out)}
const WHO=/^(.*?)\s*(다같이|집례자|\S+\s*(?:목사|전도사|간사|권사|집사|장로|형제|자매|성도|선교사|교사))$/;
function splitBy(r,s){const p=s.split(/[·․‥…]{2,}|\.{3,}|\t+/).map(tidy).filter(Boolean);if(p.length>1){r.by=p.pop();r.v=p.join(' ')}else{const m=tidy(s).match(WHO);if(m){r.v=m[1];r.by=m[2]}else{r.v='';r.by=tidy(s)}}}

/* ---- 교회 소식, 교회 계좌, 목회 일정 ----
   줄의 글만 보고 찾습니다. used에는 쓴 줄의 번호를 담아 예배 순서로 읽지 않게 합니다 */
const TIME=()=>/(월\s*[-~–]\s*토|(?<![가-힣])[월화수목금토일잎인입록즉](?:\s*[({\[]\s*\d\s*[)}\]])?)\s*[.,'"]?\s*(오\s*[전젼건천후우추])\s*(\d[\d:;.%*]{1,5})/g;
const clock=m=>{/* 가운데 점(:)을 숫자로 잘못 읽기도 합니다 */const z=m[3],d=z.replace(/\D/g,'');let h,n;const c=z.match(/^(\d{1,2})[:;.](\d\d)$/);if(c)[h,n]=[+c[1],c[2]];else if(d.length===3)[h,n]=[+d[0],d.slice(1)];else if(d.length===5)[h,n]=[+d.slice(0,2),d.slice(3)];else if(d.length===4&&(+d.slice(0,2)>12))[h,n]=[+d[0],d.slice(2)];else return null;if(h<1||h>12||+n>59||+n%5)return null;return`${sq(m[1]).replace(/[{\[]/,'(').replace(/[}\]]/,')').replace(/[~–]/,'-').replace(/^[잎인입]/,'일').replace(/^[록즉]/,'목')} ${/[전젼건천]$/.test(m[2])?'오전':'오후'} ${h}:${n}`};
const BANK=/(하나은행|국민은행|신한은행|우리은행|기업은행|농\s*협(?:은행)?|수\s*협(?:은행)?|신\s*협|새마을금고|우체국|카카오뱅크|토스뱅크|[가-힣]{2,4}은행|협)\s*[|:]?\s*(\d[\d\- ]{8,}\d)\s*[|:]?\s*(.*)$/;
export function extras(lines){const news=[],accts=[],meets=[],used=new Set();let n=null,inN=false,name='';
  const stop=()=>{n=null;inN=false};
  lines.forEach((s,i)=>{const q=sq(s);if(!q)return;
    if(/^교회소식/.test(q)){inN=true;n=null;used.add(i);return}if(/^목회일정/.test(q)){stop();name='';used.add(i);return}
    const b=s.match(BANK);if(b){stop();let k=sq(b[1]);if(k==='협')k='농협';accts.push({k,v:b[2].replace(/\s+/g,'').replace(/-+/g,'-'),by:tidy(b[3]).replace(/[^가-힣A-Za-z ()]/g,'').trim()});used.add(i);return}
    const ms=[...s.matchAll(TIME())].map(m=>({m,v:clock(m)})),body=inN||n;
    /* 표의 한 줄: 이름과 시간이 번갈아 나오고, 문장이 아닙니다 */
    if(ms.length&&!(body&&/(니다|에서|으로|주일)/.test(q))&&!/성전|예배실/.test(q)){let p=0,hit=false;for(const{m,v}of ms){const k=sq(s.slice(p,m.index)).replace(/[^가-힣\d·.\-,]/g,'').replace(/^(기수모임|모임|시간)+(?=.)/,'').replace(/^[·.\-,]+|[·.\-,]+$/g,'')||name;p=m.index+m[0].length;name='';if(v&&k&&k.length<9){meets.push({k:k.replace(/^(\d)[-.,](\d기)/,'$1·$2'),v});hit=true}}if(hit){stop();used.add(i);return}}
    const h=s.match(/^\W{0,2}(\d{1,2})\s*[.,]\s*(\D.*?)\s*[:;]?\s*$/),t2=!h&&inN&&q.length<22&&/[:;]$/.test(q);
    if((h&&(+h[1]===news.length+1||(!news.length&&+h[1]<4)||inN||(n&&+h[1]>news.length&&+h[1]<news.length+3))&&q.length<32&&!/니다/.test(q)&&!/편|장$/.test(q)&&(inN||n||h[1]==='1'||/[:;]\s*$/.test(s)))||t2){n={title:tidy(h?h[2]:s).replace(/[:;]$/,'').trim(),l:[]};news.push(n);used.add(i);return}
    if(inN||n){if(/^(예배안내|예배봉사자|부서별)/.test(q)||(!n&&heading(s))){stop();return}if(/^교회계좌/.test(q)){stop();used.add(i);return}if(n&&!/^(모임|시간|기수모임|기수장)+$/.test(q))n.l.push(s.trim());used.add(i);return}
    if(/^(모임|시간|기수모임|교회계좌)+$/.test(q)){used.add(i);return}
    if(meets.length||/^(만나)$/.test(q))name=q.length<9?q:''});
  /* 종이 폭 때문에 나뉜 줄은 잇고, 문장이 끝난 곳에서만 줄을 바꿉니다 */
  const flow=l=>l.map(x=>x.replace(/^[“”"'‘’*\s]+(?=[가-힣])/,'').replace(/[“”"]+/g,'').replace(/[_|~ㆍ、ㅣ]+/g,' ').replace(/\s+/g,' ').replace(/(오전|오후)\s*(\d)/g,'$1 $2').replace(/([\d?]시)예(?=\s)/g,'$1에').replace(/전예서(?=\s)/g,'전에서').trim()).filter(x=>/[가-힣]/.test(x)).reduce((a,x)=>a?a+(/[.!?]$/.test(a)?'\n':' ')+x:x,'');
  return{x:{news:news.map(o=>({title:o.title,body:flow(o.l)})).filter(o=>o.title),accts,meets},used}}
/* 낱말을 줄로 묶습니다. 종이가 조금 휘어도 옆 낱말의 높이를 따라갑니다 */
function toLines(words){const hs=words.map(w=>w.y1-w.y0).sort((a,b)=>a-b),H=hs[hs.length>>1]||1,ls=[];
  for(const w of [...words].sort((a,b)=>a.x0-b.x0)){const c=(w.y0+w.y1)/2;let b=null,bd=H*.6;for(const l of ls){const z=l.at(-1),d=Math.abs((z.y0+z.y1)/2-c)+Math.max(0,w.x0-z.x1)*.01;if(w.x0>z.x0&&d<bd){bd=d;b=l}}b?b.push(w):ls.push([w])}
  const cy=l=>l.reduce((s,w)=>s+(w.y0+w.y1)/2,0)/l.length;return ls.sort((a,b)=>cy(a)-cy(b))}
function readPage(words,W,seps,loose,text){const ls=toLines(words.filter(w=>w.y1-w.y0>3)),H=words.map(w=>w.y1-w.y0).sort((a,b)=>a-b)[words.length>>1]||1,say=l=>l.map((w,i)=>(i&&(loose===true||w.x0-l[i-1].x1>H*.12)?' ':'')+w.t).join(''),{x,used}=extras(ls.map(say)),big=x.news.length>1||x.meets.length>3||x.accts.length>0,drop=new Set(big?[...used].flatMap(i=>ls[i]):[]);
  const o=fromWords(words.filter(w=>!drop.has(w)),W,seps,loose);o.extra=big?x:null;if(text){const y=extras(text.split('\n').map(s=>s.replace(/\s{4,}\S{1,4}(\s.*)?$/,''))).x;if(big||y.news.length>1||y.meets.length>3)o.extra={news:y.news.length?y.news:x.news,accts:[...y.accts,...x.accts],meets:[...y.meets,...x.meets]}}return o}
const amount=x=>x?x.news.length*2+x.accts.length*2+x.meets.length+x.news.reduce((s,n)=>s+(n.body?1:0),0):0;
/* 여러 번, 여러 장 읽은 것 가운데 더 온전한 것을 고르고 빠진 것을 채웁니다 */
const mode=l=>{const c=new Map();for(const v of l)c.set(v,(c.get(v)||0)+1);return[...c].sort((a,b)=>b[1]-a[1]||b[0].length-a[0].length)[0]?.[0]};
export function mergeExtra(list){list=list.filter(Boolean);if(!list.length)return null;const out={news:[],accts:[],meets:list.flatMap(x=>x.meets),photo:list.some(x=>x.photo)},all=list.flatMap(x=>x.news);
  const top=[...list].sort((a,b)=>b.news.length-a.news.length||noise(a.news)-noise(b.news))[0].news;
  /* 같은 소식을 여러 번 읽었으면 나머지와 가장 비슷한 것을 고릅니다 */
  const mid=l=>[...l].sort((a,b)=>l.reduce((s,x)=>s+dist(x,a)-dist(x,b),0)||0)[0];
  const clear=l=>{const g=l.filter(s=>!/[?<>{}=%\[\]]/.test(s));return g.length?g:l};
  out.news=top.map(n=>{const c=all.filter(m=>near(m.title,n.title));return{title:mode(c.map(m=>m.title)),body:mid(clear(c.map(m=>m.body).filter(Boolean)))||n.body}});
  for(const k of new Set(list.flatMap(x=>x.accts.map(a=>a.k)))){const l=list.flatMap(x=>x.accts).filter(a=>a.k===k);out.accts.push({k,v:mode(l.map(a=>a.v)),by:mode(l.map(a=>a.by).filter(Boolean))||''})}
  return out}
const noise=l=>l.reduce((s,n)=>s+(n.body.match(/[^가-힣\d\s.,()\-:~]/g)||[]).length*2+(n.body.match(/(^|\s)[가-힣\d](?=\s|$)/g)||[]).length+(n.body?0:20)-n.body.length*.02,0);
/* 표본(늘 같은 소식, 모임 시간)과 지난 계좌에 맞춰 바로잡습니다. sure는 표본과 똑같이 읽혀 확인이 필요 없는 칸입니다 */
export function settle(x,{news=[],meets=[],accts=[]}){const like=(a,b)=>1-dist(sq(a),sq(b))/Math.max(sq(a).length,sq(b).length,1);
  const N=x.news.map(n=>{if(!x.photo)return{...n,sure:true};const b=news.find(s=>like(n.title,s.title)>.6&&like(n.body,s.body)>.6);return b?{title:b.title,body:b.body,sure:like(n.body,b.body)>.97}:{...n,sure:false}});
  const M=meets.map(g=>({name:g.name,info:'',rows:g.rows.map(r=>({k:r.k,v:r.v,by:'',sure:false,got:[]}))})),all=M.flatMap(g=>g.rows),flat=s=>sq(s).replace(/[·.\-,]/g,'');
  for(const m of x.meets){const f=flat(m.k),r=all.find(r=>flat(r.k)===f)||(/\d/.test(f)?null:all.find(r=>flat(r.k).length>2&&(dist(flat(r.k),f)===1||(f.length>2&&f.endsWith(flat(r.k))))));
    if(r)r.got.push(m.v);else if(!x.photo&&/^[가-힣\d]/.test(m.k)){const n={k:m.k,v:m.v,by:'',got:[m.v]};M[/\d기/.test(m.k)?M.length-1:0].rows.push(n);all.push(n)}}
  for(const r of all){const v=mode(r.got);if(v)r.v=v===r.v||r.got.filter(z=>z===v).length>r.got.filter(z=>z===r.v).length?v:r.v;r.sure=!x.photo||(!!v&&v===mode(r.got)&&r.v===v)}
  /* 파일에 일정이 통째로 있으면 파일에 있는 모임만 남깁니다 */
  if(!x.photo&&x.meets.length>7)for(const g of M)g.rows=g.rows.filter(r=>r.got.length);for(const r of all)delete r.got;
  const A=x.accts.map(a=>{const b=accts.find(b=>b.k===a.k&&b.v);return{...a,sure:!!b&&b.v===a.v&&b.by===a.by,diff:!!b&&b.v!==a.v}});
  return{news:N,meets:x.meets.length?M:null,accts:A}}

/* ---- 글의 차례로 읽기 (한글, 워드): 표의 칸 하나가 한 줄입니다 ---- */
export function fromLines(lines){lines=lines.flatMap(s=>s.split('\n'));const E=extras(lines.map(s=>s.replace(/[\u0000-\u0008\u000b-\u001f]/g,' '))),big=amount(E.x)>1;if(big)lines=lines.map((s,i)=>E.used.has(i)?'':s);const out=[];let o=null,r=null,cols=null;
  for(let s of lines){s=s.replace(/[\u0000-\u0008\u000b-\u001f]/g,' ').trim();if(!s)continue;const n=heading(s);
    if(n&&!/안내$/.test(sq(s).replace('예배봉사자안내',''))){o={name:n,info:s.replace(new RegExp('^\\W*'+[...sq(n)].join('\\s*')+'(\\s*안내)?'),''),rows:[]};out.push(o);r=null;cols=null;continue}
    if(/^부서별|^예배안내/.test(sq(s))){o=null;continue}
    if(!o)continue;if(/표는.*일어나/.test(s))continue;
    if(!o.rows.length&&/(오전|오후)\s*\d/.test(s)){o.info+=' '+s;continue}
    if(o.name==='예배 봉사자'){if(/^\d{1,2}월$/.test(s))continue;if(/^\d{1,2}\/\d{1,2}$/.test(s)){(cols??=[]).push(s);continue}}
    const star=/^\*/.test(s),t=s.replace(/^\*\s*/,''),k=label(t),m=!k&&t.match(new RegExp('^('+LABELS.map(l=>[...l].join('\\s*')).join('|')+')(?=[\\s·․‥….\\t])(.+)$'));
    if(k){r={k,star,v:'',by:'',l:[]};o.rows.push(r);continue}
    if(m){r={k:sq(m[1]),star,v:'',by:'',l:[]};if(o.name==='주일예배')splitBy(r,m[2]);else r.v=tidy(m[2]);o.rows.push(r);continue}
    if(r){r.l.push(s);if(o.name==='예배 봉사자'&&cols&&/^(대표기도|특송)$/.test(r.k))r.v=r.l.slice(0,cols.length).map((x,i)=>`${cols[i]} ${x}`).join(', ');else if(o.name==='예배 봉사자')r.v=r.l.join(' ').split(/[\s,]+/).join(', ');else if(o.name==='주일예배'){if(r.l.length>1){r.by=r.l.at(-1);r.v=r.l.slice(0,-1).join(' ')}else splitBy(r,s)}else r.v=r.l.join(' ')}}
  const res=finish(out);res.extra=big?E.x:null;return res}

/* ---- 사진 ---- */
let worker;
async function ocr(){return worker??=(async()=>{const T=(await import(CDN+'tesseract.js@5.1.1/dist/tesseract.esm.min.js')).default;return T.createWorker('kor',1,{langPath:CDN+'@tesseract.js-data/kor@1.0.0/4.0.0_best_int',workerPath:CDN+'tesseract.js@5.1.1/dist/worker.min.js',corePath:CDN+'tesseract.js-core@5.1.1'})})().catch(e=>{worker=null;throw e})}
/* 표의 선과 점선은 글자를 헷갈리게 하므로 지웁니다. 점선의 자리는 칸을 나눌 때 씁니다 */
export function clean(c){const W=c.width,H=c.height,g=c.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,W,H),d=im.data,b=new Uint8Array(W*H);
  for(let i=0;i<W*H;i++){const n=i*4,l=d[n]*.3+d[n+1]*.59+d[n+2]*.11;b[i]=l<150?1:0}
  const kill=new Uint8Array(W*H),hr=W*.055|0,vr=H*.034|0;
  for(let y=0;y<H;y++)for(let x=0,s=0;x<=W;x++)if(x===W||!b[y*W+x]){if(x-s>hr)for(let i=s;i<x;i++)for(let k=-2;k<3;k++)if(y+k>=0&&y+k<H)kill[(y+k)*W+i]=1;s=x+1}
  for(let x=0;x<W;x++)for(let y=0,s=0;y<=H;y++)if(y===H||!b[y*W+x]){if(y-s>vr)for(let i=s;i<y;i++)for(let k=-2;k<3;k++)if(x+k>=0&&x+k<W)kill[i*W+x+k]=1;s=y+1}
  const seen=new Uint8Array(W*H),dots=[],st=[],lim=Math.max(4,H/210);
  for(let i=0;i<W*H;i++){if(!b[i]||seen[i]||kill[i])continue;let x0=W,x1=0,y0=H,y1=0;const px=[];st.push(i);seen[i]=1;while(st.length){const p=st.pop(),x=p%W,y=p/W|0;px.push(p);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(const q of[p-1,p+1,p-W,p+W])if(q>=0&&q<W*H&&b[q]&&!seen[q]&&!kill[q]){seen[q]=1;st.push(q)}}
    if(x1-x0<lim&&y1-y0<lim)dots.push({x:(x0+x1)/2,y:(y0+y1)/2,px})}
  dots.sort((a,b)=>a.x-b.x);const seps=[],R=H/45;
  for(const p of dots){const s=seps.find(s=>p.x-s.x1<R&&Math.abs(p.y-s.ly)<R/7);if(s){s.x1=p.x;s.ly=p.y;s.p.push(p)}else seps.push({x0:p.x,x1:p.x,ly:p.y,p:[p]})}
  const real=seps.filter(s=>s.p.length>=3&&s.x1-s.x0>R*.5);
  for(const s of real){s.y=s.p.reduce((a,p)=>a+p.y,0)/s.p.length;for(const p of s.p)for(const i of p.px)for(let k=-2;k<3;k++)for(let j=-2;j<3;j++)if(i+k*W+j>=0&&i+k*W+j<W*H)kill[i+k*W+j]=1}
  for(let i=0;i<W*H;i++)if(kill[i]){const n=i*4;d[n]=d[n+1]=d[n+2]=255}
  g.putImageData(im,0,0);return real}
export async function fromImage(src,log){const im=new Image();im.src=src;await im.decode();const k=Math.min(1.6,2400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*k;c.height=im.naturalHeight*k;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
  const seps=clean(c),w=await ocr();const all=[],ex=[];let best=[],score=-1,raw='';
  for(const m of['6','11']){await w.setParameters({tessedit_pageseg_mode:m,preserve_interword_spaces:'1'});const r=(await w.recognize(c,{},{text:true,blocks:true})).data,ws=(r.words||r.blocks.flatMap(b=>b.paragraphs.flatMap(p=>p.lines.flatMap(l=>l.words)))).map(x=>({t:x.text,...x.bbox}));log?.push({W:c.width,seps:seps.map(s=>({x0:s.x0,x1:s.x1,y:s.y})),words:ws});const o=readPage(ws,c.width,seps,true,r.text),n=o.reduce((s,x)=>s+2+x.rows.filter(r=>r.v||r.by).length,0);all.push({o,n});ex.push(o.extra);raw+='\n--'+m+'\n'+r.text;if(n>score){best=o;score=n}}
  best=merge(all.sort((a,b)=>b.n-a.n).map(x=>x.o));
  /* 예배 순서가 없는 쪽(소식, 일정)이나 어두운 사진은 명암을 고르게 한 뒤 한 번 더 읽습니다 */
  if(score<12){const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const h=d.getContext('2d',{willReadFrequently:true});h.drawImage(im,0,0,d.width,d.height);even(d);clean(d);for(const m of['6','4','11']){await w.setParameters({tessedit_pageseg_mode:m,preserve_interword_spaces:'1'});const r=(await w.recognize(d,{},{text:true,blocks:true})).data,ws=(r.words||r.blocks.flatMap(b=>b.paragraphs.flatMap(p=>p.lines.flatMap(l=>l.words)))).map(x=>({t:x.text,...x.bbox}));log?.push({even:m,W:d.width,seps:[],words:ws});raw+='\n--고르게 '+m+'\n'+r.text;{const e=readPage(ws,d.width,[],true,r.text).extra;if(e){if(m==='11')e.news=[];else if(e.news.length)for(const o of ex)if(o&&!o.even)o.news=[];e.even=true;ex.unshift(e)}}}c.getContext('2d').drawImage(d,0,0)}
  best.extra=mergeExtra(ex);if(best.extra)best.extra.photo=true;best.raw=raw;best.canvas=c;return best}
/* 둘레의 종이 밝기로 나눠, 그늘진 곳의 글자도 똑같이 검게 만듭니다 */
export function even(c){const W=c.width,H=c.height,g=c.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,W,H),d=im.data,I=new Float64Array((W+1)*(H+1)),L=new Float32Array(W*H),R=Math.round(W/36);
  for(let y=0;y<H;y++){let s=0;for(let x=0;x<W;x++){const n=(y*W+x)*4,l=L[y*W+x]=d[n]*.3+d[n+1]*.59+d[n+2]*.11;s+=l;I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+s}}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=Math.max(0,x-R),b=Math.min(W,x+R+1),t=Math.max(0,y-R),u=Math.min(H,y+R+1),m=(I[u*(W+1)+b]-I[t*(W+1)+b]-I[u*(W+1)+a]+I[t*(W+1)+a])/((b-a)*(u-t)),v=Math.max(0,Math.min(255,(L[y*W+x]/m-.55)/.37*255)),n=(y*W+x)*4;d[n]=d[n+1]=d[n+2]=v}
  g.putImageData(im,0,0)}

/* 두 번 읽은 결과를 합칩니다: 빠진 예배와 줄을 서로 채웁니다 */
const nDates=s=>(s.match(/\d+\/\d+/g)||[]).length,junk=s=>(s.match(/[^가-힣\d\s:,()\-./]/g)||[]).length+(/^[가-힣]{1,2}\s?[^가-힣\s]/.test(s)?1:0);
export function merge([a,...rest]){const out=(a||[]).map(o=>({...o,rows:o.rows.map(r=>({...r})),infos:o.infos||[o.info]}));
  for(const b of rest)for(const o of b){const m=out.find(x=>x.name===o.name);if(!m){out.push({...o,infos:o.infos||[o.info]});continue}m.infos.push(...(o.infos||[o.info]));
    o.rows.forEach((r,i)=>{const q=m.rows.find(x=>x.k.replace('*','')===r.k.replace('*',''));if(!q){let at=m.rows.length;for(let j=i-1;j>=0;j--){const z=m.rows.findIndex(x=>x.k===o.rows[j].k);if(z>=0){at=z+1;break}}m.rows.splice(at,0,r);return}
      if(!q.v&&r.v&&!q.by)q.v=r.v;if(q.v&&r.v.length-q.v.length===1&&r.v.startsWith(q.v))q.v=r.v;if(!q.by&&r.by)q.by=r.by;if(nDates(r.v)>nDates(q.v)||(q.v&&r.v&&junk(q.v)>junk(r.v)))q.v=r.v})}
  return out}
/* 교회에서 쓰는 이름과 앱의 설교 목록으로 바로잡습니다. fixes에는 바꾼 것을 남깁니다 */
const jam=s=>s.normalize('NFD');
const near=(a,b)=>dist(sq(a),sq(b))/Math.max(1,sq(b).length)<.34;
export const OFF=(n,d)=>/주일/.test(n)?0:/수요/.test(n)?3:/목요/.test(n)?4:/금요/.test(n)?5:/토요|대학처/.test(n)?6:/성탄/.test(n)?[0,1,2,3,4,5,6].find(i=>new Date(Date.parse(d)+i*864e5).toISOString().slice(5,10)==='12-25'):/송구영신|송년/.test(n)?[0,1,2,3,4,5,6].find(i=>new Date(Date.parse(d)+i*864e5).toISOString().slice(5,10)==='12-31'):undefined;
const at=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
export function weekOf(orders,serm){let best=null,top=0;for(const d of serm.keys()){if(new Date(d+'T00:00Z').getUTCDay())continue;let s=0;for(const o of orders){const f=OFF(o.name,d);if(f==null)continue;const x=serm.get(at(d,f));if(!x)continue;for(const r of o.rows){const k=r.k.replace('*','');if(/^(본문|성경봉독)$/.test(k)&&r.v&&sq(r.v)===sq(x.r))s+=2;if((k==='제목'||(k==='설교'&&f===0))&&r.v&&near(r.v,x.t))s+=2}}if(s>top){top=s;best=d}}return best}
export function repair(orders,{day,serm,known=[],base=[]}){const fixes=[],set=new Set(known.map(sq));
  const word=w=>{const q=sq(w);if(set.has(q)||q.length<3||/\d/.test(q))return w;const c=[...set].filter(k=>k.length>2&&Math.abs(k.length-q.length)<1&&dist(jam(k),jam(q))===1);if(c.length!==1)return w;fixes.push(`${q} → ${c[0]}`);return c[0]};
  const glue=s=>s.replace(/(^|[\s,])([가-힣]{1,2})\s([가-힣]{1,2})(?=\s|,|$)/g,(m,p,a,b)=>a.length+b.length===3?p+a+b:m).replace(/([가-힣]{2,})\s([가-힣])(?=\s|,|$)/g,'$1$2');
  for(const o of orders){const bs=base.find(x=>x.name===o.name);
    if(o.infos){const P=/세종|자성|제주/,want=/(오전|오후)\s?(\d{1,2}):(\d\d)/,c=o.infos.filter(i=>want.test(i)&&+i.match(want)[2]<13).sort((a,b)=>b.match(want)[2].length-a.match(want)[2].length)[0],tm=c?.match(want),place=['세종성전','자성성전','제주성전'].find(p=>o.infos.some(i=>sq(i).includes(p)))||['세종성전','자성성전','제주성전'].find(p=>o.infos.some(i=>[...sq(i)].some((_,n)=>dist(sq(i).slice(n,n+4),p)===1&&P.test(p))))||'';
      const bt=bs?.info.match(want);o.info=o.name==='예배 봉사자'?'':[tm?`${tm[1]} ${tm[2]}:${tm[3]}`:bt?.[0]||'',place==='자성성전'?'대전 자성성전':place||(o.name==='주일예배'?'세종성전':'')].filter(Boolean).join(' ');delete o.infos}
    const f=day?OFF(o.name,day):undefined,x=f==null?null:serm.get(at(day,f)),sc=o.rows.find(r=>/^(본문|성경봉독)$/.test(r.k.replace('*',''))),same=x&&sc&&sq(sc.v)===sq(x.r);
    for(const r of o.rows){const k=r.k.replace('*','');
      if(bs){const b=bs.rows.find(y=>y.k.replace('*','')===k);if(b?.k.startsWith('*')&&!r.k.startsWith('*'))r.k='*'+k}
      if((k==='제목'||(k==='설교'&&f===0))){if(x&&(same||near(r.v,x.t)))r.v=x.t;if(/임\s?헌/.test(r.by))r.by='임헌규 목사';continue}
      if(/^(본문|성경봉독|교독문)$/.test(k)){if(k!=='교독문'&&x&&near(r.v,x.r))r.v=x.r;continue}
      if(/임\s?헌/.test(r.by)&&/목사/.test(r.by))r.by='임헌규 목사';if(k==='설교'){if(/임\s?헌/.test(r.v)&&/목사/.test(r.v))r.v='임헌규 목사';continue}
      for(const c of['v','by']){if(!r[c])continue;let s=glue(r[c]);if(k==='특송')s=s.replace(/^송(?=\s|대학)\s*/,'').replace(/(\d+\/\d+)\s\d+\s/g,'$1 ');if(/찬양$/.test(k)&&!/[\d,]/.test(s)&&!/(목사|전도사|간사|집사|권사)/.test(s))s=sq(s);if(/^(특송|간증)$/.test(k)&&!/\d\/\d/.test(s))s=s.split(/,\s*|\s+(?![\d])(?!형제|자매|전도사|간사|집사|권사|목사|장로|부\b)/).filter(w=>!/^\d+$/.test(w)).join(', ');if(/임헌규/.test(sq(s)))s=s.replace(/임\s*헌\s*규/,'임헌규');r[c]=s.replace(/[가-힣]+/g,word)}}}
  const ord=n=>{const i=base.findIndex(b=>b.name===n);return n==='예배 봉사자'?99:i<0?(OFF(n,day||'2026-12-20')??50):OFF(n,day||'2026-12-20')??i};orders.sort((a,b)=>ord(a.name)-ord(b.name));return[...new Set(fixes)]}

/* ---- 파일 ---- */
export async function fromPdf(pdf){const out=[],ex=[];for(let n=1;n<=Math.min(12,pdf.numPages);n++){const p=await pdf.getPage(n),v=p.getViewport({scale:2}),t=await p.getTextContent();const ws=[],seps=[];
    for(const i of t.items){if(!i.str.trim())continue;const[a,b,,,e,f]=i.transform,h=Math.hypot(a,b)*2,x=e*2,y=v.height-f*2;/* 글 조각을 낱말로 나눕니다 */let q=0;const u=i.width*2/i.str.length;for(const m of i.str.matchAll(/([·․‥….]{3,})|([^\s\u0000-\u001f·․‥…]+)/g)){q=x+m.index*u;const x1=q+m[0].length*u;if(m[1]||/^\.{3,}$/.test(m[0]))seps.push({x0:q,x1,y:y-h*.4});else ws.push({t:m[0],x0:q,x1,y0:y-h*.85,y1:y+h*.1})}}
    /* 두 쪽을 나란히 놓은 가로 종이는 반으로 나눠 읽습니다 */const mid=v.width/2,wide=v.width>v.height*1.2;for(const f of wide?[a=>a.x0<mid,a=>a.x0>=mid]:[()=>true]){const o=readPage(ws.filter(f),v.width,seps.filter(f),.14);out.push(...o);ex.push(o.extra)}}const res=merge([out.slice(0,0),out]);res.extra=mergeExtra(ex);return res}
const xmlLines=(x,para,text)=>{const d=new DOMParser().parseFromString(x,'application/xml');return[...d.getElementsByTagName('*')].filter(n=>n.localName===para).map(p=>[...p.getElementsByTagName('*')].filter(n=>n.localName===text||n.localName==='tab').filter(n=>{let q=n.parentNode;while(q&&q.localName!==para)q=q.parentNode;return q===p}).map(n=>n.localName==='tab'&&n.localName!==text?'\t':n.textContent).join(''))};
export async function fromDoc(file){const b=new Uint8Array(await file.arrayBuffer());
  if(b[0]===0x50&&b[1]===0x4b){const{unzipSync,strFromU8}=await import(CDN+'fflate@0.8.2/esm/browser.js'),z=unzipSync(b,{filter:f=>/word\/document\.xml$|Contents\/section\d+\.xml$/.test(f.name)&&f.originalSize<3e7}),names=Object.keys(z).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));return fromLines(names.flatMap(n=>xmlLines(strFromU8(z[n]),'p','t')))}
  if(b[0]===0xd0&&b[1]===0xcf){await new Promise((r,j)=>{if(window.CFB)return r();const s=document.createElement('script');s.src=CDN+'cfb@1.2.2/dist/cfb.min.js';s.crossOrigin='anonymous';s.onload=r;s.onerror=j;document.head.append(s)});
    const c=window.CFB.read(b,{type:'array'}),fh=window.CFB.find(c,'FileHeader')?.content;if(!fh)throw Error('hwp');const fl=fh[36];if(fl&2)throw Error('locked');const out=[];
    for(let n=0;;n++){const e=window.CFB.find(c,'/BodyText/Section'+n);if(!e)break;let x=new Uint8Array(e.content);if(fl&1){const{inflateSync}=await import(CDN+'fflate@0.8.2/esm/browser.js');x=inflateSync(x)}out.push(...hwpText(x))}return fromLines(out)}
  throw Error('kind')}
/* HWP 5.0 본문: 문단 글자 기록(67번)만 읽습니다 */
export function hwpText(x){const v=new DataView(x.buffer,x.byteOffset,x.byteLength),out=[];let p=0;while(p+4<=x.length){const h=v.getUint32(p,true);p+=4;let n=h>>>20;if(n===4095){n=v.getUint32(p,true);p+=4}if((h&1023)===67){let s='';for(let i=p;i+1<p+n&&i+1<x.length;){const c=v.getUint16(i,true);if(c>=32){s+=String.fromCharCode(c);i+=2}else if(c===9){s+='\t';i+=16}else if(c===10||c===13||c===0||(c>=24&&c<=31)){if(c>=24)s+=' ';i+=2}else i+=16}out.push(...s.split('\n'))}p+=n}return out}
