import{r as e,J as t,a5 as n,aX as s,U as i,q as a,N as o,aY as r,n as d,aZ as m}from"./main-BJ3JzCNW.js";const c=d(({css:e,token:t})=>({images:e`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
    gap: 8px;

    img {
      display: block;
      width: 100%;
      border-radius: ${t.borderRadius}px;
    }
  `})),l=new Set(["txt2img","img2img"]),g="lobe-waiting-for",u=e=>{try{e?sessionStorage.setItem(g,e):sessionStorage.removeItem(g)}catch{}},f=()=>{try{return sessionStorage.getItem(g)||void 0}catch{return}},h=e.memo(()=>{const{styles:d}=c(),{t:g}=t(),[h,v]=e.useState();return e.useEffect(()=>{const e=new Map,t=new Map,a=new Set;let o=!0;const d=()=>{if(document.hidden||!navigator.onLine)for(const t of e.keys())e.set(t,!0)},c=async(e,t=()=>!0)=>{if(await m(12e3),!t())return;const n=Date.now()+72e5;for(;o&&!a.has(e)&&Date.now()<n;){if(!document.hidden){const t=await r.list(0).catch(()=>{});if(t&&!t.available)return;const n=t?.jobs.find(t=>t.id===e);if(t&&!n)return;if(t&&n&&("done"===n.status||"error"===n.status))return u(),void(n.images.length>0&&!a.has(e)&&o&&v({job:n,run:t.run}))}await m(3e3)}},g=[n.on("gen:start",({id:n,tab:i})=>{e.set(n,document.hidden||!navigator.onLine),t.set(n,s(i)),l.has(i)&&u(n)}),n.on("gen:result",({id:e})=>{a.add(e),f()===e&&u()}),n.on("gen:end",({id:n,tab:a})=>{const o=e.get(n)||document.hidden||!navigator.onLine,r=t.get(n);e.delete(n),t.delete(n),o?c(n):i&&l.has(a)&&c(n,()=>s(a)===r)})],h=f();return h&&c(h),document.addEventListener("visibilitychange",d),window.addEventListener("offline",d),()=>{o=!1;for(const e of g)e();document.removeEventListener("visibilitychange",d),window.removeEventListener("offline",d)}},[]),a.jsxs(o,{footer:null,onCancel:()=>v(void 0),open:Boolean(h),title:g("mobile.missed.title"),width:"min(900px, 94vw)",children:[a.jsx("p",{style:{marginBlock:"0 12px"},children:g("mobile.missed.desc")}),a.jsx("div",{className:d.images,children:h?.job.images.map((e,t)=>{const n=r.imageUrl(h.run,h.job.seq,t);return a.jsx("a",{href:n,rel:"noreferrer",target:"_blank",children:a.jsx("img",{alt:"",src:n})},t)})})]})});export{h as default};
