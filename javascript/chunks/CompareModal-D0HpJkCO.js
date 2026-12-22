import{Q as e,r as t,J as s,ab as i,ac as r,q as a,a6 as o,aN as n,S as l,O as d,n as c}from"./main-kHpNYqQu.js";import{u as p}from"./index-cL4BNR7r.js";import{A as m}from"./index-B7pNLq1i.js";import{E as x}from"./index-CpGhRTAg.js";import"./presets-BfLUad7S.js";import"./list-ordered-jR2c872n.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h=e("ArrowLeftRight",[["path",{d:"M8 3 4 7l4 4",key:"9rb6wj"}],["path",{d:"M4 7h16",key:"6tx8e3"}],["path",{d:"m16 21 4-4-4-4",key:"siv7j2"}],["path",{d:"M20 17H4",key:"h6l3hr"}]]),u=c(({css:e,token:t})=>({add:e`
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
  `})),g=e=>e.split(/[\n,]/).map(e=>e.trim()).filter(Boolean),f=(e,t)=>{const s=g(e),i=g(t);return{added:i.filter(e=>!s.includes(e)),removed:s.filter(e=>!i.includes(e))}},b=t.memo(({alt:e,gone:s=null,pick:i,style:r})=>{const o=t.useMemo(()=>{return[/file=/.test((e=i).url)?`/lobe/image?src=${encodeURIComponent(e.url)}`:"",e.url,e.thumb||""].filter(Boolean);var e},[i.url,i.thumb]),[n,l]=t.useState(0);return t.useEffect(()=>l(0),[o]),n>=o.length?s:a.jsx("img",{alt:e,draggable:!1,onError:()=>l(e=>e+1),src:o[n],style:r})}),y=t.memo(({open:e,onClose:c})=>{const{cx:g,styles:y}=u(),{t:j}=s(),{results:v,server:k}=p(e),[w,N]=t.useState([]),[$,S]=t.useState(),[M,B]=t.useState(),[C,z]=t.useState("slider"),[T,A]=t.useState(50),L=t.useRef(null);t.useEffect(()=>{e&&i.list({limit:40}).then(e=>N(e.items)).catch(()=>N([]))},[e]);const R=t.useMemo(()=>{const e=[],t=new Set,s=new Set;for(const i of v){s.add(i.infotext);for(const[s,r]of i.images.entries())t.has(r)||(t.add(r),e.push({infotext:i.infotexts?.[s]||i.infotext,key:r,time:i.time,url:r}))}for(const r of w)if(!s.has(r.infotext))for(const s of r.images)t.has(s.url)||(t.add(s.url),e.push({infotext:r.infotext,key:s.url,thumb:s.thumb?i.thumbUrl(s.thumb):void 0,time:r.time,url:s.url}));return e.sort((e,t)=>t.time-e.time)},[v,w]),E=R.find(e=>e.key===M)||R[0],P=R.find(e=>e.key===$)||R.find(e=>e!==E),F=t.useMemo(()=>{if(!P||!E)return;const e=r(P.infotext),t=r(E.infotext),s=new Map(e.parameters),i=new Map(t.parameters),a=[...new Set([...s.keys(),...i.keys()])].filter(e=>s.get(e)!==i.get(e)).map(e=>({a:s.get(e)??"—",b:i.get(e)??"—",key:e}));return{negative:f(e.negative,t.negative),params:a,prompt:f(e.prompt,t.prompt)}},[P,E]),I=e=>{const t=L.current?.getBoundingClientRect();t&&A(Math.min(100,Math.max(0,(e.clientX-t.left)/t.width*100)))},D=a.jsx("span",{className:y.gone,children:j("lab.compare.gone")}),G=(e,t,s)=>a.jsxs("div",{children:[a.jsx("div",{className:y.stripLabel,children:e}),a.jsx("div",{className:y.strip,children:R.map(e=>a.jsx("button",{"aria-pressed":e.key===t,onClick:()=>s(e.key),title:new Date(e.time).toLocaleTimeString(),type:"button",children:e.thumb?a.jsx("img",{alt:"",loading:"lazy",src:e.thumb}):a.jsx(b,{alt:"",pick:e})},e.key))})]}),O=e=>e.added.length+e.removed.length===0?a.jsx("span",{style:{opacity:.6},children:j("lab.compare.same")}):a.jsxs("div",{children:[e.removed.map(e=>a.jsxs("div",{className:y.del,children:["− ",e]},`-${e}`)),e.added.map(e=>a.jsxs("div",{className:y.add,children:["+ ",e]},`+${e}`))]});return a.jsxs(o,{centered:!0,destroyOnClose:!0,footer:null,onCancel:c,open:e,title:j("lab.compare.title"),width:"min(1500px, 94vw)",children:[!1===k&&a.jsx(m,{message:j("lab.restart"),showIcon:!0,style:{marginBottom:12},type:"warning"}),void 0===k?a.jsx("div",{style:{display:"flex",justifyContent:"center",padding:48},children:a.jsx(n,{})}):R.length<2?a.jsx(x,{description:j("lab.compare.empty")}):a.jsxs("div",{className:y.body,children:[a.jsxs("div",{className:y.view,children:["slider"===C?a.jsxs("div",{className:y.stage,onPointerDown:e=>{e.target.setPointerCapture?.(e.pointerId),I(e)},onPointerMove:e=>e.buttons&&I(e),ref:L,children:[E&&a.jsx(b,{alt:"B",gone:D,pick:E}),P&&a.jsx(b,{alt:"A",gone:D,pick:P,style:{clipPath:`inset(0 ${100-T}% 0 0)`}}),a.jsx("span",{className:y.handle,style:{left:`calc(${T}% - 1px)`}}),a.jsx("span",{className:y.label,style:{left:8},children:"A"}),a.jsx("span",{className:y.label,style:{right:8},children:"B"})]}):a.jsxs("div",{className:y.side,children:[a.jsxs("div",{children:[P&&a.jsx(b,{alt:"A",gone:D,pick:P}),a.jsx("span",{className:y.label,style:{left:8},children:"A"})]}),a.jsxs("div",{children:[E&&a.jsx(b,{alt:"B",gone:D,pick:E}),a.jsx("span",{className:y.label,style:{left:8},children:"B"})]})]}),a.jsxs("div",{className:y.pickers,children:[G("A",P?.key,S),G("B",E?.key,B)]})]}),a.jsxs("div",{className:y.diff,children:[a.jsx(l,{block:!0,onChange:e=>z(e),options:[{label:j("lab.compare.slider"),value:"slider"},{label:j("lab.compare.side"),value:"side"}],value:C}),a.jsx(d,{icon:a.jsx(h,{size:13}),onClick:()=>{S(E?.key),B(P?.key)},size:"small",children:j("lab.compare.swap")}),F&&a.jsxs(a.Fragment,{children:[a.jsxs("div",{children:[a.jsx("h4",{children:j("lab.compare.params")}),0===F.params.length?a.jsx("span",{style:{opacity:.6},children:j("lab.compare.same")}):a.jsx("table",{children:a.jsx("tbody",{children:F.params.map(e=>a.jsxs("tr",{children:[a.jsx("td",{children:e.key}),a.jsx("td",{className:g("—"!==e.a&&y.del),children:e.a}),a.jsx("td",{className:y.add,children:e.b})]},e.key))})})]}),a.jsxs("div",{children:[a.jsx("h4",{children:j("lab.compare.prompt")}),O(F.prompt)]}),a.jsxs("div",{children:[a.jsx("h4",{children:j("lab.compare.negative")}),O(F.negative)]})]})]})]})]})});export{y as default};
