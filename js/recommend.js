/* Modal "Minta Rekomendasi ke Dosen" + "Permintaan Terkirim" (dipakai detail & apply) */
(function () {
  var html =
    '<div class="modal fade mi-modal" id="recModal" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content">' +
    '<div class="mi-modal__head"><h5>Minta Rekomendasi ke Dosen</h5><p id="recSub"></p></div>' +
    '<form class="mi-modal__body" id="recForm" novalidate>' +
    '<label class="mi-label" for="recName">Nama Mahasiswa*</label><input class="mi-input" id="recName" readonly>' +
    '<label class="mi-label" for="recEmail">Email Mahasiswa*</label><input class="mi-input" id="recEmail" readonly>' +
    '<label class="mi-label" for="recLect">Pilih Dosen *</label><select class="mi-input" id="recLect"></select>' +
    '<label class="mi-label" for="recNote">Catatan <small>(Opsional)</small></label><textarea class="mi-input" id="recNote"></textarea>' +
    '<div class="mi-modal__actions" style="margin-top:0"><button type="button" class="btn-mi btn-mi--ghost" id="recCancel">Batal</button><button type="submit" class="btn-mi btn-mi--solid">Kirim Permohonan</button></div>' +
    "</form></div></div></div>" +
    '<div class="modal fade mi-modal" id="recDone" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content">' +
    '<div class="mi-modal__head"><h5>Minta Rekomendasi ke Dosen</h5><p id="recSub2"></p></div>' +
    '<div class="mi-success"><div class="mi-success__check"><i data-lucide="check"></i></div><h3>Permintaan Terkirim</h3><p>Dosen akan segera mereview permintaanmu</p></div>' +
    "</div></div></div>";
  document.body.insertAdjacentHTML("beforeend", html);

  var cb = { sent: null, cancel: null };
  var current = null, submitted = false;

  MI.rec = {
    open: function (job, onSent, onCancel) {
      var u = MI.auth.current();
      if (!u) return;
      current = job; cb.sent = onSent; cb.cancel = onCancel; submitted = false;
      var sub = job.title + " - " + job.company;
      document.getElementById("recSub").textContent = sub;
      document.getElementById("recSub2").textContent = sub;
      document.getElementById("recName").value = u.name;
      document.getElementById("recEmail").value = MI.util.maskEmail(u.email);
      document.getElementById("recNote").value = "";
      document.getElementById("recLect").innerHTML = MI.lecturers.map(function (l) { return '<option value="' + l.id + '">' + l.name + "</option>"; }).join("");
      MI.ui.modal("recModal").show();
    }
  };

  document.getElementById("recCancel").addEventListener("click", function () { MI.ui.modal("recModal").hide(); });
  document.getElementById("recModal").addEventListener("hidden.bs.modal", function () {
    if (!submitted && cb.cancel) cb.cancel();
  });

  document.getElementById("recForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var u = MI.auth.current();
    MI.recs.add({
      id: "r" + Date.now(), userId: u.id, jobId: current.id,
      lecturerId: Number(document.getElementById("recLect").value),
      note: document.getElementById("recNote").value.trim(), status: "Menunggu", createdAt: Date.now()
    });
    submitted = true;
    MI.ui.modal("recModal").hide();
    setTimeout(function () {
      MI.ui.modal("recDone").show();
      MI.ui.icons(document.getElementById("recDone"));
      if (cb.sent) cb.sent();
      setTimeout(function () { MI.ui.modal("recDone").hide(); }, 2200);
    }, 350);
  });
  MI.ui.icons(document.getElementById("recDone"));
})();
