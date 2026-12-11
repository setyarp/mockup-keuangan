# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pengguna internal Direktorat Keuangan PT ASABRI (Persero):

- **Kadiv Keuangan** — memantau ikhtisar arus kas iuran, realisasi penagihan, pembayaran manfaat, dan kepatuhan jatuh tempo mitra.
- **Kabid & Officer Perbendaharaan** — mengelola rekening penampungan, SP2D masuk, CMS Mitra Bayar, serta rekonsiliasi rekening koran.
- **Kabid & Officer Yaras (Pelayanan Asuransi)** — memverifikasi klaim/manfaat non-pensiun (JKK Perawatan, UDW, UKP, dan layanan terkait).
- **Kabid & Officer Yarpen (Pelayanan Pensiun)** — mengelola administrasi penyaluran pensiun (DAPEM Induk, DAPEM Susulan, Pensiun Pertama/PP) dan data otentikasi digital mitra bayar.
- **Kabid & Officer Pajak** — memvalidasi NIK/NPWP manifes DAPEM serta perhitungan PPN (12% atas DPP 11/12), PPh Pasal 23 (2%), dan bukti potong.

## Product Purpose

Mockup interaktif aplikasi **YANDU NG — Modul Keuangan** yang digunakan sebagai alat **penyelarasan BRD (Business Requirements Document) dan validasi alur bisnis** bersama stakeholder internal sebelum dan selama pengembangan sistem produksi.

## Positioning

Mengubah proses akuntansi, penagihan, dan rekonsiliasi keuangan ASABRI yang sebelumnya tersebar di dokumen/spreadsheet terpisah menjadi satu simulasi alur ujung-ke-ujung yang dapat diklik, diuji rumusnya, dan divalidasi langsung dengan angka serta format surat dinas nyata.

## Operating Context

- **Penerimaan Iuran:** Perhitungan & rekonsiliasi THT (3,25% Penghasilan), Pensiun (4,75% Penghasilan), JKK (0,62% Gapok), dan JKM (0,81% Gapok); penagihan 2 Batch (Batch 1 Gaji Induk cut-off akhir bulan lalu, Batch 2 Gaji Susulan cut-off tgl 14); penyimpanan tagihan THT/JKK/JKM secara Total (SUM) dengan breakdown TNI & POLRI; serta rekonsiliasi SKP vs Penerimaan Kas (SP2D), SKP vs Kepesertaan, dan Kepesertaan vs BNBA Kemenkeu.
- **Penagihan ke Kemenkeu & Mitra Bayar:** Generator Surat Tagihan PFK/JKK/JKM dan monitoring penerimaan kas; serta penagihan Imbal Jasa Mitra Bayar (**Flagging Kredit**, **Authentikasi Digital Triwulanan** dari data penyaluran Dapem Induk/Susulan/PP untuk 13 mitra dengan tarif Rp 3.500/peserta, dan **Taspen Life**).
- **Pembayaran Manfaat & Perpajakan:** Administrasi Surat Perintah (SP), rekonsiliasi CMS Mitra Bayar, DAPEM Induk/Susulan/Non-Dapem, serta validasi pajak & sanksi denda keterlambatan (14 hari kerja, berbasis BI-7Day-RR).

## Capabilities and Constraints

- Aplikasi web berbasis **React 18 + Vite 6** (`lucide-react`, `xlsx`), menggunakan Bahasa Indonesia formal sesuai terminologi keuangan PT ASABRI (Persero).
- Seluruh kalkulasi finansial dan perpajakan mengikuti aturan BRD secara ketat (pembulatan Rupiah, DPP PPN 11/12, PPN 12%, PPh 23 2%, jatuh tempo 14 hari kerja, denda BI-7Day-RR).

## Brand Commitments

- **Fleksibilitas Eksplorasi Visual:** Tampilan antarmuka (tata letak, komponen, dan bahasa visual) **bebas dieksplorasi ulang agar lebih modern**, tanpa terikat kaku pada tampilan lama, selama **alur proses bisnis dan akurasi angka/rumus BRD tetap terjaga**.
- Identitas merek eksisting (`YANDU NG` / PT ASABRI di `src/constants/colors.js`) dapat dijadikan referensi awal, namun bukan batasan yang mengunci penyempurnaan visual.

## Evidence on Hand

- Kode sumber mockup aktif di `src/pages/` (`KalkulatorIuran.jsx`, `GeneratorTagihan.jsx`, `TagihanImbalJasa.jsx`, `PembayaranPensiun.jsx`, dll.) dan komponen rekonsiliasi di `src/components/`.
- Token warna merek eksisting di `src/constants/colors.js` (`#0141A8` navy/blue brand action dan `#FFDE24` accent, dengan skala netral slate).
- Referensi dokumen & spreadsheet operasional nyata (antara lain `Laporan_rekap_imbaljasa_oten.xlsx` untuk rekap penyaluran & tagihan Triwulan I 13 mitra bayar).

## Product Principles

1. **Kesesuaian Alur & Rumus BRD:** Setiap tampilan harus merefleksikan alur dokumen dan formula perhitungan resmi tanpa menyederhanakan logika bisnisnya.
2. **Keterlacakan Sumber Data:** Angka ringkasan (Total SUM, Triwulan, Rekapitulasi) harus dapat ditelusuri ke rincian matra, batch, bulan, atau daftar nominatifnya.
3. **Fokus Perbandingan & Selisih:** Layar rekonsiliasi dan monitoring menonjolkan perbandingan dana (`Ditagih` vs `Diterima` vs `Selisih`) agar anomali langsung terlihat.
4. **Siap Validasi Stakeholder:** Menggunakan data realistis dan pratinjau surat dinas/ekspor agar diskusi penyelarasan BRD berjalan konkret.

