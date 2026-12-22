import{Q as e,r as s,J as l,a3 as a,a8 as i,q as r,a6 as t,S as o,O as n,a7 as d,n as p,aX as u,aS as c}from"./main-kHpNYqQu.js";import{a as m,p as x,F as h,q as f,s as j,e as g}from"./index-cL4BNR7r.js";import{S as b}from"./index-CeVhuSHP.js";import{T as v}from"./index-Dzq8Utfc.js";import{I as y}from"./index-BKHWJtYH.js";import{S as w}from"./square-CLqMuhxr.js";import{T as k}from"./trash-2-o3PksDeD.js";import{P as q}from"./play-Zprv-v7G.js";import{E as $}from"./index-CpGhRTAg.js";import"./presets-BfLUad7S.js";import"./list-ordered-jR2c872n.js";import"./SearchOutlined-D06BgxAU.js";import"./move-lDmqrWk_.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C=e("Plus",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]),N=e("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]),z=p(({css:e,token:s})=>({axis:e`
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
  `})),S=(e="seed")=>({field:e,picks:[],seedCount:4,seedMode:"random",text:""}),M=s.memo(({open:e,onClose:p,onDone:M})=>{const{styles:E}=z(),{t:_}=l(),F=m(),[P,T]=s.useState("txt2img"),[A,L]=s.useState([S("seed")]),[I,R]=s.useState({samplers:[],schedulers:[]}),[W,B]=s.useState([]);s.useEffect(()=>{e&&(T(a()),i().then(e=>R({samplers:e.samplers,schedulers:e.schedulers})))},[e]),s.useEffect(()=>{e&&B(x(P))},[e,P]);const D=s.useMemo(()=>A.map(e=>{return{field:e.field,lora:e.lora,values:"seed"===e.field?Array.from({length:e.seedCount},()=>""):"sampler"===e.field||"scheduler"===e.field?e.picks:"lora"!==e.field||e.lora?(s=e.text,l=e.field,s.split("prompt"===l?"|":",").map(e=>e.trim()).filter(e=>e.length>0&&("prompt"===l||Number.isFinite(Number(e))))):[]};var s,l}),[A]),G=D.reduce((e,s)=>s.values.length?e*s.values.length:e,D.some(e=>e.values.length)?1:0),J=(e,s)=>L(A.map((l,a)=>a===e?{...l,...s}:l)),O=e=>{switch(e){case"cfg":return c(`${P}_cfg_scale`);case"steps":return c(`${P}_steps`);case"denoise":return c(`${P}_denoising_strength`);case"sampler":return u(`${P}_sampling`);case"scheduler":return u(`${P}_scheduler`);default:return}},Q=F.jobs.filter(e=>"waiting"===e.status).length;return r.jsx(t,{centered:!0,footer:null,onCancel:p,open:e,title:_("lab.queue.title"),width:"min(1100px, 94vw)",children:r.jsxs("div",{className:E.body,children:[r.jsxs("div",{className:E.col,children:[r.jsxs("div",{className:E.row,children:[r.jsx("span",{className:E.h,children:_("lab.queue.build")}),r.jsx(o,{onChange:e=>T(e),options:["txt2img","img2img"],size:"small",value:P})]}),r.jsx("span",{className:E.hint,children:_("lab.queue.hint")}),A.map((e,s)=>r.jsxs("div",{className:E.axis,children:[r.jsx(b,{onChange:e=>J(s,{...S(e)}),options:h.map(e=>({label:_(`lab.queue.fields.${e}`),value:e})),style:{width:150},value:e.field}),"seed"===e.field&&r.jsxs(r.Fragment,{children:[r.jsx(v,{max:64,min:1,onChange:e=>J(s,{seedCount:Number(e)||1}),style:{width:70},value:e.seedCount}),r.jsx(o,{onChange:e=>J(s,{seedMode:e}),options:[{label:_("lab.queue.seedRandom"),value:"random"},{label:_("lab.queue.seedNext"),value:"next"}],size:"small",value:e.seedMode})]}),("sampler"===e.field||"scheduler"===e.field)&&r.jsx(b,{mode:"multiple",onChange:e=>J(s,{picks:e}),options:("sampler"===e.field?I.samplers:I.schedulers).map(e=>({label:e,value:e})),placeholder:O(e.field),style:{flex:1,minWidth:200},value:e.picks}),"lora"===e.field&&r.jsx(b,{notFoundContent:_("lab.queue.noLora"),onChange:e=>J(s,{lora:e}),options:W.map(e=>({label:`${e.name} (${e.weight})`,value:e.name})),placeholder:_("lab.queue.pickLora"),style:{minWidth:180},value:e.lora}),!["seed","sampler","scheduler"].includes(e.field)&&r.jsx(y,{onChange:e=>J(s,{text:e.target.value}),placeholder:"prompt"===e.field?_("lab.queue.promptPlaceholder"):`${_("lab.queue.valuesPlaceholder")}${void 0===O(e.field)?"":` (${_("lab.queue.now")} ${O(e.field)})`}`,style:{flex:1,minWidth:180},value:e.text}),A.length>1&&r.jsx(n,{icon:r.jsx(N,{size:14}),onClick:()=>L(A.filter((e,l)=>l!==s)),size:"small",type:"text"})]},s)),r.jsxs("div",{className:E.row,children:[A.length<3&&r.jsx(n,{icon:r.jsx(C,{size:14}),onClick:()=>L([...A,S("cfg")]),size:"small",children:_("lab.queue.addAxis")}),r.jsx("span",{style:{flex:1}}),r.jsx(n,{disabled:0===G,icon:r.jsx(C,{size:14}),onClick:()=>{const e=D.map((e,s)=>"seed"===e.field?{...e,values:j(P,A[s].seedCount,A[s].seedMode)}:e);f.add(g(P,e))},type:"primary",children:_("lab.queue.addJobs",{n:G})})]})]}),r.jsxs("div",{className:E.col,children:[r.jsxs("div",{className:E.row,children:[r.jsx("span",{className:E.h,children:_("lab.queue.list")}),r.jsx("span",{style:{flex:1}}),F.running?r.jsxs(r.Fragment,{children:[r.jsx(n,{disabled:F.stopping,onClick:()=>f.stop(),size:"small",children:_("lab.queue.stopAfter")}),r.jsx(n,{danger:!0,icon:r.jsx(w,{size:12}),onClick:()=>f.stop(!0),size:"small",children:_("lab.queue.stopNow")})]}):r.jsxs(r.Fragment,{children:[r.jsx(n,{disabled:0===F.jobs.length,icon:r.jsx(k,{size:13}),onClick:()=>f.clear(),size:"small",children:_("lab.queue.clear")}),r.jsx(n,{disabled:0===Q,icon:r.jsx(q,{size:13}),onClick:()=>f.start(M),size:"small",type:"primary",children:_("lab.queue.run",{n:Q})})]})]}),0===F.jobs.length?r.jsx($,{description:_("lab.queue.empty"),image:$.PRESENTED_IMAGE_SIMPLE}):r.jsx("div",{className:E.jobs,children:F.jobs.map((e,s)=>{return r.jsxs("div",{className:E.job,"data-status":e.status,title:e.error,children:[e.thumb?r.jsx("img",{alt:"",src:e.thumb}):r.jsx("span",{className:"ph"}),r.jsx("span",{style:{opacity:.5,width:22},children:s+1}),r.jsxs("span",{className:"what",children:["img2img"===e.tab?"img2img · ":"",(l=e.set.map(e=>"seed"!==e.field||e.value?e:{...e,value:"?"}),l.map(e=>`${"lora"===e.field?e.lora:_(`lab.queue.fields.${e.field}`)}: ${e.value}`).join(" · ")),e.error&&r.jsx("span",{className:"err",children:e.error})]}),r.jsx(d,{color:"done"===e.status?"success":"failed"===e.status?"error":"running"===e.status?"processing":"default",children:_(`lab.queue.status.${e.status}`)}),"running"!==e.status&&r.jsx(n,{icon:r.jsx(N,{size:13}),onClick:()=>f.remove(e.id),size:"small",type:"text"})]},e.id);var l})})]})]})})});
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */export{M as default};
