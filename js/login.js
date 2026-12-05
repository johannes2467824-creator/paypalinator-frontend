(() => {
  const api = (window.NORTHSTORE_CONFIG?.API_BASE_URL || "").replace(/\/+$/, "");
  const $ = id => document.getElementById(id);
  const loginTab = $("loginTab"), registerTab = $("registerTab");
  const loginForm = $("loginForm"), registerForm = $("registerForm"), message = $("message");

  if (localStorage.getItem("northstore_access_token")) {
    fetch(`${api}/api/auth/me`, {headers:{Authorization:`Bearer ${localStorage.getItem("northstore_access_token")}`}})
      .then(async r => {
        if (!r.ok) throw new Error("Session expired");
        const data = await r.json();
        location.replace(data.user?.role === "admin" ? "admin.html" : "app.html");
      })
      .catch(() => localStorage.removeItem("northstore_access_token"));
  }

  function show(mode) {
    const isLogin = mode === "login";
    loginForm.classList.toggle("hidden", !isLogin);
    registerForm.classList.toggle("hidden", isLogin);
    loginTab.classList.toggle("active", isLogin);
    registerTab.classList.toggle("active", !isLogin);
    message.textContent = ""; message.className = "message";
  }
  loginTab.addEventListener("click", () => show("login"));
  registerTab.addEventListener("click", () => show("register"));

  async function submit(form, endpoint) {
    message.textContent = ""; message.className = "message";
    const button = form.querySelector("button[type=submit]");
    button.disabled = true; button.textContent = "Please wait…";
    try {
      if (!api) throw new Error("Backend URL is not configured.");
      const body = Object.fromEntries(new FormData(form).entries());
      const response = await fetch(`${api}${endpoint}`, {
        method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Request failed. Please try again.");
      localStorage.setItem("northstore_access_token", result.token);
      location.replace(endpoint.endsWith("/login") && result.user?.role === "admin" ? "admin.html" : "app.html");
    } catch (error) {
      message.textContent = error.message || "Could not connect to the server.";
    } finally {
      button.disabled = false;
      button.innerHTML = endpoint.endsWith("register") ? 'Activate license & create account <span>→</span>' : 'Sign in <span>→</span>';
    }
  }
  loginForm.addEventListener("submit", e => {e.preventDefault();submit(loginForm,"/api/auth/login")});
  registerForm.addEventListener("submit", e => {e.preventDefault();submit(registerForm,"/api/auth/register")});
})();
