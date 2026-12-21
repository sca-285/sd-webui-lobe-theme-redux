import{aS as e,r as t,aT as o,$ as a,aU as n,aV as s,aW as r,aX as i,an as l,ak as c,aY as d,a2 as u,Z as m,aZ as p,J as f,q as h,O as b,Y as g,n as w,am as x,aO as j,a_ as $,U as y,a$ as _,b0 as v,b1 as S,b2 as M,b3 as E}from"./main-BkLQ6Ao_.js";import{h as k}from"./presets-D8lYTmho.js";import{G as q,L as z}from"./list-ordered-C5SssWwX.js";const O=1024**3,A={anima:2.2,flux:2.4,klein:2,krea:2.4,lumina:2.2,qwen:2.8,sd:1.6,sd2:1.6,sd3:2,wan:2.8,xl:1.3,zit:2.2},B={anima:5,flux:12,klein:8,krea:12,lumina:6,qwen:20,sd:2.2,sd2:2.6,sd3:6,wan:14,xl:6.9,zit:7},L=(e,t)=>e*t/1e6,N=["seed","cfg","steps","sampler","scheduler","denoise","lora","prompt"];let R={index:-1,jobs:[],running:!1,stopping:!1};const C=new Set,P=e=>{R={...R,...e};for(const t of C)t()},T=(e,t)=>P({jobs:R.jobs.map(o=>o.id===e?{...o,...t}:o)}),I=e=>(C.add(e),()=>C.delete(e)),D=()=>t.useSyncExternalStore(I,()=>R),V=(e,t)=>{const o=t.filter(e=>e.values.length>0);if(!o.length)return[];let a=[[]];for(const n of o){const e=[];for(const t of a)for(const o of n.values)e.push([...t,{field:n.field,lora:n.lora,value:o}]);a=e}return a.map(t=>({id:Math.random().toString(36).slice(2,9),set:t,status:"waiting",tab:e}))},F=(t,o,a)=>{const n=e(`${t}_seed`)??-1,s=n>=0?n:Math.floor(4294967295*Math.random());return Array.from({length:o},(e,t)=>String("random"===a?Math.floor(4294967295*Math.random()):s+t))},G=e=>[...(o(e)?.value||"").matchAll(/<lora:([^:>]+)(?::([\d.-]+))?[^>]*>/g)].map(e=>({name:e[1],weight:e[2]||"1"})),U=(e,t,o)=>{const a=new RegExp(`<lora:${n=t,n.replaceAll(/[$()*+.?[\\\]^{|}]/g,"\\$&")}(?::[\\d.-]+)?([^>]*)>`);var n;return a.test(e)?e.replace(a,`<lora:${t}:${o}$1>`):`${e}, <lora:${t}:${o}>`},W={cfg:"cfg_scale",denoise:"denoising_strength",seed:"seed",steps:"steps"},J={sampler:"sampling",scheduler:"scheduler"},Q=e=>{const t={};for(const o of Object.values(W))t[`${e}_${o}`]=r(`${e}_${o}`)?.value??"";const a={};for(const o of Object.values(J))a[`${e}_${o}`]=i(`${e}_${o}`)??"";return{dropdowns:a,numbers:t,prompt:o(e)?.value??""}},Y=async(e,t)=>{for(const[o,a]of Object.entries(t.numbers))r(o)&&l(r(o),a);for(const[o,a]of Object.entries(t.dropdowns))a&&i(o)!==a&&await c(o,a);l(o(e),t.prompt)},Z=async(e,t)=>{const{tab:a}=e;let n=t.prompt;for(const{field:o,lora:s,value:i}of e.set){const e=W[o]&&`${a}_${W[o]}`,t=J[o]&&`${a}_${J[o]}`;if(e){if(!r(e))throw new Error(`no ${o} input`);l(r(e),i)}else if(t){if(!(await c(t,i)))throw new Error(`${i}: not in the ${o} list`)}else"lora"===o&&s?n=U(n,s,i):"prompt"===o&&(n=i?`${n.replace(/[\s,]+$/,"")}, ${i}`:n)}l(o(a),n)},X=e=>{const t=document.querySelector(`#${e}_interrupt`);return Boolean(t&&null!==t.offsetParent&&"none"!==getComputedStyle(t).display)},H=async e=>{const t=d(e);let o=!1,a=!1,s="";const r=u.on("gen:start",({id:t,tab:a})=>{a!==e||o||(o=!0,s=t)}),i=u.on("gen:end",({id:e})=>{e===s&&(a=!0)});try{if(m(e),!(await(async(e,t)=>{const o=Date.now()+t;for(;Date.now()<o;){if(e())return!0;await n(250)}return!1})(()=>o||X(e),2e4)))return{error:"Generate did not start a job"};o=!0;let s=0;for(;!a&&(s=X(e)?0:s+1,!(s>=4));)await n(250);const r=await p(e,t,45e3);return r?.images.length?{images:r.images}:{error:"the job ended without a new image"}}finally{r(),i()}},K={add:e=>P({jobs:[...R.jobs,...e]}),clear:()=>P({jobs:R.jobs.filter(e=>"running"===e.status)}),remove:e=>P({jobs:R.jobs.filter(t=>t.id!==e||"running"===t.status)}),async start(e){if(R.running)return;if(!R.jobs.find(e=>"waiting"===e.status))return;P({running:!0,stopping:!1});const t=new Map;let o=0,a=0;for(;!R.stopping;){const e=R.jobs.findIndex(e=>"waiting"===e.status);if(e<0)break;const r=R.jobs[e];t.has(r.tab)||t.set(r.tab,Q(r.tab)),P({index:e}),T(r.id,{status:"running"});try{await Z(r,t.get(r.tab)),await n(300);const e=await H(r.tab);"error"in e?(a++,T(r.id,{error:e.error,status:"failed"})):(o++,T(r.id,{status:"done",thumb:e.images[0]?await s(e.images[0],96):void 0}))}catch(i){a++,T(r.id,{error:i?.message||String(i),status:"failed"})}}for(const[n,s]of t)await Y(n,s);const r=R.stopping;P({index:-1,running:!1,stopping:!1}),e?.({done:o,failed:a,stopped:r})},stop:(e=!1)=>{R.running&&(P({stopping:!0}),e&&a(R.jobs[R.index]?.tab))}},ee=w(({css:e,token:t})=>({badge:e`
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
  `})),te=e=>e.toFixed(e>=10?0:1),oe=t.memo(({tab:o})=>{const{cx:a,styles:n,theme:s}=ee(),{t:r}=f(),[i,l]=t.useState(null),[c,d]=t.useState("unknown"),[u,m]=t.useState(),p=t.useRef(i);p.current=i;const b=t.useRef(c);if(b.current=c,t.useEffect(()=>{let e=!1,t=0;const o=async()=>{if(!document.hidden){try{const e=await fetch("/lobe/memory/status");if(e.ok){const t=await e.json();t.generating||l(t.gauges?.gpu||null)}}catch{}if(t++%3==0){const e=await $();d(e.arch)}}e||window.setTimeout(o,5e3)};return o(),()=>{e=!0}},[]),t.useEffect(()=>{const t=()=>{if(document.hidden||!p.current)return;const t=((e,t,o)=>{const a=A[t]??1.8,n=(o.webui??o.total)<O?B[t]??4:0,s=e.map(e=>({...e,decode:3.1*L(e.width,e.height)*e.batch,denoise:L(e.width,e.height)*a*e.batch})),r=Math.max(...s.map(e=>Math.max(e.decode,e.denoise)))+n,i=o.free/O,l=r/Math.max(i,.01),c=l>=1?"danger":l>=.75?"warn":"ok",d=s.at(-1),u=d.decode>=d.denoise;let m,p;if("danger"===c){const e=r/d.batch,t=Math.floor((.9*i-n)/Math.max(e-n/d.batch,.01));d.batch>1&&t>=1&&t<d.batch&&(m=t);const o=s[0];if("hires"===d.label){const e=.9*i-n,t=Math.max(3.1,a)*o.batch,s=Math.sqrt(Math.max(e,0)/t/L(o.width,o.height));s>=1&&(p=Math.floor(20*s)/20)}}return{fitBatch:m,fitScale:p,free:i,level:c,need:r,passes:s,vaePeak:u,weights:n}})((t=>{const o=e(`${t}_width`)||512,a=e(`${t}_height`)||512,n=Math.max(1,e(`${t}_batch_size`)||1),s=[{batch:n,height:a,label:"base",width:o}];if("txt2img"===t&&k()){const t=e("txt2img_hr_resize_x")||0,r=e("txt2img_hr_resize_y")||0,i=e("txt2img_hr_scale")||2,l=t>0?t:Math.round(o*i),c=r>0?r:t>0?Math.round(a*t/o):Math.round(a*i);s.push({batch:n,height:c,label:"hires",width:l})}return s})(o),b.current,p.current);m(e=>e&&JSON.stringify(e)===JSON.stringify(t)?e:t)};t();const a=window.setInterval(t,1e3);return()=>window.clearInterval(a)},[o,i,c]),t.useEffect(()=>{const e=x(`#${o}_generate`);return e?.classList.toggle("lobe-oom-danger","danger"===u?.level),()=>e?.classList.remove("lobe-oom-danger")},[u?.level,o]),!i||!u)return null;const g="danger"===u.level?s.colorError:"warn"===u.level?s.colorWarning:s.colorSuccess,w=[];return"ok"!==u.level&&u.vaePeak&&w.push(r("lab.oom.tipTiled")),u.fitBatch&&w.push(r("lab.oom.tipBatch",{n:u.fitBatch})),u.fitScale&&w.push(r("lab.oom.tipScale",{scale:u.fitScale})),h.jsx(j,{placement:"bottomLeft",title:h.jsxs("div",{className:n.tip,children:[h.jsx("b",{children:r(`lab.oom.${u.level}`)}),u.passes.map(e=>h.jsxs("span",{children:[r(`lab.oom.${e.label}`)," ",e.width,"×",e.height,e.batch>1?` ×${e.batch}`:"",": ",r("lab.oom.denoise")," ≈ ",te(e.denoise)," GB · VAE ≈ ",te(e.decode)," GB"]},e.label)),u.weights>0&&h.jsx("span",{children:r("lab.oom.weights",{gb:te(u.weights)})}),h.jsx("span",{children:r("lab.oom.free",{free:te(u.free),total:te(i.total/1024**3)})}),w.map(e=>h.jsxs("span",{children:["• ",e]},e)),h.jsx("span",{style:{opacity:.65},children:r("lab.oom.rough")})]}),children:h.jsxs("span",{className:a(n.badge,"ok"!==u.level&&u.level),children:[h.jsx("i",{style:{background:g}}),"VRAM ≈ ",te(u.need)," / ",te(u.free)," GB"]})})}),ae=t.memo(({flags:e,tab:t})=>{const{styles:o}=ee(),{t:a}=f(),n=D(),s=n.jobs.filter(e=>"waiting"===e.status||"running"===e.status).length;return h.jsxs("div",{className:o.row,children:[e.oom&&h.jsx(oe,{tab:t}),e.compare&&h.jsx(b,{icon:h.jsx(q,{size:13}),onClick:()=>u.emit("open:lab",{tool:"compare"}),size:"small",title:a("lab.compare.tip"),children:"A/B"}),e.timelapse&&h.jsx(b,{icon:h.jsx(g,{size:13}),onClick:()=>u.emit("open:lab",{tool:"timelapse"}),size:"small",title:a("lab.timelapse.tip"),children:a("lab.timelapse.button")}),e.queue&&h.jsxs(b,{icon:h.jsx(z,{size:13}),onClick:()=>u.emit("open:lab",{tool:"queue"}),size:"small",title:a("lab.queue.tip"),type:n.running?"primary":"default",children:[a("lab.queue.button"),s?` · ${n.running?`${n.index+1}/${n.jobs.length}`:s}`:""]})]})});let ne=[];const se=new Map,re=new Set,ie=e=>(re.add(e),()=>re.delete(e)),le=()=>ne,ce=()=>t.useSyncExternalStore(ie,le),de=(e,t)=>{const o=se.get(e)||[];!o.includes(t)&&o.length<300&&o.push(t),se.set(e,o)},ue=()=>{const e=new Map,t=new Set,o=t=>{e.get(t)?.disconnect(),e.delete(t)},a=u.on("gen:start",({id:o,tab:a})=>{se.set(o,[]),((o,a)=>{const n=document.querySelector(`#${a}_results`)||document.querySelector(`#${a}_gallery_container`);if(!n)return;const s=new MutationObserver(()=>{for(const e of n.querySelectorAll(".livePreview img")){const a=e.getAttribute("src")||"";a.startsWith("data:")?de(o,a):a.startsWith("blob:")&&!t.has(a)&&(t.add(a),fetch(a).then(e=>e.blob()).then(e=>new Promise(t=>{const o=new FileReader;o.addEventListener("load",()=>t(String(o.result))),o.readAsDataURL(e)})).then(e=>de(o,e)).catch(()=>{}))}});s.observe(n,{attributeFilter:["src"],attributes:!0,childList:!0,subtree:!0}),e.set(o,s)})(o,a)}),n=u.on("gen:progress",({id:e,info:t})=>{t.preview&&de(e,t.preview)}),s=u.on("gen:result",({id:e,result:t})=>{const o={...t,frames:se.get(e)||[],id:e,time:Date.now()};se.delete(e),ne=[o,...ne.filter(t=>t.id!==e)].slice(0,30),(()=>{for(const e of re)e()})()}),r=u.on("gen:end",({id:e})=>{o(e),window.setTimeout(()=>se.delete(e),6e4)});return()=>{a(),n(),s(),r();for(const t of e.keys())o(t)}},me=t.lazy(()=>M(()=>import("./CompareModal-C80Nj_-o.js"),[],import.meta.url)),pe=t.lazy(()=>M(()=>import("./TimelapseModal-1_kDT_sw.js"),[],import.meta.url)),fe=t.lazy(()=>M(()=>import("./QueueModal-BiveKxs9.js"),[],import.meta.url)),he=["txt2img","img2img"],be="lobe-lab-row",ge=`\n.${be} { width: 100%; flex: none !important; }\n/* the VRAM guess says this job will likely run out of memory */\n.lobe-oom-danger { box-shadow: 0 0 0 2px var(--lobe-oom, #ff4d4f) inset !important; }\n`,we=(e,t)=>{const o=x(`#image_buttons_${e}`),a=o?.classList.contains("lobe-image-buttons-top")?o:x(`#${e}_generate_box`);return!!a&&(a.nextElementSibling!==t&&a.after(t),!0)},xe=t.memo(({flags:e})=>{const{t:o}=f(),a=y(_.currentSetting),[n,s]=t.useState({}),[r,i]=t.useState(),[l,c]=t.useState(new Set),[d,m]=v.useNotification({placement:"bottomRight"}),p=e.compare||e.oom||e.queue||e.timelapse;t.useEffect(()=>e.compare||e.timelapse?ue():void 0,[e.compare,e.timelapse]),t.useEffect(()=>{if(!p)return;const e=document.createElement("style");e.id="lobe-lab-style",e.textContent=ge,document.head.append(e);const t={};for(const n of he){const e=document.createElement("div");e.className=be,e.id=`${n}_lobe_lab`,t[n]=e}s(t);let o=0;const a=window.setInterval(()=>{for(const e of he)we(e,t[e]);++o>60&&window.clearInterval(a)},1e3);for(const n of he)we(n,t[n]);return()=>{window.clearInterval(a),e.remove();for(const e of Object.values(t))e?.remove();s({})}},[p]),t.useEffect(()=>u.on("open:lab",({tool:e})=>{c(t=>new Set(t).add(e)),i(e)}),[]);const b=()=>i(void 0);return h.jsxs(h.Fragment,{children:[m,he.map(t=>n[t]&&S.createPortal(h.jsx(ae,{flags:e,tab:t}),n[t],t)),h.jsxs(t.Suspense,{fallback:null,children:[l.has("compare")&&h.jsx(me,{onClose:b,open:"compare"===r}),l.has("timelapse")&&h.jsx(pe,{onClose:b,open:"timelapse"===r}),l.has("queue")&&h.jsx(fe,{onClose:b,onDone:({done:e,failed:t,stopped:n})=>{const s=o(n?"lab.queue.stopped":"lab.queue.finished"),r=o("lab.queue.summary",{done:e,failed:t});if(d[t&&!e?"error":"success"]({description:r,message:s}),a.soundEnabled&&E({customUrl:a.soundCustomUrl,kind:t&&!e?"error":"done",name:a.soundName,volume:a.soundVolume}),document.hidden&&"Notification"in window&&"granted"===Notification.permission)try{new Notification(s,{body:r,tag:"lobe-queue"})}catch{}},open:"queue"===r})]})]})}),je=Object.freeze(Object.defineProperty({__proto__:null,default:xe},Symbol.toStringTag,{value:"Module"}));export{N as F,D as a,V as e,je as i,G as p,K as q,F as s,ce as u};
