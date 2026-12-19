# BookFinder — Analisis Linear Search dan Binary Search

**Tugas Besar Analisis Kompleksitas Algoritma · Nomor Soal 1**

| Identitas | Keterangan |
|---|---|
| Nama | Armansyah Setiawan |
| NIM | 1201230045 |
| Kelas | (isi kelas) |
| Kelompok | Individu |

## 1. Deskripsi masalah

Aplikasi perpustakaan digital perlu mencari buku berdasarkan judul (`Title`). Proyek ini membandingkan dua pendekatan pencarian yang ditentukan pada Bank Soal Tugas Besar Nomor 1: **Linear Search iteratif** dan **Binary Search rekursif**. Pengguna dapat memilih algoritma melalui dropdown, memasukkan judul, dan melihat hasil, jumlah perbandingan, serta waktu pencarian.

Dataset yang ditetapkan pada bank soal adalah **Books Dataset** oleh Elvin Rustamov di Kaggle (`elvinrustam/books-dataset`). Kolom minimum adalah `Title`; kolom pendukung yang dapat digunakan antara lain `Authors`, `Category`, dan `Publisher`.

> **Penting tentang data:** `data/books_sample.csv` adalah data contoh untuk mencoba aplikasi, bukan salinan Books Dataset asli. Untuk memenuhi pengumpulan final, unduh dataset resmi dari [Kaggle Books Dataset](https://www.kaggle.com/datasets/elvinrustam/books-dataset), lalu unggah CSV melalui tombol **Unggah CSV** di aplikasi. CSV harus memiliki header `Title`. Data asli belum disertakan karena file dataset belum diberikan oleh pengguna.

## 2. Algoritma dan analisis kompleksitas

### Linear Search (iteratif)

Periksa elemen dari indeks pertama secara berurutan. Berhenti ketika judul sama dengan target atau seluruh elemen sudah diperiksa.

```js
for (let i = 0; i < data.length; i++) {
  comparisons++;
  if (data[i].Title.toLowerCase() === target.toLowerCase()) {
    return { index: i, comparisons };
  }
}
```

- Best case: `O(1)` — target ada pada elemen pertama.
- Average case: `O(n)` — rata-rata memeriksa sebagian besar elemen.
- Worst case: `O(n)` — target berada di akhir atau tidak ditemukan.
- Ruang tambahan: `O(1)`.

### Binary Search (rekursif)

Data harus terurut berdasarkan `Title`. Bandingkan target dengan elemen tengah. Jika tidak sama, panggil fungsi kembali pada setengah rentang yang sesuai.

- Best case: `O(1)` — target tepat berada di tengah.
- Average case: `O(log n)`.
- Worst case: `O(log n)`.
- Ruang tambahan: `O(log n)` untuk call stack rekursi.

**Perhatian biaya sorting:** pengurutan data untuk Binary Search dilakukan sebelum timer pencarian. Dengan demikian, angka waktu pencarian di aplikasi mengukur operasi pencarian saja, bukan persiapan data. Dalam penggunaan nyata, biaya pengurutan awal harus diperhitungkan, khususnya bila hanya dilakukan satu kali pencarian.

## 3. Strategy Pattern

Kedua algoritma disediakan melalui kontrak pemanggilan yang sama: `strategy.search(data, target)`. Pemilihan strategi dilakukan di `src/algorithms.js`; kode antarmuka tidak perlu mengetahui detail loop Linear Search atau rekursi Binary Search.

## 4. Struktur proyek

```text
books-search-tubes/
├── index.html
├── README.md
├── benchmark.mjs
├── data/
│   └── books_sample.csv
├── screenshots/
└── src/
    ├── algorithms.js
    ├── app.js
    └── style.css
```

## 5. Cara menjalankan

1. Ekstrak folder proyek.
2. Buka folder `books-search-tubes` di Visual Studio Code.
3. Jalankan `index.html` menggunakan ekstensi **Live Server** (atau server statis lokal lain).
4. Aplikasi terbuka di browser. Masukkan judul untuk mencari.
5. Untuk menggunakan dataset tugas, pilih **Unggah CSV** dan pilih `BooksDataset.csv` atau `BooksDatasetClean.csv` setelah diunduh dari sumber resmi.
6. Pilih algoritma Linear atau Binary dari dropdown.
7. Klik **Jalankan benchmark** untuk pengukuran enam ukuran data di browser.

Aplikasi berjalan tanpa framework atau dependensi pihak ketiga. Google Fonts hanya digunakan untuk tipografi; bila offline, font fallback tetap tersedia.

## 6. Skenario pengujian

Minimal enam ukuran data yang disediakan: `n = 100, 200, 400, 600, 800, 1000`.

| Skenario | Target | Perkiraan langkah Linear | Perkiraan langkah Binary |
|---|---|---:|---:|
| Best case | Elemen pertama untuk Linear; elemen tengah untuk Binary | 1 | 1 |
| Average case | Target sekitar 83% posisi data; data acak/representatif | sekitar `n/2` | sekitar `log₂(n)` |
| Worst case | Target tidak ditemukan atau elemen terakhir | `n` | sekitar `log₂(n)` |

Aplikasi menampilkan perbandingan dan waktu untuk pencarian interaktif. Benchmark bawaan membuat data sintetis terurut agar perilaku ukuran input dapat diuji secara konsisten. **Angka benchmark harus dijalankan ulang pada komputer pengguna setelah CSV Books Dataset asli dimuat**; waktu dipengaruhi browser, CPU, dan beban perangkat. Jangan menganggap angka dari perangkat lain sebagai hasil eksperimen sendiri.

## 7. Grafik hasil benchmark

`benchmark-result.png` adalah ilustrasi pengukuran eksekusi script benchmark pada data sintetis di lingkungan pembuatan proyek. Ini bukan hasil dari Books Dataset asli. Untuk laporan final, ulangi benchmark di browser setelah mengunggah dataset asli, simpan tabel waktunya, lalu ganti grafik ini dengan grafik hasil perangkat yang digunakan.

![Grafik benchmark awal](benchmark-result.png)

## 8. Mini ADR (Architecture Decision Record)

**Keputusan:** sediakan kedua algoritma melalui satu antarmuka Strategy Pattern.

- Gunakan **Linear Search** ketika data kecil, belum terurut, sering berubah, atau hanya satu/beberapa pencarian sehingga biaya sorting belum sepadan.
- Gunakan **Binary Search** ketika data sudah terurut atau akan menerima banyak pencarian berulang. Setelah biaya sorting awal dibayar, pencarian berikutnya dapat dilakukan dalam `O(log n)`.
- Jika data sering diperbarui, pertimbangkan biaya menjaga urutan setelah setiap perubahan; Binary Search tidak menghilangkan biaya pemeliharaan data terurut.

## 9. Kesimpulan teoritis

Pertumbuhan jumlah perbandingan Linear Search sebanding dengan `n`, sedangkan Binary Search membagi ruang pencarian menjadi dua pada setiap langkah sehingga jumlah langkah tumbuh sebanding dengan `log₂(n)`. Binary Search unggul untuk pencarian berulang pada data yang sudah terurut. Linear Search tetap sederhana dan tidak membutuhkan prasyarat pengurutan.

## 10. Referensi

1. Bank Soal Tugas Besar, Nomor 1 (Books Dataset), khususnya daftar judul dan requirement pada halaman 1 dan 26.
2. Elvin Rustamov, [Books Dataset — Kaggle](https://www.kaggle.com/datasets/elvinrustam/books-dataset).
3. [MDN Web Docs — `performance.now()`](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now).
