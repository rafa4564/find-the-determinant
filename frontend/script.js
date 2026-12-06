/* Logika antarmuka website: membuat grid matriks dinamis, validasi input, dan menampilkan hasil */

const inputBaris = document.getElementById("input-baris");
const inputKolom = document.getElementById("input-kolom");
const btnTerapkanOrdo = document.getElementById("btn-terapkan-ordo");
const tombolPreset = document.querySelectorAll(".btn-chip");
const pesanOrdo = document.getElementById("pesan-ordo");

const gridMatriks = document.getElementById("grid-matriks");
const btnAcak = document.getElementById("btn-acak");
const btnReset = document.getElementById("btn-reset");
const btnHitung = document.getElementById("btn-hitung");
const pesanError = document.getElementById("pesan-error");

const panelHasil = document.getElementById("panel-hasil");
const nilaiDeterminan = document.getElementById("nilai-determinan");
const catatanDeterminan = document.getElementById("catatan-determinan");
const wadahLangkah = document.getElementById("wadah-langkah");
const teksLangkah = document.getElementById("teks-langkah");

let ukuranAktif = 3;

/* Mengubah teks ordo menjadi integer standar secara ketat (menolak desimal/huruf) */
function parseOrdoInteger(teks) {
  const bersih = String(teks).trim();
  if (!/^-?\d+$/.test(bersih)) {
    return null;
  }
  const angka = Number(bersih);
  if (!Number.isSafeInteger(angka)) {
    return null;
  }
  return angka;
}

/* Mengubah teks elemen matriks menjadi BigInt secara ketat (bilangan bulat murni tanpa desimal) */
function parseElemenBigInt(teks) {
  const bersih = String(teks).trim();
  if (!/^-?\d+$/.test(bersih)) {
    return null;
  }
  try {
    return BigInt(bersih);
  } catch (err) {
    return null;
  }
}

/* Menampilkan atau menyembunyikan kotak pesan peringatan */
function aturPesanAlert(elemen, pesan) {
  if (!pesan) {
    elemen.textContent = "";
    elemen.classList.add("hidden");
    return;
  }
  elemen.textContent = pesan;
  elemen.classList.remove("hidden");
}

/* Membentuk kotak input elemen matriks secara dinamis sesuai ukuran n x n */
function buatGridMatriks(ukuran) {
  ukuranAktif = ukuran;
  gridMatriks.innerHTML = "";
  gridMatriks.style.gridTemplateColumns = `repeat(${ukuran}, auto)`;

  for (let i = 0; i < ukuran; i++) {
    for (let j = 0; j < ukuran; j++) {
      const sel = document.createElement("input");
      sel.type = "text";
      sel.inputMode = "numeric";
      sel.className = "sel-matriks";
      sel.value = "0";
      sel.dataset.baris = String(i);
      sel.dataset.kolom = String(j);
      sel.setAttribute("aria-label", `Elemen baris ${i + 1} kolom ${j + 1}`);

      sel.addEventListener("input", () => {
        sel.classList.remove("sel-error");
      });

      gridMatriks.appendChild(sel);
    }
  }
}

/* Menerapkan ukuran ordo yang dimasukkan pengguna jika memenuhi syarat */
function terapkanOrdoDariInput() {
  const baris = parseOrdoInteger(inputBaris.value);
  const kolom = parseOrdoInteger(inputKolom.value);
  const hasilValidasi = validasiOrdoDeterminan(baris, kolom);

  if (!hasilValidasi.valid) {
    aturPesanAlert(pesanOrdo, hasilValidasi.pesan);
    panelHasil.classList.add("hidden");
    return false;
  }

  aturPesanAlert(pesanOrdo, "");
  aturPesanAlert(pesanError, "");
  buatGridMatriks(baris);
  panelHasil.classList.add("hidden");
  return true;
}

/* Mengisi seluruh kotak matriks dengan bilangan bulat acak (-9 sampai 9) */
function isiMatriksAcak() {
  const semuaSel = gridMatriks.querySelectorAll(".sel-matriks");
  semuaSel.forEach((sel) => {
    const nilaiAcak = Math.floor(Math.random() * 19) - 9;
    sel.value = String(nilaiAcak);
    sel.classList.remove("sel-error");
  });
  aturPesanAlert(pesanError, "");
}

/* Mengembalikan seluruh kotak matriks ke nilai 0 */
function resetMatriksNol() {
  const semuaSel = gridMatriks.querySelectorAll(".sel-matriks");
  semuaSel.forEach((sel) => {
    sel.value = "0";
    sel.classList.remove("sel-error");
  });
  aturPesanAlert(pesanError, "");
  panelHasil.classList.add("hidden");
}

/* Mengumpulkan dan memvalidasi seluruh elemen matriks sebagai BigInt */
function kumpulkanDataMatriks(ukuran) {
  const semuaSel = gridMatriks.querySelectorAll(".sel-matriks");
  const matriks = [];
  let adaError = false;

  for (let i = 0; i < ukuran; i++) {
    matriks.push([]);
  }

  semuaSel.forEach((sel) => {
    const baris = Number(sel.dataset.baris);
    const nilai = parseElemenBigInt(sel.value);

    if (nilai === null) {
      sel.classList.add("sel-error");
      adaError = true;
    } else {
      sel.classList.remove("sel-error");
      matriks[baris].push(nilai);
    }
  });

  if (adaError) {
    return {
      valid: false,
      dataMatriks: [],
      pesanError: "Semua elemen matriks harus diisi bilangan bulat yang valid (dilarang kosong, desimal, atau huruf).",
    };
  }

  return { valid: true, dataMatriks: matriks, pesanError: "" };
}

/* Menampilkan hasil akhir determinan dan langkah perhitungan bila mode step-by-step dipilih */
function tampilkanHasil(hasil, modeDipilih) {
  aturPesanAlert(pesanError, "");
  nilaiDeterminan.textContent = hasil.determinan.toString();

  if (hasil.determinan === 0n) {
    catatanDeterminan.textContent = "Determinan bernilai 0 (bersifat singular).";
    catatanDeterminan.classList.remove("hidden");
  } else {
    catatanDeterminan.textContent = "";
    catatanDeterminan.classList.add("hidden");
  }

  if (modeDipilih === MODE_DENGAN_LANGKAH && hasil.langkah.length > 0) {
    teksLangkah.textContent = hasil.langkah.join("\n");
    wadahLangkah.classList.remove("hidden");
  } else {
    teksLangkah.textContent = "";
    wadahLangkah.classList.add("hidden");
  }

  panelHasil.classList.remove("hidden");
  panelHasil.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* Menjalankan validasi dan perhitungan determinan langsung di browser tanpa server */
function jalankanPerhitungan() {
  const barisInput = parseOrdoInteger(inputBaris.value);
  const kolomInput = parseOrdoInteger(inputKolom.value);
  const cekOrdo = validasiOrdoDeterminan(barisInput, kolomInput);

  if (!cekOrdo.valid) {
    aturPesanAlert(pesanOrdo, cekOrdo.pesan);
    aturPesanAlert(pesanError, cekOrdo.pesan);
    panelHasil.classList.add("hidden");
    return;
  }

  aturPesanAlert(pesanOrdo, "");

  if (barisInput !== ukuranAktif) {
    buatGridMatriks(barisInput);
    aturPesanAlert(
      pesanError,
      `Grid matriks telah diperbarui ke ${barisInput}x${barisInput}. Silakan isi elemen lalu klik Hitung Determinan lagi.`
    );
    return;
  }

  const hasilInput = kumpulkanDataMatriks(ukuranAktif);
  if (!hasilInput.valid) {
    aturPesanAlert(pesanError, hasilInput.pesanError);
    panelHasil.classList.add("hidden");
    return;
  }

  const radioTerpilih = document.querySelector('input[name="mode-output"]:checked');
  const mode = radioTerpilih ? Number(radioTerpilih.value) : MODE_HASIL_SAJA;

  const hasil = prosesHitungDeterminan(hasilInput.dataMatriks, mode);
  tampilkanHasil(hasil, mode);
}

/* Event listeners */
btnTerapkanOrdo.addEventListener("click", terapkanOrdoDariInput);

tombolPreset.forEach((tombol) => {
  tombol.addEventListener("click", () => {
    const ukuran = tombol.dataset.ordo;
    inputBaris.value = ukuran;
    inputKolom.value = ukuran;
    terapkanOrdoDariInput();
  });
});

btnAcak.addEventListener("click", isiMatriksAcak);
btnReset.addEventListener("click", resetMatriksNol);
btnHitung.addEventListener("click", jalankanPerhitungan);

/* Inisialisasi awal grid 3x3 saat halaman dibuka */
buatGridMatriks(3);
