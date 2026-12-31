// DUY BẢO — Supabase configured
const SUPABASE_URL = "https://wlxdbgymioovrykokxkd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_vB2endh9PlO3M27-3TMj6w_j19YO7w6";
const ADMIN_EMAIL = "gayl71246@gmail.com";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const db = configured && window.supabase?.createClient ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage } }) : null;

let scripts = [];
let currentUser = null;
let executors = [];
let proposals = [];
let editingScriptId = null;
let editingExecutorId = null;

const $=id=>document.getElementById(id);
function syncMusicVisibility(){const anyOpen=!!document.querySelector("dialog[open]");$("musicToggle").hidden=anyOpen;if(anyOpen&&$("musicPanel")){$("musicPanel").hidden=true;$("musicToggle").setAttribute("aria-expanded","false");$("musicToggle").textContent="♫ Tìm nhạc";}}
function setAdminView(view){
  const overview=view==="overview";
  $("adminOverview").hidden=!overview;
  $("adminContentGrid").hidden=overview;
  $("adminScripts").hidden=view!=="scripts";
  $("adminExecutors").hidden=view!=="executors";
  $("adminProposals").hidden=view!=="proposals";
  $("adminSectionTitle").textContent=({overview:"Tổng quan thư viện",scripts:"Quản lý Script",executors:"Quản lý Executors",proposals:"Đề xuất cộng đồng"})[view]||"Quản trị";
  $("showAddScript").hidden=view!=="scripts";
  $("showAddScript").style.display=view==="scripts"?"inline-flex":"none";
  $("showAddExecutor").hidden=view!=="executors";
  $("showAddExecutor").style.display=view==="executors"?"inline-flex":"none";
  document.querySelectorAll(".admin-nav").forEach(x=>x.classList.toggle("active",x.dataset.view===view));
  $("adminMain").scrollTop=0;
}
function showSaveError(kind,error){
  const msg=error?.message||"Không rõ nguyên nhân";
  const hint=error?.code==="42501"||/permission|row.level|policy/i.test(msg)
    ?" Quyền ghi bị Supabase RLS từ chối. Hãy chạy lại supabase.sql trong đúng project và đăng nhập đúng email Admin."
    :"";
  alert("Không thể lưu "+kind+": "+msg+hint);
}
function safeHttpUrl(value){try{const url=new URL(String(value||""));return url.protocol==="https:"?url.href:"";}catch{return "";}}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

async function load(){
  if(db){
    const [s,e]=await Promise.all([
      db.from("scripts").select("*").eq("is_free",true).order("created_at",{ascending:false}),
      db.from("executors").select("*").order("name")
    ]);
    if(s.error){console.error('Không tải được scripts:',s.error);scripts=[];}else scripts=s.data||[];
    if(e.error){console.error('Không tải được executors:',e.error);executors=[];}else executors=e.data||[];
    const status=$('dataStatus');
    if(status){const errors=[s.error,e.error].filter(Boolean);status.hidden=!errors.length;status.textContent=errors.length?'Không thể tải dữ liệu từ máy chủ. Kiểm tra kết nối hoặc cấu hình Supabase rồi tải lại trang.':'';}

    if(isAdmin()){
      const p = await db.from("proposals").select("*").order("created_at",{ascending:false});
      if(p.error){console.error('Không tải được proposals:',p.error);proposals=[];}else proposals=p.data||[];
    }
  }else{scripts=[];executors=[];}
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
    $(id).innerHTML=executors.filter(e=>e.platform===p).map(e=>`<div class="executor"><span>${esc(e.name)} ${e.version?`<small>${esc(e.version)}</small>`:""}</span>${safeHttpUrl(e.url)?`<a href="${esc(safeHttpUrl(e.url))}" target="_blank" rel="noopener noreferrer">Trang tải ↗</a>`:"<span class='muted'>Chưa có link hợp lệ</span>"}</div>`).join("")||"<p class='muted'>Chưa có dữ liệu.</p>";

  $("adminScriptList").innerHTML=scripts.map(s=>`<tr><td>${esc(s.name)}<br><small>${esc(s.game||"Roblox")}</small></td><td>${esc(s.platform==="both"?"PC & Mobile":s.platform.toUpperCase())}</td><td><span class="tag">MIỄN PHÍ</span></td><td><button data-edit-script="${esc(s.id)}">Sửa</button> <button data-delete-script="${esc(s.id)}">Xóa</button></td></tr>`).join("");
  $("adminExecutorList").innerHTML=executors.map(e=>`<tr><td>${esc(e.name)}</td><td>${esc(e.platform.toUpperCase())}</td><td>${e.url?`<a href="${esc(e.url)}" target="_blank" rel="noopener">Mở link ↗</a>`:"—"}</td><td><button type="button" data-edit-executor="${esc(e.id)}">Sửa</button> <button type="button" data-delete-executor="${esc(e.id)}">Xóa</button></td></tr>`).join("");

  $("statScripts").textContent=scripts.length;
  $("statFree").textContent=scripts.filter(s=>s.is_free!==false&&s.free!==false).length;
  $("statExecutors").textContent=executors.length;
  $("statProposals").textContent=isAdmin()?proposals.length:"—";

  if(isAdmin()){
    $("adminProposals").innerHTML = proposals.length
      ? proposals.map(p=>`<div class="admin-item"><div><b>${esc(p.name)}</b> (${esc(p.game||"Roblox")} · ${esc((p.platform||"").toUpperCase())})<br><small>${esc(p.note||"Không có ghi chú")}</small></div>${safeHttpUrl(p.source_url)?`<a href="${esc(safeHttpUrl(p.source_url))}" target="_blank" rel="noopener noreferrer">Nguồn ↗</a>`:""}</div>`).join("")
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
  if(edit){const s=scripts.find(x=>String(x.id)===edit.dataset.editScript);if(s){editingScriptId=s.id; $("sName").value=s.name||""; $("sGame").value=s.game||""; $("sPlatform").value=s.platform||"pc"; $("sVersion").value=s.version||""; $("sSource").value=s.source_url||s.source||""; $("sCode").value=s.code||""; $("saveScript").textContent="Cập nhật Script"; setAdminView("scripts"); $("sName").focus();}}
  const ds=ev.target.closest("[data-delete-script]");
  if(ds&&db){if(confirm("Xóa script này?")){const {error}=await db.from("scripts").delete().eq("id",ds.dataset.deleteScript);if(error)alert(error.message);else await load();}}
  const ee=ev.target.closest("[data-edit-executor]");
  if(ee){const e=executors.find(x=>String(x.id)===ee.dataset.editExecutor);if(e){editingExecutorId=e.id;$("eName").value=e.name||"";$("ePlatform").value=e.platform||"mobile";$("eVersion").value=e.version||"";$("eUrl").value=e.url||"";$("saveExecutor").textContent="Cập nhật Executor";setAdminView("executors");$("eName").focus();}}
  const de=ev.target.closest("[data-delete-executor]");
  if(de&&db){if(confirm("Xóa executor này?")){const {error}=await db.from("executors").delete().eq("id",de.dataset.deleteExecutor);if(error)alert(error.message);else await load();}}
  const close=ev.target.closest("[data-close]");if(close){const dialog=$(close.dataset.close);if(dialog?.open)dialog.close();window.requestAnimationFrame(syncMusicVisibility);}
  const tab=ev.target.closest("[data-admin-tab]");if(tab)setAdminView(tab.dataset.adminTab);
  const view=ev.target.closest("[data-view]");if(view)setAdminView(view.dataset.view);
  const overviewGo=ev.target.closest("[data-overview-go]");if(overviewGo)setAdminView(overviewGo.dataset.overviewGo);
  if(ev.target.closest("#showAddScript")||ev.target.closest("#quickAddScript")){editingScriptId=null;["sName","sGame","sVersion","sCode","sSource"].forEach(x=>$(x).value="");$("saveScript").textContent="Lưu vào thư viện";setAdminView("scripts");$("sName").focus();}
  if(ev.target.closest("#showAddExecutor")){editingExecutorId=null;["eName","eVersion","eUrl"].forEach(x=>$(x).value="");$("ePlatform").value="mobile";$("saveExecutor").textContent="Lưu Executor";setAdminView("executors");$("eName").focus();}
  if(ev.target.closest("#quickExecutors"))setAdminView("executors");
});

// Keep a dedicated mobile close control permanently reachable in the Admin header.
$("adminCloseMobile")?.addEventListener("click",ev=>{
  ev.preventDefault();
  const dialog=$("adminDialog");
  if(dialog.open) dialog.close();
  $("adminArea").hidden=true;
  $("loginArea").hidden=false;
  syncMusicVisibility();
});

// Native dialog close controls: direct handlers also work reliably on mobile browsers.
document.querySelectorAll("[data-close]").forEach(button=>{
  button.addEventListener("click",ev=>{
    ev.preventDefault();ev.stopPropagation();
    const dialog=$(button.dataset.close);
    if(dialog?.open)dialog.close();
    syncMusicVisibility();
  });
});
$("adminDialog").querySelectorAll('button[data-close="adminDialog"]').forEach(button=>button.addEventListener("click",ev=>{ev.preventDefault();ev.stopImmediatePropagation();$("adminDialog").close();syncMusicVisibility();}));
["adminDialog","accountDialog","submitDialog","scriptCodeDialog"].forEach(id=>{
  const dialog=$(id);
  dialog.addEventListener("close",syncMusicVisibility);
  dialog.addEventListener("click",ev=>{
    if(ev.target===dialog){dialog.close();syncMusicVisibility();}
  });
});

document.querySelectorAll(".platform").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".platform").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");render();}));
$("search").addEventListener("input",render);
$("searchBtn").onclick=render;

$("accountOpen").onclick=()=>{$("accountDialog").showModal();updateAccountUI();syncMusicVisibility();};
$("adminOpen").onclick=()=>{if(isAdmin()){$("loginArea").hidden=true;$("adminArea").hidden=false;$("adminDialog").classList.remove("admin-auth");setAdminView("overview");}else{$("loginArea").hidden=false;$("adminArea").hidden=true;$("adminDialog").classList.add("admin-auth");$("loginMsg").textContent=currentUser?"Tài khoản này không có quyền Admin.":"Nhập email và mật khẩu quản trị để tiếp tục.";}if(!$("adminDialog").open)$("adminDialog").showModal();syncMusicVisibility();if(isAdmin())load();};
$("submitOpen").onclick=()=>{$("submitDialog").showModal();syncMusicVisibility();};

$("signupBtn").onclick=async()=>{if(!db){$("accountMsg").textContent="Website chưa được kết nối Supabase.";return;}const email=$("accountEmail").value.trim(),password=$("accountPassword").value;if(!email||password.length<6){$("accountMsg").textContent="Nhập email hợp lệ và mật khẩu ít nhất 6 ký tự.";return;}const {data,error}=await db.auth.signUp({email,password});$("accountMsg").textContent=error?error.message:(data.session?"Tạo tài khoản thành công và đã đăng nhập.":"Đã gửi email xác nhận. Hãy mở hộp thư để xác nhận tài khoản.");};
$("accountLoginBtn").onclick=async()=>{const button=$("accountLoginBtn");if(!db){$("accountMsg").textContent="Website chưa được kết nối Supabase.";return;}const email=$("accountEmail").value.trim(),password=$("accountPassword").value;if(!email||!password){$("accountMsg").textContent="Vui lòng nhập email và mật khẩu.";return;}button.disabled=true;button.textContent="Đang đăng nhập…";try{const {data,error}=await db.auth.signInWithPassword({email,password});if(error)throw error;currentUser=data.user;updateAccountUI();$("accountDialog").close();if(isAdmin()){$("loginArea").hidden=true;$("adminArea").hidden=false;$("adminDialog").classList.remove("admin-auth");$("adminDialog").showModal();await load();}else{$("accountMsg").textContent="Đăng nhập thành công.";}}catch(error){$("accountMsg").textContent=error?.message||"Đăng nhập thất bại.";}finally{button.disabled=false;button.textContent="Đăng nhập";}};
$("accountLogoutBtn").onclick=async()=>{if(db)await db.auth.signOut();currentUser=null;updateAccountUI();$("accountMsg").textContent="Bạn đã đăng xuất.";};

$("loginBtn").onclick=async()=>{const button=$("loginBtn");if(!db){$("loginMsg").textContent="Không kết nối được Supabase. Hãy tải lại trang hoặc kiểm tra cấu hình.";return;}const email=$("adminEmail").value.trim(),password=$("adminPassword").value;if(!email||!password){$("loginMsg").textContent="Vui lòng nhập email và mật khẩu.";return;}button.disabled=true;button.textContent="Đang đăng nhập…";$("loginMsg").textContent="";try{const {data,error}=await db.auth.signInWithPassword({email,password});if(error)throw error;currentUser=data.user;updateAccountUI();if(!isAdmin()){await db.auth.signOut();currentUser=null;updateAccountUI();throw new Error("Tài khoản này không có quyền Admin.");}$("loginArea").hidden=true;$("adminArea").hidden=false;$("adminDialog").classList.remove("admin-auth");setAdminView("overview");await load();$("loginMsg").textContent="";}catch(error){$("loginMsg").textContent=error?.message||"Đăng nhập thất bại.";}finally{button.disabled=false;button.textContent="Đăng nhập Admin";}};
$("logoutBtn").onclick=async()=>{await db?.auth.signOut();currentUser=null;updateAccountUI();$("adminDialog").close();$("loginArea").hidden=false;$("adminArea").hidden=true;$("adminDialog").classList.add("admin-auth");syncMusicVisibility();};

$("saveScript").onclick=async()=>{if(!db)return alert("Cần cấu hình Supabase trước.");const row={name:$("sName").value.trim(),game:$("sGame").value.trim(),platform:$("sPlatform").value,version:$("sVersion").value.trim(),code:$("sCode").value,source_url:$("sSource").value.trim(),is_free:true};if(!row.name||!row.code)return alert("Nhập tên và mã script.");const button=$("saveScript");button.disabled=true;button.textContent="Đang lưu…";try{const query=editingScriptId?db.from("scripts").update(row).eq("id",editingScriptId):db.from("scripts").insert(row);const {error}=await query;if(error)showSaveError("script",error);else{editingScriptId=null;["sName","sGame","sVersion","sCode","sSource"].forEach(x=>$(x).value="");button.textContent="Lưu vào thư viện";await load();setAdminView("scripts");}}finally{button.disabled=false;button.textContent=editingScriptId?"Cập nhật Script":"Lưu vào thư viện";}};
$("saveExecutor").onclick=async()=>{if(!db)return alert("Cần cấu hình Supabase trước.");const row={name:$("eName").value.trim(),platform:$("ePlatform").value,version:$("eVersion").value.trim(),url:$("eUrl").value.trim()};if(!row.name||!safeHttpUrl(row.url))return alert("Nhập tên và link HTTPS hợp lệ.");const button=$("saveExecutor");button.disabled=true;button.textContent="Đang lưu…";try{const query=editingExecutorId?db.from("executors").update(row).eq("id",editingExecutorId):db.from("executors").insert(row);const {error}=await query;if(error)showSaveError("Executor",error);else{editingExecutorId=null;["eName","eVersion","eUrl"].forEach(x=>$(x).value="");await load();setAdminView("executors");}}finally{button.disabled=false;button.textContent=editingExecutorId?"Cập nhật Executor":"Lưu Executor";}};
$("sendProposal").onclick=async()=>{if(!db)return alert("Chưa cấu hình hệ thống gửi đề xuất.");const row={name:$("pName").value.trim(),game:$("pGame").value.trim(),platform:$("pPlatform").value,source_url:$("pSource").value.trim(),note:$("pNote").value.trim()};if(!row.name)return alert("Nhập tên script.");const {error}=await db.from("proposals").insert(row);$("proposalMsg").textContent=error?error.message:"Đã gửi đề xuất. Admin sẽ kiểm tra trước khi đăng.";if(!error){["pName","pGame","pSource","pNote"].forEach(x=>$(x).value="");}};

if(db){
  db.auth.getSession().then(({data})=>{
    currentUser=data.session?.user||null;
    updateAccountUI();
    if(isAdmin()) load();
    if(!currentUser && !$("accountDialog").open){$("accountDialog").showModal();syncMusicVisibility();}
  });
  db.auth.onAuthStateChange((_event,session)=>{currentUser=session?.user||null;updateAccountUI();if(isAdmin()){$("loginArea").hidden=true;$("adminArea").hidden=false;$("adminDialog").classList.remove("admin-auth");}else{$("adminArea").hidden=true;}});
}else{
  $("accountMsg").textContent="Website chưa kết nối Supabase. Tài khoản sẽ hoạt động sau khi cấu hình backend.";
  $("accountDialog").showModal();
  syncMusicVisibility();
}
load();

// In-page music search: iTunes previews play inside the website (usually ~30 seconds).
$("musicToggle").onclick=()=>{
  const panel=$("musicPanel");
  panel.hidden=!panel.hidden;
  $("musicToggle").setAttribute("aria-expanded",String(!panel.hidden));
  $("musicToggle").textContent=panel.hidden?"♫ Tìm nhạc":"♫ Đóng tìm nhạc";
  if(!panel.hidden)$("musicSearch").focus();
};
$("musicSearchClose").onclick=()=>{$("musicPanel").hidden=true;$("musicToggle").setAttribute("aria-expanded","false");$("musicToggle").textContent="♫ Tìm nhạc";};
async function searchMusic(){
  const q=$("musicSearch").value.trim();
  if(!q){$("musicSearch").focus();return;}
  const results=$("musicResults");
  results.textContent="Đang tìm bài hát…";
  try{
    const response=await fetch("https://itunes.apple.com/search?term="+encodeURIComponent(q)+"&entity=song&limit=12");
    if(!response.ok)throw new Error("Không kết nối được kho nhạc.");
    const data=await response.json();
    const tracks=(data.results||[]).filter(x=>x.previewUrl);
    if(!tracks.length){results.textContent="Không tìm thấy bản nghe thử. Thử tên bài hát hoặc ca sĩ khác.";return;}
    results.innerHTML=tracks.map((t,i)=>`<button class="music-result" type="button" data-music-index="${i}"><img src="${esc(t.artworkUrl60||"")}" alt=""><span><b>${esc(t.trackName||"Không rõ tên")}</b><small>${esc(t.artistName||"Không rõ nghệ sĩ")}</small></span><em>▶ Nghe</em></button>`).join("");
    results._tracks=tracks;
  }catch(error){results.textContent="Lỗi tìm nhạc: "+(error.message||"Vui lòng thử lại.");}
}
$("musicSearchBtn").onclick=searchMusic;
$("musicSearch").addEventListener("keydown",ev=>{if(ev.key==="Enter")searchMusic();});
$("musicResults").addEventListener("click",ev=>{
  const item=ev.target.closest("[data-music-index]");
  if(!item)return;
  const track=$("musicResults")._tracks?.[Number(item.dataset.musicIndex)];
  if(!track)return;
  $("musicArtwork").src=track.artworkUrl100||track.artworkUrl60||"";
  $("musicTrackTitle").textContent=track.trackName||"Không rõ tên";
  $("musicTrackArtist").textContent=track.artistName||"";
  $("musicAudio").src=track.previewUrl;
  $("musicNowPlaying").hidden=false;
  $("musicAudio").play().catch(()=>{$("musicTrackArtist").textContent+=" · Nhấn Play để nghe";});
});
