#ifndef __USE_MINGW_ANSI_STDIO
#define __USE_MINGW_ANSI_STDIO 1
#endif

#include <stdio.h>
#include "matriks.h"

/* Mencetak spasi indentasi agar tampilan langkah perhitungan bertingkat rapi */
static void cetakIndentasi(int level) {
    int i;
    for (i = 0; i < level; i++) {
        printf("  ");
    }
}

/* Mengatur nilai awal ukuran matriks dan mengisi seluruh elemen dengan 0 */
void inisialisasiMatriks(Matriks *matriks, int baris, int kolom) {
    int i;
    int j;

    if (matriks == NULL) {
        return;
    }

    matriks->baris = baris;
    matriks->kolom = kolom;

    for (i = 0; i < MAX_UKURAN; i++) {
        for (j = 0; j < MAX_UKURAN; j++) {
            matriks->data[i][j] = 0;
        }
    }
}

/* Memvalidasi syarat ordo untuk determinan: harus > 0, <= MAX_UKURAN, dan persegi (m == n) */
int validasiOrdoDeterminan(int baris, int kolom) {
    if (baris <= 0 || kolom <= 0) {
        return ERROR_ORDO_TIDAK_POSITIF;
    }
    if (baris > MAX_UKURAN || kolom > MAX_UKURAN) {
        return ERROR_ORDO_MELEBIHI_BATAS;
    }
    if (baris != kolom) {
        return ERROR_ORDO_BUKAN_PERSEGI;
    }
    return ORDO_VALID;
}

/* Mengembalikan pesan error ordo yang jelas dan tidak membingungkan pengguna */
const char *dapatkanPesanErrorOrdo(int kodeStatus) {
    switch (kodeStatus) {
        case ERROR_ORDO_TIDAK_POSITIF:
            return "Ordo matriks tidak valid: jumlah baris dan kolom harus lebih besar dari 0.";
        case ERROR_ORDO_MELEBIHI_BATAS:
            return "Ordo matriks melebihi batas: ukuran maksimal yang didukung adalah 4x4.";
        case ERROR_ORDO_BUKAN_PERSEGI:
            return "Ordo tidak memenuhi syarat: determinan hanya dapat dihitung untuk matriks persegi (baris = kolom).";
        case ORDO_VALID:
            return "Ordo valid.";
        default:
            return "Terjadi kesalahan validasi ordo yang tidak diketahui.";
    }
}

/* Membentuk submatriks minor berukuran (n-1)x(n-1) dengan menghapus satu baris dan satu kolom */
void ambilSubmatriksMinor(const Matriks *asal, int barisHapus, int kolomHapus, Matriks *hasilMinor) {
    int i;
    int j;
    int barisBaru = 0;
    int kolomBaru;

    inisialisasiMatriks(hasilMinor, asal->baris - 1, asal->kolom - 1);

    for (i = 0; i < asal->baris; i++) {
        if (i == barisHapus) {
            continue;
        }
        kolomBaru = 0;
        for (j = 0; j < asal->kolom; j++) {
            if (j == kolomHapus) {
                continue;
            }
            hasilMinor->data[barisBaru][kolomBaru] = asal->data[i][j];
            kolomBaru++;
        }
        barisBaru++;
    }
}

/* Mencetak isi matriks dalam format baris-kolom yang rapi dengan indentasi */
void cetakMatriksTeks(const Matriks *matriks, int indentasi) {
    int i;
    int j;

    for (i = 0; i < matriks->baris; i++) {
        cetakIndentasi(indentasi);
        printf("| ");
        for (j = 0; j < matriks->kolom; j++) {
            printf("%6lld", matriks->data[i][j]);
            if (j < matriks->kolom - 1) {
                printf(" ");
            }
        }
        printf(" |\n");
    }
}

/* Menghitung determinan matriks 2x2 secara langsung: (a * d) - (b * c) */
static long long hitungDeterminan2x2(const Matriks *matriks, int mode, int level) {
    long long a = matriks->data[0][0];
    long long b = matriks->data[0][1];
    long long c = matriks->data[1][0];
    long long d = matriks->data[1][1];
    long long ad = a * d;
    long long bc = b * c;
    long long hasil = ad - bc;

    if (mode == MODE_DENGAN_LANGKAH) {
        cetakMatriksTeks(matriks, level);
        cetakIndentasi(level);
        printf("[Matriks 2x2] Rumus: (a * d) - (b * c)\n");
        cetakIndentasi(level);
        printf("= (%lld * %lld) - (%lld * %lld)\n", a, d, b, c);
        cetakIndentasi(level);
        printf("= (%lld) - (%lld) = %lld\n", ad, bc, hasil);
    }

    return hasil;
}

/* Menghitung determinan matriks n x n secara manual dengan Ekspansi Kofaktor baris pertama */
long long hitungDeterminan(const Matriks *matriks, int mode, int level) {
    int ukuran = matriks->baris;
    int j;
    int tanda = 1;
    long long totalDet = 0;

    /* Kasus dasar 1: matriks 1x1 */
    if (ukuran == 1) {
        long long hasil = matriks->data[0][0];
        if (mode == MODE_DENGAN_LANGKAH) {
            cetakIndentasi(level);
            printf("[Matriks 1x1] Determinan = %lld\n", hasil);
        }
        return hasil;
    }

    /* Kasus dasar 2: matriks 2x2 */
    if (ukuran == 2) {
        return hitungDeterminan2x2(matriks, mode, level);
    }

    /* Kasus umum 3x3 dan 4x4: ekspansi kofaktor sepanjang baris pertama (baris indeks 0) */
    if (mode == MODE_DENGAN_LANGKAH) {
        cetakIndentasi(level);
        printf("[Ekspansi Kofaktor Matriks %dx%d pada Baris ke-1]\n", ukuran, ukuran);
        cetakMatriksTeks(matriks, level);
    }

    for (j = 0; j < ukuran; j++) {
        Matriks minor;
        long long elemen = matriks->data[0][j];
        long long subDet;
        long long kofaktor;
        char simbolTanda = (tanda > 0) ? '+' : '-';

        ambilSubmatriksMinor(matriks, 0, j, &minor);

        if (mode == MODE_DENGAN_LANGKAH) {
            cetakIndentasi(level);
            printf("Suku ke-%d: tanda (%c1), elemen a[1][%d] = %lld, Minor M(1,%d):\n",
                   j + 1, simbolTanda, j + 1, elemen, j + 1);
        }

        subDet = hitungDeterminan(&minor, mode, level + 1);
        kofaktor = (long long)tanda * elemen * subDet;
        totalDet += kofaktor;

        if (mode == MODE_DENGAN_LANGKAH) {
            cetakIndentasi(level);
            printf("-> Kontribusi suku ke-%d: (%c1) * (%lld) * (%lld) = %lld\n",
                   j + 1, simbolTanda, elemen, subDet, kofaktor);
        }

        tanda = -tanda;
    }

    if (mode == MODE_DENGAN_LANGKAH) {
        cetakIndentasi(level);
        printf("=> Jumlah seluruh kofaktor (%dx%d) = %lld\n", ukuran, ukuran, totalDet);
    }

    return totalDet;
}
