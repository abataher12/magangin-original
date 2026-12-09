/* Halaman Daftar */
(function () {
  if (MI.auth.isLoggedIn()) { window.location.replace("home.html"); return; }

  var form = document.getElementById("registerForm");
  var f = {
    name: document.getElementById("regName"),
    email: document.getElementById("regEmail"),
    pass: document.getElementById("regPass"),
    pass2: document.getElementById("regPass2")
  };

  function setErr(input, errId, msg) {
    input.closest(".mi-field").classList.toggle("is-invalid", !!msg);
    document.getElementById(errId).textContent = msg || "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    setErr(f.name, "eName", ""); setErr(f.email, "eEmail", ""); setErr(f.pass, "ePass", ""); setErr(f.pass2, "ePass2", "");

    if (f.name.value.trim().length < 3) { setErr(f.name, "eName", "Nama lengkap minimal 3 karakter"); ok = false; }
    if (!MI.util.isEmail(f.email.value.trim())) { setErr(f.email, "eEmail", "Masukkan alamat email yang valid"); ok = false; }
    if (f.pass.value.length < 8) { setErr(f.pass, "ePass", "Kata sandi minimal 8 karakter"); ok = false; }
    if (f.pass2.value !== f.pass.value || !f.pass2.value) { setErr(f.pass2, "ePass2", "Konfirmasi kata sandi tidak sama"); ok = false; }
    if (!ok) return;

    var res = MI.auth.register(f.name.value, f.email.value, f.pass.value);
    if (res.error) { setErr(f.email, "eEmail", res.error); return; }

    MI.ui.toast("Akun berhasil dibuat. Selamat datang di MagangIn!", "success");
    setTimeout(function () { window.location.href = "home.html"; }, 700);
  });

  document.getElementById("btnFacebook").addEventListener("click", function () {
    MI.ui.toast("Daftar dengan Facebook belum tersedia pada versi simulasi.", "info");
  });

  MI.ui.bindPasswordToggles();
  MI.ui.icons();
})();
