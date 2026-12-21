import{Q as e,r as s,J as a,a3 as l,a8 as i,q as t,a6 as r,S as n,O as o,a7 as d,n as p,aX as u,aS as c}from"./main-Drf9sYsH.js";import{a as m,p as x,F as h,q as f,s as g,e as j}from"./index-BYihy1ia.js";import{S as b}from"./index-DtOqAse3.js";import{T as v}from"./index-CQW42C3l.js";import{S as y}from"./square-Chzyjoxn.js";import{T as w}from"./trash-2-CrQoKNFv.js";import{P as q}from"./play-DLcBVoGo.js";import{E as k}from"./index-qYB1xtBC.js";import"./presets-D-i9040f.js";import"./list-ordered-DoH0rKRJ.js";import"./SearchOutlined-JWjifoPF.js";import"./move-Bs891xH8.js";import"./BaseInput-Gr4sLmw9.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C=e("Plus",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]),$=e("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]),N=p(({css:e,token:s})=>({axis:e`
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
  `})),z=(e="seed")=>({field:e,picks:[],seedCount:4,seedMode:"random",text:""}),S=s.memo(({open:e,onClose:p,onDone:S})=>{const{styles:M}=N(),{t:_}=a(),E=m(),[F,P]=s.useState("txt2img"),[T,A]=s.useState([z("seed")]),[L,B]=s.useState({samplers:[],schedulers:[]}),[I,R]=s.useState([]);s.useEffect(()=>{e&&(P(l()),i().then(e=>B({samplers:e.samplers,schedulers:e.schedulers})))},[e]),s.useEffect(()=>{e&&R(x(F))},[e,F]);const W=s.useMemo(()=>T.map(e=>{return{field:e.field,lora:e.lora,values:"seed"===e.field?Array.from({length:e.seedCount},()=>""):"sampler"===e.field||"scheduler"===e.field?e.picks:"lora"!==e.field||e.lora?(s=e.text,a=e.field,s.split("prompt"===a?"|":",").map(e=>e.trim()).filter(e=>e.length>0&&("prompt"===a||Number.isFinite(Number(e))))):[]};var s,a}),[T]),D=W.reduce((e,s)=>s.values.length?e*s.values.length:e,W.some(e=>e.values.length)?1:0),G=(e,s)=>A(T.map((a,l)=>l===e?{...a,...s}:a)),J=e=>{switch(e){case"cfg":return c(`${F}_cfg_scale`);case"steps":return c(`${F}_steps`);case"denoise":return c(`${F}_denoising_strength`);case"sampler":return u(`${F}_sampling`);case"scheduler":return u(`${F}_scheduler`);default:return}},O=E.jobs.filter(e=>"waiting"===e.status).length;return t.jsx(r,{centered:!0,footer:null,onCancel:p,open:e,title:_("lab.queue.title"),width:"min(1100px, 94vw)",children:t.jsxs("div",{className:M.body,children:[t.jsxs("div",{className:M.col,children:[t.jsxs("div",{className:M.row,children:[t.jsx("span",{className:M.h,children:_("lab.queue.build")}),t.jsx(n,{onChange:e=>P(e),options:["txt2img","img2img"],size:"small",value:F})]}),t.jsx("span",{className:M.hint,children:_("lab.queue.hint")}),T.map((e,s)=>t.jsxs("div",{className:M.axis,children:[t.jsx(b,{onChange:e=>G(s,{...z(e)}),options:h.map(e=>({label:_(`lab.queue.fields.${e}`),value:e})),style:{width:150},value:e.field}),"seed"===e.field&&t.jsxs(t.Fragment,{children:[t.jsx(v,{max:64,min:1,onChange:e=>G(s,{seedCount:Number(e)||1}),style:{width:70},value:e.seedCount}),t.jsx(n,{onChange:e=>G(s,{seedMode:e}),options:[{label:_("lab.queue.seedRandom"),value:"random"},{label:_("lab.queue.seedNext"),value:"next"}],size:"small",value:e.seedMode})]}),("sampler"===e.field||"scheduler"===e.field)&&t.jsx(b,{mode:"multiple",onChange:e=>G(s,{picks:e}),options:("sampler"===e.field?L.samplers:L.schedulers).map(e=>({label:e,value:e})),placeholder:J(e.field),style:{flex:1,minWidth:200},value:e.picks}),"lora"===e.field&&t.jsx(b,{notFoundContent:_("lab.queue.noLora"),onChange:e=>G(s,{lora:e}),options:I.map(e=>({label:`${e.name} (${e.weight})`,value:e.name})),placeholder:_("lab.queue.pickLora"),style:{minWidth:180},value:e.lora}),!["seed","sampler","scheduler"].includes(e.field)&&t.jsx("input",{className:"ant-input",onChange:e=>G(s,{text:e.target.value}),placeholder:"prompt"===e.field?_("lab.queue.promptPlaceholder"):`${_("lab.queue.valuesPlaceholder")}${void 0===J(e.field)?"":` (${_("lab.queue.now")} ${J(e.field)})`}`,style:{flex:1,minWidth:180},value:e.text}),T.length>1&&t.jsx(o,{icon:t.jsx($,{size:14}),onClick:()=>A(T.filter((e,a)=>a!==s)),size:"small",type:"text"})]},s)),t.jsxs("div",{className:M.row,children:[T.length<3&&t.jsx(o,{icon:t.jsx(C,{size:14}),onClick:()=>A([...T,z("cfg")]),size:"small",children:_("lab.queue.addAxis")}),t.jsx("span",{style:{flex:1}}),t.jsx(o,{disabled:0===D,icon:t.jsx(C,{size:14}),onClick:()=>{const e=W.map((e,s)=>"seed"===e.field?{...e,values:g(F,T[s].seedCount,T[s].seedMode)}:e);f.add(j(F,e))},type:"primary",children:_("lab.queue.addJobs",{n:D})})]})]}),t.jsxs("div",{className:M.col,children:[t.jsxs("div",{className:M.row,children:[t.jsx("span",{className:M.h,children:_("lab.queue.list")}),t.jsx("span",{style:{flex:1}}),E.running?t.jsxs(t.Fragment,{children:[t.jsx(o,{disabled:E.stopping,onClick:()=>f.stop(),size:"small",children:_("lab.queue.stopAfter")}),t.jsx(o,{danger:!0,icon:t.jsx(y,{size:12}),onClick:()=>f.stop(!0),size:"small",children:_("lab.queue.stopNow")})]}):t.jsxs(t.Fragment,{children:[t.jsx(o,{disabled:0===E.jobs.length,icon:t.jsx(w,{size:13}),onClick:()=>f.clear(),size:"small",children:_("lab.queue.clear")}),t.jsx(o,{disabled:0===O,icon:t.jsx(q,{size:13}),onClick:()=>f.start(S),size:"small",type:"primary",children:_("lab.queue.run",{n:O})})]})]}),0===E.jobs.length?t.jsx(k,{description:_("lab.queue.empty"),image:k.PRESENTED_IMAGE_SIMPLE}):t.jsx("div",{className:M.jobs,children:E.jobs.map((e,s)=>{return t.jsxs("div",{className:M.job,"data-status":e.status,title:e.error,children:[e.thumb?t.jsx("img",{alt:"",src:e.thumb}):t.jsx("span",{className:"ph"}),t.jsx("span",{style:{opacity:.5,width:22},children:s+1}),t.jsxs("span",{className:"what",children:["img2img"===e.tab?"img2img · ":"",(a=e.set.map(e=>"seed"!==e.field||e.value?e:{...e,value:"?"}),a.map(e=>`${"lora"===e.field?e.lora:_(`lab.queue.fields.${e.field}`)}: ${e.value}`).join(" · "))]}),t.jsx(d,{color:"done"===e.status?"success":"failed"===e.status?"error":"running"===e.status?"processing":"default",children:_(`lab.queue.status.${e.status}`)}),"running"!==e.status&&t.jsx(o,{icon:t.jsx($,{size:13}),onClick:()=>f.remove(e.id),size:"small",type:"text"})]},e.id);var a})})]})]})})});
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */export{S as default};
