/* ===============================
   INISIALISASI AKUN GURU
================================ */
if (!localStorage.getItem("akunGuru")) {
  localStorage.setItem("akunGuru", JSON.stringify([{ user: "guru1", pass: "123", nama: "Pak Andi" }]));
}

/* ===============================
   PILIH ROLE
================================ */
function pilihRole(role) {
  localStorage.setItem("role", role);
  location = "login.html";
}

/* ===============================
   LOGIN
================================ */
function login() {
  const role = localStorage.getItem("role");
  const u = username.value.trim();
  const p = password.value.trim();

  if (role === "murid") {
    if (u === "murid" && p === "123") {
      localStorage.setItem("login", "murid");
      location = "murid.html";
      return;
    }
  }

  if (role === "guru") {
    const akun = JSON.parse(localStorage.getItem("akunGuru") || "[]");
    const guru = akun.find((g) => g.user === u && g.pass === p);
    if (guru) {
      localStorage.setItem("login", "guru");
      localStorage.setItem("guruAktif", JSON.stringify(guru));
      location = "guru.html";
      return;
    }
  }

  info.innerText = "Username atau password salah";
}

/* ===============================
   TAMBAH AKUN GURU
================================ */
function tambahGuru() {
  const nama = newNama.value.trim();
  const user = newUser.value.trim();
  const pass = newPass.value.trim();

  if (!nama || !user || !pass) {
    infoGuru.innerText = "Semua field wajib diisi";
    return;
  }

  let akun = JSON.parse(localStorage.getItem("akunGuru") || "[]");

  if (akun.find((g) => g.user === user)) {
    infoGuru.innerText = "Username sudah digunakan";
    return;
  }

  akun.push({ user, pass, nama });
  localStorage.setItem("akunGuru", JSON.stringify(akun));

  infoGuru.innerText = "Akun guru berhasil ditambahkan";
  newNama.value = newUser.value = newPass.value = "";
}

/* ===============================
   RESET PASSWORD
================================ */
function resetPassword() {
  const user = resetUser.value.trim();
  const pass = resetPass.value.trim();

  let akun = JSON.parse(localStorage.getItem("akunGuru") || "[]");
  const guru = akun.find((g) => g.user === user);

  if (!guru) {
    infoReset.innerText = "Guru tidak ditemukan";
    return;
  }

  guru.pass = pass;
  localStorage.setItem("akunGuru", JSON.stringify(akun));

  infoReset.innerText = "Password berhasil direset";
  resetUser.value = resetPass.value = "";
}

/* ===============================
   CEK LOGIN
================================ */
function cekLogin(role) {
  if (localStorage.getItem("login") !== role) {
    location = "index.html";
  }
}

/* ===============================
   LOGOUT (AMAN)
================================ */
function logout() {
  localStorage.removeItem("login");
  localStorage.removeItem("role");
  localStorage.removeItem("guruAktif");
  location = "index.html";
}

/* ===============================
   UPLOAD MATERI (FIXED)
================================ */
function upload() {
  const mapel = document.getElementById("mapel").value.trim();
  const ket = document.getElementById("ket").value.trim();
  const fileInput = document.getElementById("file");

  if (!mapel || fileInput.files.length === 0) {
    alert("Mapel dan file wajib diisi");
    return;
  }

  const file = fileInput.files[0];
  const reader = new FileReader();
  const guru = JSON.parse(localStorage.getItem("guruAktif"));

  reader.onload = function () {
    let materi = JSON.parse(localStorage.getItem("materi") || "[]");

    materi.push({
      id: Date.now(),
      mapel,
      ket,
      file: reader.result,
      namaFile: file.name,
      tipe: file.type,
      guru: guru.nama,
      owner: guru.user,
      waktu: new Date().toLocaleString("id-ID"),
    });

    localStorage.setItem("materi", JSON.stringify(materi));
    localStorage.setItem("notif", "true");

    document.getElementById("mapel").value = "";
    document.getElementById("ket").value = "";
    fileInput.value = "";

    tampilGuru();
    alert("Materi berhasil diupload");
  };

  reader.readAsDataURL(file);
}

/* ===============================
   TAMPIL MATERI GURU
================================ */
function tampilGuru() {
  const guru = JSON.parse(localStorage.getItem("guruAktif"));
  const q = document.getElementById("searchGuru")?.value.toLowerCase() || "";
  const materi = JSON.parse(localStorage.getItem("materi") || "[]");

  listGuru.innerHTML = "";

  materi
    .filter((m) => m.owner === guru.user && m.mapel.toLowerCase().includes(q))
    .forEach((m) => {
      listGuru.innerHTML += `
        <div class="card">
          <b>${m.mapel}</b><br>
          ${m.namaFile}<br>
          ${m.waktu}<br>
          <button onclick="editMateri(${m.id})">✏ Edit</button>
          <button onclick="hapusMateri(${m.id})">🗑 Hapus</button>
        </div>
      `;
    });
}

/* ===============================
   EDIT & HAPUS
================================ */
let editId = null;

function editMateri(id) {
  const materi = JSON.parse(localStorage.getItem("materi"));
  const m = materi.find((x) => x.id === id);
  editId = id;

  emapel.value = m.mapel;
  eket.value = m.ket;
  editBox.classList.remove("hidden");
}

function simpanEdit() {
  const materi = JSON.parse(localStorage.getItem("materi"));
  const m = materi.find((x) => x.id === editId);

  m.mapel = emapel.value;
  m.ket = eket.value;

  localStorage.setItem("materi", JSON.stringify(materi));
  editBox.classList.add("hidden");
  tampilGuru();
}

function batalEdit() {
  editBox.classList.add("hidden");
}

function hapusMateri(id) {
  if (!confirm("Yakin hapus materi ini?")) return;
  let materi = JSON.parse(localStorage.getItem("materi"));
  materi = materi.filter((m) => m.id !== id);
  localStorage.setItem("materi", JSON.stringify(materi));
  tampilGuru();
}

/* ===============================
   TAMPIL MATERI MURID (FINAL)
================================ */
function tampilMurid() {
  const list = document.getElementById("listMurid");
  const notif = document.getElementById("notif");
  const q = document.getElementById("searchMurid")?.value.toLowerCase() || "";

  const materi = JSON.parse(localStorage.getItem("materi") || "[]");

  list.innerHTML = "";

  // NOTIFIKASI
  if (localStorage.getItem("notif") === "true") {
    notif.innerText = "🔔 Ada materi baru dari guru";
  } else {
    notif.innerText = "";
  }

  if (materi.length === 0) {
    list.innerHTML = "<p>Belum ada materi yang diupload.</p>";
    return;
  }

  materi
    .filter((m) => m.mapel.toLowerCase().includes(q))
    .forEach((m) => {
      let preview = "";

      if (m.tipe.startsWith("image")) {
        preview = `<img src="${m.file}" style="max-width:100%;border-radius:10px">`;
      } else if (m.tipe.startsWith("video")) {
        preview = `<video src="${m.file}" controls style="max-width:100%;border-radius:10px"></video>`;
      } else {
        preview = `
          <a href="${m.file}" download="${m.namaFile}">
            <button>📥 Download ${m.namaFile}</button>
          </a>
        `;
      }

      list.innerHTML += `
        <div class="card">
          <b>📘 ${m.mapel}</b><br>
          👨‍🏫 ${m.guru}<br>
          🕒 ${m.waktu}<br><br>
          ${preview}
        </div>
      `;
    });
}
