// DUY BẢO — Supabase configured
const SUPABASE_URL = "https://wlxdbgymioovrykokxkd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_vB2endh9PlO3M27-3TMj6w_j19YO7w6";
const ADMIN_EMAIL = "gayl71246@gmail.com";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage } }) : null;

let scripts = [
  {id:"duy-bao-hub",name:"DUY BẢO HUB",game:"Blox Fruits",platform:"mobile",version:"Mobile",code:'loadstring(game:HttpGet("https://pastefy.app/o36cRotb/raw?part=addon.lua"))()',source_url:"https://pastefy.app/o36cRotb/raw?part=addon.lua",free:true,is_free:true}
];
let currentUser = null;
let executors = [
  {id:"e1",name:"Delta",platform:"mobile",version:"",url:""},
  {id:"e2",name:"Solara",platform:"pc",version:"",url:""},
  {id:"e3",name:"Xeno",platform:"pc",version:"",url:""}
];
let proposals = [];
let editingScriptId = null;

const $=id=>document.getElementById(id);
function syncMusicVisibility(){const anyOpen=!!document.querySelector("dialog[open]");$("musicToggle").hidden=anyOpen;}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

async function load(){
  if(db){
    const [s,e]=await Promise.all([
      db.from("scripts").select("*").eq("is_free",true).order("created_at",{ascending:false}),
      db.from("executors").select("*").order("name")
    ]);
    if(!s.error && s.data) scripts=s.data;
    if(!e.error && e.data) executors=e.data;

    if(isAdmin()){
      const p = await db.from("proposals").select("*").order("created_at",{ascending:false});
      if(!p.error && p.data) proposals = p.data;
    }
  }
  render();
}

function isAdmin(user=currentUser){
  return !!user && (user.email || "").toLowerCase() === ADMIN_EMAIL;
}

function updateAccountUI(){
  const logged=!!currentUser;
  $("accountOpen").textContent=logged?"Tài khoản ✓":"Tài khoản";
  $("accountLogoutBtn").hidden=!logged;
  if(logged) $("accountMsg").textContent=`Đã đăng nhập: ${currentUser.email||"thành viên"}.`;
}

function render(){
  const q=$("search").value.trim().toLowerCase(), platform=document.querySelector(".platform.selected")?.dataset.platform||"all";
  const list=scripts.filter(s=>s.is_free!==false && s.free!==false && (platform==="all"||s.platform==="both"||s.platform===platform) && [s.name,s.game,s.platform].join(" ").toLowerCase().includes(q));
  $("scriptCount").textContent=`${list.length} script`;
  $("empty").hidden=!!list.length;
  $("scriptGrid").innerHTML=list.map(s=>`<article class="script-card glass"><div class="card-top"><span class="tag">✓ MIỄN PHÍ</span><span class="muted">${esc(s.platform==="both"?"PC & Mobile":s.platform.toUpperCase())}</span></div><h3>${esc(s.name)}</h3><p>${esc(s.game||"Roblox")}${s.version?` · ${esc(s.version)}`:""}</p><div class="card-actions"><span class="muted">${esc((s.source_url||s.source)?"Có nguồn tham khảo":"Cộng đồng")}</span><button class="btn" data-view-code="${esc(s.id)}">Xem code</button></div></article>`).join("");

  for(const [id,p] of [["mobileExecutors","mobile"],["pcExecutors","pc"]])
    $(id).innerHTML=executors.filter(e=>e.platform===p).map(e=>`<div class="executor"><span>${esc(e.name)} ${e.version?`<small>${esc(e.version)}</small>`:""}</span>${e.url?`<a href="${esc(e.url)}" target="_blank" rel="noopener">Trang tải ↗</a>`:"<span class='muted'>Chưa có link</span>"}</div>`).join("")||"<p class='muted'>Chưa có dữ liệu.</p>";

  $("adminScriptList").innerHTML=scripts.map(s=>`<tr><td>${esc(s.name)}<br><small>${esc(s.game||"Roblox")}</small></td><td>${esc(s.platform==="both"?"PC & Mobile":s.platform.toUpperCase())}</td><td><span class="tag">MIỄN PHÍ</span></td><td><button data-edit-script="${esc(s.id)}">Sửa</button> <button data-delete-script="${esc(s.id)}">Xóa</button></td></tr>`).join("");
  $("adminExecutorList").innerHTML=executors.map(e=>`<tr><td>${esc(e.name)}</td><td>${esc(e.platform.toUpperCase())}</td><td>${e.url?`<a href="${esc(e.url)}" target="_blank" rel="noopener">Mở link ↗</a>`:"—"}</td><td><button data-delete-executor="${esc(e.id)}">Xóa</button></td></tr>`).join("");

  $("statScripts").textContent=scripts.length;
  $("statFree").textContent=scripts.filter(s=>s.is_free!==false&&s.free!==false).length;
  $("statExecutors").textContent=executors.length;
  $("statProposals").textContent=isAdmin()?proposals.length:"—";

  if(isAdmin()){
    $("adminProposals").innerHTML = proposals.length
      ? proposals.map(p=>`<div class="admin-item"><div><b>${esc(p.name)}</b> (${esc(p.game||"Roblox")} · ${esc((p.platform||"").toUpperCase())})<br><small>${esc(p.note||"Không có ghi chú")}</small></div>${p.source_url?`<a href="${esc(p.source_url)}" target="_blank" rel="noopener">Nguồn ↗</a>`:""}</div>`).join("")
      : "<p class='muted'>Chưa có đề xuất nào từ cộng đồng.</p>";
  }
}

document.addEventListener("click",async ev=>{
  const viewCode=ev.target.closest("[data-view-code]");
  if(viewCode){
    const s=scripts.find(x=>String(x.id)===viewCode.dataset.viewCode);
    if(!s)return;
    $("codeScriptTitle").textContent=s.name||"Script";
    $("codeScriptMeta").textContent=[s.game||"Roblox",s.platform==="both"?"PC & Mobile":(s.platform||"").toUpperCase(),s.version||""].filter(Boolean).join(" · ");
    $("scriptCodeText").textContent=s.code||"Chưa có mã script.";
    $("copyScriptCode").dataset.copyCode=String(s.id);
    $("scriptCodeDialog").showModal();syncMusicVisibility();
  }
  const copyCode=ev.target.closest("#copyScriptCode");
  if(copyCode){
    const s=scripts.find(x=>String(x.id)===copyCode.dataset.copyCode);
    if(!s)return;
    try{
      await navigator.clipboard.writeText(s.code||"");
      copyCode.textContent="Đã sao chép ✓";
      setTimeout(()=>copyCode.textContent="Sao chép code",1400);
    }catch{
      const ta=document.createElement("textarea");
      ta.value=s.code||"";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      copyCode.textContent="Đã sao chép ✓";
      setTimeout(()=>copyCode.textContent="Sao chép code",1400);
    }
  }
  const edit=ev.target.closest("[data-edit-script]");
  if(edit){const s=scripts.find(x=>String(x.id)===edit.dataset.editScript);if(s){editingScriptId=s.id; $("sName").value=s.name||""; $("sGame").value=s.game||""; $("sPlatform").value=s.platform||"pc"; $("sVersion").value=s.version||""; $("sSource").value=s.source_url||s.source||""; $("sCode").value=s.code||""; $("saveScript").textContent="Cập nhật Script"; $("adminOverview").hidden=true; $("adminScripts").hidden=false; $("adminExecutors").hidden=true; $("adminProposals").hidden=true; $("adminSectionTitle").textContent="Chỉnh sửa Script"; document.querySelectorAll(".admin-nav").forEach(x=>x.classList.toggle("active",x.dataset.view==="scripts")); $("sName").focus();}}
  const ds=ev.target.closest("[data-delete-script]");
  if(ds&&db){if(confirm("Xóa script này?")){const {error}=await db.from("scripts").delete().eq("id",ds.dataset.deleteScript);if(error)alert(error.message);else await load();}}
  const de=ev.target.closest("[data-delete-executor]");
  if(de&&db){if(confirm("Xóa executor này?")){const {error}=await db.from("executors").delete().eq("id",de.dataset.deleteExecutor);if(error)alert(error.message);else await load();}}
  const close=ev.target.closest("[data-close]");if(close){$(close.dataset.close).close();window.requestAnimationFrame(syncMusicVisibility);}
  const tab=ev.target.closest("[data-admin-tab]");if(tab){$("adminOverview").hidden=true;$("adminScripts").hidden=tab.dataset.adminTab!=="scripts";$("adminExecutors").hidden=tab.dataset.adminTab!=="executors";$("adminProposals").hidden=true;$("adminSectionTitle").textContent=tab.dataset.adminTab==="scripts"?"Quản lý Script":"Quản lý Executors";}
  const view=ev.target.closest("[data-view]");if(view){document.querySelectorAll(".admin-nav").forEach(x=>x.classList.toggle("active",x===view));const v=view.dataset.view;$("adminOverview").hidden=v!=="overview";$("adminScripts").hidden=v!=="scripts";$("adminExecutors").hidden=v!=="executors";$("adminProposals").hidden=v!=="proposals";$("adminSectionTitle").textContent=({overview:"Tổng quan thư viện",scripts:"Quản lý Script",executors:"Quản lý Executors",proposals:"Đề xuất cộng đồng"})[v];}
  const overviewGo=ev.target.closest("[data-overview-go]");if(overviewGo){const v=overviewGo.dataset.overviewGo;$("adminOverview").hidden=true;$("adminScripts").hidden=v!=="scripts";$("adminExecutors").hidden=v!=="executors";$("adminProposals").hidden=v!=="proposals";document.querySelectorAll(".admin-nav").forEach(x=>x.classList.toggle("active",x.dataset.view===v));$("adminSectionTitle").textContent=({scripts:"Quản lý Script",executors:"Quản lý Executors",proposals:"Đề xuất cộng đồng"})[v];}
  if(ev.target.closest("#showAddScript")||ev.target.closest("#quickAddScript")){$("adminOverview").hidden=true;$("adminScripts").hidden=false;$("adminExecutors").hidden=true;$("adminProposals").hidden=true;$("adminSectionTitle").textContent="Thêm Script mới";document.querySelectorAll(".admin-nav").forEach(x=>x.classList.toggle("active",x.dataset.view==="scripts"));$("sName").focus();}
  if(ev.target.closest("#quickExecutors")){$("adminOverview").hidden=true;$("adminScripts").hidden=true;$("adminExecutors").hidden=false;$("adminProposals").hidden=true;$("adminSectionTitle").textContent="Quản lý Executors";document.querySelectorAll(".admin-nav").forEach(x=>x.classList.toggle("active",x.dataset.view==="executors"));}
});

document.querySelectorAll(".platform").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".platform").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");render();}));
$("search").addEventListener("input",render);
$("searchBtn").onclick=render;

$("accountOpen").onclick=()=>{$("accountDialog").showModal();updateAccountUI();syncMusicVisibility();};
$("adminOpen").onclick=()=>{if(!db){$("loginMsg").textContent="Cần cấu hình Supabase trước. Xem README.md.";}$("loginArea").hidden=isAdmin();$("adminArea").hidden=!isAdmin();$("adminDialog").classList.toggle("admin-auth",!isAdmin());$("adminDialog").showModal();syncMusicVisibility();if(isAdmin())load();};
$("submitOpen").onclick=()=>{$("submitDialog").showModal();syncMusicVisibility();};

$("signupBtn").onclick=async()=>{if(!db){$("accountMsg").textContent="Website chưa được kết nối Supabase.";return;}const email=$("accountEmail").value.trim(),password=$("accountPassword").value;if(!email||password.length<6){$("accountMsg").textContent="Nhập email hợp lệ và mật khẩu ít nhất 6 ký tự.";return;}const {data,error}=await db.auth.signUp({email,password});$("accountMsg").textContent=error?error.message:(data.session?"Tạo tài khoản thành công và đã đăng nhập.":"Đã gửi email xác nhận. Hãy mở hộp thư để xác nhận tài khoản.");};
$("accountLoginBtn").onclick=async()=>{if(!db){$("accountMsg").textContent="Website chưa được kết nối Supabase.";return;}const {data,error}=await db.auth.signInWithPassword({email:$("accountEmail").value.trim(),password:$("accountPassword").value});if(error){$("accountMsg").textContent=error.message;return;}currentUser=data.user;updateAccountUI();$("accountMsg").textContent="Đăng nhập thành công.";};
$("accountLogoutBtn").onclick=async()=>{if(db)await db.auth.signOut();currentUser=null;updateAccountUI();$("accountMsg").textContent="Bạn đã đăng xuất.";};

$("loginBtn").onclick=async()=>{
  if(!db){$("loginMsg").textContent="Chưa cấu hình Supabase.";return;}
  const {data,error}=await db.auth.signInWithPassword({email:$("adminEmail").value,password:$("adminPassword").value});
  if(error){$("loginMsg").textContent=error.message;return;}
  currentUser=data.user;
  if(!isAdmin()){await db.auth.signOut();currentUser=null;$("loginMsg").textContent="Tài khoản này không được cấp quyền Admin.";return;}
  $("loginMsg").textContent="Đăng nhập Admin thành công.";
  $("adminDialog").classList.remove("admin-auth");
  $("loginArea").hidden=true;
  $("adminArea").hidden=false;
  updateAccountUI();
  await load();
};
$("logoutBtn").onclick=async()=>{await db?.auth.signOut();currentUser=null;updateAccountUI();$("loginArea").hidden=false;$("adminArea").hidden=true;$("adminDialog").classList.add("admin-auth");};

$("saveScript").onclick=async()=>{if(!db)return alert("Cần cấu hình Supabase trước.");const row={name:$("sName").value.trim(),game:$("sGame").value.trim(),platform:$("sPlatform").value,version:$("sVersion").value.trim(),code:$("sCode").value,source_url:$("sSource").value.trim(),is_free:true};if(!row.name||!row.code)return alert("Nhập tên và mã script.");const query=editingScriptId?db.from("scripts").update(row).eq("id",editingScriptId):db.from("scripts").insert(row);const {error}=await query;if(error)alert(error.message);else{editingScriptId=null;["sName","sGame","sVersion","sCode","sSource"].forEach(x=>$(x).value="");$("saveScript").textContent="Lưu vào thư viện";await load();}};
$("saveExecutor").onclick=async()=>{if(!db)return alert("Cần cấu hình Supabase trước.");const row={name:$("eName").value.trim(),platform:$("ePlatform").value,version:$("eVersion").value.trim(),url:$("eUrl").value.trim()};if(!row.name||!row.url.startsWith("https://"))return alert("Nhập tên và link HTTPS.");const {error}=await db.from("executors").insert(row);if(error)alert(error.message);else{["eName","eVersion","eUrl"].forEach(x=>$(x).value="");await load();}};
$("sendProposal").onclick=async()=>{if(!db)return alert("Chưa cấu hình hệ thống gửi đề xuất.");const row={name:$("pName").value.trim(),game:$("pGame").value.trim(),platform:$("pPlatform").value,source_url:$("pSource").value.trim(),note:$("pNote").value.trim()};if(!row.name)return alert("Nhập tên script.");const {error}=await db.from("proposals").insert(row);$("proposalMsg").textContent=error?error.message:"Đã gửi đề xuất. Admin sẽ kiểm tra trước khi đăng.";if(!error){["pName","pGame","pSource","pNote"].forEach(x=>$(x).value="");}};

if(db){
  db.auth.getSession().then(({data})=>{
    currentUser=data.session?.user||null;
    updateAccountUI();
    if(isAdmin()) load();
    if(!currentUser && !$("accountDialog").open){$("accountDialog").showModal();syncMusicVisibility();}
  });
  db.auth.onAuthStateChange((_event,session)=>{currentUser=session?.user||null;updateAccountUI();});
}else{
  $("accountMsg").textContent="Website chưa kết nối Supabase. Tài khoản sẽ hoạt động sau khi cấu hình backend.";
  $("accountDialog").showModal();
  syncMusicVisibility();
}
load();

// Original synthesized background music. Audio starts only after the user taps the button.
let musicContext=null, musicMaster=null, musicTimer=null, musicStep=0;
const melody=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,987.77,880,783.99,659.25,587.33];
const chords=[[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]];
function playMusicNote(){
  if(!musicContext||!musicMaster||musicContext.state!=="running")return;
  const now=musicContext.currentTime, freq=melody[musicStep%melody.length];
  const note=musicContext.createOscillator(), ng=musicContext.createGain();
  note.type="triangle";note.frequency.setValueAtTime(freq,now);
  ng.gain.setValueAtTime(0.0001,now);ng.gain.exponentialRampToValueAtTime(0.105,now+0.045);ng.gain.exponentialRampToValueAtTime(0.0001,now+0.38);
  note.connect(ng);ng.connect(musicMaster);note.start(now);note.stop(now+0.4);
  const bass=musicContext.createOscillator(), bg=musicContext.createGain();
  bass.type="sine";bass.frequency.setValueAtTime(chords[Math.floor(musicStep/4)%4][0]/2,now);
  bg.gain.setValueAtTime(0.0001,now);bg.gain.exponentialRampToValueAtTime(0.07,now+0.08);bg.gain.exponentialRampToValueAtTime(0.0001,now+0.5);
  bass.connect(bg);bg.connect(musicMaster);bass.start(now);bass.stop(now+0.52);
  if(musicStep%4===0){
    chords[Math.floor(musicStep/4)%4].forEach((f,i)=>{
      const pad=musicContext.createOscillator(), pg=musicContext.createGain();
      pad.type="sine";pad.frequency.value=f*(i===2?2:1);
      pg.gain.setValueAtTime(0.0001,now);pg.gain.exponentialRampToValueAtTime(0.018,now+0.12);pg.gain.exponentialRampToValueAtTime(0.0001,now+1.55);
      pad.connect(pg);pg.connect(musicMaster);pad.start(now);pad.stop(now+1.6);
    });
  }
  musicStep++;
}
$("musicToggle").onclick=async()=>{
  const Ctx=window.AudioContext||window.webkitAudioContext;
  if(!Ctx){$("musicToggle").textContent="Trình duyệt không hỗ trợ âm thanh";return;}
  if(!musicContext){
    musicContext=new Ctx();
    musicMaster=musicContext.createGain();
    musicMaster.gain.value=0;
    musicMaster.connect(musicContext.destination);
  }
  if(musicContext.state==="suspended")await musicContext.resume();
  const on=$("musicToggle").getAttribute("aria-pressed")!=="true";
  $("musicToggle").setAttribute("aria-pressed",String(on));
  if(on){
    musicMaster.gain.cancelScheduledValues(musicContext.currentTime);
    musicMaster.gain.setTargetAtTime(0.72,musicContext.currentTime,0.08);
    playMusicNote();
    if(musicTimer!==null)clearInterval(musicTimer);
    musicTimer=window.setInterval(playMusicNote,430);
    $("musicToggle").textContent="♫ Tắt nhạc";
  }else{
    if(musicTimer!==null){window.clearInterval(musicTimer);musicTimer=null;}
    musicMaster.gain.cancelScheduledValues(musicContext.currentTime);
    musicMaster.gain.setTargetAtTime(0,musicContext.currentTime,0.08);
    $("musicToggle").textContent="♫ Bật nhạc";
  }
};
