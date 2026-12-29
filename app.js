// DUY BẢO — configure Supabase in the two constants below.
const SUPABASE_URL = "PASTE_YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "PASTE_YOUR_SUPABASE_ANON_KEY";
// Replace with the UUID of your own Supabase Auth user. Never use a service_role key here.
const ADMIN_UID = "PASTE_YOUR_ADMIN_USER_UUID";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_") && !ADMIN_UID.includes("PASTE_");
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
let scripts = [
 {id:"demo1",name:"RealKid Hub",game:"Roblox",platform:"both",version:"Demo",code:"-- Add a verified, free script through Admin Panel",source:"",free:true},
 {id:"demo2",name:"Blox Fruits Community Script",game:"Blox Fruits",platform:"mobile",version:"Demo",code:"-- Add a verified, free script through Admin Panel",source:"",free:true}
];
let executors = [
 {id:"e1",name:"Delta",platform:"mobile",version:"",url:""},
 {id:"e2",name:"Solara",platform:"pc",version:"",url:""},
 {id:"e3",name:"Xeno",platform:"pc",version:"",url:""}
];
const $=id=>document.getElementById(id);
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function load(){
 if(db){const [s,e]=await Promise.all([db.from("scripts").select("*").eq("is_free",true).order("created_at",{ascending:false}),db.from("executors").select("*").order("name")]);if(!s.error)scripts=s.data;if(!e.error)executors=e.data;}
 render();
}
function render(){
 const q=$("search").value.trim().toLowerCase(), platform=document.querySelector(".platform.selected")?.dataset.platform||"all";
 const list=scripts.filter(s=>s.is_free!==false && s.free!==false && (platform==="all"||s.platform==="both"||s.platform===platform) && [s.name,s.game,s.platform].join(" ").toLowerCase().includes(q));
 $("scriptCount").textContent=`${list.length} script`; $("empty").hidden=!!list.length;
 $("scriptGrid").innerHTML=list.map(s=>`<article class="script-card glass"><div class="card-top"><span class="tag">✓ MIỄN PHÍ</span><span class="muted">${esc(s.platform==="both"?"PC & Mobile":s.platform.toUpperCase())}</span></div><h3>${esc(s.name)}</h3><p>${esc(s.game||"Roblox")} · ${esc(s.version||"")}</p><div class="card-actions"><span class="muted">${esc(s.source?"Có nguồn tham khảo":"Cộng đồng")}</span><button class="btn" data-copy="${esc(s.id)}">Sao chép</button></div></article>`).join("");
 for(const [id,p] of [["mobileExecutors","mobile"],["pcExecutors","pc"]]) $(id).innerHTML=executors.filter(e=>e.platform===p).map(e=>`<div class="executor"><span>${esc(e.name)} ${e.version?`<small>${esc(e.version)}</small>`:""}</span>${e.url?`<a href="${esc(e.url)}" target="_blank" rel="noopener">Trang tải ↗</a>`:"<span class='muted'>Chưa có link</span>"}</div>`).join("")||"<p class='muted'>Chưa có dữ liệu.</p>";
 $("adminScriptList").innerHTML=scripts.map(s=>`<tr><td>${esc(s.name)}<br><small>${esc(s.game||"Roblox")}</small></td><td>${esc(s.platform==="both"?"PC & Mobile":s.platform.toUpperCase())}</td><td><span class="tag">MIỄN PHÍ</span></td><td><button data-delete-script="${esc(s.id)}">Xóa</button></td></tr>`).join("");
 $("adminExecutorList").innerHTML=executors.map(e=>`<tr><td>${esc(e.name)}</td><td>${esc(e.platform.toUpperCase())}</td><td>${e.url?`<a href="${esc(e.url)}" target="_blank" rel="noopener">Mở link ↗</a>`:"—"}</td><td><button data-delete-executor="${esc(e.id)}">Xóa</button></td></tr>`).join("");
 $("statScripts").textContent=scripts.length;$("statFree").textContent=scripts.filter(s=>s.is_free!==false&&s.free!==false).length;$("statExecutors").textContent=executors.length;

}
document.addEventListener("click",async ev=>{
 const copy=ev.target.closest("[data-copy]"); if(copy){const s=scripts.find(x=>String(x.id)===copy.dataset.copy);if(!s)return;try{await navigator.clipboard.writeText(s.code||"");copy.textContent="Đã sao chép ✓";setTimeout(()=>copy.textContent="Sao chép",1400)}catch{alert("Trình duyệt không cho phép sao chép tự động.");}}
 const ds=ev.target.closest("[data-delete-script]");if(ds&&db){if(confirm("Xóa script này?")){await db.from("scripts").delete().eq("id",ds.dataset.deleteScript);await load();}}
 const de=ev.target.closest("[data-delete-executor]");if(de&&db){if(confirm("Xóa executor này?")){await db.from("executors").delete().eq("id",de.dataset.deleteExecutor);await load();}}
 const close=ev.target.closest("[data-close]");if(close)$(close.dataset.close).close();
 const tab=ev.target.closest("[data-admin-tab]");if(tab){$("adminScripts").hidden=tab.dataset.adminTab!=="scripts";$("adminExecutors").hidden=tab.dataset.adminTab!=="executors";$("adminProposals").hidden=true;$("adminSectionTitle").textContent=tab.dataset.adminTab==="scripts"?"Thư viện Script":"Executors";} 
 const view=ev.target.closest("[data-view]");if(view){document.querySelectorAll(".admin-nav").forEach(x=>x.classList.toggle("active",x===view));const v=view.dataset.view;$("adminScripts").hidden=v!=="scripts";$("adminExecutors").hidden=v!=="executors";$("adminProposals").hidden=v!=="proposals";$("adminSectionTitle").textContent=({overview:"Tổng quan thư viện",scripts:"Thư viện Script",executors:"Executors",proposals:"Đề xuất cộng đồng"})[v];}
 if(ev.target.closest("#showAddScript")||ev.target.closest("#quickAddScript")){$("adminScripts").hidden=false;$("adminExecutors").hidden=true;$("adminProposals").hidden=true;$("sName").focus();}
 if(ev.target.closest("#quickExecutors")){$("adminScripts").hidden=true;$("adminExecutors").hidden=false;$("adminProposals").hidden=true;}
});
document.querySelectorAll(".platform").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".platform").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");render()}));
$("search").addEventListener("input",render);$("searchBtn").onclick=render;
$("adminOpen").onclick=()=>{if(!db){$("loginMsg").textContent="Cần cấu hình Supabase trước. Xem README.md."; }$("adminDialog").showModal()};
$("submitOpen").onclick=()=>$("submitDialog").showModal();
$("loginBtn").onclick=async()=>{if(!db){$("loginMsg").textContent="Chưa cấu hình Supabase.";return;}const {data,error}=await db.auth.signInWithPassword({email:$("adminEmail").value,password:$("adminPassword").value});if(error){$("loginMsg").textContent=error.message;return;}if(!data.user||data.user.id!==ADMIN_UID){await db.auth.signOut();$("loginMsg").textContent="Tài khoản này không được cấp quyền quản trị.";return;}$("loginMsg").textContent="Đăng nhập thành công.";$("loginArea").hidden=true;$("adminArea").hidden=false;await load();};
async function restoreAdminSession(){if(!db)return;const {data}=await db.auth.getSession();const user=data?.session?.user;if(user&&user.id===ADMIN_UID){$("loginArea").hidden=true;$("adminArea").hidden=false;}else if(user){await db.auth.signOut();} }
$("logoutBtn").onclick=async()=>{await db?.auth.signOut();$("loginArea").hidden=false;$("adminArea").hidden=true;};
$("saveScript").onclick=async()=>{if(!db)return alert("Cần cấu hình Supabase trước.");const row={name:$("sName").value.trim(),game:$("sGame").value.trim(),platform:$("sPlatform").value,version:$("sVersion").value.trim(),code:$("sCode").value,source_url:$("sSource").value.trim(),is_free:true};if(!row.name||!row.code)return alert("Nhập tên và mã script.");const {error}=await db.from("scripts").insert(row);if(error)alert(error.message);else{["sName","sGame","sVersion","sCode","sSource"].forEach(x=>$(x).value="");await load();}};
$("saveExecutor").onclick=async()=>{if(!db)return alert("Cần cấu hình Supabase trước.");const row={name:$("eName").value.trim(),platform:$("ePlatform").value,version:$("eVersion").value.trim(),url:$("eUrl").value.trim()};if(!row.name||!row.url.startsWith("https://"))return alert("Nhập tên và link HTTPS.");const {error}=await db.from("executors").insert(row);if(error)alert(error.message);else{["eName","eVersion","eUrl"].forEach(x=>$(x).value="");await load();}};
$("sendProposal").onclick=async()=>{if(!db)return alert("Chưa cấu hình hệ thống gửi đề xuất.");const row={name:$("pName").value.trim(),game:$("pGame").value.trim(),platform:$("pPlatform").value,source_url:$("pSource").value.trim(),note:$("pNote").value.trim()};if(!row.name)return alert("Nhập tên script.");const {error}=await db.from("proposals").insert(row);$("proposalMsg").textContent=error?error.message:"Đã gửi đề xuất. Admin sẽ kiểm tra trước khi đăng.";};
load();
restoreAdminSession();
