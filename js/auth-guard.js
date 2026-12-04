(() => {
  document.documentElement.classList.add("auth-checking");
  const token = localStorage.getItem("northstore_access_token");
  const api = (window.NORTHSTORE_CONFIG?.API_BASE_URL || "").replace(/\/+$/, "");

  const redirectToLogin = () => {
    localStorage.removeItem("northstore_access_token");
    location.replace("index.html");
  };

  if (!token || !api) {
    redirectToLogin();
    return;
  }

  fetch(`${api}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  })
    .then(response => {
      if (!response.ok) throw new Error("Session expired");
      return response.json();
    })
    .then(data => {
      window.NORTHSTORE_USER = data.user;
      document.documentElement.classList.remove("auth-checking");
      // The old settings menu contains a Log Out row. Turn it into a real logout.
      document.addEventListener("click", event => {
        const logout = event.target.closest('[data-setting-action="info:Log Out"]');
        if (!logout) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        localStorage.removeItem("northstore_access_token");
        location.replace("index.html");
      }, true);
    })
    .catch(redirectToLogin);
})();
