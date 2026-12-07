# SIPKUL-UPN — Sistem Pendukung Keputusan Pemilihan Kuliner Kampus

**SIPKUL-UPN** adalah aplikasi web Sistem Pendukung Keputusan (SPK) berbasis metode hibrida **Analytical Hierarchy Process (AHP)** dan **Simple Additive Weighting (SAW)** untuk mengevaluasi dan merekomendasikan tempat makan di sekitar kampus **UPN "Veteran" Jawa Timur**.

Aplikasi ini dirancang dengan pendekatan transparansi *white-box* sehingga setiap tahapan perhitungan matematis—mulai dari matriks perbandingan berpasangan, uji konsistensi ($CR \le 0,10$), normalisasi atribut *Cost/Benefit*, hingga simulasi analisis sensitivitas—dapat ditelusuri secara langsung dan *real-time*.

---

## Fitur Utama

1. **Dashboard Ringkasan Keputusan**
   * Menampilkan ringkasan KPI utama (jumlah kriteria, total alternatif aktif, nilai *Consistency Ratio* ($CR$), serta rekomendasi peringkat #1).
   * Visualisasi grafik batang horizontal bobot prioritas kriteria dan daftar **Top 5** tempat makan terbaik.
2. **Manajemen Data Master (CRUD Cloud)**
   * Daftar 5 kriteria evaluasi beserta definisi atribut (*Cost* & *Benefit*) dan skala penilaian.
   * Pencarian, penambahan, dan penghapusan data tempat makan yang terhubung langsung ke database **Supabase**.
3. **Modul Pembobotan Kriteria (AHP White-Box)**
   * Input matriks perbandingan berpasangan interaktif menggunakan skala fundamental Saaty ($1–9$) dengan perhitungan nilai resiprokal otomatis.
   * Penelusuran 4 tahap perhitungan AHP: Matriks Perbandingan, Matriks Normalisasi & *Eigenvector*, *Weighted Sum* & *Consistency Vector*, serta Pengujian *Consistency Ratio* ($CR \le 0,10$).
4. **Modul Pemeringkatan Alternatif (SAW White-Box)**
   * Tampilan bertahap untuk **Matriks Keputusan ($X$)**, **Matriks Ternormalisasi ($R$)**, dan **Matriks Terbobot & Skor Preferensi ($V_i$)**.
   * Indikator nilai acuan `MIN` (untuk kriteria *Cost*) dan `MAX` (untuk kriteria *Benefit*).
5. **Evaluasi & Simulator Analisis Sensitivitas**
   * Grafik *Stacked Bar* untuk melihat komposisi kontribusi setiap kriteria pada Top 10 alternatif.
   * Simulator *slider* bobot kriteria dengan *auto-normalization* (total bobot tetap $100\%$) untuk menguji perubahan peringkat (*rank reversal*) secara instan.
6. **Antarmuka Responsif & Modular**
   * Mendukung tampilan desktop (dengan *collapsible sidebar*) maupun perangkat seluler (*mobile navigation drawer*).

---

## Kriteria & Metodologi

| Kode | Nama Kriteria | Atribut | Satuan / Skala |
| :--- | :--- | :--- | :--- |
| **C1** | Harga Rata-Rata Menu | `Cost` | Rupiah (Rp) |
| **C2** | Jarak dari Kampus | `Cost` | Meter (m) |
| **C3** | Rating Ulasan | `Benefit` | Skala $1,0 – 5,0$ |
| **C4** | Variasi Menu | `Benefit` | Jumlah varian menu |
| **C5** | Kelengkapan Layanan | `Benefit` | Skor fasilitas & layanan ($1 – 5$) |

### Alur Perhitungan Hibrida
1. **Pembobotan (AHP)**: Menghitung bobot prioritas relatif ($W_j$) dari matriks perbandingan berpasangan dan memvalidasi konsistensi logis menggunakan syarat $CR = \frac{CI}{RI} \le 0,10$.
2. **Pemeringkatan (SAW)**:
   * Normalisasi atribut *Cost*: $r_{ij} = \frac{\min(x_{ij})}{x_{ij}}$
   * Normalisasi atribut *Benefit*: $r_{ij} = \frac{x_{ij}}{\max(x_{ij})}$
   * Skor preferensi akhir: $V_i = \sum_{j=1}^{n} W_j \cdot r_{ij}$

---

## Teknologi yang Digunakan

* **Frontend**: React, Vite
* **Styling & Ikon**: Tailwind CSS, Lucide React
* **Visualisasi Data**: Recharts
* **Backend & Database**: Supabase (PostgreSQL)
* **Deployment**: Vercel

---

## Struktur Proyek

```text
src/
├── lib/
│   └── supabaseClient.js          # Konfigurasi koneksi klien Supabase
├── utils/
│   ├── spkEngine.js               # Algoritma kalkulasi murni AHP & SAW
│   └── formatters.js              # Helper pemformatan Rupiah, desimal, & persentase
├── components/
│   ├── ui/                        # Komponen Design System (Card, Badge, Button, DataTable)
│   ├── layout/                    # Kerangka tata letak (Sidebar, Header)
│   └── modules/                   # Halaman fitur utama (Dashboard, Master, AHP, SAW, Evaluasi)
├── App.jsx                        # Manajemen state global & sinkronisasi database
└── index.css                      # Konfigurasi Tailwind CSS
Instalasi & Menjalankan Secara Lokal
Clone repository ini

Bash
git clone [https://github.com/USERNAME-KAMU/sipkul-upn.git](https://github.com/USERNAME-KAMU/sipkul-upn.git)
cd sipkul-upn
Install seluruh dependensi

Bash
npm install
Konfigurasi Environment Variables
Buat file .env pada direktori utama proyek dan isi kredensial proyek Supabase Anda:

Cuplikan kode
VITE_SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
VITE_SUPABASE_ANON_KEY=your-supabase-anon-public-key
Jalankan server pengembangan

Bash
npm run dev
Buka http://localhost:5173 pada browser untuk mengakses aplikasi.


Jangan lupa sesuaikan bagian `USERNAME-KAMU` pada link `git clone` di bagian bawah (dan kamu juga