import{aS as e,r as t,aT as o,$ as a,aU as s,aV as n,aW as r,aX as i,an as l,ak as c,a2 as d,Z as u,J as m,q as p,O as f,Y as h,n as g,am as b,aO as w,aY as x,U as j,aZ as $,a_ as _,a$ as v,b0 as y,b1 as S}from"./main-Drf9sYsH.js";import{h as E}from"./presets-D-i9040f.js";import{G as M,L as k}from"./list-ordered-DoH0rKRJ.js";const z=1024**3,q={anima:2.2,flux:2.4,klein:2,krea:2.4,lumina:2.2,qwen:2.8,sd:1.6,sd2:1.6,sd3:2,wan:2.8,xl:1.3,zit:2.2},T={anima:5,flux:12,klein:8,krea:12,lumina:6,qwen:20,sd:2.2,sd2:2.6,sd3:6,wan:14,xl:6.9,zit:7},O=(e,t)=>e*t/1e6,B=["seed","cfg","steps","sampler","scheduler","denoise","lora","prompt"];let N={index:-1,jobs:[],running:!1,stopping:!1};const A=new Set,C=e=>{N={...N,...e};for(const t of A)t()},I=(e,t)=>C({jobs:N.jobs.map(o=>o.id===e?{...o,...t}:o)}),R=e=>(A.add(e),()=>A.delete(e)),L=()=>t.useSyncExternalStore(R,()=>N),P=(e,t)=>{const o=t.filter(e=>e.values.length>0);if(!o.length)return[];let a=[[]];for(const s of o){const e=[];for(const t of a)for(const o of s.values)e.push([...t,{field:s.field,lora:s.lora,value:o}]);a=e}return a.map(t=>({id:Math.random().toString(36).slice(2,9),set:t,status:"waiting",tab:e}))},V=(t,o,a)=>{const s=e(`${t}_seed`)??-1,n=s>=0?s:Math.floor(4294967295*Math.random());return Array.from({length:o},(e,t)=>String("random"===a?Math.floor(4294967295*Math.random()):n+t))},D=e=>[...(o(e)?.value||"").matchAll(/<lora:([^:>]+)(?::([\d.-]+))?[^>]*>/g)].map(e=>({name:e[1],weight:e[2]||"1"})),F=(e,t,o)=>{const a=new RegExp(`<lora:${s=t,s.replaceAll(/[$()*+.?[\\\]^{|}]/g,"\\$&")}(?::[\\d.-]+)?([^>]*)>`);var s;return a.test(e)?e.replace(a,`<lora:${t}:${o}$1>`):`${e}, <lora:${t}:${o}>`},G={cfg:"cfg_scale",denoise:"denoising_strength",seed:"seed",steps:"steps"},U={sampler:"sampling",scheduler:"scheduler"},J=e=>{const t={};for(const o of Object.values(G))t[`${e}_${o}`]=r(`${e}_${o}`)?.value??"";const a={};for(const o of Object.values(U))a[`${e}_${o}`]=i(`${e}_${o}`)??"";return{dropdowns:a,numbers:t,prompt:o(e)?.value??""}},W=async(e,t)=>{for(const[o,a]of Object.entries(t.numbers))r(o)&&l(r(o),a);for(const[o,a]of Object.entries(t.dropdowns))a&&i(o)!==a&&await c(o,a);l(o(e),t.prompt)},Q=async(e,t)=>{const{tab:a}=e;let s=t.prompt;for(const{field:o,lora:n,value:i}of e.set){const e=G[o]&&`${a}_${G[o]}`,t=U[o]&&`${a}_${U[o]}`;if(e){if(!r(e))throw new Error(`no ${o} input`);l(r(e),i)}else if(t){if(!(await c(t,i)))throw new Error(`${i}: not in the ${o} list`)}else"lora"===o&&n?s=F(s,n,i):"prompt"===o&&(s=i?`${s.replace(/[\s,]+$/,"")}, ${i}`:s)}l(o(a),s)},Y=e=>new Promise(t=>{let o="",a=0;const s=[],n=e=>{window.clearTimeout(a);for(const t of s)t();t(e)};a=window.setTimeout(()=>n("failed"),15e3),s.push(d.on("gen:start",({id:t,tab:s})=>{s!==e||o||(o=t,window.clearTimeout(a))}),d.on("gen:result",({id:e,result:t})=>{e===o&&n({images:t.images})}),d.on("gen:end",({id:e})=>{e===o&&(window.clearTimeout(a),a=window.setTimeout(()=>n("failed"),35e3))})),u(e)}),Z={add:e=>C({jobs:[...N.jobs,...e]}),clear:()=>C({jobs:N.jobs.filter(e=>"running"===e.status)}),remove:e=>C({jobs:N.jobs.filter(t=>t.id!==e||"running"===t.status)}),async start(e){if(N.running)return;if(!N.jobs.find(e=>"waiting"===e.status))return;C({running:!0,stopping:!1});const t=new Map;let o=0,a=0;for(;!N.stopping;){const e=N.jobs.findIndex(e=>"waiting"===e.status);if(e<0)break;const r=N.jobs[e];t.has(r.tab)||t.set(r.tab,J(r.tab)),C({index:e}),I(r.id,{status:"running"});try{await Q(r,t.get(r.tab)),await s(300);const e=await Y(r.tab);"failed"===e?(a++,I(r.id,{status:"failed"})):(o++,I(r.id,{status:"done",thumb:e.images[0]?await n(e.images[0],96):void 0}))}catch(i){a++,I(r.id,{error:i?.message||String(i),status:"failed"})}}for(const[s,n]of t)await W(s,n);const r=N.stopping;C({index:-1,running:!1,stopping:!1}),e?.({done:o,failed:a,stopped:r})},stop:(e=!1)=>{N.running&&(C({stopping:!0}),e&&a(N.jobs[N.index]?.tab))}},X=g(({css:e,token:t})=>({badge:e`
    cursor: default;

    display: inline-flex;
    gap: 6px;
    align-items: center;

    height: 24px;
    padding-inline: 8px;

    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: ${t.colorTextSecondary};
    white-space: nowrap;

    background: ${t.colorFillQuaternary};
    border: 1px solid ${t.colorBorderSecondary};
    border-radius: 12px;

    & > i {
      width: 7px;
      height: 7px;
      border-radius: 50%;
    }

    &.danger {
      color: ${t.colorError};
      border-color: ${t.colorErrorBorder};
      animation: lobe-oom-pulse 1.8s ease-in-out infinite;
    }

    &.warn {
      color: ${t.colorWarning};
    }

    @keyframes lobe-oom-pulse {
      50% {
        box-shadow: 0 0 0 3px ${t.colorErrorBg};
      }
    }

    @media (prefers-reduced-motion: reduce) {
      &.danger {
        animation: none;
      }
    }
  `,row:e`
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;

    width: 100%;
    margin-block-start: 8px;

    & .ant-btn {
      height: 24px;
      padding-inline: 8px;
      font-size: 12px;
    }
  `,tip:e`
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12px;
    font-variant-numeric: tabular-nums;

    & b {
      font-weight: 600;
    }
  `})),H=e=>e.toFixed(e>=10?0:1),K=t.memo(({tab:o})=>{const{cx:a,styles:s,theme:n}=X(),{t:r}=m(),[i,l]=t.useState(null),[c,d]=t.useState("unknown"),[u,f]=t.useState(),h=t.useRef(i);h.current=i;const g=t.useRef(c);if(g.current=c,t.useEffect(()=>{let e=!1,t=0;const o=async()=>{if(!document.hidden){try{const e=await fetch("/lobe/memory/status");if(e.ok){const t=await e.json();t.generating||l(t.gauges?.gpu||null)}}catch{}if(t++%3==0){const e=await x();d(e.arch)}}e||window.setTimeout(o,5e3)};return o(),()=>{e=!0}},[]),t.useEffect(()=>{const t=()=>{if(document.hidden||!h.current)return;const t=((e,t,o)=>{const a=q[t]??1.8,s=(o.webui??o.total)<z?T[t]??4:0,n=e.map(e=>({...e,decode:3.1*O(e.width,e.height)*e.batch,denoise:O(e.width,e.height)*a*e.batch})),r=Math.max(...n.map(e=>Math.max(e.decode,e.denoise)))+s,i=o.free/z,l=r/Math.max(i,.01),c=l>=1?"danger":l>=.75?"warn":"ok",d=n.at(-1),u=d.decode>=d.denoise;let m,p;if("danger"===c){const e=r/d.batch,t=Math.floor((.9*i-s)/Math.max(e-s/d.batch,.01));d.batch>1&&t>=1&&t<d.batch&&(m=t);const o=n[0];if("hires"===d.label){const e=.9*i-s,t=Math.max(3.1,a)*o.batch,n=Math.sqrt(Math.max(e,0)/t/O(o.width,o.height));n>=1&&(p=Math.floor(20*n)/20)}}return{fitBatch:m,fitScale:p,free:i,level:c,need:r,passes:n,vaePeak:u,weights:s}})((t=>{const o=e(`${t}_width`)||512,a=e(`${t}_height`)||512,s=Math.max(1,e(`${t}_batch_size`)||1),n=[{batch:s,height:a,label:"base",width:o}];if("txt2img"===t&&E()){const t=e("txt2img_hr_resize_x")||0,r=e("txt2img_hr_resize_y")||0,i=e("txt2img_hr_scale")||2,l=t>0?t:Math.round(o*i),c=r>0?r:t>0?Math.round(a*t/o):Math.round(a*i);n.push({batch:s,height:c,label:"hires",width:l})}return n})(o),g.current,h.current);f(e=>e&&JSON.stringify(e)===JSON.stringify(t)?e:t)};t();const a=window.setInterval(t,1e3);return()=>window.clearInterval(a)},[o,i,c]),t.useEffect(()=>{const e=b(`#${o}_generate`);return e?.classList.toggle("lobe-oom-danger","danger"===u?.level),()=>e?.classList.remove("lobe-oom-danger")},[u?.level,o]),!i||!u)return null;const j="danger"===u.level?n.colorError:"warn"===u.level?n.colorWarning:n.colorSuccess,$=[];return"ok"!==u.level&&u.vaePeak&&$.push(r("lab.oom.tipTiled")),u.fitBatch&&$.push(r("lab.oom.tipBatch",{n:u.fitBatch})),u.fitScale&&$.push(r("lab.oom.tipScale",{scale:u.fitScale})),p.jsx(w,{placement:"bottomLeft",title:p.jsxs("div",{className:s.tip,children:[p.jsx("b",{children:r(`lab.oom.${u.level}`)}),u.passes.map(e=>p.jsxs("span",{children:[r(`lab.oom.${e.label}`)," ",e.width,"×",e.height,e.batch>1?` ×${e.batch}`:"",": ",r("lab.oom.denoise")," ≈ ",H(e.denoise)," GB · VAE ≈ ",H(e.decode)," GB"]},e.label)),u.weights>0&&p.jsx("span",{children:r("lab.oom.weights",{gb:H(u.weights)})}),p.jsx("span",{children:r("lab.oom.free",{free:H(u.free),total:H(i.total/1024**3)})}),$.map(e=>p.jsxs("span",{children:["• ",e]},e)),p.jsx("span",{style:{opacity:.65},children:r("lab.oom.rough")})]}),children:p.jsxs("span",{className:a(s.badge,"ok"!==u.level&&u.level),children:[p.jsx("i",{style:{background:j}}),"VRAM ≈ ",H(u.need)," / ",H(u.free)," GB"]})})}),ee=t.memo(({flags:e,tab:t})=>{const{styles:o}=X(),{t:a}=m(),s=L(),n=s.jobs.filter(e=>"waiting"===e.status||"running"===e.status).length;return p.jsxs("div",{className:o.row,children:[e.oom&&p.jsx(K,{tab:t}),e.compare&&p.jsx(f,{icon:p.jsx(M,{size:13}),onClick:()=>d.emit("open:lab",{tool:"compare"}),size:"small",title:a("lab.compare.tip"),children:"A/B"}),e.timelapse&&p.jsx(f,{icon:p.jsx(h,{size:13}),onClick:()=>d.emit("open:lab",{tool:"timelapse"}),size:"small",title:a("lab.timelapse.tip"),children:a("lab.timelapse.button")}),e.queue&&p.jsxs(f,{icon:p.jsx(k,{size:13}),onClick:()=>d.emit("open:lab",{tool:"queue"}),size:"small",title:a("lab.queue.tip"),type:s.running?"primary":"default",children:[a("lab.queue.button"),n?` · ${s.running?`${s.index+1}/${s.jobs.length}`:n}`:""]})]})});let te=[];const oe=new Map,ae=new Set,se=e=>(ae.add(e),()=>ae.delete(e)),ne=()=>te,re=()=>t.useSyncExternalStore(se,ne),ie=()=>{const e=d.on("gen:start",({id:e})=>oe.set(e,[])),t=d.on("gen:progress",({id:e,info:t})=>{if(!t.preview)return;const o=oe.get(e)||[];o.at(-1)!==t.preview&&o.length<300&&o.push(t.preview),oe.set(e,o)}),o=d.on("gen:result",({id:e,result:t})=>{const o={...t,frames:oe.get(e)||[],id:e,time:Date.now()};oe.delete(e),te=[o,...te.filter(t=>t.id!==e)].slice(0,30),(()=>{for(const e of ae)e()})()}),a=d.on("gen:end",({id:e})=>window.setTimeout(()=>oe.delete(e),6e4));return()=>{e(),t(),o(),a()}},le=t.lazy(()=>y(()=>import("./CompareModal-C3MejuSQ.js"),[],import.meta.url)),ce=t.lazy(()=>y(()=>import("./TimelapseModal-DvAjDnd5.js"),[],import.meta.url)),de=t.lazy(()=>y(()=>import("./QueueModal-flUUVtSv.js"),[],import.meta.url)),ue=["txt2img","img2img"],me="lobe-lab-row",pe=`\n.${me} { width: 100%; flex: none !important; }\n/* the VRAM guess says this job will likely run out of memory */\n.lobe-oom-danger { box-shadow: 0 0 0 2px var(--lobe-oom, #ff4d4f) inset !important; }\n`,fe=(e,t)=>{const o=b(`#image_buttons_${e}`),a=o?.classList.contains("lobe-image-buttons-top")?o:b(`#${e}_generate_box`);return!!a&&(a.nextElementSibling!==t&&a.after(t),!0)},he=t.memo(({flags:e})=>{const{t:o}=m(),a=j($.currentSetting),[s,n]=t.useState({}),[r,i]=t.useState(),[l,c]=t.useState(new Set),[u,f]=_.useNotification({placement:"bottomRight"}),h=e.compare||e.oom||e.queue||e.timelapse;t.useEffect(()=>e.compare||e.timelapse?ie():void 0,[e.compare,e.timelapse]),t.useEffect(()=>{if(!h)return;const e=document.createElement("style");e.id="lobe-lab-style",e.textContent=pe,document.head.append(e);const t={};for(const s of ue){const e=document.createElement("div");e.className=me,e.id=`${s}_lobe_lab`,t[s]=e}n(t);let o=0;const a=window.setInterval(()=>{for(const e of ue)fe(e,t[e]);++o>60&&window.clearInterval(a)},1e3);for(const s of ue)fe(s,t[s]);return()=>{window.clearInterval(a),e.remove();for(const e of Object.values(t))e?.remove();n({})}},[h]),t.useEffect(()=>d.on("open:lab",({tool:e})=>{c(t=>new Set(t).add(e)),i(e)}),[]);const g=()=>i(void 0);return p.jsxs(p.Fragment,{children:[f,ue.map(t=>s[t]&&v.createPortal(p.jsx(ee,{flags:e,tab:t}),s[t],t)),p.jsxs(t.Suspense,{fallback:null,children:[l.has("compare")&&p.jsx(le,{onClose:g,open:"compare"===r}),l.has("timelapse")&&p.jsx(ce,{onClose:g,open:"timelapse"===r}),l.has("queue")&&p.jsx(de,{onClose:g,onDone:({done:e,failed:t,stopped:s})=>{const n=o(s?"lab.queue.stopped":"lab.queue.finished"),r=o("lab.queue.summary",{done:e,failed:t});if(u[t&&!e?"error":"success"]({description:r,message:n}),a.soundEnabled&&S({customUrl:a.soundCustomUrl,kind:t&&!e?"error":"done",name:a.soundName,volume:a.soundVolume}),document.hidden&&"Notification"in window&&"granted"===Notification.permission)try{new Notification(n,{body:r,tag:"lobe-queue"})}catch{}},open:"queue"===r})]})]})}),ge=Object.freeze(Object.defineProperty({__proto__:null,default:he},Symbol.toStringTag,{value:"Module"}));export{B as F,L as a,P as e,ge as i,D as p,Z as q,V as s,re as u};
