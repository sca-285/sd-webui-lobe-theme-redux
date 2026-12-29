import{Q as e,r,J as t,q as a,n as o,T as s,U as i,P as l}from"./main-BJ3JzCNW.js";import{useMemoryKeeper as n,VRAM_MODES as c,MemoryControls as d}from"./MemoryKeeper-DuGCrqtu.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=e("MemoryStick",[["path",{d:"M6 19v-3",key:"1nvgqn"}],["path",{d:"M10 19v-3",key:"iu8nkm"}],["path",{d:"M14 19v-3",key:"kcehxu"}],["path",{d:"M18 19v-3",key:"1vh91z"}],["path",{d:"M8 11V9",key:"63erz4"}],["path",{d:"M16 11V9",key:"fru6f3"}],["path",{d:"M12 11V9",key:"ha00sb"}],["path",{d:"M2 15h20",key:"16ne18"}],["path",{d:"M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.1a2 2 0 0 0 0 3.837V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.1a2 2 0 0 0 0-3.837Z",key:"lhddv3"}]]),m=26,u=o(({css:e,token:r})=>({bar:e`
    position: fixed;
    z-index: 900;
    inset-block-end: 0;
    inset-inline: 0;

    display: flex;
    gap: 18px;
    align-items: center;

    height: ${26}px;
    padding-inline: 14px;

    font-size: 11.5px;
    font-variant-numeric: tabular-nums;
    color: ${r.colorTextSecondary};

    background: color-mix(in srgb, ${r.colorBgLayout} 88%, transparent);
    backdrop-filter: blur(10px) saturate(1.3);
    border-block-start: 1px solid ${r.colorBorderSecondary};
  `,chip:e`
    cursor: pointer;

    display: inline-flex;
    align-items: center;

    height: 18px;
    padding-inline: 7px;

    font: inherit;
    font-size: 11px;
    font-weight: 600;
    line-height: 1;
    color: ${r.colorTextSecondary};

    background: ${r.colorFillTertiary};
    border: 1px solid ${r.colorBorderSecondary};
    border-radius: 9px;

    transition:
      background 150ms,
      color 150ms;

    &:hover:not(:disabled) {
      color: ${r.colorText};
      background: ${r.colorFillSecondary};
    }

    &:disabled {
      cursor: default;
      opacity: 0.45;
    }

    &.danger:not(:disabled) {
      color: ${r.colorError};
    }

    &.active {
      color: ${r.colorPrimaryText};
      background: ${r.colorPrimaryBg};
      border-color: ${r.colorPrimaryBorder};
    }
  `,floating:e`
    position: fixed;
    z-index: 900;
    inset-block-end: 12px;
    inset-inline-start: 50%;
    transform: translateX(-50%);

    display: flex;
    gap: 14px;
    align-items: center;

    height: 30px;
    padding-inline: 14px;

    font-size: 11.5px;
    font-variant-numeric: tabular-nums;
    color: ${r.colorTextSecondary};

    background: color-mix(in srgb, ${r.colorBgElevated} 85%, transparent);
    backdrop-filter: blur(12px) saturate(1.4);
    border: 1px solid ${r.colorBorderSecondary};
    border-radius: 999px;
    box-shadow: ${r.boxShadowSecondary};
  `,gpu:e`
    overflow: hidden;
    margin-inline-start: auto;
    color: ${r.colorTextTertiary};
    text-overflow: ellipsis;
    white-space: nowrap;
  `,group:e`
    display: inline-flex;
    gap: 3px;
    align-items: center;
  `,item:e`
    display: flex;
    gap: 6px;
    align-items: center;
    white-space: nowrap;
  `,label:e`
    font-weight: 600;
    color: ${r.colorTextTertiary};
    letter-spacing: 0.02em;
  `,memory:e`
    display: flex;
    gap: 8px;
    align-items: center;

    padding-inline-start: 12px;

    white-space: nowrap;

    border-inline-start: 1px solid ${r.colorBorderSecondary};
  `,message:e`
    overflow: hidden;
    max-width: 260px;
    color: ${r.colorTextTertiary};
    text-overflow: ellipsis;
  `,meter:e`
    position: relative;

    overflow: hidden;

    width: 34px;
    height: 4px;

    background: ${r.colorFillSecondary};
    border-radius: 2px;

    & > i {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      border-radius: 2px;
      transition:
        width 600ms ${r.motionEaseOut},
        background 600ms;
    }
  `,pop:e`
    width: 340px;
  `,value:e`
    min-width: 30px;
    color: ${r.colorText};
  `})),b=e=>(e/1024**3).toFixed(e>=100*1024**3?0:1),x=r.memo(()=>{const{cx:e,styles:o}=u(),{t:s}=t(),i=n(!0),{busy:m,free:b,message:x,missing:h,setOpen:y,setVramMode:g,status:f}=i,[k,w]=r.useState(""),[v,$]=r.useState(!1);if(r.useEffect(()=>y(v),[v]),r.useEffect(()=>{if(w(x),!x)return;const e=window.setTimeout(()=>w(""),8e3);return()=>window.clearTimeout(e)},[x]),h||!f)return null;const j=f.vram_mode;return a.jsxs("span",{className:o.memory,children:[a.jsxs("span",{className:o.group,children:[a.jsx("button",{className:o.chip,disabled:Boolean(m),onClick:()=>b("ram"),title:s("sidebar.memory.freeRamTip"),type:"button",children:s("sidebar.memory.freeRam")}),a.jsx("button",{className:o.chip,disabled:Boolean(m),onClick:()=>b("vram"),title:s("sidebar.memory.freeVramTip"),type:"button",children:s("sidebar.memory.freeVram")}),a.jsx("button",{className:e(o.chip,"danger"),disabled:Boolean(m),onClick:()=>b("all"),title:s("sidebar.memory.freeAllTip"),type:"button",children:s("sidebar.memory.freeAll")})]}),j?.can&&a.jsx("span",{className:o.group,title:s("sidebar.memory.modeTip"),children:c.map(r=>a.jsx("button",{className:e(o.chip,j.mode===r&&"active"),disabled:Boolean(m)||f.generating,onClick:()=>j.mode!==r&&g(r),title:s(`sidebar.memory.modeTips.${r}`),type:"button",children:s(`sidebar.memory.modes.${r}`)},r))}),a.jsx(l,{arrow:!1,content:a.jsx("div",{className:o.pop,children:a.jsx(d,{mk:i})}),onOpenChange:$,open:v,placement:"topRight",trigger:"click",children:a.jsx("button",{className:e(o.chip,v&&"active"),title:s("statusBar.details"),type:"button",children:a.jsx(p,{size:12})})}),(m.trim()||k)&&!v&&a.jsx("span",{className:o.message,children:m.trim()||k})]})}),h=r.memo(({items:e,memory:o,position:l,warnTemp:n})=>{const{styles:c,theme:d}=u(),{t:p}=t(),[m,h]=r.useState();r.useEffect(()=>{let e,r=!1;const t=async()=>{if(!document.hidden)try{h(await s("/lobe/system",1e3))}catch{}r||(e=window.setTimeout(t,i?4e3:2e3))};return t(),()=>{r=!0,window.clearTimeout(e)}},[]),r.useEffect(()=>{if("bottom"===l)return document.body.classList.add("lobe-statusbar"),()=>document.body.classList.remove("lobe-statusbar")},[l]);const y=m?.gpus[0],g=[];for(const r of e){if(!m)break;switch(r){case"cpu":null!==m.cpu&&g.push({key:r,label:"CPU",percent:m.cpu,text:`${Math.round(m.cpu)}%`});break;case"ram":m.ram&&g.push({key:r,label:"RAM",percent:m.ram.used/m.ram.total*100,text:`${b(m.ram.used)}/${b(m.ram.total)} GB`});break;case"gpu":y&&null!==y.util&&g.push({key:r,label:"GPU",percent:y.util,text:`${y.util}%`});break;case"vram":y&&y.vram_total&&g.push({key:r,label:"VRAM",percent:y.vram_used/y.vram_total*100,text:`${b(y.vram_used)}/${b(y.vram_total)} GB`});break;case"temp":if(y&&null!==y.temp){const e=y.temp>=n?d.colorError:y.temp>=n-10?d.colorWarning:void 0;g.push({color:e,key:r,label:p("statusBar.temp"),text:`${y.temp}°C`})}break;case"power":y&&null!==y.power&&g.push({key:r,label:p("statusBar.power"),percent:y.power_limit?y.power/y.power_limit*100:void 0,text:`${Math.round(y.power)} W`});break;case"disk":m.disk&&g.push({key:r,label:p("statusBar.disk"),percent:m.disk.used/m.disk.total*100,text:`${b(m.disk.total-m.disk.used)} GB ${p("statusBar.free")}`})}}return a.jsxs("div",{className:"bottom"===l?c.bar:c.floating,id:"lobe-statusbar",children:[!m&&a.jsx("span",{children:p("statusBar.waiting")}),g.map(e=>{return a.jsxs("span",{className:c.item,children:[a.jsx("span",{className:c.label,children:e.label}),void 0!==e.percent&&a.jsx("span",{className:c.meter,children:a.jsx("i",{style:{background:(r=e.percent,r>=90?d.colorError:r>=70?d.colorWarning:d.colorSuccess),width:`${Math.min(100,Math.max(2,e.percent))}%`}})}),a.jsx("span",{className:c.value,style:e.color?{color:e.color,fontWeight:600}:void 0,children:e.text})]},e.key);var r}),"bottom"===l&&y&&a.jsx("span",{className:c.gpu,children:y.name}),"bottom"===l&&m&&!y&&a.jsx("span",{className:c.gpu,children:p("statusBar.noGpu")}),o&&a.jsx(x,{})]})});export{m as STATUS_BAR_HEIGHT,h as default};
