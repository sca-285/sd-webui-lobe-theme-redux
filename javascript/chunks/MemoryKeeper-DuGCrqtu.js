import{Q as e,r as a,J as r,q as s,S as i,O as n,cW as t,cX as o,n as l,U as d}from"./main-BJ3JzCNW.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=e("LockOpen",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 9.9-1",key:"1mm8w8"}]]),c=e("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]),p=1024**3,x=["high","normal","low"],y=e=>{const a=Math.max(0,e.total-e.free),r=Math.min(e.children||0,a),s=Math.min(e.webui||0,a-r);return[s,r,Math.max(0,a-s-r)]},u=e=>null==e?"":e>=p?`${(e/p).toFixed(1)} GB`:`${Math.round(e/1048576)} MB`,g=e=>{const a=e.categories||[],r=new Set(a.map(e=>e.key)),s={};for(const i of e.holders||[]){const e=r.has(i.category)?i.category:"other";(s[e]=s[e]||[]).push(i)}return a.filter(e=>s[e.key]).map(e=>({...e,rows:s[e.key]}))},h=async(e,a)=>{const r=await fetch("/lobe/memory"+e,void 0===a?{}:{body:JSON.stringify(a),headers:{"Content-Type":"application/json"},method:"POST"});let s=null;try{s=await r.json()}catch{}if(!r.ok)throw new Error(s?.error||`HTTP ${r.status}`);return s},b=l(({css:e,token:a})=>({bar:e`
    position: relative;

    overflow: hidden;
    display: flex;

    height: 18px;

    background: ${a.colorFillTertiary};
    border-radius: ${a.borderRadiusSM}px;
  `,buttons:e`
    display: flex;
    gap: 6px;
    margin-block-start: 2px;

    /* the theme gives every button min-width: fit-content !important: these share one row */
    .ant-btn {
      min-width: 0 !important;
      padding-inline: 6px;
      font-size: 12px;
    }

    .ant-btn > span:not(.ant-btn-icon) {
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `,card:e`
    display: flex;
    flex-direction: column;
    gap: 6px;

    padding: 10px 12px;

    font-size: 12px;
    font-variant-numeric: tabular-nums;

    background: ${a.colorFillQuaternary};
    border: 1px solid ${a.colorBorderSecondary};
    border-radius: ${a.borderRadiusLG}px;

    .ant-btn {
      font-size: 12px;
    }
  `,dim:e`
    color: ${a.colorTextTertiary};
  `,group:e`
    display: flex;
    flex-direction: column;
    gap: 4px;
  `,groupHead:e`
    display: flex;
    gap: 6px;
    align-items: center;

    font-size: 11px;
    font-weight: 600;
    color: ${a.colorTextSecondary};
  `,head:e`
    display: flex;
    gap: 8px;
    align-items: center;

    margin-block-end: 2px;
  `,label:e`
    width: 38px;
    color: ${a.colorTextSecondary};
  `,legend:e`
    display: flex;
    flex-wrap: wrap;
    gap: 2px 10px;

    font-size: 11px;
    color: ${a.colorTextTertiary};

    i {
      display: inline-block;

      width: 8px;
      height: 8px;
      margin-inline-end: 4px;

      vertical-align: -1px;

      border-radius: 2px;
    }
  `,list:e`
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-block-start: 4px;

    .ant-btn {
      font-size: 12px;
    }
  `,message:e`
    padding: 4px 6px;
    color: ${a.colorTextSecondary};
    background: ${a.colorFillTertiary};
    border-radius: ${a.borderRadiusSM}px;
  `,mode:e`
    display: flex;
    gap: 8px;
    align-items: center;
    margin-block-start: 2px;

    .ant-segmented-item-label {
      font-size: 12px;
    }
  `,part:e`
    display: flex;
    gap: 6px;
    align-items: center;

    padding-inline-start: 26px;

    font-size: 11px;

    > span:nth-child(2) {
      white-space: nowrap;
    }
  `,pinned:e`
    border-color: ${a.colorPrimaryBorder} !important;
  `,row:e`
    display: flex;
    flex-direction: column;
    gap: 3px;

    padding: 5px 6px;

    border: 1px solid ${a.colorBorderSecondary};
    border-radius: ${a.borderRadius}px;
  `,rowHead:e`
    display: flex;
    gap: 4px;
    align-items: center;
  `,rowName:e`
    display: flex;
    flex: 1;
    flex-direction: column;

    min-width: 0;

    strong {
      overflow: hidden;
      font-weight: 600;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `,rows:e`
    display: grid;
    grid-template-columns: 38px 1fr;
    gap: 8px;
    align-items: center;
  `,seg:e`
    height: 100%;
    opacity: 0.7;
    transition: width 600ms ${a.motionEaseOut};
  `,source:e`
    margin-inline-start: 4px;
    padding: 0 4px;

    font-size: 10px;
    font-weight: 500;
    color: ${a.purple};

    background: ${a.purple1};
    border-radius: 4px;
  `,tag:e`
    padding: 0 6px;
    font-size: 11px;
    color: ${a.colorWarning};
    background: ${a.colorWarningBg};
    border-radius: 4px;
  `,text:e`
    position: absolute;
    inset: 0;

    display: flex;
    align-items: center;
    justify-content: flex-end;

    padding-inline: 6px;

    color: ${a.colorText};
    text-shadow: 0 0 3px ${a.colorBgContainer};
  `,title:e`
    font-weight: 600;
    color: ${a.colorText};
  `})),f={all:"sidebar.memory.freeAll",ram:"sidebar.memory.freeRam",vram:"sidebar.memory.freeVram"},j=(e=!0,s)=>{const{t:i}=r(),[n,t]=a.useState(null),[o,l]=a.useState(null),[m,c]=a.useState(!1),[p,x]=a.useState(!1),[y,g]=a.useState(""),[b,j]=a.useState(""),w=a.useRef(p);w.current=p;const $=a.useRef(y);$.current=y;const v=a.useCallback(async e=>{try{const a=await h("/status"+(e||w.current?"?full=1":""));t(a),a.holders&&l(a),c(!1)}catch(a){/HTTP 404/.test(String(a))&&c(!0)}},[]);a.useEffect(()=>{if(!e)return;let a,r=!1;const i=async()=>{"visible"!==document.visibilityState||$.current||s&&!s()||await v(),r||(a=window.setTimeout(i,(w.current?2e3:3e3)*(d?2:1)))};return i(),()=>{r=!0,window.clearTimeout(a)}},[e]),a.useEffect(()=>{e&&(p?v(!0):j(""))},[p,e]);const k=(e,a)=>{const r=[void 0===e.vram?"":`${u(e.vram)||"0 MB"} VRAM`,void 0===e.ram?"":`${u(e.ram)||"0 MB"} RAM`].filter(Boolean).join(" · "),s=e.skipped?.length?` · ${i("sidebar.memory.left",{list:e.skipped.join(", ")})}`:"";j(`${i("sidebar.memory.freed",{amount:r||"0 MB",seconds:e.seconds,what:a})}${s}`)},N=async(e,a)=>{if(!$.current){g(e),$.current=e,j("");try{await a()}catch(r){j(r?.message||String(r))}g(""),$.current="",await v(!0)}};return{act:(e,a,r)=>N(i("ram"===a?"sidebar.memory.busyMove":"sidebar.memory.busyUnload"),async()=>{const s=await h("/act",{action:a,id:e.id,part:r?.id});k(s,r?`${e.name} / ${r.name}`:e.name)}),busy:y,free:(e,a)=>N(i("sidebar.memory.busyFree"),async()=>{const r=await h("/free",{category:a?.key,level:e});k(r,a?a.name:i(f[e]))}),full:o,message:b,missing:m,open:p,pin:e=>N(" ",async()=>{await h("/pin",{id:e.id,keep:!e.pinned})}),setOpen:x,setVramMode:e=>N(i("sidebar.memory.busyMode"),async()=>{const a=await h("/vram-mode",{mode:e}),r=a.skipped?.length?` · ${i("sidebar.memory.left",{list:a.skipped.join(", ")})}`:"";j(`${i("sidebar.memory.modeSet",{mode:i(`sidebar.memory.modes.${e}`)})}${r}`)}),status:n}},w=e=>{const{theme:a}=b();return[e||a.colorPrimary,a.cyan,a.colorTextQuaternary]},$=a.memo(({colors:e})=>{const{styles:a}=b(),{t:i}=r();return s.jsx("div",{className:a.legend,children:["webui","started","others"].map((a,r)=>s.jsxs("span",{children:[s.jsx("i",{style:{background:e[r]}}),i(`sidebar.memory.${a}`)]},a))})}),v=a.memo(({legend:e,mk:a})=>{const{cx:l,styles:d,theme:p}=b(),{t:y}=r(),h=w(),{act:f,busy:j,free:v,full:k,message:N,open:T,pin:z,setOpen:B,setVramMode:M,status:S}=a;if(!S)return null;const R=e=>{if(e.error)return y("sidebar.memory.unknown");if(e.count)return y("sidebar.memory.inRam",{count:e.count});const a=[e.vram?`GPU ${u(e.vram)}`:"",e.ram?`RAM ${u(e.ram)}`:""].filter(Boolean);return a.length||null!==e.vram||null!==e.ram?a.join(" · ")||y("sidebar.memory.nothingHeld"):y("sidebar.memory.loaded")},C=e=>{const a=e.usage||{},r=(e.parts||[]).filter(e=>e.vram||e.ram),i=e.id.startsWith("process:");return s.jsxs("div",{className:l(d.row,e.pinned&&d.pinned),children:[s.jsxs("div",{className:d.rowHead,children:[i?s.jsx("span",{style:{width:22}}):s.jsx(n,{disabled:Boolean(j),icon:e.pinned?s.jsx(c,{size:13}):s.jsx(m,{size:13}),onClick:()=>z(e),size:"small",style:e.pinned?{color:p.colorPrimary}:void 0,title:y(e.pinned?"sidebar.memory.unkeep":"sidebar.memory.keep"),type:"text"}),s.jsxs("div",{className:d.rowName,children:[s.jsxs("strong",{title:e.name,children:[e.name,e.source&&s.jsx("span",{className:d.source,children:e.source})]}),s.jsx("span",{className:d.dim,children:R(a)})]})]}),(e.detail||e.can_ram&&a.vram||e.can_unload)&&s.jsxs("div",{className:d.rowHead,style:{paddingInlineStart:26},children:[e.detail&&s.jsx("span",{className:d.dim,style:{flex:1,fontSize:11},children:e.detail}),!e.detail&&s.jsx("span",{style:{flex:1}}),e.can_ram&&Boolean(a.vram)&&s.jsx(n,{disabled:Boolean(j),onClick:()=>f(e,"ram"),size:"small",title:y("sidebar.memory.toRamTip"),children:y("sidebar.memory.toRam")}),e.can_unload&&s.jsx(n,{danger:!0,disabled:Boolean(j),onClick:()=>f(e,"unload"),size:"small",title:y("cache"===e.kind?"sidebar.memory.clearTip":"sidebar.memory.unloadTip"),children:y("cache"===e.kind?"sidebar.memory.clear":"sidebar.memory.unload")})]}),r.length>1&&r.map(a=>s.jsxs("div",{className:d.part,children:[s.jsx("span",{style:{flex:1},children:a.name}),s.jsx("span",{className:d.dim,children:[a.vram?`GPU ${u(a.vram)}`:"",a.ram?`RAM ${u(a.ram)}`:""].filter(Boolean).join(" · ")}),e.can_part_ram&&Boolean(a.vram)&&s.jsx(n,{disabled:Boolean(j),onClick:()=>f(e,"ram",a),size:"small",title:y("sidebar.memory.toRamTip"),children:y("sidebar.memory.toRam")})]},a.id))]},e.id)},_=k?g(k):[],A=(k||S).pinned?.length||0;return s.jsxs(s.Fragment,{children:[e&&(S.gauges.gpu||S.gauges.ram)&&s.jsx($,{colors:h}),S.vram_mode?.can&&s.jsxs("div",{className:d.mode,title:y("sidebar.memory.modeTip"),children:[s.jsx("span",{className:d.label,children:y("sidebar.memory.mode")}),s.jsx(i,{block:!0,disabled:Boolean(j)||S.generating,onChange:e=>M(e),options:x.map(e=>({label:y(`sidebar.memory.modes.${e}`),title:`${y(`sidebar.memory.modeTips.${e}`)}${S.vram_mode?.startup===e?` · ${y("sidebar.memory.modeStartup")}`:""}`,value:e})),size:"small",style:{flex:1},value:S.vram_mode.mode})]}),s.jsxs("div",{className:d.buttons,children:[s.jsx(n,{disabled:Boolean(j),onClick:()=>v("ram"),size:"small",style:{flex:"1 1 0"},title:y("sidebar.memory.freeRamTip"),children:y("sidebar.memory.freeRam")}),s.jsx(n,{disabled:Boolean(j),onClick:()=>v("vram"),size:"small",style:{flex:"1 1 0"},title:y("sidebar.memory.freeVramTip"),children:y("sidebar.memory.freeVram")})]}),s.jsxs("div",{className:d.buttons,children:[s.jsx(n,{danger:!0,disabled:Boolean(j),onClick:()=>v("all"),size:"small",style:{flex:"1 1 0"},title:y("sidebar.memory.freeAllTip"),children:y("sidebar.memory.freeAll")}),s.jsx(n,{icon:T?s.jsx(t,{size:14}):s.jsx(o,{size:14}),onClick:()=>B(!T),size:"small",style:{flex:"none"},title:y("sidebar.memory.details"),type:T?"primary":"default"})]}),T&&s.jsxs("div",{className:d.list,children:[!e&&s.jsxs("div",{className:d.head,children:[s.jsx("span",{className:d.title,children:y("sidebar.memory.title")}),S.generating&&s.jsx("span",{className:d.tag,children:y("sidebar.memory.generating")})]}),!e&&s.jsx($,{colors:h}),!k&&s.jsx("span",{className:d.dim,children:y("sidebar.memory.reading")}),k&&!_.length&&s.jsx("span",{className:d.dim,children:y("sidebar.memory.nothing")}),_.map(e=>{const a=e.rows.reduce((e,a)=>e+(a.usage?.vram||0),0),r=e.rows.reduce((e,a)=>e+(a.usage?.ram||0),0),i="process"!==e.key&&e.rows.some(e=>!e.pinned&&(e.can_unload||e.can_ram)),t=(o=e.key,l=e.name,y(`sidebar.memory.categories.${o}`,{defaultValue:l}));var o,l;return s.jsxs("div",{className:d.group,children:[s.jsxs("div",{className:d.groupHead,children:[s.jsx("span",{children:`${e.icon} ${t}`}),s.jsx("span",{className:d.dim,style:{fontWeight:400},children:[a?`GPU ${u(a)}`:"",r?`RAM ${u(r)}`:""].filter(Boolean).join(" · ")}),s.jsx("span",{style:{flex:1}}),i&&s.jsx(n,{disabled:Boolean(j),onClick:()=>v("all",{key:e.key,name:t}),size:"small",title:y("sidebar.memory.sectionFreeTip"),type:"link",children:y("sidebar.memory.sectionFree")})]}),e.rows.map(C)]},e.key)}),s.jsx("span",{className:d.dim,children:A?y("sidebar.memory.kept",{count:A}):y("sidebar.memory.keepHint")})]}),(j.trim()||N)&&s.jsx("div",{className:d.message,children:j.trim()||N})]})}),k=a.memo(()=>{const{styles:e}=b(),{t:a}=r(),i=j(),n=w(),{missing:t,status:o}=i;if(t||!o)return null;const l=(r,i)=>{if(!i)return null;const t=y(i);return s.jsxs("div",{className:e.rows,children:[s.jsx("span",{className:e.label,children:r}),s.jsxs("div",{className:e.bar,title:`${i.name?`${i.name}\n`:""}${a("sidebar.memory.webui")} ${u(t[0])} · ${a("sidebar.memory.started")} ${u(t[1])} · ${a("sidebar.memory.others")} ${u(t[2])} · ${a("sidebar.memory.free")} ${u(i.free)}`,children:[t.map((a,r)=>s.jsx("div",{className:e.seg,style:{background:n[r],width:100*a/i.total+"%"}},r)),s.jsx("span",{className:e.text,children:`${((i.total-i.free)/p).toFixed(1)} / ${(i.total/p).toFixed(1)} GB`})]})]})};return s.jsxs("div",{className:e.card,children:[s.jsxs("div",{className:e.head,children:[s.jsx("span",{className:e.title,children:a("sidebar.memory.title")}),o.generating&&s.jsx("span",{className:e.tag,children:a("sidebar.memory.generating")})]}),l("VRAM",o.gauges.gpu),l("RAM",o.gauges.ram),s.jsx(v,{legend:!0,mk:i})]})});
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */export{v as MemoryControls,x as VRAM_MODES,k as default,g as group,u as size,y as split,w as useMemoryColors,j as useMemoryKeeper};
