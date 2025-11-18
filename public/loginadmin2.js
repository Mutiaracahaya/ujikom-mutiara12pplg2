const API_BASE = "http://127.0.0.1:8000";
const API_LOGIN_URL = `${API_BASE}/api/admin/login`;

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  try {
    const response = await fetch(API_LOGIN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok && data.access_token) {
      localStorage.setItem("adminToken", data.access_token);
      localStorage.setItem("adminData", JSON.stringify(data.admin || {}));
      window.location.href = "admin.html"; // redirect ke dashboard
    } else {
      loginError.textContent = data.message || "Email atau password salah!";
    }
  } catch (err) {
    loginError.textContent = "Gagal menghubungi server!";
  }
});
