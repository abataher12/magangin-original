/* Profil */
(function () {
  if (!MI.auth.require()) return;
  MI.ui.init();
  var $ = function (id) { return document.getElementById(id); };
  var user = MI.auth.current();

  function fill() {
    user = MI.auth.current();
    $("pName").textContent = user.name;
    $("pEmail").textContent = MI.util.maskEmail(user.email);
    $("fName").value = user.name; $("fEmail").value = user.email; $("fPhone").value = user.phone || "";
    $("fSem").value = user.semester || ""; $("fUni").value = user.university || ""; $("fMajor").value = user.major || "";
    setTwofa(!!user.twofa);
    $("pPhoto").src = user.photo || "../assets/img/avatar-user.png";
    var sc = MI.profileScore(user);
    $("pPct").textContent = sc.pct + "%"; $("pBar").style.width = sc.pct + "%";
    $("pMissing").textContent = sc.missing.length ? "Lengkapi: " + sc.missing.join(", ") : "Profil lengkap — bagus!";
    renderCv();
  }

  function renderCv() {
    var cv = user.cv;
    $("cvBox").innerHTML = cv && cv.name ? '<i data-lucide="file-check-2"></i><div><b>' + MI.util.escape(cv.name) + "</b><small>" + (cv.data ? "Tersimpan dan bisa diunduh" : "Nama file tersimpan (file terlalu besar untuk disimpan di browser)") + "</small></div>" +
      (cv.data ? '<a class="cv-dl" href="' + cv.data + '" download="' + MI.util.escape(cv.name) + '">Unduh</a>' : "") + '<button type="button" class="cv-rm" id="cvRm">Hapus</button>' : '<p class="p-note" style="margin:0">Belum ada CV tersimpan.</p>';
    MI.ui.icons($("cvBox"));
    var rm = $("cvRm"); if (rm) rm.addEventListener("click", function () { MI.auth.update({ cv: null }); fill(); MI.ui.toast("CV dihapus dari profil.", "info"); });
  }

  function setTwofa(on) {
    $("twofa").setAttribute("aria-checked", on ? "true" : "false");
    $("twofaState").textContent = on ? "Aktif — akun kamu lebih aman" : "Nonaktif";
  }

  /* Tab */
  var tabs = { data: "tab-data", schedule: "tab-schedule", docs: "tab-docs", security: "tab-security", history: "tab-history" };
  function show(name) {
    Object.keys(tabs).forEach(function (k) { $(tabs[k]).classList.toggle("d-none", k !== name); });
    document.querySelectorAll("#pMenu button[data-tab]").forEach(function (b) { b.classList.toggle("is-active", b.dataset.tab === name); });
  }
  $("pMenu").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.tab === "logout") {
      MI.auth.logout(); MI.ui.toast("Kamu telah keluar.", "info");
      setTimeout(function () { window.location.href = "login.html"; }, 500);
      return;
    }
    show(b.dataset.tab); history.replaceState(null, "", "#" + b.dataset.tab);
  });
  var hash = location.hash.replace("#", "");
  if (tabs[hash]) show(hash);

  /* Simpan data diri */
  $("tab-data").addEventListener("submit", function (e) {
    e.preventDefault();
    $("eProf").textContent = "";
    if ($("fName").value.trim().length < 3 || !MI.util.isEmail($("fEmail").value.trim())) {
      $("eProf").textContent = "Isi nama (min. 3 karakter) dan email yang valid."; return;
    }
    var email = $("fEmail").value.trim().toLowerCase();
    var dup = MI.auth.users().some(function (u) { return u.id !== user.id && u.email.toLowerCase() === email; });
    if (dup) { $("eProf").textContent = "Email sudah dipakai akun lain."; return; }
    MI.auth.update({ name: $("fName").value.trim(), email: email, phone: $("fPhone").value.trim(), semester: $("fSem").value, university: $("fUni").value.trim(), major: $("fMajor").value.trim() });
    fill(); MI.ui.toast("Perubahan berhasil disimpan.", "success");
  });

  /* Ganti password */
  $("passForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("ePass"); err.textContent = "";
    var oldP = $("oldPass").value, n1 = $("newPass").value, n2 = $("newPass2").value;
    if (user.password && oldP !== user.password) { err.textContent = "Password lama salah."; return; }
    if (n1.length < 8) { err.textContent = "Password baru minimal 8 karakter."; return; }
    if (n1 !== n2) { err.textContent = "Konfirmasi password tidak sama."; return; }
    MI.auth.update({ password: n1 });
    $("passForm").reset(); MI.ui.toast("Password berhasil diperbarui.", "success");
  });

  /* 2FA */
  $("twofa").addEventListener("click", function () {
    var on = $("twofa").getAttribute("aria-checked") !== "true";
    MI.auth.update({ twofa: on }); setTwofa(on);
    MI.ui.toast(on ? "Verifikasi 2 langkah diaktifkan." : "Verifikasi 2 langkah dinonaktifkan.", "success");
  });

  /* Foto profil */
  $("photoInput").addEventListener("change", function () {
    var f = this.files[0]; this.value = "";
    if (!f) return;
    if (!/^image\//.test(f.type)) { MI.ui.toast("File harus berupa gambar.", "error"); return; }
    MI.files.photo(f, function (d) {
      if (!d) { MI.ui.toast("Gambar tidak bisa dibaca.", "error"); return; }
      MI.auth.update({ photo: d }); fill(); MI.ui.toast("Foto profil diperbarui.", "success");
    });
  });

  /* CV tersimpan */
  $("cvPick").addEventListener("click", function () { $("cvInput").click(); });
  $("cvInput").addEventListener("change", function () {
    var f = this.files[0]; this.value = "";
    if (!f) return;
    if (!/\.(pdf|docx)$/i.test(f.name)) { MI.ui.toast("Format harus PDF atau DOCX.", "error"); return; }
    if (f.size > 5 * 1024 * 1024) { MI.ui.toast("Ukuran file maksimal 5MB.", "error"); return; }
    MI.files.read(f, 700000, function (d) {
      MI.auth.update({ cv: { name: f.name, data: d || "" } }); fill();
      MI.ui.toast(d ? "CV disimpan di profil." : "CV > 700KB: hanya nama file yang disimpan (batas penyimpanan browser).", d ? "success" : "info");
    });
  });

  /* Jadwal kuliah */
  var TIMES = ["07:00-08:00", "08:00-10:00", "10:00-12:00", "13:00-15:00", "15:00-17:00", "17:00-19:00", "19:00-21:00"];
  function schRow(c) {
    c = c || {};
    var d = document.createElement("div"); d.className = "manual__row";
    d.innerHTML = '<select class="manual__day" aria-label="Hari">' + MI.sched.DAYS.map(function (x) { return "<option" + (x === c.day ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select>" +
      '<select class="manual__time" aria-label="Jam">' + TIMES.map(function (x) { return "<option" + (x === c.time ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select>" +
      '<input class="manual__name" type="text" placeholder="Nama mata kuliah" aria-label="Nama mata kuliah" value="' + MI.util.escape(c.name || "") + '">' +
      '<button type="button" class="manual__del" aria-label="Hapus baris"><i data-lucide="x"></i></button>';
    d.querySelector(".manual__del").addEventListener("click", function () { d.remove(); });
    $("schRows").appendChild(d); MI.ui.icons(d);
  }
  (user.schedule && user.schedule.length ? user.schedule : [null]).forEach(schRow);
  $("schAdd").addEventListener("click", function () { schRow(); });
  $("schSave").addEventListener("click", function () {
    var list = Array.prototype.map.call($("schRows").querySelectorAll(".manual__row"), function (r) {
      return { day: r.querySelector(".manual__day").value, time: r.querySelector(".manual__time").value, name: r.querySelector(".manual__name").value.trim() };
    }).filter(function (c) { return c.name; });
    MI.auth.update({ schedule: list }); fill();
    MI.ui.toast(list.length ? "Jadwal kuliah disimpan (" + list.length + " mata kuliah)." : "Jadwal dikosongkan.", "success");
  });

  fill();
})();
