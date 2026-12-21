import{Q as e,r as s,J as a,a3 as l,a8 as i,q as r,a6 as t,S as o,O as n,a7 as d,n as p,aX as u,aS as c}from"./main-BkLQ6Ao_.js";import{a as m,p as x,F as h,q as f,s as j,e as g}from"./index-C4J6pUDE.js";import{S as b}from"./index-BFcDiY0q.js";import{T as v}from"./index-o1V8OMQf.js";import{S as y}from"./square-Dn1GMJag.js";import{T as w}from"./trash-2-DZSnRF7j.js";import{P as q}from"./play-C7eVseyJ.js";import{E as k}from"./index-BFvbciXy.js";import"./presets-D8lYTmho.js";import"./list-ordered-C5SssWwX.js";import"./SearchOutlined-u1AlTeqO.js";import"./move-CgFAw7n4.js";import"./BaseInput-dTf7RJjf.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $=e("Plus",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]),C=e("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]),N=p(({css:e,token:s})=>({axis:e`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;

    padding: 10px;

    background: ${s.colorFillQuaternary};
    border: 1px solid ${s.colorBorderSecondary};
    border-radius: ${s.borderRadiusLG}px;
  `,body:e`
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    gap: 16px;
    min-height: 420px;
  `,col:e`
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  `,h:e`
    font-size: 12px;
    font-weight: 600;
    color: ${s.colorTextSecondary};
    text-transform: uppercase;
    letter-spacing: 0.04em;
  `,hint:e`
    font-size: 12px;
    color: ${s.colorTextTertiary};
  `,job:e`
    display: flex;
    gap: 8px;
    align-items: center;

    padding: 6px;

    font-size: 12px;

    border-radius: 8px;

    &[data-status='running'] {
      background: ${s.colorPrimaryBg};
    }

    & img,
    & .ph {
      flex: none;

      width: 40px;
      height: 40px;

      object-fit: cover;

      background: ${s.colorFillTertiary};
      border-radius: 6px;
    }

    & .what {
      overflow: hidden;
      flex: 1;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    & .err {
      display: block;
      overflow: hidden;
      color: ${s.colorError};
      text-overflow: ellipsis;
    }
  `,jobs:e`
    overflow: auto;
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-height: 52vh;
  `,row:e`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  `})),z=(e="seed")=>({field:e,picks:[],seedCount:4,seedMode:"random",text:""}),S=s.memo(({open:e,onClose:p,onDone:S})=>{const{styles:M}=N(),{t:E}=a(),_=m(),[F,P]=s.useState("txt2img"),[T,A]=s.useState([z("seed")]),[L,B]=s.useState({samplers:[],schedulers:[]}),[I,R]=s.useState([]);s.useEffect(()=>{e&&(P(l()),i().then(e=>B({samplers:e.samplers,schedulers:e.schedulers})))},[e]),s.useEffect(()=>{e&&R(x(F))},[e,F]);const W=s.useMemo(()=>T.map(e=>{return{field:e.field,lora:e.lora,values:"seed"===e.field?Array.from({length:e.seedCount},()=>""):"sampler"===e.field||"scheduler"===e.field?e.picks:"lora"!==e.field||e.lora?(s=e.text,a=e.field,s.split("prompt"===a?"|":",").map(e=>e.trim()).filter(e=>e.length>0&&("prompt"===a||Number.isFinite(Number(e))))):[]};var s,a}),[T]),D=W.reduce((e,s)=>s.values.length?e*s.values.length:e,W.some(e=>e.values.length)?1:0),G=(e,s)=>A(T.map((a,l)=>l===e?{...a,...s}:a)),J=e=>{switch(e){case"cfg":return c(`${F}_cfg_scale`);case"steps":return c(`${F}_steps`);case"denoise":return c(`${F}_denoising_strength`);case"sampler":return u(`${F}_sampling`);case"scheduler":return u(`${F}_scheduler`);default:return}},O=_.jobs.filter(e=>"waiting"===e.status).length;return r.jsx(t,{centered:!0,footer:null,onCancel:p,open:e,title:E("lab.queue.title"),width:"min(1100px, 94vw)",children:r.jsxs("div",{className:M.body,children:[r.jsxs("div",{className:M.col,children:[r.jsxs("div",{className:M.row,children:[r.jsx("span",{className:M.h,children:E("lab.queue.build")}),r.jsx(o,{onChange:e=>P(e),options:["txt2img","img2img"],size:"small",value:F})]}),r.jsx("span",{className:M.hint,children:E("lab.queue.hint")}),T.map((e,s)=>r.jsxs("div",{className:M.axis,children:[r.jsx(b,{onChange:e=>G(s,{...z(e)}),options:h.map(e=>({label:E(`lab.queue.fields.${e}`),value:e})),style:{width:150},value:e.field}),"seed"===e.field&&r.jsxs(r.Fragment,{children:[r.jsx(v,{max:64,min:1,onChange:e=>G(s,{seedCount:Number(e)||1}),style:{width:70},value:e.seedCount}),r.jsx(o,{onChange:e=>G(s,{seedMode:e}),options:[{label:E("lab.queue.seedRandom"),value:"random"},{label:E("lab.queue.seedNext"),value:"next"}],size:"small",value:e.seedMode})]}),("sampler"===e.field||"scheduler"===e.field)&&r.jsx(b,{mode:"multiple",onChange:e=>G(s,{picks:e}),options:("sampler"===e.field?L.samplers:L.schedulers).map(e=>({label:e,value:e})),placeholder:J(e.field),style:{flex:1,minWidth:200},value:e.picks}),"lora"===e.field&&r.jsx(b,{notFoundContent:E("lab.queue.noLora"),onChange:e=>G(s,{lora:e}),options:I.map(e=>({label:`${e.name} (${e.weight})`,value:e.name})),placeholder:E("lab.queue.pickLora"),style:{minWidth:180},value:e.lora}),!["seed","sampler","scheduler"].includes(e.field)&&r.jsx("input",{className:"ant-input",onChange:e=>G(s,{text:e.target.value}),placeholder:"prompt"===e.field?E("lab.queue.promptPlaceholder"):`${E("lab.queue.valuesPlaceholder")}${void 0===J(e.field)?"":` (${E("lab.queue.now")} ${J(e.field)})`}`,style:{flex:1,minWidth:180},value:e.text}),T.length>1&&r.jsx(n,{icon:r.jsx(C,{size:14}),onClick:()=>A(T.filter((e,a)=>a!==s)),size:"small",type:"text"})]},s)),r.jsxs("div",{className:M.row,children:[T.length<3&&r.jsx(n,{icon:r.jsx($,{size:14}),onClick:()=>A([...T,z("cfg")]),size:"small",children:E("lab.queue.addAxis")}),r.jsx("span",{style:{flex:1}}),r.jsx(n,{disabled:0===D,icon:r.jsx($,{size:14}),onClick:()=>{const e=W.map((e,s)=>"seed"===e.field?{...e,values:j(F,T[s].seedCount,T[s].seedMode)}:e);f.add(g(F,e))},type:"primary",children:E("lab.queue.addJobs",{n:D})})]})]}),r.jsxs("div",{className:M.col,children:[r.jsxs("div",{className:M.row,children:[r.jsx("span",{className:M.h,children:E("lab.queue.list")}),r.jsx("span",{style:{flex:1}}),_.running?r.jsxs(r.Fragment,{children:[r.jsx(n,{disabled:_.stopping,onClick:()=>f.stop(),size:"small",children:E("lab.queue.stopAfter")}),r.jsx(n,{danger:!0,icon:r.jsx(y,{size:12}),onClick:()=>f.stop(!0),size:"small",children:E("lab.queue.stopNow")})]}):r.jsxs(r.Fragment,{children:[r.jsx(n,{disabled:0===_.jobs.length,icon:r.jsx(w,{size:13}),onClick:()=>f.clear(),size:"small",children:E("lab.queue.clear")}),r.jsx(n,{disabled:0===O,icon:r.jsx(q,{size:13}),onClick:()=>f.start(S),size:"small",type:"primary",children:E("lab.queue.run",{n:O})})]})]}),0===_.jobs.length?r.jsx(k,{description:E("lab.queue.empty"),image:k.PRESENTED_IMAGE_SIMPLE}):r.jsx("div",{className:M.jobs,children:_.jobs.map((e,s)=>{return r.jsxs("div",{className:M.job,"data-status":e.status,title:e.error,children:[e.thumb?r.jsx("img",{alt:"",src:e.thumb}):r.jsx("span",{className:"ph"}),r.jsx("span",{style:{opacity:.5,width:22},children:s+1}),r.jsxs("span",{className:"what",children:["img2img"===e.tab?"img2img · ":"",(a=e.set.map(e=>"seed"!==e.field||e.value?e:{...e,value:"?"}),a.map(e=>`${"lora"===e.field?e.lora:E(`lab.queue.fields.${e.field}`)}: ${e.value}`).join(" · ")),e.error&&r.jsx("span",{className:"err",children:e.error})]}),r.jsx(d,{color:"done"===e.status?"success":"failed"===e.status?"error":"running"===e.status?"processing":"default",children:E(`lab.queue.status.${e.status}`)}),"running"!==e.status&&r.jsx(n,{icon:r.jsx(C,{size:13}),onClick:()=>f.remove(e.id),size:"small",type:"text"})]},e.id);var a})})]})]})})});
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */export{S as default};
