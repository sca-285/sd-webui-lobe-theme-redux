import{Q as e,r as t,J as r,q as o,n as a,P as s}from"./main-kHpNYqQu.js";import{useMemoryKeeper as i,VRAM_MODES as n,MemoryControls as l}from"./MemoryKeeper-zQwrl7qt.js";
/**
 * @license lucide-react v0.379.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c=e("MemoryStick",[["path",{d:"M6 19v-3",key:"1nvgqn"}],["path",{d:"M10 19v-3",key:"iu8nkm"}],["path",{d:"M14 19v-3",key:"kcehxu"}],["path",{d:"M18 19v-3",key:"1vh91z"}],["path",{d:"M8 11V9",key:"63erz4"}],["path",{d:"M16 11V9",key:"fru6f3"}],["path",{d:"M12 11V9",key:"ha00sb"}],["path",{d:"M2 15h20",key:"16ne18"}],["path",{d:"M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.1a2 2 0 0 0 0 3.837V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.1a2 2 0 0 0 0-3.837Z",key:"lhddv3"}]]),d=26,p=a(({css:e,token:t})=>({bar:e`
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
    color: ${t.colorTextSecondary};

    background: color-mix(in srgb, ${t.colorBgLayout} 88%, transparent);
    backdrop-filter: blur(10px) saturate(1.3);
    border-block-start: 1px solid ${t.colorBorderSecondary};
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
    color: ${t.colorTextSecondary};

    background: ${t.colorFillTertiary};
    border: 1px solid ${t.colorBorderSecondary};
    border-radius: 9px;

    transition:
      background 150ms,
      color 150ms;

    &:hover:not(:disabled) {
      color: ${t.colorText};
      background: ${t.colorFillSecondary};
    }

    &:disabled {
      cursor: default;
      opacity: 0.45;
    }

    &.danger:not(:disabled) {
      color: ${t.colorError};
    }

    &.active {
      color: ${t.colorPrimaryText};
      background: ${t.colorPrimaryBg};
      border-color: ${t.colorPrimaryBorder};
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
    color: ${t.colorTextSecondary};

    background: color-mix(in srgb, ${t.colorBgElevated} 85%, transparent);
    backdrop-filter: blur(12px) saturate(1.4);
    border: 1px solid ${t.colorBorderSecondary};
    border-radius: 999px;
    box-shadow: ${t.boxShadowSecondary};
  `,gpu:e`
    overflow: hidden;
    margin-inline-start: auto;
    color: ${t.colorTextTertiary};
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
    color: ${t.colorTextTertiary};
    letter-spacing: 0.02em;
  `,memory:e`
    display: flex;
    gap: 8px;
    align-items: center;

    padding-inline-start: 12px;

    white-space: nowrap;

    border-inline-start: 1px solid ${t.colorBorderSecondary};
  `,message:e`
    overflow: hidden;
    max-width: 260px;
    color: ${t.colorTextTertiary};
    text-overflow: ellipsis;
  `,meter:e`
    position: relative;

    overflow: hidden;

    width: 34px;
    height: 4px;

    background: ${t.colorFillSecondary};
    border-radius: 2px;

    & > i {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      border-radius: 2px;
      transition:
        width 600ms ${t.motionEaseOut},
        background 600ms;
    }
  `,pop:e`
    width: 340px;
  `,value:e`
    min-width: 30px;
    color: ${t.colorText};
  `})),m=e=>(e/1024**3).toFixed(e>=100*1024**3?0:1),u=t.memo(()=>{const{cx:e,styles:a}=p(),{t:d}=r(),m=i(!0),{busy:u,free:b,message:x,missing:h,setOpen:y,setVramMode:g,status:f}=m,[k,w]=t.useState(""),[v,$]=t.useState(!1);if(t.useEffect(()=>y(v),[v]),t.useEffect(()=>{if(w(x),!x)return;const e=window.setTimeout(()=>w(""),8e3);return()=>window.clearTimeout(e)},[x]),h||!f)return null;const j=f.vram_mode;return o.jsxs("span",{className:a.memory,children:[o.jsxs("span",{className:a.group,children:[o.jsx("button",{className:a.chip,disabled:Boolean(u),onClick:()=>b("ram"),title:d("sidebar.memory.freeRamTip"),type:"button",children:d("sidebar.memory.freeRam")}),o.jsx("button",{className:a.chip,disabled:Boolean(u),onClick:()=>b("vram"),title:d("sidebar.memory.freeVramTip"),type:"button",children:d("sidebar.memory.freeVram")}),o.jsx("button",{className:e(a.chip,"danger"),disabled:Boolean(u),onClick:()=>b("all"),title:d("sidebar.memory.freeAllTip"),type:"button",children:d("sidebar.memory.freeAll")})]}),j?.can&&o.jsx("span",{className:a.group,title:d("sidebar.memory.modeTip"),children:n.map(t=>o.jsx("button",{className:e(a.chip,j.mode===t&&"active"),disabled:Boolean(u)||f.generating,onClick:()=>j.mode!==t&&g(t),title:d(`sidebar.memory.modeTips.${t}`),type:"button",children:d(`sidebar.memory.modes.${t}`)},t))}),o.jsx(s,{arrow:!1,content:o.jsx("div",{className:a.pop,children:o.jsx(l,{mk:m})}),onOpenChange:$,open:v,placement:"topRight",trigger:"click",children:o.jsx("button",{className:e(a.chip,v&&"active"),title:d("statusBar.details"),type:"button",children:o.jsx(c,{size:12})})}),(u.trim()||k)&&!v&&o.jsx("span",{className:a.message,children:u.trim()||k})]})}),b=t.memo(({items:e,memory:a,position:s,warnTemp:i})=>{const{styles:n,theme:l}=p(),{t:c}=r(),[d,b]=t.useState();t.useEffect(()=>{let e,t=!1;const r=async()=>{if(!document.hidden)try{const e=await fetch("/lobe/system");e.ok&&b(await e.json())}catch{}t||(e=window.setTimeout(r,2e3))};return r(),()=>{t=!0,window.clearTimeout(e)}},[]),t.useEffect(()=>{if("bottom"===s)return document.body.classList.add("lobe-statusbar"),()=>document.body.classList.remove("lobe-statusbar")},[s]);const x=d?.gpus[0],h=[];for(const t of e){if(!d)break;switch(t){case"cpu":null!==d.cpu&&h.push({key:t,label:"CPU",percent:d.cpu,text:`${Math.round(d.cpu)}%`});break;case"ram":d.ram&&h.push({key:t,label:"RAM",percent:d.ram.used/d.ram.total*100,text:`${m(d.ram.used)}/${m(d.ram.total)} GB`});break;case"gpu":x&&null!==x.util&&h.push({key:t,label:"GPU",percent:x.util,text:`${x.util}%`});break;case"vram":x&&x.vram_total&&h.push({key:t,label:"VRAM",percent:x.vram_used/x.vram_total*100,text:`${m(x.vram_used)}/${m(x.vram_total)} GB`});break;case"temp":if(x&&null!==x.temp){const e=x.temp>=i?l.colorError:x.temp>=i-10?l.colorWarning:void 0;h.push({color:e,key:t,label:c("statusBar.temp"),text:`${x.temp}°C`})}break;case"power":x&&null!==x.power&&h.push({key:t,label:c("statusBar.power"),percent:x.power_limit?x.power/x.power_limit*100:void 0,text:`${Math.round(x.power)} W`});break;case"disk":d.disk&&h.push({key:t,label:c("statusBar.disk"),percent:d.disk.used/d.disk.total*100,text:`${m(d.disk.total-d.disk.used)} GB ${c("statusBar.free")}`})}}return o.jsxs("div",{className:"bottom"===s?n.bar:n.floating,id:"lobe-statusbar",children:[!d&&o.jsx("span",{children:c("statusBar.waiting")}),h.map(e=>{return o.jsxs("span",{className:n.item,children:[o.jsx("span",{className:n.label,children:e.label}),void 0!==e.percent&&o.jsx("span",{className:n.meter,children:o.jsx("i",{style:{background:(t=e.percent,t>=90?l.colorError:t>=70?l.colorWarning:l.colorSuccess),width:`${Math.min(100,Math.max(2,e.percent))}%`}})}),o.jsx("span",{className:n.value,style:e.color?{color:e.color,fontWeight:600}:void 0,children:e.text})]},e.key);var t}),"bottom"===s&&x&&o.jsx("span",{className:n.gpu,children:x.name}),"bottom"===s&&d&&!x&&o.jsx("span",{className:n.gpu,children:c("statusBar.noGpu")}),a&&o.jsx(u,{})]})});export{d as STATUS_BAR_HEIGHT,b as default};
