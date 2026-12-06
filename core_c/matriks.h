#ifndef MATRIKS_H
#define MATRIKS_H

/* Batas maksimum ordo matriks yang didukung (maksimal 4x4) */
#define MAX_UKURAN 4

/* Pilihan mode tampilan output */
#define MODE_HASIL_SAJA 1
#define MODE_DENGAN_LANGKAH 2

/* Kode status hasil validasi ordo matriks */
#define ORDO_VALID 0
#define ERROR_ORDO_TIDAK_POSITIF 1
#define ERROR_ORDO_MELEBIHI_BATAS 2
#define ERROR_ORDO_BUKAN_PERSEGI 3

/* Struktur data matriks dengan elemen bilangan bulat (tanpa desimal) */
typedef struct {
    int baris;
    int kolom;
    long long data[MAX_UKURAN][MAX_UKURAN];
} Matriks;

/* Mengatur nilai awal ukuran matriks dan mengosongkan seluruh elemen menjadi 0 */
void inisialisasiMatriks(Matriks *matriks, int baris, int kolom);

/* Memeriksa apakah ordo matriks memenuhi syarat perhitungan determinan */
int validasiOrdoDeterminan(int baris, int kolom);

/* Mengembalikan pesan peringatan yang mudah dipahami berdasarkan kode error ordo */
const char *dapatkanPesanErrorOrdo(int kodeStatus);

/* Membentuk submatriks minor dengan menghapus satu baris dan satu kolom tertentu */
void ambilSubmatriksMinor(const Matriks *asal, int barisHapus, int kolomHapus, Matriks *hasilMinor);

/* Menampilkan isi matriks dalam format teks terstruktur ke stdout */
void cetakMatriksTeks(const Matriks *matriks, int indentasi);

/* Menghitung determinan matriks bilangan bulat secara manual dengan ekspansi kofaktor */
long long hitungDeterminan(const Matriks *matriks, int mode, int level);

#endif
