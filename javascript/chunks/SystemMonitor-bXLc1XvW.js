import{r as e,J as t,cV as s,q as l,n as r,T as a,U as o}from"./main-BJ3JzCNW.js";import{useMemoryKeeper as i,useMemoryColors as n,MemoryControls as c,split as u,size as m}from"./MemoryKeeper-DuGCrqtu.js";const d=r(({css:e,token:t})=>({bar:e`
    position: relative;

    overflow: hidden;

    height: 18px;

    background: ${t.colorFillTertiary};
    border-radius: ${t.borderRadiusSM}px;
  `,card:e`
    display: flex;
    flex-direction: column;
    gap: 6px;

    padding: 10px 12px;

    font-size: 12px;
    font-variant-numeric: tabular-nums;

    background: ${t.colorFillQuaternary};
    border: 1px solid ${t.colorBorderSecondary};
    border-radius: ${t.borderRadiusLG}px;
  `,fill:e`
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    transition: width 600ms ${t.motionEaseOut}, background 600ms;
  `,head:e`
    display: flex;
    gap: 8px;
    align-items: baseline;
    justify-content: space-between;

    margin-block-end: 2px;

    color: ${t.colorTextSecondary};
  `,label:e`
    width: 38px;
    color: ${t.colorTextSecondary};
  `,name:e`
    overflow: hidden;
    color: ${t.colorTextTertiary};
    text-overflow: ellipsis;
    white-space: nowrap;
  `,row:e`
    display: grid;
    grid-template-columns: 38px 1fr;
    gap: 8px;
    align-items: center;
  `,spark:e`
    display: block;
    width: 100%;
    height: 34px;
  `,text:e`
    position: absolute;
    inset: 0;

    display: flex;
    align-items: center;
    justify-content: flex-end;

    padding-inline: 6px;

    color: ${t.colorText};
    text-shadow: 0 0 3px ${t.colorBgContainer};
  `,title:e`
    font-weight: 600;
    color: ${t.colorText};
  `})),p=e=>(e/1024**3).toFixed(e>=100*1024**3?0:1),x=e.memo(({label:e,parts:t,percent:s,text:r})=>{const{styles:a,theme:o}=d(),i=Math.max(0,Math.min(100,s??0)),n=i>=90?o.colorError:i>=70?o.colorWarning:o.colorPrimary;return l.jsxs("div",{className:a.row,children:[l.jsx("span",{className:a.label,children:e}),l.jsxs("div",{className:a.bar,title:t?`${e}: ${r}\n${t.title}`:`${e}: ${r}`,children:[t?l.jsx("div",{className:a.fill,style:{display:"flex",width:`${i}%`},children:t.bytes.map((e,s)=>l.jsx("div",{style:{background:0===s?n:t.colors[s],flex:`${e} 0 0`,opacity:.6}},s))}):l.jsx("div",{className:a.fill,style:{background:n,opacity:.55,width:`${i}%`}}),l.jsx("span",{className:a.text,children:r})]})]})}),h=e.memo(({series:e})=>{const{styles:t}=d();return l.jsx("svg",{className:t.spark,preserveAspectRatio:"none",viewBox:"0 0 100 30",children:e.map(({color:e,values:t},s)=>{if(t.length<2)return null;const r=100/47,a=(48-t.length)*r,o=t.map((e,t)=>`${(a+t*r).toFixed(2)},${(30-e/100*28-1).toFixed(2)}`);return l.jsxs("g",{children:[l.jsx("polyline",{fill:e,fillOpacity:.12,points:`${o[0].split(",")[0]},30 ${o.join(" ")} 100,30`,stroke:"none"}),l.jsx("polyline",{fill:"none",points:o.join(" "),stroke:e,strokeWidth:1.2,vectorEffect:"non-scaling-stroke"})]},s)})})}),y=e.memo(({memory:r})=>{const{styles:y,theme:g}=d(),{t:b}=t(),f=e.useRef(null),v=e.useCallback(()=>!f.current||s(f.current),[]),$=i(Boolean(r),v),j=n(),w=Boolean(r)&&!$.missing&&Boolean($.status),[k,N]=e.useState(null),[T,M]=e.useState(!1),B=e.useRef({cpu:[],gpu:[],ram:[],vram:[]});if(e.useEffect(()=>{let e,t=!1;const s=(e,t)=>{null!=t&&(e.push(t),e.length>48&&e.shift())},l=async()=>{if("visible"===document.visibilityState&&v())try{const e=await a("/lobe/system",1e3);if(t)return;const l=e.gpus[0];s(B.current.cpu,e.cpu),s(B.current.ram,e.ram?e.ram.used/e.ram.total*100:null),s(B.current.gpu,l?.util),s(B.current.vram,l?l.vram_used/l.vram_total*100:null),N(e),M(!1)}catch{t||M(!0)}t||(e=window.setTimeout(l,o?3e3:1500))};return l(),()=>{t=!0,window.clearTimeout(e)}},[]),T&&!k)return null;if(!k)return null;const _=B.current,S=(e,t,s)=>{if(!w||!s)return;const[l,r]=u({...s,free:Math.max(0,s.total-e),total:Math.max(s.total,e)}),a=[l,r,Math.max(0,e-l-r)];return{bytes:a,colors:j,title:`${b("sidebar.memory.webui")} ${m(a[0])} · ${b("sidebar.memory.started")} ${m(a[1])} · ${b("sidebar.memory.others")} ${m(a[2])}`,total:t}};return l.jsxs("div",{className:y.card,ref:f,children:[l.jsxs("div",{className:y.head,children:[l.jsx("span",{className:y.title,children:b("sidebar.system.title")}),k.gpus[0]&&l.jsx("span",{className:y.name,children:k.gpus[0].name.replace(/^nvidia\s+/i,"")})]}),l.jsx(h,{series:k.gpus.length>0?[{color:g.colorTextTertiary,values:_.cpu},{color:g.colorSuccess,values:_.vram},{color:g.colorPrimary,values:_.gpu}]:[{color:g.colorSuccess,values:_.ram},{color:g.colorPrimary,values:_.cpu}]}),null!==k.cpu&&l.jsx(x,{label:"CPU",percent:k.cpu,text:`${Math.round(k.cpu)}%`}),k.ram&&l.jsx(x,{label:"RAM",parts:S(k.ram.used,k.ram.total,$.status?.gauges.ram),percent:k.ram.used/k.ram.total*100,text:`${p(k.ram.used)} / ${p(k.ram.total)} GB`}),k.gpus.map((e,t)=>l.jsxs("div",{style:{display:"contents"},children:[null!==e.util&&l.jsx(x,{label:k.gpus.length>1?`GPU${t}`:"GPU",percent:e.util,text:`${e.util}%`}),l.jsx(x,{label:"VRAM",parts:0===t?S(e.vram_used,e.vram_total,$.status?.gauges.gpu):void 0,percent:e.vram_used/e.vram_total*100,text:`${p(e.vram_used)} / ${p(e.vram_total)} GB`}),(null!==e.temp||null!==e.power)&&l.jsx(x,{label:null!==e.temp?b("sidebar.system.temp"):"PWR",percent:null!==e.temp?e.temp:e.power_limit?(e.power||0)/e.power_limit*100:null,text:[null!==e.temp?`${e.temp}°C`:"",null!==e.power?`${Math.round(e.power)} W`:""].filter(Boolean).join(" · ")})]},t)),k.disk&&l.jsx(x,{label:b("sidebar.system.disk"),percent:k.disk.used/k.disk.total*100,text:`${p(k.disk.used)} / ${p(k.disk.total)} GB`}),!k.nvml&&k.gpus.length>0&&l.jsx("span",{className:y.name,title:b("sidebar.system.noNvmlHint"),children:b("sidebar.system.noNvml")}),w&&l.jsx(c,{mk:$})]})});export{y as default};
