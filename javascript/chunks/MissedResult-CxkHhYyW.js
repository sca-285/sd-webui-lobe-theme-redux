import{r as e,J as t,a3 as n,q as i,N as s,aV as a,n as o,aW as r}from"./main-D5zXPqt5.js";const d=o(({css:e,token:t})=>({images:e`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
    gap: 8px;

    img {
      display: block;
      width: 100%;
      border-radius: ${t.borderRadius}px;
    }
  `})),m=new Set(["txt2img","img2img"]),c="lobe-waiting-for",l=e=>{try{e?sessionStorage.setItem(c,e):sessionStorage.removeItem(c)}catch{}},g=()=>{try{return sessionStorage.getItem(c)||void 0}catch{return}},u=e.memo(()=>{const{styles:o}=d(),{t:c}=t(),[u,f]=e.useState();return e.useEffect(()=>{const e=new Map,t=new Set;let i=!0;const s=()=>{if(document.hidden||!navigator.onLine)for(const t of e.keys())e.set(t,!0)},o=async e=>{await r(12e3);const n=Date.now()+72e5;for(;i&&!t.has(e)&&Date.now()<n;){if(!document.hidden){const n=await a.list(0).catch(()=>{});if(n&&!n.available)return;const s=n?.jobs.find(t=>t.id===e);if(n&&!s)return;if(n&&s&&("done"===s.status||"error"===s.status))return l(),void(s.images.length>0&&!t.has(e)&&i&&f({job:s,run:n.run}))}await r(3e3)}},d=[n.on("gen:start",({id:t,tab:n})=>{e.set(t,document.hidden||!navigator.onLine),m.has(n)&&l(t)}),n.on("gen:result",({id:e})=>{t.add(e),g()===e&&l()}),n.on("gen:end",({id:t})=>{const n=e.get(t)||document.hidden||!navigator.onLine;e.delete(t),n&&o(t)})],c=g();return c&&o(c),document.addEventListener("visibilitychange",s),window.addEventListener("offline",s),()=>{i=!1;for(const e of d)e();document.removeEventListener("visibilitychange",s),window.removeEventListener("offline",s)}},[]),i.jsxs(s,{footer:null,onCancel:()=>f(void 0),open:Boolean(u),title:c("mobile.missed.title"),width:"min(900px, 94vw)",children:[i.jsx("p",{style:{marginBlock:"0 12px"},children:c("mobile.missed.desc")}),i.jsx("div",{className:o.images,children:u?.job.images.map((e,t)=>{const n=a.imageUrl(u.run,u.job.seq,t);return i.jsx("a",{href:n,rel:"noreferrer",target:"_blank",children:i.jsx("img",{alt:"",src:n})},t)})})]})});export{u as default};
