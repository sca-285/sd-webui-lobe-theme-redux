import{Q as e,r as t,J as s,ab as i,ac as r,q as a,a6 as o,S as l,O as n,n as d}from"./main-BkLQ6Ao_.js";import{u as c}from"./index-C4J6pUDE.js";import{E as p}from"./index-BFvbciXy.js";import"./presets-D8lYTmho.js";import"./list-ordered-C5SssWwX.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=e("ArrowLeftRight",[["path",{d:"M8 3 4 7l4 4",key:"9rb6wj"}],["path",{d:"M4 7h16",key:"6tx8e3"}],["path",{d:"m16 21 4-4-4-4",key:"siv7j2"}],["path",{d:"M20 17H4",key:"h6l3hr"}]]),h=d(({css:e,token:t})=>({add:e`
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
  `})),x=e=>e.split(/[\n,]/).map(e=>e.trim()).filter(Boolean),u=(e,t)=>{const s=x(e),i=x(t);return{added:i.filter(e=>!s.includes(e)),removed:s.filter(e=>!i.includes(e))}},f=t.memo(({alt:e,pick:s,style:i})=>{const r=t.useMemo(()=>{return[/file=/.test((e=s).url)?`/lobe/image?src=${encodeURIComponent(e.url)}`:"",e.url,e.thumb||""].filter(Boolean);var e},[s.url,s.thumb]),[o,l]=t.useState(0);return t.useEffect(()=>l(0),[r]),a.jsx("img",{alt:e,draggable:!1,onError:()=>l(e=>e+1<r.length?e+1:e),src:r[o],style:i})}),g=t.memo(({open:e,onClose:d})=>{const{cx:x,styles:g}=h(),{t:b}=s(),j=c(),[y,v]=t.useState([]),[k,w]=t.useState(),[N,$]=t.useState(),[S,M]=t.useState("slider"),[B,C]=t.useState(50),z=t.useRef(null);t.useEffect(()=>{e&&i.list({limit:40}).then(e=>v(e.items)).catch(()=>v([]))},[e]);const T=t.useMemo(()=>{const e=[],t=new Set;for(const s of j)for(const i of s.images)t.has(i)||(t.add(i),e.push({infotext:s.infotext,key:i,time:s.time,url:i}));for(const s of y)for(const r of s.images)t.has(r.url)||(t.add(r.url),e.push({infotext:s.infotext,key:r.url,thumb:r.thumb?i.thumbUrl(r.thumb):void 0,time:s.time,url:r.url}));return e.sort((e,t)=>t.time-e.time)},[j,y]);t.useEffect(()=>{e&&0!==T.length&&(N&&T.some(e=>e.key===N)||$(T[0].key),k&&T.some(e=>e.key===k)||w(T[1]?.key??T[0].key))},[e,T]);const A=T.find(e=>e.key===k),E=T.find(e=>e.key===N),L=t.useMemo(()=>{if(!A||!E)return;const e=r(A.infotext),t=r(E.infotext),s=new Map(e.parameters),i=new Map(t.parameters),a=[...new Set([...s.keys(),...i.keys()])].filter(e=>s.get(e)!==i.get(e)).map(e=>({a:s.get(e)??"—",b:i.get(e)??"—",key:e}));return{negative:u(e.negative,t.negative),params:a,prompt:u(e.prompt,t.prompt)}},[A,E]),R=e=>{const t=z.current?.getBoundingClientRect();t&&C(Math.min(100,Math.max(0,(e.clientX-t.left)/t.width*100)))},P=(e,t,s)=>a.jsxs("div",{children:[a.jsx("div",{className:g.stripLabel,children:e}),a.jsx("div",{className:g.strip,children:T.map(e=>a.jsx("button",{"aria-pressed":e.key===t,onClick:()=>s(e.key),title:new Date(e.time).toLocaleTimeString(),type:"button",children:e.thumb?a.jsx("img",{alt:"",loading:"lazy",src:e.thumb}):a.jsx(f,{alt:"",pick:e})},e.key))})]}),F=e=>e.added.length+e.removed.length===0?a.jsx("span",{style:{opacity:.6},children:b("lab.compare.same")}):a.jsxs("div",{children:[e.removed.map(e=>a.jsxs("div",{className:g.del,children:["− ",e]},`-${e}`)),e.added.map(e=>a.jsxs("div",{className:g.add,children:["+ ",e]},`+${e}`))]});return a.jsx(o,{centered:!0,destroyOnClose:!0,footer:null,onCancel:d,open:e,title:b("lab.compare.title"),width:"min(1500px, 94vw)",children:T.length<2?a.jsx(p,{description:b("lab.compare.empty")}):a.jsxs("div",{className:g.body,children:[a.jsxs("div",{className:g.view,children:["slider"===S?a.jsxs("div",{className:g.stage,onPointerDown:e=>{e.target.setPointerCapture?.(e.pointerId),R(e)},onPointerMove:e=>e.buttons&&R(e),ref:z,children:[E&&a.jsx(f,{alt:"B",pick:E}),A&&a.jsx(f,{alt:"A",pick:A,style:{clipPath:`inset(0 ${100-B}% 0 0)`}}),a.jsx("span",{className:g.handle,style:{left:`calc(${B}% - 1px)`}}),a.jsx("span",{className:g.label,style:{left:8},children:"A"}),a.jsx("span",{className:g.label,style:{right:8},children:"B"})]}):a.jsxs("div",{className:g.side,children:[a.jsxs("div",{children:[A&&a.jsx(f,{alt:"A",pick:A}),a.jsx("span",{className:g.label,style:{left:8},children:"A"})]}),a.jsxs("div",{children:[E&&a.jsx(f,{alt:"B",pick:E}),a.jsx("span",{className:g.label,style:{left:8},children:"B"})]})]}),a.jsxs("div",{className:g.pickers,children:[P("A",k,w),P("B",N,$)]})]}),a.jsxs("div",{className:g.diff,children:[a.jsx(l,{block:!0,onChange:e=>M(e),options:[{label:b("lab.compare.slider"),value:"slider"},{label:b("lab.compare.side"),value:"side"}],value:S}),a.jsx(n,{icon:a.jsx(m,{size:13}),onClick:()=>{w(N),$(k)},size:"small",children:b("lab.compare.swap")}),L&&a.jsxs(a.Fragment,{children:[a.jsxs("div",{children:[a.jsx("h4",{children:b("lab.compare.params")}),0===L.params.length?a.jsx("span",{style:{opacity:.6},children:b("lab.compare.same")}):a.jsx("table",{children:a.jsx("tbody",{children:L.params.map(e=>a.jsxs("tr",{children:[a.jsx("td",{children:e.key}),a.jsx("td",{className:x("—"!==e.a&&g.del),children:e.a}),a.jsx("td",{className:g.add,children:e.b})]},e.key))})})]}),a.jsxs("div",{children:[a.jsx("h4",{children:b("lab.compare.prompt")}),F(L.prompt)]}),a.jsxs("div",{children:[a.jsx("h4",{children:b("lab.compare.negative")}),F(L.negative)]})]})]})]})})});export{g as default};
