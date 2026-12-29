import{Q as e,aX as t,ap as n,an as o,aq as a,aY as s,aZ as i,a_ as r,a$ as l,r as c,J as d,q as u,P as p,O as h,b0 as m,b1 as g,b2 as f,b3 as b,b4 as x,b5 as w,aR as y,n as v,b6 as k,b7 as S,b8 as $,b9 as j,a0 as _,aW as q,ba as E,aV as M,a3 as z,$ as C,bb as A,bc as L,Z as N,U as I,bd as T,be as O,bf as B,bg as D,bh as P,bi as R}from"./main-D5zXPqt5.js";import{h as W}from"./presets-DBo61_aw.js";import{E as F}from"./index-DfeQBomo.js";import{G as V,N as J,L as U}from"./network-BRYnpmou.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G=e("Lightbulb",[["path",{d:"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",key:"1gvzjb"}],["path",{d:"M9 18h6",key:"x1upvd"}],["path",{d:"M10 22h4",key:"ceow96"}]]),H=e("RotateCcw",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]),Q=e("SlidersHorizontal",[["line",{x1:"21",x2:"14",y1:"4",y2:"4",key:"obuewd"}],["line",{x1:"10",x2:"3",y1:"4",y2:"4",key:"1q6298"}],["line",{x1:"21",x2:"12",y1:"12",y2:"12",key:"1iu8h1"}],["line",{x1:"8",x2:"3",y1:"12",y2:"12",key:"ntss68"}],["line",{x1:"21",x2:"16",y1:"20",y2:"20",key:"14d8ph"}],["line",{x1:"12",x2:"3",y1:"20",y2:"20",key:"m0wm8r"}],["line",{x1:"14",x2:"14",y1:"2",y2:"6",key:"14e1ph"}],["line",{x1:"8",x2:"8",y1:"10",y2:"14",key:"1i6ji0"}],["line",{x1:"16",x2:"16",y1:"18",y2:"22",key:"1lctlv"}]]),X=e("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]),Z=[["gradio-slider","slider"],["gradio-number","number"],["gradio-dropdown","dropdown"],["gradio-checkbox","checkbox"],["gradio-radio","radio"],["gradio-textbox","text"],["input-accordion","accordion"]],Y=Z.map(([e])=>`.${e}`).join(","),K=e=>(e||"").replaceAll(/\s+/g," ").trim(),ee=e=>Z.find(([t])=>e.classList.contains(t))?.[1],te=e=>e.querySelector(`#${CSS.escape(e.id)}-visible-checkbox`),ne=(e,t)=>{switch(t){case"slider":case"number":{const t=e.querySelector("input[type=number]")||e.querySelector("input");return t&&""!==t.value?String(Number(t.value)):void 0}case"dropdown":{if(e.querySelector(".token, .token-remove"))return;const t=e.querySelector("input");return t&&t!==document.activeElement&&"true"!==t.getAttribute("aria-expanded")?K(t.value):void 0}case"checkbox":{const t=e.querySelector("input[type=checkbox]");return t?String(t.checked):void 0}case"accordion":{const t=te(e);return t?String(t.checked):void 0}case"radio":{const t=e.querySelector("input[type=radio]:checked");return t?K(t.closest("label")?.textContent)||t.value:void 0}case"text":return e.querySelector("textarea, input")?.value}},oe=(e,t)=>{if("accordion"===t)return K(e.querySelector(".label-wrap > span")?.textContent)||e.id;if("checkbox"===t)return K(e.querySelector("label")?.textContent)||e.id;const n=e.querySelector("[data-testid=block-info]")||e.querySelector("label > span")||e.querySelector("span");return K(n?.textContent)||e.id},ae=e=>{const t=e.parentElement?.closest(".gradio-accordion, .input-accordion");return t?K(t.querySelector(".label-wrap > span")?.textContent):void 0},se=(e,t)=>{if(!e||"accordion"===t)return;const n=window.gradio_config?.components,o=n?.find(t=>t.props?.elem_id===e)?.props,a=o?.value;if(null!=a&&"object"!=typeof a){if("slider"===t||"number"===t)return String(Number(a));if("dropdown"===t||"radio"===t){const e=o.choices?.find(e=>Array.isArray(e)&&e[1]===a);return K(String(e?e[0]:a))}return String(a)}},ie=new Map,re=new WeakSet;
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let le=0,ce=0,de="",ue=!1;const pe=e=>{if(!e.isTrusted)return;const t=e.target?.closest?.(Y);t&&re.add(t)},he=e=>{const o=Date.now(),a=t();a!==de&&(de=a,ce=o+3500);const s=o<ce,i=[];for(const{element:t,key:r,kind:l}of(e=>{const t=n(`#${e}_settings`);if(!t)return[];const o=new Map,a=[];for(const n of t.querySelectorAll(Y)){const s=ee(n);if(!s||n.id.endsWith("-checkbox"))continue;const i=n.closest('[class^="lobe-"], .hidden, .hide, .gradio-image');if(i&&t.contains(i)&&i!==t)continue;if("accordion"!==s&&n.parentElement?.closest(Y.replace(",.input-accordion","")))continue;const r=`${e}/${n.id||`${ae(n)||""}/${oe(n,s)}`}`,l=o.get(r)||0;o.set(r,l+1),a.push({element:n,key:l?`${r}#${l}`:r,kind:s})}return a})(e)){const e=ne(t,l);if(void 0===e)continue;const n=ie.get(r);void 0===n?ie.set(r,s?e:se(t.id,l)??e):s&&e!==n&&!re.has(t)&&ie.set(r,e);const o=ie.get(r);o!==e&&i.push({element:t,from:o,key:r,label:oe(t,l),section:ae(t),to:e})}return i},me=async({element:e,from:t})=>{switch(ee(e)){case"slider":case"number":{const n=e.querySelector("input[type=number]")||e.querySelector("input");a(n,t),n?.dispatchEvent(new Event("change",{bubbles:!0}));break}case"text":a(e.querySelector("textarea, input"),t);break;case"checkbox":e.querySelector("input[type=checkbox]")?.click();break;case"accordion":te(e)?.click();break;case"radio":{const n=[...e.querySelectorAll("label")].find(e=>K(e.textContent)===t);n?.querySelector("input")?.click();break}case"dropdown":await o(e,t)}},ge="lobe-changed-dot",fe=`\n[data-lobe-changed] { position: relative; }\n/* room for the dot in front of the label */\n[data-lobe-changed] [data-testid='block-info'] { padding-inline-start: 13px !important; }\n.${ge} { position: absolute !important; z-index: 5; top: var(--lobe-dot-top, 2px); left: var(--lobe-dot-left, -3px); width: 16px !important; min-width: 0 !important; height: 16px !important; margin: 0 !important; padding: 0 !important;\n  cursor: pointer; background: transparent !important; border: 0 !important; box-shadow: none !important; }\n.${ge}::before { content: ''; position: absolute; inset: 4px; background: var(--lobe-changed, #1677ff); border-radius: 50%; transition: transform 150ms; }\n.${ge}:hover::before { transform: scale(1.5); }\n.label-wrap > span[data-lobe-changed-inside]::after { content: attr(data-lobe-changed-inside); display: inline-block; min-width: 16px; margin-inline-start: 8px; padding: 0 5px;\n  font-size: 11px; font-weight: 600; line-height: 16px; text-align: center; color: var(--lobe-changed, #1677ff); border: 1px solid var(--lobe-changed, #1677ff); border-radius: 9px; }\n`,be=(e,t,o)=>{const a=n(`#${e}_settings`);if(!a)return;const s=new Map(t.map(e=>[e.element,e]));for(const n of a.querySelectorAll("[data-lobe-changed]"))s.has(n)||(delete n.dataset.lobeChanged,n.querySelector(`:scope > .${ge}`)?.remove());const i=new Map;for(const n of t){for(let o=n.element.parentElement?.closest(".gradio-accordion, .input-accordion");o;o=o.parentElement?.closest(".gradio-accordion, .input-accordion"))i.set(o,(i.get(o)||0)+1);if(n.element.classList.contains("input-accordion")){i.set(n.element,(i.get(n.element)||0)+1);continue}n.element.dataset.lobeChanged="";let e=n.element.querySelector(`:scope > .${ge}`);e||(e=document.createElement("button"),e.type="button",e.className=ge,n.element.append(e));const t=n.element.querySelector("[data-testid=block-info]"),a=n.element.getBoundingClientRect();if(a.width){const o=(t||n.element.querySelector("label")||n.element).getBoundingClientRect(),s=t?void 0:n.element.querySelector("label > span")?.getBoundingClientRect(),i=t?Number.parseFloat(getComputedStyle(t).lineHeight)||20:o.height;e.style.setProperty("--lobe-dot-top",`${Math.round(o.top-a.top+i/2-8)}px`),e.style.setProperty("--lobe-dot-left",`${Math.round(s?s.right-a.left+4:o.left-a.left-4)}px`)}e.title=o(n),e.setAttribute("aria-label",e.title),e.onclick=e=>{e.preventDefault(),e.stopPropagation(),me(n)}}for(const n of a.querySelectorAll(".label-wrap > span:first-child")){const e=i.get(n.closest(".gradio-accordion, .input-accordion"));e?n.dataset.lobeChangedInside=String(e):n.dataset.lobeChangedInside&&delete n.dataset.lobeChangedInside}},xe=new Set(["flux","klein","krea","sd3","qwen","lumina","zit","wan","anima"]),we=/lightning|turbo|hyper|dmd2?|schnell|\blcm\b|[_-]lcm/i,ye=/chroma|de-?distill|dedistill/i,ve=e=>{if("unknown"===e.arch)return[];const t=[],n=r(e.arch),o=`${e.checkpoint} ${a=e.prompt,[...a.matchAll(/<(?:lora|lyco):([^:>]+)/gi)].map(e=>e[1]).join(" ")}`;var a;const c=we.test(o),d=s(e.arch,o);if(n&&e.width&&e.height){const o=e.width*e.height/(n*n),[a,s]=i(((e,t)=>{const n=([n,o])=>Math.abs(Math.log(e/t/(n/o))),o=[...l].sort((e,t)=>n(e)-n(t))[0];return n(o)<.12?o:[e,t]})(e.width,e.height),n,e.step,e.max),r={base:n,height:s,now:`${e.width} × ${e.height}`,width:a},c="sd"===e.arch||"sd2"===e.arch?1.9:"xl"===e.arch?1.7:2.6,d=a!==e.width||s!==e.height;d&&o<.5?t.push({fix:{size:[a,s]},id:"sizeSmall",values:r}):d&&o>c&&t.push({fix:{size:[a,s]},id:"sizeLarge",values:r})}const u=d[Math.min(1,d.length-1)];if(u&&void 0!==e.cfg){const n={cfg:u.cfg,now:e.cfg};1===u.cfg&&!c?e.cfg>1.5&&!ye.test(o)&&t.push({fix:{cfg:1},id:"cfgDistilled",values:n}):c?e.cfg>Math.max(3,u.cfg+1)&&t.push({fix:{cfg:u.cfg},id:"cfgFast",values:n}):e.cfg<2?t.push({fix:{cfg:u.cfg},id:"cfgLow",values:n}):e.cfg>14&&t.push({fix:{cfg:u.cfg},id:"cfgHigh",values:n})}if(u&&void 0!==e.steps){const n={now:e.steps,steps:u.steps},o=Math.max(...d.map(e=>e.steps));c&&e.steps>2.5*o?t.push({fix:{steps:u.steps},id:"stepsMany",values:n}):!c&&u.steps>=20&&e.steps<12&&t.push({fix:{steps:u.steps},id:"stepsFew",values:n})}if(e.scheduler&&xe.has(e.arch)&&/karras|exponential/i.test(e.scheduler)&&t.push({fix:{scheduler:"Simple"},id:"scheduler",values:{now:e.scheduler,scheduler:"Simple"}}),1===e.cfg&&e.negative.trim()&&t.push({id:"negative",values:{}}),void 0!==e.hires?.denoise){const n=/^latent/i.test(e.hires.upscaler||""),o=e.hires.denoise;n&&o<.5?t.push({fix:{hiresDenoise:.55},id:"hiresLatent",values:{denoise:.55,now:o}}):!n&&o>.65&&t.push({fix:{hiresDenoise:.4},id:"hiresHigh",values:{denoise:.4,now:o}})}return t},ke=v(({css:e,token:t})=>({advice:e`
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
  `})),Se="lobe-advice-hidden",$e=()=>{try{const e=JSON.parse(localStorage.getItem(Se)||"[]");return Array.isArray(e)?e:[]}catch{return[]}},je=c.memo(({tab:e})=>{const{styles:t}=ke(),{t:s}=d(),[i,r]=c.useState([]),[l,p]=c.useState($e),h=c.useRef({arch:"unknown",checkpoint:""}),v=c.useCallback(()=>{if(document.hidden)return;const t=ve({...h.current,cfg:m(`${e}_cfg_scale`),height:m(`${e}_height`),hires:"txt2img"===e&&W()?{denoise:m("txt2img_denoising_strength"),upscaler:f("txt2img_hr_upscaler")}:void 0,max:w(e),negative:x(e)?.value||"",prompt:b(e)?.value||"",scheduler:f(`${e}_scheduler`),step:g(e),steps:m(`${e}_steps`),width:m(`${e}_width`)});r(e=>JSON.stringify(e)===JSON.stringify(t)?e:t)},[e]);c.useEffect(()=>{let e=!1,t=0;const o=async()=>{if(!document.hidden){const[e,t]=await Promise.all([k(),S()]),o=(n("#setting_sd_model_checkpoint input")?.value||t.checkpoint||"").trim();h.current={arch:"unknown"===e?$(o):e,checkpoint:o}}e||(t=window.setTimeout(o,4e3))};o().then(v,()=>{});const a=window.setInterval(v,1e3);return()=>{e=!0,window.clearTimeout(t),window.clearInterval(a)}},[v]);const _=e=>`${h.current.arch}/${e.id}`;return i.filter(e=>!l.includes(_(e))).map(n=>u.jsxs("span",{className:t.advice,"data-advice":n.id,children:[u.jsx(y,{title:s(`lab.advice.${n.id}.why`,n.values),children:u.jsxs("button",{disabled:!n.fix,onClick:()=>(async(e,{fix:t})=>{t&&(t.size&&(a(j(`${e}_width`),String(t.size[0])),a(j(`${e}_height`),String(t.size[1]))),void 0!==t.cfg&&a(j(`${e}_cfg_scale`),String(t.cfg)),void 0!==t.steps&&a(j(`${e}_steps`),String(t.steps)),void 0!==t.hiresDenoise&&a(j("txt2img_denoising_strength"),String(t.hiresDenoise)),t.scheduler&&await o(`${e}_scheduler`,t.scheduler))})(e,n).then(()=>window.setTimeout(v,150)),type:"button",children:[u.jsx(G,{size:13}),s(`lab.advice.${n.id}.text`,n.values)]})}),u.jsx("button",{"aria-label":s("lab.advice.hide"),onClick:()=>(e=>{const t=[...new Set([...l,_(e)])];p(t),localStorage.setItem(Se,JSON.stringify(t))})(n),title:s("lab.advice.hide"),type:"button",children:u.jsx(X,{size:12})})]},n.id))}),_e=c.memo(({tab:e})=>{const{styles:t,theme:o}=ke(),{t:a}=d(),[s,i]=c.useState([]),r=c.useRef(""),l=c.useCallback(e=>"true"===e?a("lab.changed.on"):"false"===e?a("lab.changed.off"):e||'""',[a]),m=c.useCallback(()=>{if(document.hidden||!n(`#${e}_settings`))return;const t=he(e);be(e,t,e=>a("lab.changed.dot",{value:l(e.from)}));const o=JSON.stringify(t.map(e=>[e.key,e.from,e.to]));o!==r.current&&(r.current=o,i(t))},[e,l]);c.useEffect(()=>{document.documentElement.style.setProperty("--lobe-changed",o.colorWarning)},[o.colorWarning]),c.useEffect(()=>{m();const t=window.setInterval(m,700);return()=>{window.clearInterval(t),be(e,[],()=>"")}},[m]);const g=async e=>{for(const t of e)await me(t);window.setTimeout(m,150)};return u.jsx(p,{content:0===s.length?u.jsx(F,{description:a("lab.changed.empty"),image:F.PRESENTED_IMAGE_SIMPLE}):u.jsxs(u.Fragment,{children:[u.jsxs("div",{className:t.head,children:[u.jsx("b",{children:a("lab.changed.title")}),u.jsx(h,{icon:u.jsx(H,{size:13}),onClick:()=>g(s),size:"small",children:a("lab.changed.resetAll")})]}),u.jsx("div",{className:t.list,children:s.map(e=>u.jsxs("div",{className:t.row,children:[u.jsxs("button",{onClick:()=>(e=>{for(let t=e.parentElement?.closest(".gradio-accordion, .input-accordion");t;t=t.parentElement?.closest(".gradio-accordion, .input-accordion")){const e=t.querySelector(".label-wrap");!e||e.classList.contains("open")||t.classList.contains("input-accordion")||e.click()}setTimeout(()=>{e.scrollIntoView({behavior:"smooth",block:"center"}),e.animate([{boxShadow:"0 0 0 2px var(--lobe-changed, #1677ff)"},{boxShadow:"0 0 0 0 transparent"}],{duration:1600,easing:"ease-out"})},80)})(e.element),title:a("lab.changed.reveal"),type:"button",children:[e.section&&u.jsx("small",{children:e.section}),e.label]}),u.jsxs("span",{title:`${l(e.from)} → ${l(e.to)}`,children:[u.jsx("s",{children:l(e.from)}),l(e.to)]}),u.jsx(h,{"aria-label":a("lab.changed.reset"),icon:u.jsx(H,{size:12}),onClick:()=>g([e]),size:"small",title:a("lab.changed.reset"),type:"text"})]},e.key))})]}),placement:"bottomLeft",trigger:"click",children:u.jsxs(h,{"data-lobe-changed-button":!0,icon:u.jsx(Q,{size:13}),size:"small",title:a("lab.changed.tip"),children:[a("lab.changed.button"),s.length?` · ${s.length}`:""]})})}),qe=1024**3,Ee={anima:2.2,flux:2.4,klein:2,krea:2.4,lumina:2.2,qwen:2.8,sd:1.6,sd2:1.6,sd3:2,wan:2.8,xl:1.3,zit:2.2},Me={anima:5,flux:12,klein:8,krea:12,lumina:6,qwen:20,sd:2.2,sd2:2.6,sd3:6,wan:14,xl:6.9,zit:7},ze=(e,t)=>e*t/1e6,Ce=["seed","cfg","steps","sampler","scheduler","denoise","lora","prompt"];let Ae={index:-1,jobs:[],running:!1,stopping:!1};const Le=new Set,Ne=e=>{Ae={...Ae,...e};for(const t of Le)t()},Ie=(e,t)=>Ne({jobs:Ae.jobs.map(n=>n.id===e?{...n,...t}:n)}),Te=e=>(Le.add(e),()=>Le.delete(e)),Oe=()=>c.useSyncExternalStore(Te,()=>Ae),Be=(e,t)=>{const n=t.filter(e=>e.values.length>0);if(!n.length)return[];let o=[[]];for(const a of n){const e=[];for(const t of o)for(const n of a.values)e.push([...t,{field:a.field,lora:a.lora,value:n}]);o=e}return o.map(t=>({id:Math.random().toString(36).slice(2,9),set:t,status:"waiting",tab:e}))},De=(e,t,n)=>{const o=m(`${e}_seed`)??-1,a=o>=0?o:Math.floor(4294967295*Math.random());return Array.from({length:t},(e,t)=>String("random"===n?Math.floor(4294967295*Math.random()):a+t))},Pe=e=>[...(b(e)?.value||"").matchAll(/<lora:([^:>]+)(?::([\d.-]+))?[^>]*>/g)].map(e=>({name:e[1],weight:e[2]||"1"})),Re=(e,t,n)=>{const o=new RegExp(`<lora:${a=t,a.replaceAll(/[$()*+.?[\\\]^{|}]/g,"\\$&")}(?::[\\d.-]+)?([^>]*)>`);var a;return o.test(e)?e.replace(o,`<lora:${t}:${n}$1>`):`${e}, <lora:${t}:${n}>`},We={cfg:"cfg_scale",denoise:"denoising_strength",seed:"seed",steps:"steps"},Fe={sampler:"sampling",scheduler:"scheduler"},Ve=e=>{const t={};for(const o of Object.values(We))t[`${e}_${o}`]=j(`${e}_${o}`)?.value??"";const n={};for(const o of Object.values(Fe))n[`${e}_${o}`]=f(`${e}_${o}`)??"";return{dropdowns:n,numbers:t,prompt:b(e)?.value??""}},Je=async(e,t)=>{for(const[n,o]of Object.entries(t.numbers))j(n)&&a(j(n),o);for(const[n,a]of Object.entries(t.dropdowns))a&&f(n)!==a&&await o(n,a);a(b(e),t.prompt)},Ue=async(e,t)=>{const{tab:n}=e;let s=t.prompt;for(const{field:i,lora:r,value:l}of e.set){const e=We[i]&&`${n}_${We[i]}`,t=Fe[i]&&`${n}_${Fe[i]}`;if(e){if(!j(e))throw new Error(`no ${i} input`);a(j(e),l)}else if(t){if(!(await o(t,l)))throw new Error(`${l}: not in the ${i} list`)}else"lora"===i&&r?s=Re(s,r,l):"prompt"===i&&(s=l?`${s.replace(/[\s,]+$/,"")}, ${l}`:s)}a(b(n),s)},Ge=e=>{const t=document.querySelector(`#${e}_interrupt`);return Boolean(t&&null!==t.offsetParent&&"none"!==getComputedStyle(t).display)},He=async(e,t)=>{const n=Date.now()+t;for(;Date.now()<n;){if(e())return!0;await q(250)}return!1},Qe=async e=>{const t=await M.list();return t?(async(e,t)=>{const n={id:""},o=z.on("gen:start",({id:t,tab:o})=>{o!==e||n.id||(n.id=t)});try{let o;for(let r=0;r<4&&!o;r++){n.id="",C(e);const a=Date.now()+8e3;for(;Date.now()<a&&!o;){await q(400);const e=await M.list(t);o=e?.jobs.find(e=>e.id===n.id)||e?.jobs.at(-1)}}if(!o)return{error:"Generate did not start a job"};const{id:a,seq:s}=o;let i=0;for(;;){const t=await M.list(s-1);if(o=t?.jobs.find(e=>e.id===a),!o&&++i>30)return{error:"lost contact with the WebUI"};if(o&&(i=0),"error"===o?.status)return{error:o.error};if("done"===o?.status)return await He(()=>!Ge(e),3e4),await q(300),0===o.images.length?{error:"the job ended without an image"}:{images:o.images.map((e,n)=>M.imageUrl(t.run,s,n))};await q(700)}}finally{o()}})(e,t.seq):(async e=>{const t=A(e);let n=!1,o=!1,a="";const s=z.on("gen:start",({id:t,tab:o})=>{o!==e||n||(n=!0,a=t)}),i=z.on("gen:end",({id:e})=>{e===a&&(o=!0)});try{if(C(e),!(await He(()=>n||Ge(e),2e4)))return{error:"Generate did not start a job"};n=!0;let a=0;for(;!(o||(a=Ge(e)?0:a+1,a>=4));)await q(250);const s=await L(e,t,45e3);return s?.images.length?{images:s.images}:{error:"the job ended without a new image"}}finally{s(),i()}})(e)},Xe={add:e=>Ne({jobs:[...Ae.jobs,...e]}),clear:()=>Ne({jobs:Ae.jobs.filter(e=>"running"===e.status)}),remove:e=>Ne({jobs:Ae.jobs.filter(t=>t.id!==e||"running"===t.status)}),async start(e){if(Ae.running)return;if(!Ae.jobs.find(e=>"waiting"===e.status))return;Ne({running:!0,stopping:!1});const t=new Map;let n=0,o=0;for(;!Ae.stopping;){const e=Ae.jobs.findIndex(e=>"waiting"===e.status);if(e<0)break;const a=Ae.jobs[e];t.has(a.tab)||t.set(a.tab,Ve(a.tab)),Ne({index:e}),Ie(a.id,{status:"running"});try{await Ue(a,t.get(a.tab)),await q(300);const e=await Qe(a.tab);"error"in e?(o++,Ie(a.id,{error:e.error,status:"failed"})):(n++,Ie(a.id,{status:"done",thumb:e.images[0]?await E(e.images[0],96):void 0}))}catch(s){o++,Ie(a.id,{error:s?.message||String(s),status:"failed"})}}for(const[i,r]of t)await Je(i,r);const a=Ae.stopping;Ne({index:-1,running:!1,stopping:!1}),e?.({done:n,failed:o,stopped:a})},stop:(e=!1)=>{Ae.running&&(Ne({stopping:!0}),e&&_(Ae.jobs[Ae.index]?.tab))}},Ze=v(({css:e,token:t})=>({badge:e`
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
  `})),Ye=e=>e.toFixed(e>=10?0:1),Ke=c.memo(({tab:e})=>{const{cx:t,styles:o,theme:a}=Ze(),{t:s}=d(),[i,r]=c.useState(null),[l,p]=c.useState("unknown"),[h,g]=c.useState(),f=c.useRef(i);f.current=i;const b=c.useRef(l);if(b.current=l,c.useEffect(()=>{let e=!1,t=0;const n=async()=>{if(!document.hidden){try{const e=await fetch("/lobe/memory/status");if(e.ok){const t=await e.json();t.generating||r(t.gauges?.gpu||null)}}catch{}if(t++%3==0){const e=await S();p(e.arch)}}e||window.setTimeout(n,5e3)};return n(),()=>{e=!0}},[]),c.useEffect(()=>{const t=()=>{if(document.hidden||!f.current)return;const t=((e,t,n)=>{const o=Ee[t]??1.8,a=(n.webui??n.total)<qe?Me[t]??4:0,s=e.map(e=>({...e,decode:3.1*ze(e.width,e.height)*e.batch,denoise:ze(e.width,e.height)*o*e.batch})),i=Math.max(...s.map(e=>Math.max(e.decode,e.denoise)))+a,r=n.free/qe,l=i/Math.max(r,.01),c=l>=1?"danger":l>=.75?"warn":"ok",d=s.at(-1),u=d.decode>=d.denoise;let p,h;if("danger"===c){const e=i/d.batch,t=Math.floor((.9*r-a)/Math.max(e-a/d.batch,.01));d.batch>1&&t>=1&&t<d.batch&&(p=t);const n=s[0];if("hires"===d.label){const e=.9*r-a,t=Math.max(3.1,o)*n.batch,s=Math.sqrt(Math.max(e,0)/t/ze(n.width,n.height));s>=1&&(h=Math.floor(20*s)/20)}}return{fitBatch:p,fitScale:h,free:r,level:c,need:i,passes:s,vaePeak:u,weights:a}})((e=>{const t=m(`${e}_width`)||512,n=m(`${e}_height`)||512,o=Math.max(1,m(`${e}_batch_size`)||1),a=[{batch:o,height:n,label:"base",width:t}];if("txt2img"===e&&W()){const e=m("txt2img_hr_resize_x")||0,s=m("txt2img_hr_resize_y")||0,i=m("txt2img_hr_scale")||2,r=e>0?e:Math.round(t*i),l=s>0?s:e>0?Math.round(n*e/t):Math.round(n*i);a.push({batch:o,height:l,label:"hires",width:r})}return a})(e),b.current,f.current);g(e=>e&&JSON.stringify(e)===JSON.stringify(t)?e:t)};t();const n=window.setInterval(t,1e3);return()=>window.clearInterval(n)},[e,i,l]),c.useEffect(()=>{const t=n(`#${e}_generate`);return t?.classList.toggle("lobe-oom-danger","danger"===h?.level),()=>t?.classList.remove("lobe-oom-danger")},[h?.level,e]),!i||!h)return null;const x="danger"===h.level?a.colorError:"warn"===h.level?a.colorWarning:a.colorSuccess,w=[];return"ok"!==h.level&&h.vaePeak&&w.push(s("lab.oom.tipTiled")),h.fitBatch&&w.push(s("lab.oom.tipBatch",{n:h.fitBatch})),h.fitScale&&w.push(s("lab.oom.tipScale",{scale:h.fitScale})),u.jsx(y,{placement:"bottomLeft",title:u.jsxs("div",{className:o.tip,children:[u.jsx("b",{children:s(`lab.oom.${h.level}`)}),h.passes.map(e=>u.jsxs("span",{children:[s(`lab.oom.${e.label}`)," ",e.width,"×",e.height,e.batch>1?` ×${e.batch}`:"",": ",s("lab.oom.denoise")," ≈ ",Ye(e.denoise)," GB · VAE ≈ ",Ye(e.decode)," GB"]},e.label)),h.weights>0&&u.jsx("span",{children:s("lab.oom.weights",{gb:Ye(h.weights)})}),u.jsx("span",{children:s("lab.oom.free",{free:Ye(h.free),total:Ye(i.total/1024**3)})}),w.map(e=>u.jsxs("span",{children:["• ",e]},e)),u.jsx("span",{style:{opacity:.65},children:s("lab.oom.rough")})]}),children:u.jsxs("span",{className:t(o.badge,"ok"!==h.level&&h.level),children:[u.jsx("i",{style:{background:x}}),"VRAM ≈ ",Ye(h.need)," / ",Ye(h.free)," GB"]})})}),et=c.memo(({flags:e,tab:t})=>{const{styles:n}=Ze(),{t:o}=d(),a=Oe(),s=a.jobs.filter(e=>"waiting"===e.status||"running"===e.status).length;return u.jsxs("div",{className:n.row,children:[e.oom&&u.jsx(Ke,{tab:t}),e.changed&&u.jsx(_e,{tab:t}),e.compare&&u.jsx(h,{icon:u.jsx(V,{size:13}),onClick:()=>z.emit("open:lab",{tool:"compare"}),size:"small",title:o("lab.compare.tip"),children:"A/B"}),e.lineage&&u.jsx(h,{icon:u.jsx(J,{size:13}),onClick:()=>z.emit("open:lab",{tool:"lineage"}),size:"small",title:o("lab.lineage.tip"),children:o("lab.lineage.button")}),e.timelapse&&u.jsx(h,{icon:u.jsx(N,{size:13}),onClick:()=>z.emit("open:lab",{tool:"timelapse"}),size:"small",title:o("lab.timelapse.tip"),children:o("lab.timelapse.button")}),e.queue&&u.jsxs(h,{icon:u.jsx(U,{size:13}),onClick:()=>z.emit("open:lab",{tool:"queue"}),size:"small",title:o("lab.queue.tip"),type:a.running?"primary":"default",children:[o("lab.queue.button"),s?` · ${a.running?`${a.index+1}/${a.jobs.length}`:s}`:""]}),e.advice&&u.jsx(je,{tab:t})]})});let tt=[];const nt=new Map,ot=new Set,at=e=>(ot.add(e),()=>ot.delete(e)),st=()=>tt,it=new Map,rt=e=>{const t=c.useSyncExternalStore(at,st),[n,o]=c.useState(),[a,s]=c.useState();c.useEffect(()=>{if(!e)return;let t=!1,n="";const a=async()=>{const e=await M.list();if(t)return;s(Boolean(e));const a=e?JSON.stringify([e.run,e.previews,e.jobs.filter(e=>e.images.length>0).map(e=>[e.seq,e.frames,e.images.length])]):"";a!==n&&o(e),n=a};a();const i=window.setInterval(a,2e3);return()=>{t=!0,window.clearInterval(i)}},[e]);const[i,r]=c.useState([]);return c.useEffect(()=>r(n?(e=>e.jobs.filter(e=>e.images.length>0).map(t=>({frames:Array.from({length:t.frames},(n,o)=>M.frameUrl(e.run,t.seq,o)),id:t.id,images:t.images.map((n,o)=>M.imageUrl(e.run,t.seq,o)),infotext:t.infotext,infotexts:t.images.map(e=>e.infotext),tab:it.get(t.id)||"",time:t.time})).reverse())(n):[]),[n]),{previews:n?.previews,results:n?i:t,server:a}},lt=(e,t)=>{const n=nt.get(e)||[];!n.includes(t)&&n.length<300&&n.push(t),nt.set(e,n)},ct=()=>{const e=new Map,t=new Set,n=t=>{e.get(t)?.disconnect(),e.delete(t)},o=z.on("gen:start",({id:n,tab:o})=>{it.set(n,o),nt.set(n,[]),((n,o)=>{const a=document.querySelector(`#${o}_results`)||document.querySelector(`#${o}_gallery_container`);if(!a)return;const s=new MutationObserver(()=>{for(const e of a.querySelectorAll(".livePreview img")){const o=e.getAttribute("src")||"";o.startsWith("data:")?lt(n,o):o.startsWith("blob:")&&!t.has(o)&&(t.add(o),fetch(o).then(e=>e.blob()).then(e=>new Promise(t=>{const n=new FileReader;n.addEventListener("load",()=>t(String(n.result))),n.readAsDataURL(e)})).then(e=>lt(n,e)).catch(()=>{}))}});s.observe(a,{attributeFilter:["src"],attributes:!0,childList:!0,subtree:!0}),e.set(n,s)})(n,o)}),a=z.on("gen:progress",({id:e,info:t})=>{t.preview&&lt(e,t.preview)}),s=z.on("gen:result",({id:e,result:t})=>{const n={...t,frames:nt.get(e)||[],id:e,time:Date.now()};nt.delete(e),tt=[n,...tt.filter(t=>t.id!==e)].slice(0,30),(()=>{for(const e of ot)e()})()}),i=z.on("gen:end",({id:e})=>{n(e),window.setTimeout(()=>nt.delete(e),6e4)});return()=>{o(),a(),s(),i();for(const t of e.keys())n(t)}},dt=c.lazy(()=>P(()=>import("./CompareModal-ChxaByrR.js"),[],import.meta.url)),ut=c.lazy(()=>P(()=>import("./LineageModal-DTmLTNSd.js"),[],import.meta.url)),pt=c.lazy(()=>P(()=>import("./TimelapseModal-Azxe8--g.js"),[],import.meta.url)),ht=c.lazy(()=>P(()=>import("./QueueModal-gVzEIHX0.js"),[],import.meta.url)),mt=["txt2img","img2img"],gt="lobe-lab-row",ft=`\n.${gt} { width: 100%; flex: none !important; }\n/* the VRAM guess says this job will likely run out of memory */\n.lobe-oom-danger { box-shadow: 0 0 0 2px var(--lobe-oom, #ff4d4f) inset !important; }\n${fe}`,bt=`(min-width: ${B}px)`,xt=(e,t)=>{const o=n(`#tab_${e} .lobe-studio-switch`);if(o&&(()=>{const{classList:e}=document.documentElement;return e.contains("lobe-portrait")||e.contains("lobe-canvas")&&matchMedia(bt).matches})())return o.nextElementSibling!==t&&o.after(t),!0;const a=n(`#image_buttons_${e}`),s=a?.classList.contains("lobe-image-buttons-top")?a:n(`#${e}_generate_box`);return!!s&&(s.nextElementSibling!==t&&s.after(t),!0)},wt=c.memo(({flags:e})=>{const{t:n}=d(),o=I(T.currentSetting),[a,s]=c.useState({}),[i,r]=c.useState(),[l,p]=c.useState(new Set),[h,m]=O.useNotification({placement:"bottomRight"}),g=Object.values(e).some(Boolean);c.useEffect(()=>{e.changed&&(()=>{if(!ue){ue=!0,le=Date.now(),ce=le+6e3,de=t();for(const e of["input","change","click"])document.addEventListener(e,pe,!0)}})()},[e.changed]),c.useEffect(()=>e.compare||e.timelapse?ct():void 0,[e.compare,e.timelapse]),c.useEffect(()=>{if(!g)return;const e=document.createElement("style");e.id="lobe-lab-style",e.textContent=ft,document.head.append(e);const t={};for(const s of mt){const e=document.createElement("div");e.className=gt,e.id=`${s}_lobe_lab`,t[s]=e}s(t);let n=0;const o=window.setInterval(()=>{for(const e of mt)xt(e,t[e]);++n>60&&window.clearInterval(o)},1e3),a=()=>{for(const e of mt)xt(e,t[e])};a();const i=matchMedia(bt);return i.addEventListener("change",a),()=>{i.removeEventListener("change",a),window.clearInterval(o),e.remove();for(const e of Object.values(t))e?.remove();s({})}},[g]),c.useEffect(()=>z.on("open:lab",({tool:e})=>{p(t=>new Set(t).add(e)),r(e)}),[]);const f=()=>r(void 0);return u.jsxs(u.Fragment,{children:[m,mt.map(t=>a[t]&&D.createPortal(u.jsx(et,{flags:e,tab:t}),a[t],t)),u.jsxs(c.Suspense,{fallback:null,children:[l.has("compare")&&u.jsx(dt,{onClose:f,open:"compare"===i}),l.has("lineage")&&u.jsx(ut,{onClose:f,open:"lineage"===i}),l.has("timelapse")&&u.jsx(pt,{onClose:f,open:"timelapse"===i}),l.has("queue")&&u.jsx(ht,{onClose:f,onDone:({done:e,failed:t,stopped:a})=>{const s=n(a?"lab.queue.stopped":"lab.queue.finished"),i=n("lab.queue.summary",{done:e,failed:t});if(h[t&&!e?"error":"success"]({description:i,message:s}),o.soundEnabled&&R({customUrl:o.soundCustomUrl,kind:t&&!e?"error":"done",name:o.soundName,volume:o.soundVolume}),document.hidden&&"Notification"in window&&"granted"===Notification.permission)try{new Notification(s,{body:i,tag:"lobe-queue"})}catch{}},open:"queue"===i})]})]})}),yt=Object.freeze(Object.defineProperty({__proto__:null,default:wt},Symbol.toStringTag,{value:"Module"}));export{Ce as F,X,Oe as a,Be as e,yt as i,Pe as p,Xe as q,De as s,rt as u};
