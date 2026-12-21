import{Q as e,r as t,J as s,ab as r,ac as i,q as a,a6 as l,S as o,O as n,n as d}from"./main-Drf9sYsH.js";import{u as c}from"./index-BYihy1ia.js";import{E as p}from"./index-qYB1xtBC.js";import"./presets-D-i9040f.js";import"./list-ordered-DoH0rKRJ.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=e("ArrowLeftRight",[["path",{d:"M8 3 4 7l4 4",key:"9rb6wj"}],["path",{d:"M4 7h16",key:"6tx8e3"}],["path",{d:"m16 21 4-4-4-4",key:"siv7j2"}],["path",{d:"M20 17H4",key:"h6l3hr"}]]),x=d(({css:e,token:t})=>({add:e`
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
      width: 100%;
      border-collapse: collapse;
      font-variant-numeric: tabular-nums;
    }

    & td {
      padding: 3px 4px;
      vertical-align: top;
      border-block-end: 1px solid ${t.colorBorderSecondary};
    }

    & td:first-child {
      color: ${t.colorTextTertiary};
      white-space: nowrap;
    }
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
    grid-template-rows: minmax(0, 1fr) auto;
    gap: 10px;
    min-height: 0;
  `})),h=e=>e.split(/[\n,]/).map(e=>e.trim()).filter(Boolean),u=(e,t)=>{const s=h(e),r=h(t);return{added:r.filter(e=>!s.includes(e)),removed:s.filter(e=>!r.includes(e))}},g=t.memo(({open:e,onClose:d})=>{const{cx:h,styles:g}=x(),{t:f}=s(),b=c(),[j,y]=t.useState([]),[v,k]=t.useState(),[w,N]=t.useState(),[$,S]=t.useState("slider"),[M,z]=t.useState(50),B=t.useRef(null);t.useEffect(()=>{e&&r.list({limit:40}).then(e=>y(e.items)).catch(()=>y([]))},[e]);const C=t.useMemo(()=>{const e=[],t=new Set;for(const s of b)for(const r of s.images)t.has(r)||(t.add(r),e.push({infotext:s.infotext,key:r,time:s.time,url:r}));for(const s of j)for(const i of s.images)t.has(i.url)||(t.add(i.url),e.push({infotext:s.infotext,key:i.url,thumb:i.thumb?r.thumbUrl(i.thumb):void 0,time:s.time,url:i.url}));return e.sort((e,t)=>t.time-e.time)},[b,j]);t.useEffect(()=>{e&&0!==C.length&&(w&&C.some(e=>e.key===w)||N(C[0].key),v&&C.some(e=>e.key===v)||k(C[1]?.key??C[0].key))},[e,C]);const T=C.find(e=>e.key===v),A=C.find(e=>e.key===w),L=t.useMemo(()=>{if(!T||!A)return;const e=i(T.infotext),t=i(A.infotext),s=new Map(e.parameters),r=new Map(t.parameters),a=[...new Set([...s.keys(),...r.keys()])].filter(e=>s.get(e)!==r.get(e)).map(e=>({a:s.get(e)??"—",b:r.get(e)??"—",key:e}));return{negative:u(e.negative,t.negative),params:a,prompt:u(e.prompt,t.prompt)}},[T,A]),P=e=>{const t=B.current?.getBoundingClientRect();t&&z(Math.min(100,Math.max(0,(e.clientX-t.left)/t.width*100)))},R=(e,t,s)=>a.jsxs("div",{children:[a.jsx("div",{className:g.stripLabel,children:e}),a.jsx("div",{className:g.strip,children:C.map(e=>a.jsx("button",{"aria-pressed":e.key===t,onClick:()=>s(e.key),title:new Date(e.time).toLocaleTimeString(),type:"button",children:a.jsx("img",{alt:"",loading:"lazy",src:e.thumb||e.url})},e.key))})]}),E=e=>e.added.length+e.removed.length===0?a.jsx("span",{style:{opacity:.6},children:f("lab.compare.same")}):a.jsxs("div",{children:[e.removed.map(e=>a.jsxs("div",{className:g.del,children:["− ",e]},`-${e}`)),e.added.map(e=>a.jsxs("div",{className:g.add,children:["+ ",e]},`+${e}`))]});return a.jsx(l,{centered:!0,destroyOnClose:!0,footer:null,onCancel:d,open:e,title:f("lab.compare.title"),width:"min(1500px, 94vw)",children:C.length<2?a.jsx(p,{description:f("lab.compare.empty")}):a.jsxs("div",{className:g.body,children:[a.jsxs("div",{className:g.view,children:["slider"===$?a.jsxs("div",{className:g.stage,onPointerDown:e=>{e.target.setPointerCapture?.(e.pointerId),P(e)},onPointerMove:e=>e.buttons&&P(e),ref:B,children:[A&&a.jsx("img",{alt:"B",draggable:!1,src:A.url}),T&&a.jsx("img",{alt:"A",draggable:!1,src:T.url,style:{clipPath:`inset(0 ${100-M}% 0 0)`}}),a.jsx("span",{className:g.handle,style:{left:`calc(${M}% - 1px)`}}),a.jsx("span",{className:g.label,style:{left:8},children:"A"}),a.jsx("span",{className:g.label,style:{right:8},children:"B"})]}):a.jsxs("div",{className:g.side,children:[a.jsxs("div",{children:[T&&a.jsx("img",{alt:"A",src:T.url}),a.jsx("span",{className:g.label,style:{left:8},children:"A"})]}),a.jsxs("div",{children:[A&&a.jsx("img",{alt:"B",src:A.url}),a.jsx("span",{className:g.label,style:{left:8},children:"B"})]})]}),a.jsxs("div",{className:g.pickers,children:[R("A",v,k),R("B",w,N)]})]}),a.jsxs("div",{className:g.diff,children:[a.jsx(o,{block:!0,onChange:e=>S(e),options:[{label:f("lab.compare.slider"),value:"slider"},{label:f("lab.compare.side"),value:"side"}],value:$}),a.jsx(n,{icon:a.jsx(m,{size:13}),onClick:()=>{k(w),N(v)},size:"small",children:f("lab.compare.swap")}),L&&a.jsxs(a.Fragment,{children:[a.jsxs("div",{children:[a.jsx("h4",{children:f("lab.compare.params")}),0===L.params.length?a.jsx("span",{style:{opacity:.6},children:f("lab.compare.same")}):a.jsx("table",{children:a.jsx("tbody",{children:L.params.map(e=>a.jsxs("tr",{children:[a.jsx("td",{children:e.key}),a.jsx("td",{className:h("—"!==e.a&&g.del),children:e.a}),a.jsx("td",{className:g.add,children:e.b})]},e.key))})})]}),a.jsxs("div",{children:[a.jsx("h4",{children:f("lab.compare.prompt")}),E(L.prompt)]}),a.jsxs("div",{children:[a.jsx("h4",{children:f("lab.compare.negative")}),E(L.negative)]})]})]})]})})});export{g as default};
