/* Modul perhitungan determinan matriks bilangan bulat secara manual (tanpa desimal & tanpa server) */

const BATAS_MAKSIMAL_ORDO = 4;
const MODE_HASIL_SAJA = 1;
const MODE_DENGAN_LANGKAH = 2;

/* Membuat teks spasi indentasi agar tampilan langkah bertingkat rapi */
function buatIndentasi(level) {
  let spasi = "";
  for (let i = 0; i < level; i++) {
    spasi += "  ";
  }
  return spasi;
}

/* Memvalidasi ordo matriks untuk operasi determinan (harus > 0, <= 4, dan baris == kolom) */
function validasiOrdoDeterminan(baris, kolom) {
  if (baris === null || kolom === null) {
    return {
      valid: false,
      pesan: "Ordo baris dan kolom harus berupa bilangan bulat (tanpa desimal atau huruf).",
    };
  }
  if (baris <= 0 || kolom <= 0) {
    return {
      valid: false,
      pesan: "Ordo matriks tidak valid: jumlah baris dan kolom harus lebih besar dari 0.",
    };
  }
  if (baris > BATAS_MAKSIMAL_ORDO || kolom > BATAS_MAKSIMAL_ORDO) {
    return {
      valid: false,
      pesan: `Ordo matriks melebihi batas: ukuran maksimal yang didukung adalah ${BATAS_MAKSIMAL_ORDO}x${BATAS_MAKSIMAL_ORDO}.`,
    };
  }
  if (baris !== kolom) {
    return {
      valid: false,
      pesan: "Ordo tidak memenuhi syarat: determinan hanya dapat dihitung untuk matriks persegi (baris = kolom).",
    };
  }
  return { valid: true, pesan: "" };
}

/* Membentuk submatriks minor berukuran (n-1)x(n-1) dengan menghapus satu baris dan satu kolom */
function ambilSubmatriksMinor(matriks, barisHapus, kolomHapus) {
  const minor = [];
  const ukuran = matriks.length;

  for (let i = 0; i < ukuran; i++) {
    if (i === barisHapus) {
      continue;
    }
    const barisBaru = [];
    for (let j = 0; j < ukuran; j++) {
      if (j === kolomHapus) {
        continue;
      }
      barisBaru.push(matriks[i][j]);
    }
    minor.push(barisBaru);
  }

  return minor;
}

/* Menambahkan tampilan teks matriks ke daftar langkah perhitungan */
function catatMatriksTeks(matriks, level, catatanLangkah) {
  const indent = buatIndentasi(level);
  for (let i = 0; i < matriks.length; i++) {
    const kolomTeks = [];
    for (let j = 0; j < matriks[i].length; j++) {
      kolomTeks.push(String(matriks[i][j]).padStart(6, " "));
    }
    catatanLangkah.push(`${indent}| ${kolomTeks.join(" ")} |`);
  }
}

/* Menghitung determinan matriks 2x2 secara langsung menggunakan BigInt: (a * d) - (b * c) */
function hitungDeterminan2x2(matriks, mode, level, catatanLangkah) {
  const a = matriks[0][0];
  const b = matriks[0][1];
  const c = matriks[1][0];
  const d = matriks[1][1];
  const ad = a * d;
  const bc = b * c;
  const hasil = ad - bc;

  if (mode === MODE_DENGAN_LANGKAH) {
    const indent = buatIndentasi(level);
    catatMatriksTeks(matriks, level, catatanLangkah);
    catatanLangkah.push(`${indent}[Matriks 2x2] Rumus: (a * d) - (b * c)`);
    catatanLangkah.push(`${indent}= (${a} * ${d}) - (${b} * ${c})`);
    catatanLangkah.push(`${indent}= (${ad}) - (${bc}) = ${hasil}`);
  }

  return hasil;
}

/* Menghitung determinan matriks n x n secara rekursif dengan metode Ekspansi Kofaktor baris pertama */
function hitungDeterminanRekursif(matriks, mode, level, catatanLangkah) {
  const ukuran = matriks.length;

  /* Kasus dasar 1: matriks 1x1 */
  if (ukuran === 1) {
    const hasil = matriks[0][0];
    if (mode === MODE_DENGAN_LANGKAH) {
      catatanLangkah.push(`${buatIndentasi(level)}[Matriks 1x1] Determinan = ${hasil}`);
    }
    return hasil;
  }

  /* Kasus dasar 2: matriks 2x2 */
  if (ukuran === 2) {
    return hitungDeterminan2x2(matriks, mode, level, catatanLangkah);
  }

  /* Kasus umum 3x3 dan 4x4: ekspansi kofaktor sepanjang baris pertama (indeks 0) */
  const indent = buatIndentasi(level);
  if (mode === MODE_DENGAN_LANGKAH) {
    catatanLangkah.push(`${indent}[Ekspansi Kofaktor Matriks ${ukuran}x${ukuran} pada Baris ke-1]`);
    catatMatriksTeks(matriks, level, catatanLangkah);
  }

  let totalDet = 0n;
  let tanda = 1n;

  for (let j = 0; j < ukuran; j++) {
    const elemen = matriks[0][j];
    const minor = ambilSubmatriksMinor(matriks, 0, j);
    const simbolTanda = tanda > 0n ? "+" : "-";

    if (mode === MODE_DENGAN_LANGKAH) {
      catatanLangkah.push(
        `${indent}Suku ke-${j + 1}: tanda (${simbolTanda}1), elemen a[1][${j + 1}] = ${elemen}, Minor M(1,${j + 1}):`
      );
    }

    const subDet = hitungDeterminanRekursif(minor, mode, level + 1, catatanLangkah);
    const kofaktor = tanda * elemen * subDet;
    totalDet += kofaktor;

    if (mode === MODE_DENGAN_LANGKAH) {
      catatanLangkah.push(
        `${indent}-> Kontribusi suku ke-${j + 1}: (${simbolTanda}1) * (${elemen}) * (${subDet}) = ${kofaktor}`
      );
    }

    tanda = -tanda;
  }

  if (mode === MODE_DENGAN_LANGKAH) {
    catatanLangkah.push(`${indent}=> Jumlah seluruh kofaktor (${ukuran}x${ukuran}) = ${totalDet}`);
  }

  return totalDet;
}

/* Fungsi utama yang mengembalikan nilai determinan (BigInt) dan daftar langkah perhitungannya */
function prosesHitungDeterminan(matriks, mode) {
  const catatanLangkah = [];
  const determinan = hitungDeterminanRekursif(matriks, mode, 0, catatanLangkah);
  return {
    determinan,
    langkah: catatanLangkah,
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    BATAS_MAKSIMAL_ORDO,
    MODE_HASIL_SAJA,
    MODE_DENGAN_LANGKAH,
    validasiOrdoDeterminan,
    ambilSubmatriksMinor,
    prosesHitungDeterminan,
  };
}
