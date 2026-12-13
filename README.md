# SejutaCerita HLS Sync & Player Kit

Paket lengkap untuk mengunduh konten Markdown & Audio dari repositori GitHub **SejutaCerita**, mengonversi audio `.wav` menjadi stream HLS (`.m3u8` + `.ts` AAC), serta memutarnya melalui web player yang sudah disesuaikan.

## Isi Paket
- `sejutacerita_sync_hls.py` — Skrip Python (hanya butuh Python 3 + `ffmpeg`, tanpa `pip install`)
- `index.html` — Halaman player dengan integrasi `hls.js` dan seek bar audio
- `script.js` — Logika player untuk membaca Markdown lokal & memutar stream `.m3u8`
- `style.css` — Stylesheet dark-mode dari `sejutacerita.id`

## Prasyarat
- Python 3.8+
- `ffmpeg` terpasang di PATH (`ffmpeg -version`)

## Cara Pakai Cepat

1. Ekstrak seluruh isi ZIP ke satu folder, lalu masuk ke folder tersebut di terminal.
2. Uji coba unduh & konversi 3 cerita pertama:
   ```bash
   python3 sejutacerita_sync_hls.py --limit 3 --only-synced-metadata
   ```
3. Jalankan server lokal untuk mengetes player di browser (`http://localhost:8000/`):
   ```bash
   python3 sejutacerita_sync_hls.py --serve --port 8000
   ```
4. Jika sudah cocok, sinkronisasi semua cerita (skrip *resumable*, aman dijalankan ulang jika terputus):
   ```bash
   python3 sejutacerita_sync_hls.py --workers 6
   ```

## Opsi Tambahan
- `--category "nama kategori"` : Proses hanya kategori tertentu.
- `--bitrate 96k` : Atur bitrate AAC HLS (default `96k`).
- `--hls-time 6` : Durasi per segmen `.ts` dalam detik (default `6`).
- `--local-md-repo ./SejutaCeritaV2 --local-audio-repo ./SejutaCeritaAudio` : Baca langsung dari hasil `git clone` lokal agar jauh lebih cepat.
- `--token "ghp_..."` : Gunakan GitHub Personal Access Token jika ada repo yang masih privat.
