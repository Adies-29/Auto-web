# Halaman Admin "Model AI" — Desain

Tanggal: 2026-12-08

## Kenapa

Project punya beberapa model AI yang nanti dipasang di backend (mis. sentimen
analisis dan ekstraksi topik). Saat ada model baru, admin perlu menggantinya
dari dashboard tanpa deploy manual: unggah versi baru, lalu jadikan aktif.
v1 tetap tersimpan supaya bisa dibalik kalau v2 bermasalah.

## Tujuan

- Halaman baru di admin, menu **Model AI** (`/admin/models`).
- Menampilkan model per tugas beserta versi aktif dan riwayat versinya.
- Admin bisa menambah versi (unggah file model), mengaktifkan versi mana pun,
  dan menghapus versi arsip yang salah unggah.
- Satu versi aktif per model; backend yang menegakkan aturan itu.

## Di luar cakupan

- Backend, penyimpanan file, dan proses memuat model ke inference. Halaman ini
  hanya mengonsumsi kontrak API di bawah; selama endpoint belum ada, service
  memakai data contoh.
- Mengedit metadata versi (akurasi/catatan), mengedit atau menghapus model,
  membandingkan metrik, uji bayangan (shadow), dan rollback otomatis. Riwayat
  versi tetap ada, jadi rollback manual cukup "Jadikan aktif".
- Hak akses selain admin (route sudah di balik `ProtectedRoute`).

## Anti-tujuan

- Tidak ada versi tanpa status jelas; admin harus selalu bisa melihat mana yang
  dipakai backend.
- Tidak menimpa file versi lama. Versi baru selalu jadi entri baru.
- Versi aktif tidak boleh dihapus; harus diganti dulu. Versi yang dihapus
  memang hilang dari riwayat.
- Tidak ada data contoh yang tersebar di komponen; hanya di satu service.

## Pendekatan yang dipertimbangkan

1. **Riwayat versi + tombol "Jadikan aktif"** (dipilih). Tambah v2 sebagai arsip,
   aktifkan saat siap, v1 tetap tersimpan. Ada rollback satu klik, dengan biaya
   satu langkah ekstra dan tabel versi di backend.
2. **Update menimpa versi lama**. Satu tombol "Update model", v1 hilang. Paling
   sedikit langkah, tapi salah unggah langsung berdampak dan tidak ada rollback.

## Susunan halaman

1. Judul "Model AI" + deskripsi singkat.
2. Satu kartu per model (mis. "Sentimen analisis", "Ekstraksi topik"):
   - header: nama model, deskripsi pemakaian, tombol **Tambah versi**;
   - baris versi aktif: badge `Aktif`, akurasi (jika ada), tanggal dilatih;
   - daftar versi arsip: label versi, akurasi/tanggal, tombol **Jadikan aktif**
     dan **Hapus**. Tombol hapus hanya muncul di versi arsip.
3. Form tambah versi terbuka di **dialog** tengah (komponen baru `dialog.tsx`
   memakai `@base-ui/react/dialog` yang sudah terpasang, tanpa dependensi baru):
   field versi (wajib), file model (wajib), akurasi opsional, catatan opsional,
   tombol Simpan.
4. Aktivasi langsung tanpa dialog konfirmasi karena bisa dibalik; hasilnya
   diumumkan lewat toast (`sonner` sudah terpasang).
5. Hapus versi memakai dialog konfirmasi karena permanen. Versi aktif tidak
   punya tombol hapus.

Asumsi yang disepakati: file model diunggah lewat dashboard (multipart).

## Kontrak API

`GET /admin/models`

```json
[
  {
    "id": "sentiment",
    "name": "Sentimen analisis",
    "description": "Dipakai untuk ulasan Play Store",
    "activeVersionId": "ver-2",
    "versions": [
      {
        "id": "ver-2",
        "version": "v2",
        "accuracy": 91.2,
        "notes": "Dataset ulasan Q4",
        "fileName": "sentimen-v2.zip",
        "fileSize": 44040192,
        "status": "ACTIVE",
        "trainedAt": "2026-12-07",
        "createdAt": "2026-12-08T10:00:00.000Z"
      }
    ]
  }
]
```

- `POST /admin/models/:modelId/versions` — `multipart/form-data` dengan
  `file`, `version`, `accuracy?`, `notes?`. Versi baru masuk berstatus `ARCHIVED`
  dan mengembalikan model yang diperbarui.
- `POST /admin/models/:modelId/versions/:versionId/activate` — menonaktifkan
  versi aktif lama dan mengaktifkan versi yang dipilih, dalam satu transaksi.
  Mengembalikan model yang diperbarui.
- `DELETE /admin/models/:modelId/versions/:versionId` — menghapus permanen versi
  arsip beserta entrinya. `409` kalau versi masih `ACTIVE`, `204` kalau berhasil.
  Apakah file artifact ikut dihapus dari storage adalah keputusan backend yang
  masih terbuka; tidak memengaruhi kontrak halaman.
- Backend menolak versi ganda untuk model yang sama dan file yang tidak valid.

## Bagian frontend

- `services/modelsService.ts` — tipe `AiModel`, `ModelVersion`, `getModels`,
  `addModelVersion`, `activateModelVersion`, `deleteModelVersion`. Selama
  endpoint belum ada, fungsi mengembalikan/mengubah data contoh di memori dengan
  komentar `shortcut: data contoh, ganti dengan api.get/api.post/api.delete saat
  endpoint backend siap`.
- `hooks/useModels.ts` — `useModels`, `useAddModelVersion`,
  `useActivateModelVersion`, `useDeleteModelVersion`; sukses mutasi
  meng-invalidate query `['models']`.
- `pages/ModelsPage.tsx` — susunan kartu, dialog tambah versi, dialog konfirmasi
  hapus, toast, skeleton loading, pesan error + tombol coba lagi, empty state
  "Belum ada model".
- `admin/layout/AdminLayout.tsx` — menu **Model AI** (ikon model/robot).
- `App.tsx` — route `models` di bawah `/admin`.

## Keadaan khusus

- File belum dipilih / versi kosong: tombol Simpan tetap bisa ditekan dan
  menampilkan toast peringatan tentang isian yang kurang.
- Sedang mengunggah: tombol dan field nonaktif, label "Menyimpan...".
- Gagal simpan/aktivasi/hapus: toast error, isian form tidak hilang.
- Sedang menghapus: tombol hapus nonaktif, label "Menghapus...".
- Model tanpa versi: tampilkan "Belum ada versi" dan tombol Tambah versi.
- `accuracy` kosong dikirim sebagai `null`, bukan `NaN`.

## Verifikasi

- `npm run build` (tsc + vite) lolos.
- Cek manual: halaman memuat dua model contoh; tambah v2 muncul sebagai arsip;
  "Jadikan aktif" memindahkan badge Aktif dan mengarsipkan v1; hapus versi arsip
  memunculkan konfirmasi lalu menghilangkannya dari daftar; versi aktif tidak
  punya tombol hapus; toast muncul; form kosong memunculkan peringatan.
- Tidak ada test otomatis: repo frontend belum punya test runner.

## Yang diputuskan builder

- Tombol **Tambah versi** per kartu model, bukan satu tombol global dengan
  pemilih model — lebih sedikit state dan lebih jelas model mana yang diubah.
- Form memakai dialog (`components/ui/dialog.tsx`) di tengah layar.
- Aktivasi tanpa dialog konfirmasi karena reversibel.
- Akurasi berupa angka desimal opsional; format file tidak dibatasi di frontend,
  validasi sepenuhnya di backend.
- Hanya hapus versi arsip; tidak ada edit metadata versi.
- Hapus memakai dialog konfirmasi dan `DELETE`. File artifact di storage
  dibiarkan sebagai keputusan backend yang belum ditentukan.
