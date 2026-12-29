import{Q as e,r as t,J as s,ae as i,q as r,a9 as a,aS as o,S as l,O as n,n as d}from"./main-BJ3JzCNW.js";import{i as c}from"./diff-C4X5hdOB.js";import{u as p}from"./index-DsbdTxCw.js";import{A as m}from"./index-DkoBEUb2.js";import{E as x}from"./index-vGs0bnVD.js";import"./presets-d8Rm6Rau.js";import"./network-DxvE7eIL.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h=e("ArrowLeftRight",[["path",{d:"M8 3 4 7l4 4",key:"9rb6wj"}],["path",{d:"M4 7h16",key:"6tx8e3"}],["path",{d:"m16 21 4-4-4-4",key:"siv7j2"}],["path",{d:"M20 17H4",key:"h6l3hr"}]]),u=d(({css:e,token:t})=>({add:e`
    color: ${t.colorSuccess};
  `,body:e`
    display: grid;
    grid-template-columns: minmax(0, 1fr) 300px;
    gap: 16px;
    height: min(76vh, 900px);
  `,del:e`
    color: ${t.colorError};
    text-decoration: line-through;
  `,diff:e`
    overflow: auto;
    display: flex;
    flex-direction: column;
    gap: 12px;

    font-size: 12px;

    & h4 {
      margin: 0 0 4px;
      font-size: 12px;
      font-weight: 600;
      color: ${t.colorTextSecondary};
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    & table {
      table-layout: fixed;
      width: 100%;
      border-collapse: collapse;
      font-variant-numeric: tabular-nums;
    }

    & td {
      overflow-wrap: anywhere;
      padding: 3px 4px;
      vertical-align: top;
      border-block-end: 1px solid ${t.colorBorderSecondary};
    }

    & td:first-child {
      width: 34%;
      color: ${t.colorTextTertiary};
    }
  `,gone:e`
    position: absolute;
    inset: 0;

    display: flex;
    align-items: center;
    justify-content: center;

    padding: 16px;

    color: ${t.colorTextSecondary};
    text-align: center;
  `,handle:e`
    pointer-events: none;

    position: absolute;
    inset-block: 0;

    width: 2px;

    background: #fff;
    box-shadow: 0 0 0 1px rgb(0 0 0 / 35%);

    &::after {
      content: '';

      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 50%;
      transform: translate(-50%, -50%);

      width: 26px;
      height: 26px;

      background: #fff;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgb(0 0 0 / 40%);
    }
  `,label:e`
    position: absolute;
    inset-block-start: 8px;

    padding: 2px 8px;

    font-size: 12px;
    font-weight: 700;
    color: #fff;

    background: rgb(0 0 0 / 55%);
    border-radius: 6px;
  `,pickers:e`
    display: flex;
    flex-direction: column;
    gap: 8px;
  `,side:e`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    min-height: 0;

    & > div {
      position: relative;
      min-height: 0;
      background: ${t.colorFillQuaternary};
      border-radius: ${t.borderRadiusLG}px;
    }

    & img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  `,stage:e`
    touch-action: none;
    cursor: ew-resize;
    user-select: none;

    position: relative;

    overflow: hidden;

    min-height: 0;

    background: repeating-conic-gradient(${t.colorFillTertiary} 0 25%, transparent 0 50%) 0 0 / 20px 20px;
    border-radius: ${t.borderRadiusLG}px;

    & img {
      position: absolute;
      inset: 0;

      width: 100%;
      height: 100%;

      object-fit: contain;
    }
  `,strip:e`
    overflow-x: auto;
    display: flex;
    gap: 6px;
    padding-block-end: 4px;

    & button {
      cursor: pointer;

      position: relative;

      flex: none;

      width: 58px;
      height: 58px;
      padding: 0;

      background: ${t.colorFillTertiary};
      border: 2px solid transparent;
      border-radius: 8px;
    }

    & button img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 6px;
    }

    & button[aria-pressed='true'] {
      border-color: ${t.colorPrimary};
    }
  `,stripLabel:e`
    display: flex;
    gap: 8px;
    align-items: center;

    font-size: 12px;
    font-weight: 600;
    color: ${t.colorTextSecondary};
  `,view:e`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) auto;
    gap: 10px;
    min-width: 0;
    min-height: 0;
  `})),f=t.memo(({alt:e,gone:s=null,pick:i,style:a})=>{const o=t.useMemo(()=>{return[/file=/.test((e=i).url)?`/lobe/image?src=${encodeURIComponent(e.url)}`:"",e.url,e.thumb||""].filter(Boolean);var e},[i.url,i.thumb]),[l,n]=t.useState(0);return t.useEffect(()=>n(0),[o]),l>=o.length?s:r.jsx("img",{alt:e,draggable:!1,onError:()=>n(e=>e+1),src:o[l],style:a})}),g=t.memo(({open:e,onClose:d})=>{const{cx:g,styles:b}=u(),{t:j}=s(),{results:y,server:v}=p(e),[k,w]=t.useState([]),[N,$]=t.useState(),[S,C]=t.useState(),[B,M]=t.useState("slider"),[z,A]=t.useState(50),T=t.useRef(null);t.useEffect(()=>{e&&i.list({limit:40}).then(e=>w(e.items)).catch(()=>w([]))},[e]);const L=t.useMemo(()=>{const e=[],t=new Set,s=new Set;for(const i of y){s.add(i.infotext);for(const[s,r]of i.images.entries())t.has(r)||(t.add(r),e.push({infotext:i.infotexts?.[s]||i.infotext,key:r,time:i.time,url:r}))}for(const r of k)if(!s.has(r.infotext))for(const s of r.images)t.has(s.url)||(t.add(s.url),e.push({infotext:r.infotext,key:s.url,thumb:s.thumb?i.thumbUrl(s.thumb):void 0,time:r.time,url:s.url}));return e.sort((e,t)=>t.time-e.time)},[y,k]),R=L.find(e=>e.key===S)||L[0],E=L.find(e=>e.key===N)||L.find(e=>e!==R),P=t.useMemo(()=>E&&R?c(E.infotext,R.infotext):void 0,[E,R]),F=e=>{const t=T.current?.getBoundingClientRect();t&&A(Math.min(100,Math.max(0,(e.clientX-t.left)/t.width*100)))},I=r.jsx("span",{className:b.gone,children:j("lab.compare.gone")}),D=(e,t,s)=>r.jsxs("div",{children:[r.jsx("div",{className:b.stripLabel,children:e}),r.jsx("div",{className:b.strip,children:L.map(e=>r.jsx("button",{"aria-pressed":e.key===t,onClick:()=>s(e.key),title:new Date(e.time).toLocaleTimeString(),type:"button",children:e.thumb?r.jsx("img",{alt:"",loading:"lazy",src:e.thumb}):r.jsx(f,{alt:"",pick:e})},e.key))})]}),G=e=>e.added.length+e.removed.length===0?r.jsx("span",{style:{opacity:.6},children:j("lab.compare.same")}):r.jsxs("div",{children:[e.removed.map(e=>r.jsxs("div",{className:b.del,children:["− ",e]},`-${e}`)),e.added.map(e=>r.jsxs("div",{className:b.add,children:["+ ",e]},`+${e}`))]});return r.jsxs(a,{centered:!0,destroyOnClose:!0,footer:null,onCancel:d,open:e,title:j("lab.compare.title"),width:"min(1500px, 94vw)",children:[!1===v&&r.jsx(m,{message:j("lab.restart"),showIcon:!0,style:{marginBottom:12},type:"warning"}),void 0===v?r.jsx("div",{style:{display:"flex",justifyContent:"center",padding:48},children:r.jsx(o,{})}):L.length<2?r.jsx(x,{description:j("lab.compare.empty")}):r.jsxs("div",{className:b.body,children:[r.jsxs("div",{className:b.view,children:["slider"===B?r.jsxs("div",{className:b.stage,onPointerDown:e=>{e.target.setPointerCapture?.(e.pointerId),F(e)},onPointerMove:e=>e.buttons&&F(e),ref:T,children:[R&&r.jsx(f,{alt:"B",gone:I,pick:R}),E&&r.jsx(f,{alt:"A",gone:I,pick:E,style:{clipPath:`inset(0 ${100-z}% 0 0)`}}),r.jsx("span",{className:b.handle,style:{left:`calc(${z}% - 1px)`}}),r.jsx("span",{className:b.label,style:{left:8},children:"A"}),r.jsx("span",{className:b.label,style:{right:8},children:"B"})]}):r.jsxs("div",{className:b.side,children:[r.jsxs("div",{children:[E&&r.jsx(f,{alt:"A",gone:I,pick:E}),r.jsx("span",{className:b.label,style:{left:8},children:"A"})]}),r.jsxs("div",{children:[R&&r.jsx(f,{alt:"B",gone:I,pick:R}),r.jsx("span",{className:b.label,style:{left:8},children:"B"})]})]}),r.jsxs("div",{className:b.pickers,children:[D("A",E?.key,$),D("B",R?.key,C)]})]}),r.jsxs("div",{className:b.diff,children:[r.jsx(l,{block:!0,onChange:e=>M(e),options:[{label:j("lab.compare.slider"),value:"slider"},{label:j("lab.compare.side"),value:"side"}],value:B}),r.jsx(n,{icon:r.jsx(h,{size:13}),onClick:()=>{$(R?.key),C(E?.key)},size:"small",children:j("lab.compare.swap")}),P&&r.jsxs(r.Fragment,{children:[r.jsxs("div",{children:[r.jsx("h4",{children:j("lab.compare.params")}),0===P.params.length?r.jsx("span",{style:{opacity:.6},children:j("lab.compare.same")}):r.jsx("table",{children:r.jsx("tbody",{children:P.params.map(e=>r.jsxs("tr",{children:[r.jsx("td",{children:e.key}),r.jsx("td",{className:g("—"!==e.a&&b.del),children:e.a}),r.jsx("td",{className:b.add,children:e.b})]},e.key))})})]}),r.jsxs("div",{children:[r.jsx("h4",{children:j("lab.compare.prompt")}),G(P.prompt)]}),r.jsxs("div",{children:[r.jsx("h4",{children:j("lab.compare.negative")}),G(P.negative)]})]})]})]})]})});export{g as default};
