/* Halaman Masuk */
(function () {
  if (MI.auth.isLoggedIn()) { window.location.replace("home.html"); return; }

  var form = document.getElementById("loginForm");
  var email = document.getElementById("loginEmail");
  var pass = document.getElementById("loginPass");
  var remember = document.getElementById("rememberMe");

  var saved = MI.store.get("rememberEmail", "");
  if (saved) { email.value = saved; remember.checked = true; }

  function setErr(fieldId, errId, msg) {
    document.getElementById(fieldId).classList.toggle("is-invalid", !!msg);
    document.getElementById(errId).textContent = msg || "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    setErr("fEmail", "eEmail", "");
    setErr("fPass", "ePass", "");

    if (!email.value.trim()) { setErr("fEmail", "eEmail", "Email wajib diisi"); ok = false; }
    else if (!MI.util.isEmail(email.value.trim())) { setErr("fEmail", "eEmail", "Format email tidak valid"); ok = false; }
    if (!pass.value) { setErr("fPass", "ePass", "Kata sandi wajib diisi"); ok = false; }
    if (!ok) return;

    var user = MI.auth.login(email.value, pass.value);
    if (!user) {
      setErr("fPass", "ePass", "Email atau kata sandi salah");
      MI.ui.toast("Email atau kata sandi salah", "error");
      return;
    }
    if (remember.checked) MI.store.set("rememberEmail", email.value.trim());
    else MI.store.remove("rememberEmail");

    MI.ui.toast("Berhasil masuk. Selamat datang, " + user.name.split(" ")[0] + "!", "success");
    var next = MI.util.param("next");
    var safe = next && /^[a-z\-]+\.html(\?.*)?$/i.test(next) ? next : "home.html";
    setTimeout(function () { window.location.href = safe; }, 600);
  });

  MI.ui.bindPasswordToggles();
  MI.ui.icons();
})();
