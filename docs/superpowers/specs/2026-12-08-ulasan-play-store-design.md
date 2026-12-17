# Halaman Admin "Ulasan Play Store" — Desain

Tanggal: 2026-12-08

## Kenapa

Model AI di backend akan melabeli ulasan aplikasi AUTO dari Google Play Store
sebagai positif/negatif dan mengekstrak topik keluhan. Admin butuh satu tempat
untuk melihat reputasi aplikasi dan tahu bagian mana yang perlu diperbaiki.

## Tujuan

- Halaman baru di admin, menu **Ulasan**, berisi visualisasi hasil model.
- Menjawab dua pertanyaan: reputasi sedang naik/turun, dan keluhan terbanyak soal apa.
- Semua data dalam bentuk chart, sesuai mockup yang dipilih (opsi A: tren dulu).

## Di luar cakupan

- Scraper Play Store, pelatihan/inferensi model, dan endpoint backend. Itu dikerjakan
  terpisah; halaman ini hanya mengonsumsi kontrak API di bawah.
- Daftar ulasan satu per satu (bisa menyusul kalau diperlukan).
- Filter selain rentang waktu.

## Anti-tujuan

- Halaman yang hanya menampilkan jumlah negatif tanpa topik (tidak menjawab "apa yang diperbaiki").
- Angka contoh yang tersebar di komponen; data contoh hanya boleh ada di satu tempat di service.

## Pendekatan yang dipertimbangkan

1. **Halaman baru `/admin/reviews`** (dipilih). Domain reputasi aplikasi terpisah dari
   kondisi kendaraan, admin tahu di mana mencarinya.
2. Menambah kartu ke halaman Analytics. Lebih sedikit kerja, tapi mencampur dua domain
   di satu halaman dan tidak sesuai pilihan pengguna.

Untuk sumber data: backend mengirim data yang sudah diagregasi (dipilih), bukan frontend
mengolah daftar ulasan mentah — jumlah ulasan bisa ribuan dan chart hanya butuh agregat.

## Susunan halaman (mengikuti mockup A)

1. Baris KPI: total ulasan, % positif, % negatif, rating rata-rata.
2. Kartu besar: **Tren sentimen** — area/line chart positif vs negatif per hari, 30 hari terakhir.
3. Dua kartu: **Topik keluhan teratas** (bar horizontal, top 6, berwarna) dan
   **Proporsi sentimen** (donut positif vs negatif).
4. Kartu: **Distribusi bintang** (bar 1–5 bintang).

Kontrol rentang: `7 / 30 / 90 hari`, default `30`, dikirim sebagai query `days`.

## Kontrak API

`GET /admin/reviews/summary?days=30`

```json
{
  "total": 1284,
  "positive": 873,
  "negative": 411,
  "averageRating": 4.1,
  "dailyTrend": [{ "date": "2026-11-10", "positive": 62, "negative": 24 }],
  "topics": [{ "topic": "GPS / navigasi", "count": 84 }],
  "ratingBreakdown": { "1": 154, "2": 103, "3": 154, "4": 282, "5": 591 }
}
```

- `dailyTrend` sudah di-zero-fill per tanggal oleh backend.
- `topics` sudah terurut menurun; frontend hanya mengambil 6 teratas.
- Persentase dan proporsi dihitung frontend dari `positive`/`negative`/`total`
  supaya tidak ada dua sumber kebenaran.

## Bagian frontend

- `services/reviewsService.ts` — tipe + `getReviewSummary({ days })`. Selama endpoint
  belum ada, fungsi ini mengembalikan data contoh dengan komentar
  `shortcut: data contoh, ganti dengan api.get saat endpoint backend siap`.
- `hooks/useReviews.ts` — `useQuery(['reviews','summary',days])`.
- `constants/reviews.ts` — warna chart, label, pembentuk data chart.
- `pages/ReviewsPage.tsx` — susunan kartu di atas, memakai `Card`, `ChartContainer`,
  Recharts (sudah terpasang).
- `App.tsx` + `AdminLayout.tsx` — route `/admin/reviews` dan menu **Ulasan**.

## Keadaan khusus

- `total = 0`: tampilkan empty state "Belum ada ulasan", chart tidak dirender.
- `topics` kosong: kartu topik menampilkan teks kosong, bukan bar nol.
- Pembagian persentase memakai pembagi aman (`total || 1`).
- Loading: skeleton di dalam kartu; error: pesan singkat + tombol coba lagi (react-query retry).

## Verifikasi

- `npm run build` (tsc + vite) lolos.
- Cek manual: rentang 7/30/90 mengganti data, tooltip chart benar, tampilan kosong aman.
- Tidak ada test otomatis: repo frontend belum punya test runner; pengecekan di atas
  dianggap cukup untuk halaman presentasional ini.

## Yang diputuskan builder

- Warna positif hijau `#16a34a`, negatif merah `#dc2626`, topik memakai palet 6 warna.
- Kartu topik memakai bar HTML (bukan Recharts) agar label panjang tetap terbaca.
- Tidak menambah dependensi baru.
