#ifndef __USE_MINGW_ANSI_STDIO
#define __USE_MINGW_ANSI_STDIO 1
#endif

#include <errno.h>
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include "matriks.h"

/* Mencetak pesan error terstruktur agar dapat dibaca backend Python tanpa crash */
static void cetakError(const char *pesan) {
    printf("STATUS:ERROR\n");
    printf("PESAN:%s\n", pesan);
}

/* Mengubah string token menjadi bilangan bulat long long secara ketat (menolak desimal/huruf) */
static int parseBilanganBulat(const char *teks, long long *hasil) {
    char *sisa = NULL;
    long long nilai;

    if (teks == NULL || teks[0] == '\0') {
        return 0;
    }

    errno = 0;
    nilai = strtoll(teks, &sisa, 10);

    if (errno == ERANGE || sisa == teks || *sisa != '\0') {
        return 0;
    }

    *hasil = nilai;
    return 1;
}

/* Membaca satu token bilangan bulat dari stdin dan memvalidasi rentang int/long long */
static int bacaBilanganBulatStdin(long long *hasil) {
    char buffer[64];
    if (scanf("%63s", buffer) != 1) {
        return 0;
    }
    return parseBilanganBulat(buffer, hasil);
}

/* Titik masuk program C: membaca mode, ordo, dan elemen matriks dari stdin */
int main(void) {
    long long modeInput;
    long long barisInput;
    long long kolomInput;
    int mode;
    int baris;
    int kolom;
    int statusOrdo;
    int i;
    int j;
    Matriks matriks;
    long long hasilDeterminan;

    /* Membaca konfigurasi awal: mode output, jumlah baris, dan jumlah kolom */
    if (!bacaBilanganBulatStdin(&modeInput) ||
        !bacaBilanganBulatStdin(&barisInput) ||
        !bacaBilanganBulatStdin(&kolomInput)) {
        cetakError("Format input tidak valid. Pastikan mode dan ordo berupa bilangan bulat.");
        return 1;
    }

    if (modeInput < INT_MIN || modeInput > INT_MAX ||
        barisInput < INT_MIN || barisInput > INT_MAX ||
        kolomInput < INT_MIN || kolomInput > INT_MAX) {
        cetakError("Nilai mode atau ordo berada di luar jangkauan.");
        return 1;
    }

    mode = (int)modeInput;
    baris = (int)barisInput;
    kolom = (int)kolomInput;

    /* Memvalidasi mode tampilan output */
    if (mode != MODE_HASIL_SAJA && mode != MODE_DENGAN_LANGKAH) {
        cetakError("Mode tampilan output tidak dikenal. Pilih Hasil Akhir Saja atau Dengan Langkah.");
        return 1;
    }

    /* Memvalidasi syarat ordo matriks untuk perhitungan determinan */
    statusOrdo = validasiOrdoDeterminan(baris, kolom);
    if (statusOrdo != ORDO_VALID) {
        cetakError(dapatkanPesanErrorOrdo(statusOrdo));
        return 1;
    }

    /* Inisialisasi matriks dan membaca seluruh elemen bilangan bulat */
    inisialisasiMatriks(&matriks, baris, kolom);
    for (i = 0; i < baris; i++) {
        for (j = 0; j < kolom; j++) {
            if (!bacaBilanganBulatStdin(&matriks.data[i][j])) {
                cetakError("Elemen matriks tidak lengkap, melebihi batas integer, atau mengandung nilai desimal/non-angka.");
                return 1;
            }
        }
    }

    /* Menghitung determinan dan mencetak hasil sesuai mode yang dipilih */
    printf("STATUS:OK\n");

    if (mode == MODE_DENGAN_LANGKAH) {
        printf("LANGKAH_MULAI\n");
        hasilDeterminan = hitungDeterminan(&matriks, mode, 0);
        printf("LANGKAH_SELESAI\n");
    } else {
        hasilDeterminan = hitungDeterminan(&matriks, mode, 0);
    }

    printf("DETERMINAN:%lld\n", hasilDeterminan);
    return 0;
}
