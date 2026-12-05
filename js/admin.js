(() => {
  const api = (window.NORTHSTORE_CONFIG?.API_BASE_URL || "").replace(/\/+$/, "");
  const token = localStorage.getItem("northstore_access_token");
  const $ = id => document.getElementById(id);
  const headers = () => ({Authorization:`Bearer ${token}`,"Content-Type":"application/json"});
  const state = {usersPage:1, licensesPage:1, usersTotal:0, licensesTotal:0};
  const notice = (message, bad=false) => {
    $("notice").textContent = message;
    $("notice").className = `notice show ${bad ? "bad" : "good"}`;
    window.clearTimeout(notice.timer);
    notice.timer = window.setTimeout(() => $("notice").className = "notice", 5000);
  };
  const date = value => value ? new Date(value).toLocaleDateString() : "—";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function request(path, options={}) {
    const response = await fetch(`${api}${path}`, { ...options, headers:{...headers(),...(options.headers||{})} });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  }
  function logout(){localStorage.removeItem("northstore_access_token");location.replace("index.html");}
  if (!token || !api) { logout(); return; }

  async function boot(){
    try {
      const me = await request("/api/auth/me");
      if (me.user?.role !== "admin") { location.replace("app.html"); return; }
      $("adminEmail").textContent = me.user.email;
      await loadOverview();
      await loadUsers();
      await loadLicenses();
    } catch(e) { notice(e.message, true); if (/session|sign in|invalid|administrator/i.test(e.message)) logout(); }
  }
  async function loadOverview(){
    const d = await request("/api/admin/overview"), s = d.stats || {};
    $("totalAccounts").textContent = s.total_accounts ?? 0;
    $("activeAccounts").textContent = s.active_accounts ?? 0;
    $("deactivatedAccounts").textContent = s.deactivated_accounts ?? 0;
    $("expiredAccounts").textContent = s.expired_accounts ?? 0;
    $("unusedLicenses").textContent = s.unused_licenses ?? 0;
    $("redeemedLicenses").textContent = s.redeemed_licenses ?? 0;
    $("revokedLicenses").textContent = s.revoked_licenses ?? 0;
  }
  async function loadUsers(){
    const q = new URLSearchParams({search:$("userSearch").value.trim(),status:$("userStatus").value,page:state.usersPage,limit:25});
    const d = await request(`/api/admin/users?${q}`);
    state.usersTotal = d.total || 0;
    $("usersCount").textContent = `${state.usersTotal} accounts`;
    $("usersPage").textContent = state.usersPage;
    $("usersRows").innerHTML = d.users?.length ? d.users.map(u => `<tr>
      <td><b>${esc(u.email)}</b><small>#${esc(u.id)}</small></td><td>${esc(u.role)}</td>
      <td><span class="status ${u.status}">${esc(u.status)}</span></td><td>${date(u.created_at)}</td><td>${date(u.expires_at)}</td>
      <td class="actions"><button class="small-btn" data-action="toggle" data-id="${esc(u.id)}" data-status="${u.status}">${u.status==="active"?"Deactivate":"Activate"}</button><button class="small-btn" data-action="reset" data-id="${esc(u.id)}">Reset password</button></td></tr>`).join("") : '<tr><td colspan="6" class="empty">No accounts found.</td></tr>';
    $("usersPrev").disabled = state.usersPage <= 1;
    $("usersNext").disabled = state.usersPage * 25 >= state.usersTotal;
  }
  async function loadLicenses(){
    const q = new URLSearchParams({search:$("licenseSearch").value.trim(),status:$("licenseStatus").value,page:state.licensesPage,limit:25});
    const d = await request(`/api/admin/licenses?${q}`);
    state.licensesTotal = d.total || 0;
    $("licensesCount").textContent = `${state.licensesTotal} licenses`;
    $("licensesPage").textContent = state.licensesPage;
    $("licensesRows").innerHTML = d.licenses?.length ? d.licenses.map(l => `<tr>
      <td>#${esc(l.id)}</td><td><span class="status ${esc(l.status)}">${esc(l.status)}</span></td>
      <td>${l.duration_unit==="lifetime"?"Lifetime":`${esc(l.duration_value)} ${esc(l.duration_unit)}`}</td>
      <td>${esc(l.order_reference || "—")}</td><td>${date(l.redeemed_at)}</td><td>${date(l.expires_at)}</td>
      <td>${l.status==="unused"?`<button class="small-btn danger" data-action="revoke" data-id="${esc(l.id)}">Revoke</button>`:"—"}</td></tr>`).join("") : '<tr><td colspan="7" class="empty">No licenses found.</td></tr>';
    $("licensesPrev").disabled = state.licensesPage <= 1;
    $("licensesNext").disabled = state.licensesPage * 25 >= state.licensesTotal;
  }
  function showView(name){
    document.querySelectorAll(".view").forEach(v=>v.classList.toggle("hidden",v.id!==`view-${name}`));
    document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
    $("pageTitle").textContent = name[0].toUpperCase()+name.slice(1);
  }
  document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
  document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.goto)));
  $("logout").addEventListener("click",logout);
  $("refresh").addEventListener("click",async()=>{try{await Promise.all([loadOverview(),loadUsers(),loadLicenses()]);notice("Data refreshed.");}catch(e){notice(e.message,true);}});
  $("searchUsers").addEventListener("click",()=>{state.usersPage=1;loadUsers().catch(e=>notice(e.message,true));});
  $("searchLicenses").addEventListener("click",()=>{state.licensesPage=1;loadLicenses().catch(e=>notice(e.message,true));});
  $("usersPrev").addEventListener("click",()=>{state.usersPage--;loadUsers().catch(e=>notice(e.message,true));});
  $("usersNext").addEventListener("click",()=>{state.usersPage++;loadUsers().catch(e=>notice(e.message,true));});
  $("licensesPrev").addEventListener("click",()=>{state.licensesPage--;loadLicenses().catch(e=>notice(e.message,true));});
  $("licensesNext").addEventListener("click",()=>{state.licensesPage++;loadLicenses().catch(e=>notice(e.message,true));});

  $("usersRows").addEventListener("click",async e=>{
    const b=e.target.closest("button[data-action]"); if(!b)return;
    const id=b.dataset.id;
    try {
      if(b.dataset.action==="toggle"){
        const status=b.dataset.status==="active"?"deactivated":"active";
        if(!confirm(`${status==="deactivated"?"Deactivate":"Activate"} account #${id}?`))return;
        await request(`/api/admin/users/${id}`,{method:"PATCH",body:JSON.stringify({status})});
        notice(`Account ${status}.`); await Promise.all([loadUsers(),loadOverview()]);
      } else if(b.dataset.action==="reset"){
        const password=prompt("Enter a new password (minimum 12 characters). It will not be shown again:");
        if(password===null)return;
        if(password.length<12){notice("Password must be at least 12 characters.",true);return;}
        await request(`/api/admin/users/${id}/reset-password`,{method:"POST",body:JSON.stringify({password})});
        notice("Password reset successfully.");
      }
    }catch(err){notice(err.message,true);}
  });
  $("licensesRows").addEventListener("click",async e=>{
    const b=e.target.closest('button[data-action="revoke"]');if(!b)return;
    if(!confirm(`Revoke unused license #${b.dataset.id}?`))return;
    try{await request(`/api/admin/licenses/${b.dataset.id}/revoke`,{method:"PATCH"});notice("License revoked.");await Promise.all([loadLicenses(),loadOverview()]);}
    catch(err){notice(err.message,true);}
  });
  $("durationUnit").addEventListener("change",()=>{
    const life=$("durationUnit").value==="lifetime";
    $("durationValueWrap").classList.toggle("hidden",life);
    $("durationValue").required=!life;
  });
  $("licenseForm").addEventListener("submit",async e=>{
    e.preventDefault();const button=$("generateButton");button.disabled=true;button.textContent="Generating…";
    try{
      const payload={quantity:Number($("quantity").value),durationUnit:$("durationUnit").value,durationValue:Number($("durationValue").value)};
      const d=await request("/api/admin/licenses/bulk",{method:"POST",body:JSON.stringify(payload)});
      $("generatedTitle").textContent=`${d.generated} license keys generated`;
      $("generatedKeys").value=(d.licenses||[]).join("\n");
      $("generatedBox").classList.remove("hidden");
      notice(`Generated ${d.generated} license keys. Save them now.`);
      await Promise.all([loadOverview(),loadLicenses()]);
    }catch(err){notice(err.message,true);}
    finally{button.disabled=false;button.innerHTML='Generate keys <span>→</span>';}
  });
  $("copyKeys").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("generatedKeys").value);notice("Keys copied.");}catch{notice("Copy failed. Select and copy the keys manually.",true);}});
  $("downloadKeys").addEventListener("click",()=>{
    const blob=new Blob([$("generatedKeys").value+"\n"],{type:"text/plain"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="paypalinator-license-keys.txt";a.click();URL.revokeObjectURL(url);
  });
  boot();
})();
