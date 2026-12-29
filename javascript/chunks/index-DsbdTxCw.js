import{Q as e,a_ as t,ar as n,ap as o,as as a,a$ as s,b0 as i,b1 as r,b2 as l,r as c,J as d,b3 as u,q as p,P as h,O as m,b4 as g,b5 as f,b6 as b,b7 as x,b8 as w,b9 as y,aT as v,n as k,ba as S,bb as $,bc as j,bd as _,a2 as E,aZ as q,be as M,aY as z,a5 as C,a1 as A,bf as L,bg as N,a0 as T,T as O,U as B,W as D,bh as P,bi as I,bj as R,bk as W,bl as F,bm as J}from"./main-BJ3JzCNW.js";import{h as V}from"./presets-d8Rm6Rau.js";import{E as U}from"./index-vGs0bnVD.js";import{G,N as H,L as Q}from"./network-DxvE7eIL.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X=e("Lightbulb",[["path",{d:"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",key:"1gvzjb"}],["path",{d:"M9 18h6",key:"x1upvd"}],["path",{d:"M10 22h4",key:"ceow96"}]]),Y=e("RotateCcw",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]),Z=e("SlidersHorizontal",[["line",{x1:"21",x2:"14",y1:"4",y2:"4",key:"obuewd"}],["line",{x1:"10",x2:"3",y1:"4",y2:"4",key:"1q6298"}],["line",{x1:"21",x2:"12",y1:"12",y2:"12",key:"1iu8h1"}],["line",{x1:"8",x2:"3",y1:"12",y2:"12",key:"ntss68"}],["line",{x1:"21",x2:"16",y1:"20",y2:"20",key:"14d8ph"}],["line",{x1:"12",x2:"3",y1:"20",y2:"20",key:"m0wm8r"}],["line",{x1:"14",x2:"14",y1:"2",y2:"6",key:"14e1ph"}],["line",{x1:"8",x2:"8",y1:"10",y2:"14",key:"1i6ji0"}],["line",{x1:"16",x2:"16",y1:"18",y2:"22",key:"1lctlv"}]]),K=e("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]),ee=[["gradio-slider","slider"],["gradio-number","number"],["gradio-dropdown","dropdown"],["gradio-checkbox","checkbox"],["gradio-radio","radio"],["gradio-textbox","text"],["input-accordion","accordion"]],te=ee.map(([e])=>`.${e}`).join(","),ne=e=>(e||"").replaceAll(/\s+/g," ").trim(),oe=e=>ee.find(([t])=>e.classList.contains(t))?.[1],ae=e=>e.querySelector(`#${CSS.escape(e.id)}-visible-checkbox`),se=(e,t)=>{switch(t){case"slider":case"number":{const t=e.querySelector("input[type=number]")||e.querySelector("input");return t&&""!==t.value?String(Number(t.value)):void 0}case"dropdown":{if(e.querySelector(".token, .token-remove"))return;const t=e.querySelector("input");return t&&t!==document.activeElement&&"true"!==t.getAttribute("aria-expanded")?ne(t.value):void 0}case"checkbox":{const t=e.querySelector("input[type=checkbox]");return t?String(t.checked):void 0}case"accordion":{const t=ae(e);return t?String(t.checked):void 0}case"radio":{const t=e.querySelector("input[type=radio]:checked");return t?ne(t.closest("label")?.textContent)||t.value:void 0}case"text":return e.querySelector("textarea, input")?.value}},ie=(e,t)=>{if("accordion"===t)return ne(e.querySelector(".label-wrap > span")?.textContent)||e.id;if("checkbox"===t)return ne(e.querySelector("label")?.textContent)||e.id;const n=e.querySelector("[data-testid=block-info]")||e.querySelector("label > span")||e.querySelector("span");return ne(n?.textContent)||e.id},re=e=>{const t=e.parentElement?.closest(".gradio-accordion, .input-accordion");return t?ne(t.querySelector(".label-wrap > span")?.textContent):void 0},le=(e,t)=>{if(!e||"accordion"===t)return;const n=window.gradio_config?.components,o=n?.find(t=>t.props?.elem_id===e)?.props,a=o?.value;if(null!=a&&"object"!=typeof a){if("slider"===t||"number"===t)return String(Number(a));if("dropdown"===t||"radio"===t){const e=o.choices?.find(e=>Array.isArray(e)&&e[1]===a);return ne(String(e?e[0]:a))}return String(a)}},ce=new Map,de=new WeakSet;
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let ue=0,pe=0,he="",me=!1;const ge=e=>{if(!e.isTrusted)return;const t=e.target?.closest?.(te);t&&de.add(t)},fe=e=>{const o=Date.now(),a=t();a!==he&&(he=a,pe=o+3500);const s=o<pe,i=[];for(const{element:t,key:r,kind:l}of(e=>{const t=n(`#${e}_settings`);if(!t)return[];const o=new Map,a=[];for(const n of t.querySelectorAll(te)){const s=oe(n);if(!s||n.id.endsWith("-checkbox"))continue;const i=n.closest('[class^="lobe-"], .hidden, .hide, .gradio-image');if(i&&t.contains(i)&&i!==t)continue;if("accordion"!==s&&n.parentElement?.closest(te.replace(",.input-accordion","")))continue;const r=`${e}/${n.id||`${re(n)||""}/${ie(n,s)}`}`,l=o.get(r)||0;o.set(r,l+1),a.push({element:n,key:l?`${r}#${l}`:r,kind:s})}return a})(e)){const e=se(t,l);if(void 0===e)continue;const n=ce.get(r);void 0===n?ce.set(r,s?e:le(t.id,l)??e):s&&e!==n&&!de.has(t)&&ce.set(r,e);const o=ce.get(r);o!==e&&i.push({element:t,from:o,key:r,label:ie(t,l),section:re(t),to:e})}return i},be=async({element:e,from:t})=>{switch(oe(e)){case"slider":case"number":{const n=e.querySelector("input[type=number]")||e.querySelector("input");a(n,t),n?.dispatchEvent(new Event("change",{bubbles:!0}));break}case"text":a(e.querySelector("textarea, input"),t);break;case"checkbox":e.querySelector("input[type=checkbox]")?.click();break;case"accordion":ae(e)?.click();break;case"radio":{const n=[...e.querySelectorAll("label")].find(e=>ne(e.textContent)===t);n?.querySelector("input")?.click();break}case"dropdown":await o(e,t)}},xe="lobe-changed-dot",we=`\n[data-lobe-changed] { position: relative; }\n/* room for the dot in front of the label */\n[data-lobe-changed] [data-testid='block-info'] { padding-inline-start: 13px !important; }\n.${xe} { position: absolute !important; z-index: 5; top: var(--lobe-dot-top, 2px); left: var(--lobe-dot-left, -3px); width: 16px !important; min-width: 0 !important; height: 16px !important; margin: 0 !important; padding: 0 !important;\n  cursor: pointer; background: transparent !important; border: 0 !important; box-shadow: none !important; }\n.${xe}::before { content: ''; position: absolute; inset: 4px; background: var(--lobe-changed, #1677ff); border-radius: 50%; transition: transform 150ms; }\n.${xe}:hover::before { transform: scale(1.5); }\n.label-wrap > span[data-lobe-changed-inside]::after { content: attr(data-lobe-changed-inside); display: inline-block; min-width: 16px; margin-inline-start: 8px; padding: 0 5px;\n  font-size: 11px; font-weight: 600; line-height: 16px; text-align: center; color: var(--lobe-changed, #1677ff); border: 1px solid var(--lobe-changed, #1677ff); border-radius: 9px; }\n`,ye=(e,t,o)=>{const a=n(`#${e}_settings`);if(!a)return;const s=new Map(t.map(e=>[e.element,e]));for(const n of a.querySelectorAll("[data-lobe-changed]"))s.has(n)||(delete n.dataset.lobeChanged,n.querySelector(`:scope > .${xe}`)?.remove());const i=new Map;for(const n of t){for(let o=n.element.parentElement?.closest(".gradio-accordion, .input-accordion");o;o=o.parentElement?.closest(".gradio-accordion, .input-accordion"))i.set(o,(i.get(o)||0)+1);if(n.element.classList.contains("input-accordion")){i.set(n.element,(i.get(n.element)||0)+1);continue}n.element.dataset.lobeChanged="";let e=n.element.querySelector(`:scope > .${xe}`);e||(e=document.createElement("button"),e.type="button",e.className=xe,n.element.append(e));const t=n.element.querySelector("[data-testid=block-info]"),a=n.element.getBoundingClientRect();if(a.width){const o=(t||n.element.querySelector("label")||n.element).getBoundingClientRect(),s=t?void 0:n.element.querySelector("label > span")?.getBoundingClientRect(),i=t?Number.parseFloat(getComputedStyle(t).lineHeight)||20:o.height;e.style.setProperty("--lobe-dot-top",`${Math.round(o.top-a.top+i/2-8)}px`),e.style.setProperty("--lobe-dot-left",`${Math.round(s?s.right-a.left+4:o.left-a.left-4)}px`)}e.title=o(n),e.setAttribute("aria-label",e.title),e.onclick=e=>{e.preventDefault(),e.stopPropagation(),be(n)}}for(const n of a.querySelectorAll(".label-wrap > span:first-child")){const e=i.get(n.closest(".gradio-accordion, .input-accordion"));e?n.dataset.lobeChangedInside=String(e):n.dataset.lobeChangedInside&&delete n.dataset.lobeChangedInside}},ve=new Set(["flux","klein","krea","sd3","qwen","lumina","zit","wan","anima"]),ke=/lightning|turbo|hyper|dmd2?|schnell|\blcm\b|[_-]lcm/i,Se=/chroma|de-?distill|dedistill/i,$e=e=>{if("unknown"===e.arch)return[];const t=[],n=r(e.arch),o=`${e.checkpoint} ${a=e.prompt,[...a.matchAll(/<(?:lora|lyco):([^:>]+)/gi)].map(e=>e[1]).join(" ")}`;var a;const c=ke.test(o),d=s(e.arch,o);if(n&&e.width&&e.height){const o=e.width*e.height/(n*n),[a,s]=i(((e,t)=>{const n=([n,o])=>Math.abs(Math.log(e/t/(n/o))),o=[...l].sort((e,t)=>n(e)-n(t))[0];return n(o)<.12?o:[e,t]})(e.width,e.height),n,e.step,e.max),r={base:n,height:s,now:`${e.width} × ${e.height}`,width:a},c="sd"===e.arch||"sd2"===e.arch?1.9:"xl"===e.arch?1.7:2.6,d=a!==e.width||s!==e.height;d&&o<.5?t.push({fix:{size:[a,s]},id:"sizeSmall",values:r}):d&&o>c&&t.push({fix:{size:[a,s]},id:"sizeLarge",values:r})}const u=d[Math.min(1,d.length-1)];if(u&&void 0!==e.cfg){const n={cfg:u.cfg,now:e.cfg};1===u.cfg&&!c?e.cfg>1.5&&!Se.test(o)&&t.push({fix:{cfg:1},id:"cfgDistilled",values:n}):c?e.cfg>Math.max(3,u.cfg+1)&&t.push({fix:{cfg:u.cfg},id:"cfgFast",values:n}):e.cfg<2?t.push({fix:{cfg:u.cfg},id:"cfgLow",values:n}):e.cfg>14&&t.push({fix:{cfg:u.cfg},id:"cfgHigh",values:n})}if(u&&void 0!==e.steps){const n={now:e.steps,steps:u.steps},o=Math.max(...d.map(e=>e.steps));c&&e.steps>2.5*o?t.push({fix:{steps:u.steps},id:"stepsMany",values:n}):!c&&u.steps>=20&&e.steps<12&&t.push({fix:{steps:u.steps},id:"stepsFew",values:n})}if(e.scheduler&&ve.has(e.arch)&&/karras|exponential/i.test(e.scheduler)&&t.push({fix:{scheduler:"Simple"},id:"scheduler",values:{now:e.scheduler,scheduler:"Simple"}}),1===e.cfg&&e.negative.trim()&&t.push({id:"negative",values:{}}),void 0!==e.hires?.denoise){const n=/^latent/i.test(e.hires.upscaler||""),o=e.hires.denoise;n&&o<.5?t.push({fix:{hiresDenoise:.55},id:"hiresLatent",values:{denoise:.55,now:o}}):!n&&o>.65&&t.push({fix:{hiresDenoise:.4},id:"hiresHigh",values:{denoise:.4,now:o}})}return t},je=k(({css:e,token:t})=>({advice:e`
    display: inline-flex;
    align-items: center;

    height: 24px;

    font-size: 12px;
    color: ${t.colorText};

    background: ${t.colorWarningBg};
    border: 1px solid ${t.colorWarningBorder};
    border-radius: 12px;

    & > button {
      cursor: pointer;

      display: inline-flex;
      gap: 5px;
      align-items: center;

      min-width: 0;
      height: 100%;
      padding: 0 4px 0 8px;

      font-size: 12px;
      color: inherit;

      background: none;
      border: 0;
    }

    & > button svg {
      flex: none;
      color: ${t.colorWarning};
    }

    & > button:disabled {
      cursor: default;
    }

    & > button:last-child {
      padding: 0 7px 0 3px;
      opacity: 0.55;

      &:hover {
        opacity: 1;
      }
    }
  `,head:e`
    display: flex;
    gap: 16px;
    align-items: center;
    justify-content: space-between;
    margin-block-end: 8px;
  `,list:e`
    overflow: auto;
    display: flex;
    flex-direction: column;
    width: min(420px, 82vw);
    max-height: min(420px, 60vh);
  `,row:e`
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: 8px;
    align-items: center;

    padding-block: 5px;

    font-size: 12px;

    border-block-end: 1px solid ${t.colorBorderSecondary};

    & > button:first-child {
      cursor: pointer;

      overflow: hidden;

      min-width: 0;
      padding: 0;

      font-size: 12px;
      color: ${t.colorText};
      text-align: start;
      text-overflow: ellipsis;
      white-space: nowrap;

      background: none;
      border: 0;

      &:hover {
        color: ${t.colorPrimary};
      }
    }

    & small {
      margin-inline-end: 6px;
      color: ${t.colorTextTertiary};
    }

    & > span {
      overflow: hidden;

      max-width: 190px;

      font-variant-numeric: tabular-nums;
      color: ${t.colorTextSecondary};
      text-overflow: ellipsis;
      white-space: nowrap;

      & s {
        margin-inline-end: 6px;
        color: ${t.colorTextTertiary};
      }
    }
  `})),_e="lobe-advice-hidden",Ee=()=>{try{const e=JSON.parse(localStorage.getItem(_e)||"[]");return Array.isArray(e)?e:[]}catch{return[]}},qe=c.memo(({tab:e})=>{const{styles:t}=je(),{t:s}=d(),[i,r]=c.useState([]),[l,h]=c.useState(Ee),m=c.useRef({arch:"unknown",checkpoint:""}),k=c.useCallback(()=>{if(document.hidden)return;const t=$e({...m.current,cfg:g(`${e}_cfg_scale`),height:g(`${e}_height`),hires:"txt2img"===e&&V()?{denoise:g("txt2img_denoising_strength"),upscaler:b("txt2img_hr_upscaler")}:void 0,max:y(e),negative:w(e)?.value||"",prompt:x(e)?.value||"",scheduler:b(`${e}_scheduler`),step:f(e),steps:g(`${e}_steps`),width:g(`${e}_width`)});r(e=>JSON.stringify(e)===JSON.stringify(t)?e:t)},[e]);c.useEffect(()=>{let e=!1,t=0;const o=async()=>{if(!document.hidden){const[e,t]=await Promise.all([S(),$()]),o=(n("#setting_sd_model_checkpoint input")?.value||t.checkpoint||"").trim();m.current={arch:"unknown"===e?j(o):e,checkpoint:o}}e||(t=window.setTimeout(o,4e3))};o().then(k,()=>{});const a=u(k,1e3,4e3);return()=>{e=!0,window.clearTimeout(t),a()}},[k]);const E=e=>`${m.current.arch}/${e.id}`;return i.filter(e=>!l.includes(E(e))).map(n=>p.jsxs("span",{className:t.advice,"data-advice":n.id,children:[p.jsx(v,{title:s(`lab.advice.${n.id}.why`,n.values),children:p.jsxs("button",{disabled:!n.fix,onClick:()=>(async(e,{fix:t})=>{t&&(t.size&&(a(_(`${e}_width`),String(t.size[0])),a(_(`${e}_height`),String(t.size[1]))),void 0!==t.cfg&&a(_(`${e}_cfg_scale`),String(t.cfg)),void 0!==t.steps&&a(_(`${e}_steps`),String(t.steps)),void 0!==t.hiresDenoise&&a(_("txt2img_denoising_strength"),String(t.hiresDenoise)),t.scheduler&&await o(`${e}_scheduler`,t.scheduler))})(e,n).then(()=>window.setTimeout(k,150)),type:"button",children:[p.jsx(X,{size:13}),s(`lab.advice.${n.id}.text`,n.values)]})}),p.jsx("button",{"aria-label":s("lab.advice.hide"),onClick:()=>(e=>{const t=[...new Set([...l,E(e)])];h(t),localStorage.setItem(_e,JSON.stringify(t))})(n),title:s("lab.advice.hide"),type:"button",children:p.jsx(K,{size:12})})]},n.id))}),Me=c.memo(({tab:e})=>{const{styles:t,theme:o}=je(),{t:a}=d(),[s,i]=c.useState([]),r=c.useRef(""),l=c.useCallback(e=>"true"===e?a("lab.changed.on"):"false"===e?a("lab.changed.off"):e||'""',[a]),g=c.useCallback(()=>{if(document.hidden||!n(`#${e}_settings`))return;const t=fe(e);ye(e,t,e=>a("lab.changed.dot",{value:l(e.from)}));const o=JSON.stringify(t.map(e=>[e.key,e.from,e.to]));o!==r.current&&(r.current=o,i(t))},[e,l]);c.useEffect(()=>{document.documentElement.style.setProperty("--lobe-changed",o.colorWarning)},[o.colorWarning]),c.useEffect(()=>{g();const t=u(g,700);return()=>{t(),ye(e,[],()=>"")}},[g]);const f=async e=>{for(const t of e)await be(t);window.setTimeout(g,150)};return p.jsx(h,{content:0===s.length?p.jsx(U,{description:a("lab.changed.empty"),image:U.PRESENTED_IMAGE_SIMPLE}):p.jsxs(p.Fragment,{children:[p.jsxs("div",{className:t.head,children:[p.jsx("b",{children:a("lab.changed.title")}),p.jsx(m,{icon:p.jsx(Y,{size:13}),onClick:()=>f(s),size:"small",children:a("lab.changed.resetAll")})]}),p.jsx("div",{className:t.list,children:s.map(e=>p.jsxs("div",{className:t.row,children:[p.jsxs("button",{onClick:()=>(e=>{for(let t=e.parentElement?.closest(".gradio-accordion, .input-accordion");t;t=t.parentElement?.closest(".gradio-accordion, .input-accordion")){const e=t.querySelector(".label-wrap");!e||e.classList.contains("open")||t.classList.contains("input-accordion")||e.click()}setTimeout(()=>{e.scrollIntoView({behavior:"smooth",block:"center"}),e.animate([{boxShadow:"0 0 0 2px var(--lobe-changed, #1677ff)"},{boxShadow:"0 0 0 0 transparent"}],{duration:1600,easing:"ease-out"})},80)})(e.element),title:a("lab.changed.reveal"),type:"button",children:[e.section&&p.jsx("small",{children:e.section}),e.label]}),p.jsxs("span",{title:`${l(e.from)} → ${l(e.to)}`,children:[p.jsx("s",{children:l(e.from)}),l(e.to)]}),p.jsx(m,{"aria-label":a("lab.changed.reset"),icon:p.jsx(Y,{size:12}),onClick:()=>f([e]),size:"small",title:a("lab.changed.reset"),type:"text"})]},e.key))})]}),placement:"bottomLeft",trigger:"click",children:p.jsxs(m,{"data-lobe-changed-button":!0,icon:p.jsx(Z,{size:13}),size:"small",title:a("lab.changed.tip"),children:[a("lab.changed.button"),s.length?` · ${s.length}`:""]})})}),ze=1024**3,Ce={anima:2.2,flux:2.4,klein:2,krea:2.4,lumina:2.2,qwen:2.8,sd:1.6,sd2:1.6,sd3:2,wan:2.8,xl:1.3,zit:2.2},Ae={anima:5,flux:12,klein:8,krea:12,lumina:6,qwen:20,sd:2.2,sd2:2.6,sd3:6,wan:14,xl:6.9,zit:7},Le=(e,t)=>e*t/1e6,Ne=["seed","cfg","steps","sampler","scheduler","denoise","lora","prompt"];let Te={index:-1,jobs:[],running:!1,stopping:!1};const Oe=new Set,Be=e=>{Te={...Te,...e};for(const t of Oe)t()},De=(e,t)=>Be({jobs:Te.jobs.map(n=>n.id===e?{...n,...t}:n)}),Pe=e=>(Oe.add(e),()=>Oe.delete(e)),Ie=()=>c.useSyncExternalStore(Pe,()=>Te),Re=(e,t)=>{const n=t.filter(e=>e.values.length>0);if(!n.length)return[];let o=[[]];for(const a of n){const e=[];for(const t of o)for(const n of a.values)e.push([...t,{field:a.field,lora:a.lora,value:n}]);o=e}return o.map(t=>({id:Math.random().toString(36).slice(2,9),set:t,status:"waiting",tab:e}))},We=(e,t,n)=>{const o=g(`${e}_seed`)??-1,a=o>=0?o:Math.floor(4294967295*Math.random());return Array.from({length:t},(e,t)=>String("random"===n?Math.floor(4294967295*Math.random()):a+t))},Fe=e=>[...(x(e)?.value||"").matchAll(/<lora:([^:>]+)(?::([\d.-]+))?[^>]*>/g)].map(e=>({name:e[1],weight:e[2]||"1"})),Je=(e,t,n)=>{const o=new RegExp(`<lora:${a=t,a.replaceAll(/[$()*+.?[\\\]^{|}]/g,"\\$&")}(?::[\\d.-]+)?([^>]*)>`);var a;return o.test(e)?e.replace(o,`<lora:${t}:${n}$1>`):`${e}, <lora:${t}:${n}>`},Ve={cfg:"cfg_scale",denoise:"denoising_strength",seed:"seed",steps:"steps"},Ue={sampler:"sampling",scheduler:"scheduler"},Ge=e=>{const t={};for(const o of Object.values(Ve))t[`${e}_${o}`]=_(`${e}_${o}`)?.value??"";const n={};for(const o of Object.values(Ue))n[`${e}_${o}`]=b(`${e}_${o}`)??"";return{dropdowns:n,numbers:t,prompt:x(e)?.value??""}},He=async(e,t)=>{for(const[n,o]of Object.entries(t.numbers))_(n)&&a(_(n),o);for(const[n,a]of Object.entries(t.dropdowns))a&&b(n)!==a&&await o(n,a);a(x(e),t.prompt)},Qe=async(e,t)=>{const{tab:n}=e;let s=t.prompt;for(const{field:i,lora:r,value:l}of e.set){const e=Ve[i]&&`${n}_${Ve[i]}`,t=Ue[i]&&`${n}_${Ue[i]}`;if(e){if(!_(e))throw new Error(`no ${i} input`);a(_(e),l)}else if(t){if(!(await o(t,l)))throw new Error(`${l}: not in the ${i} list`)}else"lora"===i&&r?s=Je(s,r,l):"prompt"===i&&(s=l?`${s.replace(/[\s,]+$/,"")}, ${l}`:s)}a(x(n),s)},Xe=e=>{const t=document.querySelector(`#${e}_interrupt`);return Boolean(t&&null!==t.offsetParent&&"none"!==getComputedStyle(t).display)},Ye=async(e,t)=>{const n=Date.now()+t;for(;Date.now()<n;){if(e())return!0;await q(250)}return!1},Ze=async e=>{const t=await z.list();return t?(async(e,t)=>{const n={id:""},o=C.on("gen:start",({id:t,tab:o})=>{o!==e||n.id||(n.id=t)});try{let o;for(let r=0;r<4&&!o;r++){n.id="",A(e);const a=Date.now()+8e3;for(;Date.now()<a&&!o;){await q(400);const e=await z.list(t);o=e?.jobs.find(e=>e.id===n.id)||e?.jobs.at(-1)}}if(!o)return{error:"Generate did not start a job"};const{id:a,seq:s}=o;let i=0;for(;;){const t=await z.list(s-1);if(o=t?.jobs.find(e=>e.id===a),!o&&++i>30)return{error:"lost contact with the WebUI"};if(o&&(i=0),"error"===o?.status)return{error:o.error};if("done"===o?.status)return await Ye(()=>!Xe(e),3e4),await q(300),0===o.images.length?{error:"the job ended without an image"}:{images:o.images.map((e,n)=>z.imageUrl(t.run,s,n))};await q(700)}}finally{o()}})(e,t.seq):(async e=>{const t=L(e);let n=!1,o=!1,a="";const s=C.on("gen:start",({id:t,tab:o})=>{o!==e||n||(n=!0,a=t)}),i=C.on("gen:end",({id:e})=>{e===a&&(o=!0)});try{if(A(e),!(await Ye(()=>n||Xe(e),2e4)))return{error:"Generate did not start a job"};n=!0;let a=0;for(;!(o||(a=Xe(e)?0:a+1,a>=4));)await q(250);const s=await N(e,t,45e3);return s?.images.length?{images:s.images}:{error:"the job ended without a new image"}}finally{s(),i()}})(e)},Ke={add:e=>Be({jobs:[...Te.jobs,...e]}),clear:()=>Be({jobs:Te.jobs.filter(e=>"running"===e.status)}),remove:e=>Be({jobs:Te.jobs.filter(t=>t.id!==e||"running"===t.status)}),async start(e){if(Te.running)return;if(!Te.jobs.find(e=>"waiting"===e.status))return;Be({running:!0,stopping:!1});const t=new Map;let n=0,o=0;for(;!Te.stopping;){const e=Te.jobs.findIndex(e=>"waiting"===e.status);if(e<0)break;const a=Te.jobs[e];t.has(a.tab)||t.set(a.tab,Ge(a.tab)),Be({index:e}),De(a.id,{status:"running"});try{await Qe(a,t.get(a.tab)),await q(300);const e=await Ze(a.tab);"error"in e?(o++,De(a.id,{error:e.error,status:"failed"})):(n++,De(a.id,{status:"done",thumb:e.images[0]?await M(e.images[0],96):void 0}))}catch(s){o++,De(a.id,{error:s?.message||String(s),status:"failed"})}}for(const[i,r]of t)await He(i,r);const a=Te.stopping;Be({index:-1,running:!1,stopping:!1}),e?.({done:n,failed:o,stopped:a})},stop:(e=!1)=>{Te.running&&(Be({stopping:!0}),e&&E(Te.jobs[Te.index]?.tab))}},et=k(({css:e,token:t})=>({badge:e`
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
  `})),tt=e=>e.toFixed(e>=10?0:1),nt=c.memo(({tab:e})=>{const{cx:t,styles:o,theme:a}=et(),{t:s}=d(),[i,r]=c.useState(null),[l,h]=c.useState("unknown"),[m,f]=c.useState(),b=c.useRef(i);b.current=i;const x=c.useRef(l);if(x.current=l,c.useEffect(()=>{let e=!1,t=0;const n=async()=>{if(!document.hidden){try{const e=await O("/lobe/memory/status",2500);e.generating||r(e.gauges?.gpu||null)}catch{}if(t++%3==0){const e=await $();h(e.arch)}}e||window.setTimeout(n,B?1e4:5e3)};return n(),()=>{e=!0}},[]),c.useEffect(()=>{const t=()=>{if(document.hidden||!b.current)return;const t=((e,t,n)=>{const o=Ce[t]??1.8,a=(n.webui??n.total)<ze?Ae[t]??4:0,s=e.map(e=>({...e,decode:3.1*Le(e.width,e.height)*e.batch,denoise:Le(e.width,e.height)*o*e.batch})),i=Math.max(...s.map(e=>Math.max(e.decode,e.denoise)))+a,r=n.free/ze,l=i/Math.max(r,.01),c=l>=1?"danger":l>=.75?"warn":"ok",d=s.at(-1),u=d.decode>=d.denoise;let p,h;if("danger"===c){const e=i/d.batch,t=Math.floor((.9*r-a)/Math.max(e-a/d.batch,.01));d.batch>1&&t>=1&&t<d.batch&&(p=t);const n=s[0];if("hires"===d.label){const e=.9*r-a,t=Math.max(3.1,o)*n.batch,s=Math.sqrt(Math.max(e,0)/t/Le(n.width,n.height));s>=1&&(h=Math.floor(20*s)/20)}}return{fitBatch:p,fitScale:h,free:r,level:c,need:i,passes:s,vaePeak:u,weights:a}})((e=>{const t=g(`${e}_width`)||512,n=g(`${e}_height`)||512,o=Math.max(1,g(`${e}_batch_size`)||1),a=[{batch:o,height:n,label:"base",width:t}];if("txt2img"===e&&V()){const e=g("txt2img_hr_resize_x")||0,s=g("txt2img_hr_resize_y")||0,i=g("txt2img_hr_scale")||2,r=e>0?e:Math.round(t*i),l=s>0?s:e>0?Math.round(n*e/t):Math.round(n*i);a.push({batch:o,height:l,label:"hires",width:r})}return a})(e),x.current,b.current);f(e=>e&&JSON.stringify(e)===JSON.stringify(t)?e:t)};return t(),u(t,1e3,4e3)},[e,i,l]),c.useEffect(()=>{const t=n(`#${e}_generate`);return t?.classList.toggle("lobe-oom-danger","danger"===m?.level),()=>t?.classList.remove("lobe-oom-danger")},[m?.level,e]),!i||!m)return null;const w="danger"===m.level?a.colorError:"warn"===m.level?a.colorWarning:a.colorSuccess,y=[];return"ok"!==m.level&&m.vaePeak&&y.push(s("lab.oom.tipTiled")),m.fitBatch&&y.push(s("lab.oom.tipBatch",{n:m.fitBatch})),m.fitScale&&y.push(s("lab.oom.tipScale",{scale:m.fitScale})),p.jsx(v,{placement:"bottomLeft",title:p.jsxs("div",{className:o.tip,children:[p.jsx("b",{children:s(`lab.oom.${m.level}`)}),m.passes.map(e=>p.jsxs("span",{children:[s(`lab.oom.${e.label}`)," ",e.width,"×",e.height,e.batch>1?` ×${e.batch}`:"",": ",s("lab.oom.denoise")," ≈ ",tt(e.denoise)," GB · VAE ≈ ",tt(e.decode)," GB"]},e.label)),m.weights>0&&p.jsx("span",{children:s("lab.oom.weights",{gb:tt(m.weights)})}),p.jsx("span",{children:s("lab.oom.free",{free:tt(m.free),total:tt(i.total/1024**3)})}),y.map(e=>p.jsxs("span",{children:["• ",e]},e)),p.jsx("span",{style:{opacity:.65},children:s("lab.oom.rough")})]}),children:p.jsxs("span",{className:t(o.badge,"ok"!==m.level&&m.level),children:[p.jsx("i",{style:{background:w}}),"VRAM ≈ ",tt(m.need)," / ",tt(m.free)," GB"]})})}),ot=c.memo(({flags:e,tab:t})=>{const{styles:n}=et(),{t:o}=d(),a=Ie(),s=a.jobs.filter(e=>"waiting"===e.status||"running"===e.status).length;return p.jsxs("div",{className:n.row,children:[e.oom&&p.jsx(nt,{tab:t}),e.changed&&p.jsx(Me,{tab:t}),e.compare&&p.jsx(m,{icon:p.jsx(G,{size:13}),onClick:()=>C.emit("open:lab",{tool:"compare"}),size:"small",title:o("lab.compare.tip"),children:"A/B"}),e.lineage&&p.jsx(m,{icon:p.jsx(H,{size:13}),onClick:()=>C.emit("open:lab",{tool:"lineage"}),size:"small",title:o("lab.lineage.tip"),children:o("lab.lineage.button")}),e.timelapse&&p.jsx(m,{icon:p.jsx(T,{size:13}),onClick:()=>C.emit("open:lab",{tool:"timelapse"}),size:"small",title:o("lab.timelapse.tip"),children:o("lab.timelapse.button")}),e.queue&&p.jsxs(m,{icon:p.jsx(Q,{size:13}),onClick:()=>C.emit("open:lab",{tool:"queue"}),size:"small",title:o("lab.queue.tip"),type:a.running?"primary":"default",children:[o("lab.queue.button"),s?` · ${a.running?`${a.index+1}/${a.jobs.length}`:s}`:""]}),e.advice&&p.jsx(qe,{tab:t})]})});let at=[];const st=new Map,it=new Set,rt=e=>(it.add(e),()=>it.delete(e)),lt=()=>at,ct=new Map,dt=e=>{const t=c.useSyncExternalStore(rt,lt),[n,o]=c.useState(),[a,s]=c.useState();c.useEffect(()=>{if(!e)return;let t=!1,n="";const a=async()=>{const e=await z.list();if(t)return;s(Boolean(e));const a=e?JSON.stringify([e.run,e.previews,e.jobs.filter(e=>e.images.length>0).map(e=>[e.seq,e.frames,e.images.length])]):"";a!==n&&o(e),n=a};a();const i=window.setInterval(a,2e3);return()=>{t=!0,window.clearInterval(i)}},[e]);const[i,r]=c.useState([]);return c.useEffect(()=>r(n?(e=>e.jobs.filter(e=>e.images.length>0).map(t=>({frames:Array.from({length:t.frames},(n,o)=>z.frameUrl(e.run,t.seq,o)),id:t.id,images:t.images.map((n,o)=>z.imageUrl(e.run,t.seq,o)),infotext:t.infotext,infotexts:t.images.map(e=>e.infotext),tab:ct.get(t.id)||"",time:t.time})).reverse())(n):[]),[n]),{previews:n?.previews,results:n?i:t,server:a}},ut=(e,t)=>{const n=st.get(e)||[];!n.includes(t)&&n.length<300&&n.push(t),st.set(e,n)},pt=()=>{const e=new Map,t=new Set,n=t=>{e.get(t)?.disconnect(),e.delete(t)},o=C.on("gen:start",({id:n,tab:o})=>{ct.set(n,o),st.set(n,[]),((n,o)=>{const a=document.querySelector(`#${o}_results`)||document.querySelector(`#${o}_gallery_container`);if(!a)return;const s=new MutationObserver(()=>{for(const e of a.querySelectorAll(".livePreview img")){const o=e.getAttribute("src")||"";o.startsWith("data:")?ut(n,o):o.startsWith("blob:")&&!t.has(o)&&(t.add(o),fetch(o).then(e=>e.blob()).then(e=>new Promise(t=>{const n=new FileReader;n.addEventListener("load",()=>t(String(n.result))),n.readAsDataURL(e)})).then(e=>ut(n,e)).catch(()=>{}))}});s.observe(a,{attributeFilter:["src"],attributes:!0,childList:!0,subtree:!0}),e.set(n,s)})(n,o)}),a=C.on("gen:progress",({id:e,info:t})=>{t.preview&&ut(e,t.preview)}),s=C.on("gen:result",({id:e,result:t})=>{const n={...t,frames:st.get(e)||[],id:e,time:Date.now()};st.delete(e),at=[n,...at.filter(t=>t.id!==e)].slice(0,30),(()=>{for(const e of it)e()})()}),i=C.on("gen:end",({id:e})=>{n(e),window.setTimeout(()=>st.delete(e),6e4)});return()=>{o(),a(),s(),i();for(const t of e.keys())n(t)}},ht=c.lazy(()=>F(()=>import("./CompareModal-DHf8HeQu.js"),[],import.meta.url)),mt=c.lazy(()=>F(()=>import("./LineageModal-BaNN020P.js"),[],import.meta.url)),gt=c.lazy(()=>F(()=>import("./TimelapseModal-CLjE5UzN.js"),[],import.meta.url)),ft=c.lazy(()=>F(()=>import("./QueueModal-CTzxGG0V.js"),[],import.meta.url)),bt=["txt2img","img2img"],xt="lobe-lab-row",wt=`\n.${xt} { width: 100%; flex: none !important; }\n/* the VRAM guess says this job will likely run out of memory */\n.lobe-oom-danger { box-shadow: 0 0 0 2px var(--lobe-oom, #ff4d4f) inset !important; }\n${we}`,yt=`(min-width: ${R}px)`,vt=(e,t)=>{const o=n(`#tab_${e} .lobe-studio-switch`);if(o&&(()=>{const{classList:e}=document.documentElement;return e.contains("lobe-portrait")||e.contains("lobe-canvas")&&matchMedia(yt).matches})())return o.nextElementSibling!==t&&o.after(t),!0;const a=n(`#image_buttons_${e}`),s=a?.classList.contains("lobe-image-buttons-top")?a:n(`#${e}_generate_box`);return!!s&&(s.nextElementSibling!==t&&s.after(t),!0)},kt=c.memo(({flags:e})=>{const{t:n}=d(),o=D(P.currentSetting),[a,s]=c.useState({}),[i,r]=c.useState(),[l,u]=c.useState(new Set),[h,m]=I.useNotification({placement:"bottomRight"}),g=Object.values(e).some(Boolean);c.useEffect(()=>{e.changed&&(()=>{if(!me){me=!0,ue=Date.now(),pe=ue+6e3,he=t();for(const e of["input","change","click"])document.addEventListener(e,ge,!0)}})()},[e.changed]),c.useEffect(()=>e.compare||e.timelapse?pt():void 0,[e.compare,e.timelapse]),c.useEffect(()=>{if(!g)return;const e=document.createElement("style");e.id="lobe-lab-style",e.textContent=wt,document.head.append(e);const t={};for(const s of bt){const e=document.createElement("div");e.className=xt,e.id=`${s}_lobe_lab`,t[s]=e}s(t);let n=0;const o=window.setInterval(()=>{for(const e of bt)vt(e,t[e]);++n>60&&window.clearInterval(o)},1e3),a=()=>{for(const e of bt)vt(e,t[e])};a();const i=matchMedia(yt);return i.addEventListener("change",a),()=>{i.removeEventListener("change",a),window.clearInterval(o),e.remove();for(const e of Object.values(t))e?.remove();s({})}},[g]),c.useEffect(()=>C.on("open:lab",({tool:e})=>{u(t=>new Set(t).add(e)),r(e)}),[]);const f=()=>r(void 0);return p.jsxs(p.Fragment,{children:[m,bt.map(t=>a[t]&&W.createPortal(p.jsx(ot,{flags:e,tab:t}),a[t],t)),p.jsxs(c.Suspense,{fallback:null,children:[l.has("compare")&&p.jsx(ht,{onClose:f,open:"compare"===i}),l.has("lineage")&&p.jsx(mt,{onClose:f,open:"lineage"===i}),l.has("timelapse")&&p.jsx(gt,{onClose:f,open:"timelapse"===i}),l.has("queue")&&p.jsx(ft,{onClose:f,onDone:({done:e,failed:t,stopped:a})=>{const s=n(a?"lab.queue.stopped":"lab.queue.finished"),i=n("lab.queue.summary",{done:e,failed:t});if(h[t&&!e?"error":"success"]({description:i,message:s}),o.soundEnabled&&J({customUrl:o.soundCustomUrl,kind:t&&!e?"error":"done",name:o.soundName,volume:o.soundVolume}),document.hidden&&"Notification"in window&&"granted"===Notification.permission)try{new Notification(s,{body:i,tag:"lobe-queue"})}catch{}},open:"queue"===i})]})]})}),St=Object.freeze(Object.defineProperty({__proto__:null,default:kt},Symbol.toStringTag,{value:"Module"}));export{Ne as F,K as X,Ie as a,Re as e,St as i,Fe as p,Ke as q,We as s,dt as u};
