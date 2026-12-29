import{Q as e,r as i,J as r,x as t,cY as a,q as l,a9 as s,aS as n,O as o,ah as d,a6 as c,n as p}from"./main-BJ3JzCNW.js";import{i as x}from"./diff-C4X5hdOB.js";import{A as h}from"./index-DkoBEUb2.js";import{E as m}from"./index-vGs0bnVD.js";import{E as g,P as b}from"./external-link-Dse5vTJW.js";import{T as u}from"./trash-2-Ck9QSrkp.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f=e("Undo2",[["path",{d:"M9 14 4 9l5-5",key:"102s5s"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11",key:"llx8ln"}]]),y=p(({css:e,token:i})=>({add:e`
    color: ${i.colorSuccess};
  `,body:e`
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 16px;
    height: min(76vh, 900px);

    @media (max-width: 800px) {
      grid-template-columns: minmax(0, 1fr);
      height: auto;
    }
  `,branch:e`
    display: flex;
    align-items: center;
  `,card:e`
    cursor: pointer;

    flex: none;

    width: 124px;
    padding: 4px;

    font-size: 11px;
    line-height: 1.4;
    color: ${i.colorTextSecondary};
    text-align: start;

    background: ${i.colorFillQuaternary};
    border: 2px solid transparent;
    border-radius: ${i.borderRadiusLG}px;

    & img {
      display: block;
      width: 100%;
      height: 116px;
      object-fit: cover;
      border-radius: ${i.borderRadius}px;
    }

    & b {
      display: block;
      margin-block-start: 4px;
      font-weight: 600;
      color: ${i.colorText};
    }

    &:hover {
      border-color: ${i.colorBorder};
    }

    &[aria-pressed='true'] {
      border-color: ${i.colorPrimary};
    }
  `,children:e`
    display: flex;
    flex-direction: column;
    gap: 10px;
  `,del:e`
    color: ${i.colorError};
    text-decoration: line-through;
  `,detail:e`
    overflow: auto;
    display: flex;
    flex-direction: column;
    gap: 12px;

    min-height: 0;

    font-size: 12px;

    & > img {
      width: 100%;
      max-height: 300px;
      object-fit: contain;
      background: ${i.colorFillQuaternary};
      border-radius: ${i.borderRadiusLG}px;
    }

    & h4 {
      margin: 0 0 4px;
      font-size: 12px;
      font-weight: 600;
      color: ${i.colorTextSecondary};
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
      border-block-end: 1px solid ${i.colorBorderSecondary};
    }

    & td:first-child {
      width: 36%;
      color: ${i.colorTextTertiary};
    }
  `,link:e`
    position: relative;

    /* the line from a parent to each of its children */
    padding-inline-start: 36px;

    &::before {
      content: '';

      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 18px;

      width: 18px;

      border-block-start: 2px solid ${i.colorTextQuaternary};
    }

    &::after {
      content: '';

      position: absolute;
      inset-block: -5px;
      inset-inline-start: 18px;

      border-inline-start: 2px solid ${i.colorTextQuaternary};
    }

    &:first-child::after {
      inset-block-start: 50%;
    }

    &:last-child::after {
      inset-block-end: calc(50% - 2px);
    }

    &:only-child::after {
      display: none;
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

      background: ${i.colorFillTertiary};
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
      border-color: ${i.colorPrimary};
    }

    & button i {
      position: absolute;
      inset-block-end: 3px;
      inset-inline-end: 3px;

      width: 9px;
      height: 9px;

      background: ${i.colorPrimary};
      border: 2px solid ${i.colorBgElevated};
      border-radius: 50%;
    }
  `,stub:e`
    flex: none;
    width: 18px;
    margin-inline-end: -18px;
    border-block-start: 2px solid ${i.colorTextQuaternary};
  `,tree:e`
    overflow: auto;

    display: flex;

    min-height: 0;
    padding: 16px;

    background: ${i.colorFillQuaternary};
    border-radius: ${i.borderRadiusLG}px;

    & > div {
      margin: auto;
    }
  `,view:e`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) auto;
    gap: 10px;
    min-width: 0;
    min-height: 0;
  `})),j=e=>e.added.length+e.removed.length>0,v=i.memo(({open:e,onClose:p})=>{const{cx:v,styles:w}=y(),{t:k}=r(),[$,N]=t.useMessage(),[S,z]=i.useState(),[T,C]=i.useState([]),[Q,E]=i.useState();i.useEffect(()=>{if(!e)return;let i=!1;const r=()=>a.recent().then(e=>{i||(z(i=>JSON.stringify(i)===JSON.stringify(e)?i:e),E(i=>i??e[0]?.id))},()=>!i&&z(e=>e??null));r();const t=window.setInterval(r,3e3);return()=>{i=!0,window.clearInterval(t),E(void 0)}},[e]),i.useEffect(()=>{if(void 0===Q)return;let e=!1;return a.family(Q).then(i=>!e&&C(i),()=>{}),()=>{e=!0}},[Q,S]);const M=i.useMemo(()=>{const e=new Map;for(const i of T)null!==i.parent&&e.set(i.parent,[...e.get(i.parent)||[],i]);return e},[T]),U=T.find(e=>e.id===Q),F=U&&T.find(e=>e.id===U.parent),L=i.useMemo(()=>U?.infotext&&F?.infotext?x(F.infotext,U.infotext):void 0,[U,F]),O=e=>k(`lab.lineage.kind.${e.kind}`),P=e=>{const i=M.get(e.id)||[];return l.jsxs("div",{className:w.branch,children:[l.jsxs("button",{"aria-pressed":e.id===Q,className:w.card,onClick:()=>E(e.id),type:"button",children:[l.jsx("img",{alt:"",loading:"lazy",src:a.thumbUrl(e.id)}),l.jsx("b",{children:O(e)}),e.width," × ",e.height]}),i.length>0&&l.jsxs(l.Fragment,{children:[l.jsx("span",{className:w.stub}),l.jsx("div",{className:w.children,children:i.map(e=>l.jsx("div",{className:w.link,children:P(e)},e.id))})]})]},e.id)},R=e=>l.jsxs("div",{children:[e.removed.map(e=>l.jsxs("div",{className:w.del,children:["− ",e]},`-${e}`)),e.added.map(e=>l.jsxs("div",{className:w.add,children:["+ ",e]},`+${e}`))]});return l.jsxs(s,{centered:!0,destroyOnClose:!0,footer:null,onCancel:p,open:e,title:k("lab.lineage.title"),width:"min(1500px, 94vw)",children:[N,null===S?l.jsx(h,{message:k("lab.restart"),showIcon:!0,type:"warning"}):void 0===S?l.jsx("div",{style:{display:"flex",justifyContent:"center",padding:48},children:l.jsx(n,{})}):0===S.length?l.jsx(m,{description:k("lab.lineage.empty")}):l.jsxs("div",{className:w.body,children:[l.jsxs("div",{className:w.view,children:[l.jsx("div",{className:w.tree,"data-lobe-lineage-tree":!0,children:T[0]&&P(T[0])}),l.jsx("div",{className:w.strip,children:S.map(e=>l.jsxs("button",{"aria-pressed":e.id===Q,onClick:()=>E(e.id),title:`${O(e)} · ${new Date(e.time).toLocaleString()}`,type:"button",children:[l.jsx("img",{alt:"",loading:"lazy",src:a.thumbUrl(e.id)}),e.related&&l.jsx("i",{})]},e.id))})]}),U&&l.jsxs("div",{className:w.detail,children:[l.jsx("img",{alt:"",src:U.file?a.imageUrl(U.id):a.thumbUrl(U.id)}),l.jsxs("div",{children:[l.jsx("b",{children:O(U)})," · ",U.width," × ",U.height," · ",new Date(U.time).toLocaleString(),"source"!==U.kind&&!U.file&&l.jsx("div",{style:{opacity:.65},children:k("lab.lineage.gone")}),"source"===U.kind&&l.jsx("div",{style:{opacity:.65},children:k("lab.lineage.source")})]}),l.jsxs("div",{style:{display:"flex",flexWrap:"wrap",gap:6},children:[/Steps:\s*\d/.test(U.infotext)&&l.jsx(o,{icon:l.jsx(f,{size:13}),onClick:async()=>{await d(c(),U.infotext)&&$.success(k("tools.history.applied"))},size:"small",children:k("lab.lineage.reuse")}),U.file&&l.jsx(o,{href:a.imageUrl(U.id),icon:l.jsx(g,{size:13}),size:"small",target:"_blank",children:k("lab.lineage.open")}),l.jsx(b,{description:k("lab.lineage.clearHint"),onConfirm:async()=>{await a.clear(),C([]),z([]),E(void 0)},title:k("lab.lineage.clearConfirm"),children:l.jsx(o,{danger:!0,icon:l.jsx(u,{size:13}),size:"small",type:"text",children:k("lab.lineage.clear")})})]}),L&&l.jsxs("div",{children:[l.jsx("h4",{children:k("lab.lineage.changes")}),L.params.length>0&&l.jsx("table",{children:l.jsx("tbody",{children:L.params.map(e=>l.jsxs("tr",{children:[l.jsx("td",{children:e.key}),l.jsx("td",{className:v("—"!==e.a&&w.del),children:e.a}),l.jsx("td",{className:w.add,children:e.b})]},e.key))})}),0===L.params.length&&!j(L.prompt)&&!j(L.negative)&&l.jsx("span",{style:{opacity:.6},children:k("lab.compare.same")})]}),L&&j(L.prompt)&&l.jsxs("div",{children:[l.jsx("h4",{children:k("lab.compare.prompt")}),R(L.prompt)]}),L&&j(L.negative)&&l.jsxs("div",{children:[l.jsx("h4",{children:k("lab.compare.negative")}),R(L.negative)]})]})]})]})});export{v as default};
