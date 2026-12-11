import React, { useState } from "react";
import {
  Users,
  FileText,
  CheckCircle2,
  AlertCircle,
  Download,
  Eye,
  Search,
  Check,
  RefreshCw,
  Building2,
  Calendar,
  Layers,
  ArrowRight,
  Shield,
  ShieldCheck,
  Sparkles,
  Database,
  FileCheck,
  FileSpreadsheet,
  Clock,
  Send,
  Lock,
  Wallet,
  Receipt
} from "lucide-react";
import { COLORS } from "../constants/colors";
import { Btn, Badge, PreviewModal } from "../components/common";

export const RekonsIuran = ({ onNavigateToKalkulator }) => {
  // Periode State
  const [selectedMonth, setSelectedMonth] = useState("2026-09");
  const [selectedYear, setSelectedYear] = useState("2026");

  // Tab State: "nota_dinas_inflow" | "data_kepesertaan" | "uji_kelayakan"
  const [activeTab, setActiveTab] = useState("nota_dinas_inflow");

  // Filter Matra
  const [filterMatra, setFilterMatra] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Syncing simulation
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccessMessage, setSyncSuccessMessage] = useState(null);

  // Preview Modal
  const [preview, setPreview] = useState(null);
  const [selectedPersonilModal, setSelectedPersonilModal] = useState(null);

  const fmtNum = (n) => Number(n || 0).toLocaleString("id-ID");
  const fmtB = (n) => `Rp ${Number(n || 0).toLocaleString("id-ID")}`;

  // =========================================================================
  // 1. DATASET LOG PENERIMAAN BERKAS & NOTA DINAS DARI DIVISI KEPESERTAAN
  // =========================================================================
  const notaDinasInflow = [
    {
      id: "ND-2026-09",
      periode: "September 2026",
      monthKey: "2026-09",
      noNotaDinas: "ND-342/KPS/IX/2026",
      tglDiterima: "10 September 2026",
      jam: "09:30 WIB",
      pengirim: "Divisi Kepesertaan ASABRI (Bagian Administrasi Kepesertaan)",
      perihal: "Penyampaian Data Kepesertaan Aktif & Rekapitulasi Gaji Pokok Personil Bulan September TA 2026",
      penerima: "Divisi Keuangan (Bagian Perhitungan & Rekonsiliasi Iuran)",
      verifikator: "Letkol Adm Hendra Prasetya / Ka. Bagian Iuran",
      totalJiwa: 1034500,
      totalGapok: 3248512000000,
      mutasiMasuk: 1240,
      mutasiPensiun: 1180,
      status: "Terverifikasi & Diterima",
      statusColor: "green",
      files: [
        { name: "Master_Kepesertaan_September_2026.xlsx", size: "48.2 MB" },
        { name: "Nota_Dinas_ND-342_Pengantar_Data.pdf", size: "2.4 MB" },
        { name: "Rekap_SK_Mutasi_Pensiun_TMT_Sep.pdf", size: "8.1 MB" }
      ],
      keterangan: "Data induk kepesertaan lengkap telah dipadankan dengan basis payroll satker dan siap diteruskan ke modul perhitungan iuran."
    },
    {
      id: "ND-2026-08",
      periode: "Agustus 2026",
      monthKey: "2026-08",
      noNotaDinas: "ND-289/KPS/VIII/2026",
      tglDiterima: "11 Agustus 2026",
      jam: "10:15 WIB",
      pengirim: "Divisi Kepesertaan ASABRI (Bagian Administrasi Kepesertaan)",
      perihal: "Penyampaian Data Kepesertaan Aktif & Rekapitulasi Gaji Pokok Personil Bulan Agustus TA 2026",
      penerima: "Divisi Keuangan (Bagian Perhitungan & Rekonsiliasi Iuran)",
      verifikator: "Letkol Adm Hendra Prasetya / Ka. Bagian Iuran",
      totalJiwa: 1034440,
      totalGapok: 3247920000000,
      mutasiMasuk: 980,
      mutasiPensiun: 1020,
      status: "Terverifikasi & Selesai",
      statusColor: "blue",
      files: [
        { name: "Master_Kepesertaan_Agustus_2026.xlsx", size: "48.0 MB" },
        { name: "Nota_Dinas_ND-289_Pengantar_Data.pdf", size: "2.3 MB" }
      ],
      keterangan: "Arsip data telah digunakan pada penerbitan Surat Tagihan dan BAR Agustus 2026."
    },
    {
      id: "ND-2026-07",
      periode: "Juli 2026",
      monthKey: "2026-07",
      noNotaDinas: "ND-241/KPS/VII/2026",
      tglDiterima: "10 Juli 2026",
      jam: "11:00 WIB",
      pengirim: "Divisi Kepesertaan ASABRI (Bagian Administrasi Kepesertaan)",
      perihal: "Penyampaian Data Kepesertaan Aktif & Rekapitulasi Gaji Pokok Personil Bulan Juli TA 2026",
      penerima: "Divisi Keuangan (Bagian Perhitungan & Rekonsiliasi Iuran)",
      verifikator: "Letkol Adm Hendra Prasetya / Ka. Bagian Iuran",
      totalJiwa: 1034120,
      totalGapok: 3246850000000,
      mutasiMasuk: 1450,
      mutasiPensiun: 890,
      status: "Terverifikasi & Selesai",
      statusColor: "blue",
      files: [
        { name: "Master_Kepesertaan_Juli_2026.xlsx", size: "47.9 MB" },
        { name: "Nota_Dinas_ND-241_Pengantar_Data.pdf", size: "2.1 MB" }
      ],
      keterangan: "Selesai direkonsiliasikan dengan penetapan SKP Kemenkeu."
    },
    {
      id: "ND-2026-06",
      periode: "Juni 2026",
      monthKey: "2026-06",
      noNotaDinas: "ND-198/KPS/VI/2026",
      tglDiterima: "10 Juni 2026",
      jam: "09:45 WIB",
      pengirim: "Divisi Kepesertaan ASABRI (Bagian Administrasi Kepesertaan)",
      perihal: "Penyampaian Data Kepesertaan Aktif & Rekapitulasi Gaji Pokok Personil Bulan Juni TA 2026",
      penerima: "Divisi Keuangan (Bagian Perhitungan & Rekonsiliasi Iuran)",
      verifikator: "Letkol Adm Hendra Prasetya / Ka. Bagian Iuran",
      totalJiwa: 1033890,
      totalGapok: 3245710000000,
      mutasiMasuk: 820,
      mutasiPensiun: 910,
      status: "Terverifikasi & Selesai",
      statusColor: "blue",
      files: [
        { name: "Master_Kepesertaan_Juni_2026.xlsx", size: "47.7 MB" }
      ],
      keterangan: "Arsip data lunas rekonsiliasi semester I 2026."
    }
  ];

  // Active Month Record
  const activeRecord = notaDinasInflow.find((n) => n.monthKey === selectedMonth) || notaDinasInflow[0];

  // =========================================================================
  // 2. DATASET DETAIL KEPESERTAAN PER MATRA (YANG DITERIMA DARI KEPESERTAAN)
  // =========================================================================
  const matraDataInflow = [
    {
      matraKey: "TNI_AD",
      namaMatra: "TNI Angkatan Darat (TNI AD)",
      badgeColor: "#15803D",
      bgColor: "#DCFCE7",
      kategoriBreakdown: [
        { kategori: "Prajurit TNI AD", strata: "Militer", jiwa: 305210, gapok: 966911720000, mutasiBaru: 420, pensiun: 380, tht: 31424630900, pensiunIuran: 45928306700, jkk: 5994852664, jkm: 7831984932 },
        { kategori: "PNS TNI AD", strata: "ASN", jiwa: 21436, gapok: 71961972000, mutasiBaru: 30, pensiun: 25, tht: 2338764090, pensiunIuran: 3418193670, jkk: 446164226, jkm: 582891973 },
        { kategori: "PPPK TNI AD", strata: "PPK (Non-pensiun)", jiwa: 8635, gapok: 27988308000, mutasiBaru: 15, pensiun: 0, tht: 0, pensiunIuran: 0, jkk: 173527510, jkm: 226705295 }
      ]
    },
    {
      matraKey: "TNI_AL",
      namaMatra: "TNI Angkatan Laut (TNI AL)",
      badgeColor: "#0284C7",
      bgColor: "#E0F2FE",
      kategoriBreakdown: [
        { kategori: "Prajurit TNI AL", strata: "Militer", jiwa: 132408, gapok: 425521168000, mutasiBaru: 180, pensiun: 160, tht: 13829437960, pensiunIuran: 20212255480, jkk: 2638231242, jkm: 3446721461 },
        { kategori: "PNS TNI AL", strata: "ASN", jiwa: 5922, gapok: 20167380000, mutasiBaru: 12, pensiun: 8, tht: 655439850, pensiunIuran: 957950550, jkk: 125037756, jkm: 163355778 },
        { kategori: "PPPK TNI AL", strata: "PPK (Non-pensiun)", jiwa: 1900, gapok: 5653452000, mutasiBaru: 5, pensiun: 0, tht: 0, pensiunIuran: 0, jkk: 35051402, jkm: 45792961 }
      ]
    },
    {
      matraKey: "TNI_AU",
      namaMatra: "TNI Angkatan Udara (TNI AU)",
      badgeColor: "#0F766E",
      bgColor: "#CCFBF1",
      kategoriBreakdown: [
        { kategori: "Prajurit TNI AU", strata: "Militer", jiwa: 36882, gapok: 121451600000, mutasiBaru: 65, pensiun: 55, tht: 3947177000, pensiunIuran: 5768951000, jkk: 753000000, jkm: 983758000 },
        { kategori: "PNS TNI AU", strata: "ASN", jiwa: 3020, gapok: 10320000000, mutasiBaru: 8, pensiun: 5, tht: 335400000, pensiunIuran: 490200000, jkk: 63984000, jkm: 83592000 },
        { kategori: "PPPK TNI AU", strata: "PPK (Non-pensiun)", jiwa: 1618, gapok: 15438400000, mutasiBaru: 10, pensiun: 0, tht: 0, pensiunIuran: 0, jkk: 95718080, jkm: 125051040 }
      ]
    },
    {
      matraKey: "MABES_TNI",
      namaMatra: "Mabes TNI",
      badgeColor: "#6B21A8",
      bgColor: "#F3E8FF",
      kategoriBreakdown: [
        { kategori: "Prajurit Mabes TNI", strata: "Militer", jiwa: 15420, gapok: 58354160000, mutasiBaru: 35, pensiun: 30, tht: 1896510200, pensiunIuran: 2771822600, jkk: 361795792, jkm: 472668696 },
        { kategori: "PNS Mabes TNI", strata: "ASN", jiwa: 2960, gapok: 9387712000, mutasiBaru: 6, pensiun: 4, tht: 305100640, pensiunIuran: 445916320, jkk: 58203814, jkm: 76040467 },
        { kategori: "PPPK Mabes TNI", strata: "PPK (Non-pensiun)", jiwa: 640, gapok: 3788128000, mutasiBaru: 2, pensiun: 0, tht: 0, pensiunIuran: 0, jkk: 23486394, jkm: 30683837 }
      ]
    },
    {
      matraKey: "POLRI",
      namaMatra: "Kepolisian Negara Republik Indonesia (POLRI)",
      badgeColor: "#B45309",
      bgColor: "#FEF3C7",
      kategoriBreakdown: [
        { kategori: "Anggota POLRI", strata: "Polri", jiwa: 432180, gapok: 1401200000000, mutasiBaru: 650, pensiun: 610, tht: 45539000000, pensiunIuran: 66557000000, jkk: 8687440000, jkm: 11349720000 },
        { kategori: "PNS Polri", strata: "ASN", jiwa: 18020, gapok: 59800000000, mutasiBaru: 40, pensiun: 35, tht: 1943500000, pensiunIuran: 2840500000, jkk: 370760000, jkm: 484380000 },
        { kategori: "PPPK Polri", strata: "PPK (Non-pensiun)", jiwa: 8000, gapok: 25200000000, mutasiBaru: 20, pensiun: 0, tht: 0, pensiunIuran: 0, jkk: 156240000, jkm: 204120000 }
      ]
    },
    {
      matraKey: "ASN_KEMHAN",
      namaMatra: "Kementerian Pertahanan (Kemhan)",
      badgeColor: "#374151",
      bgColor: "#F3F4F6",
      kategoriBreakdown: [
        { kategori: "PNS Kemhan", strata: "ASN", jiwa: 14233, gapok: 48725466000, mutasiBaru: 25, pensiun: 22, tht: 1583577645, pensiunIuran: 2314459635, jkk: 302097889, jkm: 394676275 },
        { kategori: "PPPK Kemhan", strata: "PPK (Non-pensiun)", jiwa: 5223, gapok: 16980000000, mutasiBaru: 12, pensiun: 0, tht: 0, pensiunIuran: 0, jkk: 105276000, jkm: 137538000 }
      ]
    }
  ];

  // Filter Matra
  const filteredMatra = matraDataInflow.filter((m) => {
    if (filterMatra !== "ALL" && m.matraKey !== filterMatra) return false;
    return true;
  });

  // Calculate Aggregates
  let grandTotalJiwa = 0;
  let grandTotalGapok = 0;
  let grandTotalMutasiMasuk = 0;
  let grandTotalPensiun = 0;

  filteredMatra.forEach((m) => {
    m.kategoriBreakdown.forEach((k) => {
      grandTotalJiwa += k.jiwa;
      grandTotalGapok += k.gapok;
      grandTotalMutasiMasuk += k.mutasiBaru;
      grandTotalPensiun += k.pensiun;
    });
  });

  // =========================================================================
  // 3. CHECKLIST INTEGRITAS & VALIDASI DATA KEPESERTAAN
  // =========================================================================
  const integrityChecklist = [
    {
      item: "Format & Validitas NIK 16 Digit",
      desc: "Pemadanan seluruh NIK personil dengan server Dukcapil Kemendagri",
      result: "1.034.500 / 1.034.500 NIK Valid (100%)",
      status: "Valid",
      color: "green"
    },
    {
      item: "Validitas Status Kepegawaian (NRP / NIP)",
      desc: "Verifikasi status personil militer aktif, ASN kemhan/polri, dan PPPK",
      result: "Seluruh personil berstatus kedinasan aktif tanpa gantung",
      status: "Valid",
      color: "green"
    },
    {
      item: "Pemetaan Kode Satker Pembayar Kemenkeu",
      desc: "Sinkronisasi kode satker pembayaran gaji induk dengan KPPN Jakarta II dkk",
      result: "1.428 Satker terpetakan sempurna ke kode KPPN pembayar",
      status: "Valid",
      color: "green"
    },
    {
      item: "Uji Duplikasi Data (De-duplication Check)",
      desc: "Memastikan tidak ada record personil ganda dalam database kepesertaan",
      result: "0 duplikasi ditemukan (Database Clean)",
      status: "Bersih",
      color: "green"
    },
    {
      item: "Validasi Tunjangan Keluarga (Keluarga/Anak)",
      desc: "Pengecekan batasan tunjangan istri/suami (10%) & anak (maksimal 2 anak)",
      result: "100% parameter tunjangan sesuai Peraturan Pemerintah",
      status: "Valid",
      color: "green"
    },
    {
      item: "Verifikasi Mutasi Personil TMT Bulan Berjalan",
      desc: "Pencatatan personil baru masuk (+1.240 jiwa) & personil pensiun (-1.180 jiwa)",
      result: "Rekap mutasi telah dilengkapi SK KASAD, KASAL, KASAU, dan Kapolri",
      status: "Lengkap",
      color: "green"
    }
  ];

  // Handler: Sinkronisasi API SIM Kepesertaan
  const handleTriggerSync = () => {
    setIsSyncing(true);
    setSyncSuccessMessage(null);
    setTimeout(() => {
      setIsSyncing(false);
      setSyncSuccessMessage("Sinkronisasi Berhasil! 1.034.500 data personil dari SIM-Kepesertaan telah terserap dan tervalidasi 100% ke database Divisi Keuangan.");
    }, 1200);
  };

  // Handler: Preview Nota Dinas
  const handleOpenNotaDinasPreview = (nd) => {
    setPreview({
      title: `Nota Dinas — ${nd.noNotaDinas}`,
      subtitle: `${nd.pengirim} • Periode ${nd.periode}`,
      type: "nota_dinas_kepesertaan",
      meta: {
        noNotaDinas: nd.noNotaDinas,
        tglDiterima: nd.tglDiterima,
        perihal: nd.perihal,
        pengirim: nd.pengirim,
        penerima: nd.penerima,
        totalJiwa: nd.totalJiwa,
        totalGapok: nd.totalGapok,
        files: nd.files,
        verifikator: nd.verifikator
      }
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, fontFamily: "inherit" }}>
      {/* Preview Modal */}
      <PreviewModal preview={preview} onClose={() => setPreview(null)} />

      {/* =========================================================================
          TOP BREADCRUMB & HEADER AREA
         ========================================================================= */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: COLORS.gray500, marginBottom: 8 }}>
          <span style={{ cursor: "pointer", color: COLORS.gray600, fontWeight: 500 }}>Administrasi Iuran Peserta</span>
          <span style={{ color: COLORS.gray400 }}>/</span>
          <span style={{ color: COLORS.gray900, fontWeight: 700 }}>Penerimaan Data Kepesertaan</span>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 12,
                background: "linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 10px rgba(30,64,175,0.25)"
              }}
            >
              <Database size={24} />
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: COLORS.gray900, letterSpacing: -0.4 }}>
                  Penerimaan Data Kepesertaan
                </h1>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    padding: "3px 10px",
                    borderRadius: 9999,
                    background: "#EFF6FF",
                    color: "#1E40AF",
                    border: "1px solid #BFDBFE"
                  }}
                >
                  FEED INFLOW: KEPESERTAAN ➔ KEUANGAN
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: COLORS.gray600, marginTop: 4 }}>
                Mencatat berkas, nota dinas, dan aliran data personil masuk dari <b>Divisi Kepesertaan</b> sebagai input resmi untuk perhitungan iuran.
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {/* Tombol Sinkronisasi API */}
            <button
              onClick={handleTriggerSync}
              disabled={isSyncing}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                background: COLORS.white,
                border: `1px solid ${COLORS.gray300}`,
                borderRadius: 8,
                color: COLORS.gray700,
                fontSize: 12.5,
                fontWeight: 600,
                cursor: isSyncing ? "wait" : "pointer",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                transition: "all 0.15s ease"
              }}
            >
              <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} color="#2563EB" />
              <span>{isSyncing ? "Menyerap Data API..." : "Tarik Data API Kepesertaan"}</span>
            </button>

            {/* Tombol Teruskan ke Perhitungan Iuran */}
            <button
              onClick={() => onNavigateToKalkulator ? onNavigateToKalkulator("tht_pensiun") : alert("Mengarahkan ke Modul Perhitungan Iuran...")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 16px",
                background: "linear-gradient(135deg, #059669 0%, #10B981 100%)",
                border: "none",
                borderRadius: 8,
                color: "#FFFFFF",
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 3px 8px rgba(16,185,129,0.3)",
                transition: "all 0.15s ease"
              }}
            >
              <span>Teruskan ke Perhitungan Iuran</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Sync Success Alert Notification */}
      {syncSuccessMessage && (
        <div
          style={{
            background: "#ECFDF5",
            border: "1px solid #86EFAC",
            borderRadius: 10,
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <CheckCircle2 size={18} color="#059669" />
            <span style={{ fontSize: 13, color: "#065F46", fontWeight: 600 }}>{syncSuccessMessage}</span>
          </div>
          <button
            onClick={() => setSyncSuccessMessage(null)}
            style={{ background: "none", border: "none", color: "#059669", cursor: "pointer", fontWeight: 700 }}
          >
            ✕
          </button>
        </div>
      )}

      {/* =========================================================================
          KEY SUMMARY METRICS (CARDS)
         ========================================================================= */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: 14
        }}
      >
        <div
          style={{
            background: "#FFFFFF",
            padding: "16px 20px",
            borderRadius: 12,
            border: `1px solid ${COLORS.gray200}`,
            boxShadow: "0 1px 3px rgba(0,0,0,0.03)"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: COLORS.gray500, textTransform: "uppercase" }}>
              Total Personil Masuk (Jiwa)
            </span>
            <Users size={18} color="#2563EB" />
          </div>
          <div style={{ fontSize: 22, fontWeight: 900, color: COLORS.gray900, marginTop: 6 }}>
            {fmtNum(activeRecord.totalJiwa)} <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.gray500 }}>jiwa</span>
          </div>
          <div style={{ fontSize: 11.5, color: "#059669", marginTop: 4, fontWeight: 600 }}>
            ✓ Terdaftar Aktif di SIM Kepesertaan
          </div>
        </div>

        <div
          style={{
            background: "#FFFFFF",
            padding: "16px 20px",
            borderRadius: 12,
            border: `1px solid ${COLORS.gray200}`,
            boxShadow: "0 1px 3px rgba(0,0,0,0.03)"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: COLORS.gray500, textTransform: "uppercase" }}>
              Basis Payroll &amp; Penghasilan
            </span>
            <Wallet size={18} color="#059669" />
          </div>
          <div style={{ fontSize: 18, fontWeight: 900, color: COLORS.gray900, marginTop: 6, fontFamily: "monospace" }}>
            {fmtB(activeRecord.totalGapok)}
          </div>
          <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 4 }}>
            Gapok (JKK/JKM) &bull; Penghasilan DPI THT/Pens: <b>{fmtB(Math.round(activeRecord.totalGapok * 1.14))}</b>
          </div>
        </div>

        <div
          style={{
            background: "#FFFFFF",
            padding: "16px 20px",
            borderRadius: 12,
            border: `1px solid ${COLORS.gray200}`,
            boxShadow: "0 1px 3px rgba(0,0,0,0.03)"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: COLORS.gray500, textTransform: "uppercase" }}>
              Nota Dinas Pengantar
            </span>
            <FileText size={18} color="#7C3AED" />
          </div>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#7C3AED", marginTop: 6, fontFamily: "monospace" }}>
            {activeRecord.noNotaDinas}
          </div>
          <div style={{ fontSize: 11.5, color: COLORS.gray500, marginTop: 4 }}>
            Diterima: <b>{activeRecord.tglDiterima}</b>
          </div>
        </div>

        <div
          style={{
            background: "#FFFFFF",
            padding: "16px 20px",
            borderRadius: 12,
            border: `1px solid #86EFAC`,
            boxShadow: "0 1px 3px rgba(0,0,0,0.03)"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "#065F46", textTransform: "uppercase" }}>
              Status Uji Kelayakan Data
            </span>
            <ShieldCheck size={18} color="#059669" />
          </div>
          <div style={{ fontSize: 18, fontWeight: 900, color: "#065F46", marginTop: 6 }}>
            100% Lulus Validasi
          </div>
          <div style={{ fontSize: 11.5, color: "#059669", marginTop: 4, fontWeight: 600 }}>
            Siap Dihitung &amp; Direkonsiliasi
          </div>
        </div>
      </div>

      {/* =========================================================================
          TAB NAVIGATION IN PENERIMAAN DATA KEPESERTAAN
         ========================================================================= */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          borderBottom: `2px solid ${COLORS.gray200}`,
          paddingBottom: 0
        }}
      >
        {[
          {
            id: "nota_dinas_inflow",
            label: "Log Penerimaan Berkas & Nota Dinas",
            sub: "Daftar Serah Terima Data Bulanan",
            icon: FileCheck
          },
          {
            id: "data_kepesertaan",
            label: "Rekap Data Kepesertaan yang Diterima",
            sub: "Komposisi Matra & Strata Pangkat",
            icon: Users
          },
          {
            id: "uji_kelayakan",
            label: "Uji Kelayakan & Integritas Data",
            sub: "Validasi NIK, NRP & De-duplikasi",
            icon: ShieldCheck
          }
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          const IconComp = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "11px 18px",
                border: "none",
                borderBottom: isActive ? `3px solid #2563EB` : "3px solid transparent",
                background: isActive ? "#EFF6FF" : "transparent",
                color: isActive ? "#1D4ED8" : COLORS.gray600,
                fontWeight: isActive ? 800 : 600,
                fontSize: 13,
                cursor: "pointer",
                borderRadius: "8px 8px 0 0",
                transition: "all 0.15s ease"
              }}
            >
              <IconComp size={16} color={isActive ? "#2563EB" : COLORS.gray400} />
              <div style={{ textAlign: "left" }}>
                <div>{tab.label}</div>
                <div style={{ fontSize: 10.5, fontWeight: 500, color: isActive ? "#3B82F6" : COLORS.gray400 }}>
                  {tab.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* =========================================================================
          TAB 1: LOG PENERIMAAN BERKAS & NOTA DINAS DARI DIVISI KEPESERTAAN
         ========================================================================= */}
      {activeTab === "nota_dinas_inflow" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              border: `1px solid ${COLORS.gray200}`,
              overflow: "hidden",
              boxShadow: "0 1px 3px rgba(0,0,0,0.03)"
            }}
          >
            <div
              style={{
                padding: "14px 18px",
                background: "#F8FAFC",
                borderBottom: `1px solid ${COLORS.gray200}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.gray900 }}>
                  Daftar Serah Terima Berkas &amp; Nota Dinas Kepesertaan TA 2026
                </div>
                <div style={{ fontSize: 11.5, color: COLORS.gray500 }}>
                  Riwayat penyerahan feed data personil dari Divisi Kepesertaan ke Divisi Keuangan
                </div>
              </div>

              <Btn
                size="sm"
                variant="outline"
                onClick={() => {
                  alert("Mengekspor daftar arsip penerimaan nota dinas ke Excel...");
                }}
              >
                <Download size={13} style={{ marginRight: 4 }} />
                Ekspor Daftar Berkas (.xlsx)
              </Btn>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
                <thead>
                  <tr style={{ background: "#F1F5F9", color: COLORS.gray700, textAlign: "left" }}>
                    <th style={{ padding: "11px 16px", borderBottom: `1px solid ${COLORS.gray200}` }}>Periode &amp; No. Nota Dinas</th>
                    <th style={{ padding: "11px 16px", borderBottom: `1px solid ${COLORS.gray200}` }}>Tanggal Diterima</th>
                    <th style={{ padding: "11px 16px", borderBottom: `1px solid ${COLORS.gray200}` }}>Perihal Dokumen</th>
                    <th style={{ padding: "11px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Jumlah Jiwa</th>
                    <th style={{ padding: "11px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Total Gaji Pokok</th>
                    <th style={{ padding: "11px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "center" }}>Lampiran</th>
                    <th style={{ padding: "11px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "center" }}>Status</th>
                    <th style={{ padding: "11px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "center" }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {notaDinasInflow.map((row) => {
                    const isSelected = selectedMonth === row.monthKey;
                    return (
                      <tr
                        key={row.id}
                        style={{
                          borderBottom: `1px solid ${COLORS.gray100}`,
                          background: isSelected ? "#F0F7FF" : "transparent",
                          transition: "background 0.15s"
                        }}
                      >
                        {/* No Nota Dinas */}
                        <td style={{ padding: "13px 16px" }}>
                          <div style={{ fontWeight: 800, color: COLORS.gray900 }}>{row.periode}</div>
                          <div style={{ fontFamily: "monospace", fontSize: 11.5, color: "#2563EB", fontWeight: 700, marginTop: 2 }}>
                            {row.noNotaDinas}
                          </div>
                        </td>

                        {/* Tanggal */}
                        <td style={{ padding: "13px 16px", color: COLORS.gray700 }}>
                          <div>{row.tglDiterima}</div>
                          <div style={{ fontSize: 11, color: COLORS.gray400 }}>{row.jam}</div>
                        </td>

                        {/* Perihal */}
                        <td style={{ padding: "13px 16px", maxWidth: 280, color: COLORS.gray800 }}>
                          <div style={{ lineHeight: 1.4 }}>{row.perihal}</div>
                          <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 3 }}>
                            Verifikator: <b>{row.verifikator}</b>
                          </div>
                        </td>

                        {/* Jumlah Jiwa */}
                        <td style={{ padding: "13px 16px", textAlign: "right", fontFamily: "monospace", fontWeight: 800 }}>
                          {fmtNum(row.totalJiwa)} <span style={{ fontSize: 11, color: COLORS.gray500 }}>jiwa</span>
                        </td>

                        {/* Total Gapok */}
                        <td style={{ padding: "13px 16px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: COLORS.gray900 }}>
                          {fmtB(row.totalGapok)}
                        </td>

                        {/* Lampiran Files */}
                        <td style={{ padding: "13px 16px", textAlign: "center" }}>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: 6,
                              background: "#F1F5F9",
                              color: COLORS.gray700
                            }}
                          >
                            {row.files.length} Berkas Lampiran
                          </span>
                        </td>

                        {/* Status */}
                        <td style={{ padding: "13px 16px", textAlign: "center" }}>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 800,
                              padding: "3px 10px",
                              borderRadius: 9999,
                              background: row.statusColor === "green" ? "#ECFDF5" : "#EFF6FF",
                              color: row.statusColor === "green" ? "#065F46" : "#1E40AF",
                              border: `1px solid ${row.statusColor === "green" ? "#A7F3D0" : "#BFDBFE"}`
                            }}
                          >
                            ✓ {row.status}
                          </span>
                        </td>

                        {/* Aksi */}
                        <td style={{ padding: "13px 16px", textAlign: "center" }}>
                          <div style={{ display: "inline-flex", gap: 6 }}>
                            <button
                              onClick={() => handleOpenNotaDinasPreview(row)}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                padding: "5px 10px",
                                borderRadius: 6,
                                border: `1px solid ${COLORS.gray300}`,
                                background: COLORS.white,
                                fontSize: 11.5,
                                fontWeight: 600,
                                color: COLORS.gray700,
                                cursor: "pointer"
                              }}
                            >
                              <Eye size={12} />
                              <span>Lihat Nota Dinas</span>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedMonth(row.monthKey);
                                setActiveTab("data_kepesertaan");
                              }}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                padding: "5px 10px",
                                borderRadius: 6,
                                border: "1px solid #BFDBFE",
                                background: "#EFF6FF",
                                fontSize: 11.5,
                                fontWeight: 700,
                                color: "#1E40AF",
                                cursor: "pointer"
                              }}
                            >
                              <span>Lihat Data</span>
                              <ArrowRight size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: REKAP DATA KEPESERTAAN YANG DITERIMA (PER MATRA & PANGKAT)
         ========================================================================= */}
      {activeTab === "data_kepesertaan" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Filter Bar */}
          <div
            style={{
              background: "#FFFFFF",
              padding: "12px 16px",
              borderRadius: 10,
              border: `1px solid ${COLORS.gray200}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.gray600 }}>Filter Matra:</span>
              <div style={{ display: "inline-flex", background: "#F1F5F9", padding: 3, borderRadius: 8, gap: 2, flexWrap: "wrap" }}>
                {[
                  { k: "ALL", l: "Semua Matra" },
                  { k: "TNI_AD", l: "TNI AD" },
                  { k: "TNI_AL", l: "TNI AL" },
                  { k: "TNI_AU", l: "TNI AU" },
                  { k: "MABES_TNI", l: "Mabes TNI" },
                  { k: "POLRI", l: "POLRI" },
                  { k: "ASN_KEMHAN", l: "Kemhan" }
                ].map((m) => (
                  <button
                    key={m.k}
                    onClick={() => setFilterMatra(m.k)}
                    style={{
                      padding: "4px 10px",
                      borderRadius: 6,
                      border: "none",
                      cursor: "pointer",
                      fontSize: 11.5,
                      fontWeight: 700,
                      background: filterMatra === m.k ? COLORS.white : "transparent",
                      color: filterMatra === m.k ? "#1E40AF" : COLORS.gray600,
                      boxShadow: filterMatra === m.k ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                    }}
                  >
                    {m.l}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ position: "relative", minWidth: 260 }}>
              <Search size={14} color={COLORS.gray400} style={{ position: "absolute", left: 10, top: 10 }} />
              <input
                type="text"
                placeholder="Cari matra atau kategori personil..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  padding: "7px 10px 7px 32px",
                  borderRadius: 6,
                  border: `1px solid ${COLORS.gray300}`,
                  fontSize: 12,
                  width: "100%",
                  outline: "none"
                }}
              />
            </div>
          </div>

          {/* Matra Breakdown Tables */}
          {filteredMatra.map((matra) => {
            const subtotalJiwa = matra.kategoriBreakdown.reduce((acc, k) => acc + k.jiwa, 0);
            const subtotalGapok = matra.kategoriBreakdown.reduce((acc, k) => acc + k.gapok, 0);
            const subtotalMutasiMasuk = matra.kategoriBreakdown.reduce((acc, k) => acc + k.mutasiBaru, 0);
            const subtotalPensiun = matra.kategoriBreakdown.reduce((acc, k) => acc + k.pensiun, 0);

            return (
              <div
                key={matra.matraKey}
                style={{
                  background: "#FFFFFF",
                  borderRadius: 12,
                  border: `1px solid ${COLORS.gray200}`,
                  overflow: "hidden",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.03)"
                }}
              >
                {/* Header Matra */}
                <div
                  style={{
                    padding: "12px 18px",
                    background: "#F8FAFC",
                    borderBottom: `1px solid ${COLORS.gray200}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        padding: "3px 10px",
                        borderRadius: 6,
                        background: matra.bgColor,
                        color: matra.badgeColor
                      }}
                    >
                      {matra.namaMatra}
                    </span>
                    <span style={{ fontSize: 12, color: COLORS.gray500 }}>
                      Subtotal: <b>{fmtNum(subtotalJiwa)} jiwa</b> &bull; Gapok: <b>{fmtB(subtotalGapok)}</b> &bull; Penghasilan DPI: <b>{fmtB(Math.round(subtotalGapok * 1.14))}</b>
                    </span>
                  </div>

                  <div style={{ fontSize: 11.5, color: COLORS.gray600 }}>
                    Mutasi Masuk: <b style={{ color: "#059669" }}>+{fmtNum(subtotalMutasiMasuk)}</b> &bull; Pensiun: <b style={{ color: "#DC2626" }}>-{fmtNum(subtotalPensiun)}</b>
                  </div>
                </div>

                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
                    <thead>
                      <tr style={{ background: "#F1F5F9", color: COLORS.gray700, textAlign: "left" }}>
                        <th style={{ padding: "10px 16px", borderBottom: `1px solid ${COLORS.gray200}` }}>Kategori Personil</th>
                        <th style={{ padding: "10px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "center" }}>Strata</th>
                        <th style={{ padding: "10px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Jumlah Jiwa</th>
                        <th style={{ padding: "10px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Mutasi Masuk</th>
                        <th style={{ padding: "10px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Pensiun (Keluar)</th>
                        <th style={{ padding: "10px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>
                          <div>Gaji Pokok (Rp)</div>
                          <div style={{ fontSize: 9.5, fontWeight: 500, color: COLORS.gray400 }}>Basis JKK &amp; JKM</div>
                        </th>
                        <th style={{ padding: "10px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>
                          <div>Penghasilan Tetap (Rp)</div>
                          <div style={{ fontSize: 9.5, fontWeight: 500, color: "#2563EB" }}>DPI THT &amp; Pens (GP+Tunj)</div>
                        </th>
                        <th style={{ padding: "10px 16px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "center" }}>Status Data</th>
                      </tr>
                    </thead>
                    <tbody>
                      {matra.kategoriBreakdown.map((row, idx) => (
                        <tr
                          key={idx}
                          style={{
                            borderBottom: `1px solid ${COLORS.gray100}`,
                            transition: "background 0.15s"
                          }}
                        >
                          <td style={{ padding: "11px 16px", fontWeight: 700, color: COLORS.gray900 }}>
                            {row.kategori}
                          </td>
                          <td style={{ padding: "11px 16px", textAlign: "center" }}>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                padding: "2px 8px",
                                borderRadius: 4,
                                background: "#F1F5F9",
                                color: COLORS.gray700
                              }}
                            >
                              {row.strata}
                            </span>
                          </td>
                          <td style={{ padding: "11px 16px", textAlign: "right", fontFamily: "monospace", fontWeight: 800 }}>
                            {fmtNum(row.jiwa)} <span style={{ fontSize: 11, color: COLORS.gray500 }}>jiwa</span>
                          </td>
                          <td style={{ padding: "11px 16px", textAlign: "right", fontFamily: "monospace", color: "#059669", fontWeight: 700 }}>
                            +{fmtNum(row.mutasiBaru)}
                          </td>
                          <td style={{ padding: "11px 16px", textAlign: "right", fontFamily: "monospace", color: "#DC2626", fontWeight: 700 }}>
                            -{fmtNum(row.pensiun)}
                          </td>
                          <td style={{ padding: "11px 16px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: COLORS.gray900 }}>
                            {fmtB(row.gapok)}
                          </td>
                          <td style={{ padding: "11px 16px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#1E3A8A" }}>
                            <div>{fmtB(Math.round(row.gapok * 1.14))}</div>
                            <div style={{ fontSize: 9.5, color: COLORS.gray400 }}>GP + Tunj. Klg</div>
                          </td>
                          <td style={{ padding: "11px 16px", textAlign: "center" }}>
                            <span
                              style={{
                                fontSize: 10.5,
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: 9999,
                                background: "#ECFDF5",
                                color: "#065F46",
                                border: "1px solid #A7F3D0"
                              }}
                            >
                              ✓ Tervalidasi
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          TAB 3: UJI KELAYAKAN & INTEGRITAS DATA KEPESERTAAN
         ========================================================================= */}
      {activeTab === "uji_kelayakan" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              border: `1px solid ${COLORS.gray200}`,
              overflow: "hidden",
              boxShadow: "0 1px 3px rgba(0,0,0,0.03)"
            }}
          >
            <div
              style={{
                padding: "14px 18px",
                background: "#F8FAFC",
                borderBottom: `1px solid ${COLORS.gray200}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.gray900 }}>
                  Hasil Pengecekan Integritas Data Kepesertaan Periode September 2026
                </div>
                <div style={{ fontSize: 11.5, color: COLORS.gray500 }}>
                  Pemeriksaan parameter NIK, NIP/NRP, status aktif, batasan tunjangan keluarga, dan de-duplikasi
                </div>
              </div>

              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 800,
                  padding: "4px 12px",
                  borderRadius: 9999,
                  background: "#ECFDF5",
                  color: "#065F46",
                  border: "1px solid #86EFAC"
                }}
              >
                100% SIAP DIHITUNG
              </span>
            </div>

            <div style={{ padding: "16px 20px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {integrityChecklist.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "12px 16px",
                      borderRadius: 8,
                      background: "#F8FAFC",
                      border: `1px solid ${COLORS.gray200}`
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          background: "#ECFDF5",
                          color: "#059669",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center"
                        }}
                      >
                        <CheckCircle2 size={18} />
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.gray900 }}>
                          {item.item}
                        </div>
                        <div style={{ fontSize: 11.5, color: COLORS.gray500, marginTop: 2 }}>
                          {item.desc}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: COLORS.gray800 }}>
                        {item.result}
                      </div>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: "1px 6px",
                          borderRadius: 4,
                          background: "#DCFCE7",
                          color: "#15803D",
                          display: "inline-block",
                          marginTop: 3
                        }}
                      >
                        ✓ {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          FOOTER BRIDGE TO KALKULATOR IURAN (WORKFLOW HAND-OFF)
         ========================================================================= */}
      <div
        style={{
          background: "linear-gradient(135deg, #1E3A8A 0%, #1E40AF 100%)",
          borderRadius: 14,
          padding: "20px 24px",
          color: "#FFFFFF",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          boxShadow: "0 4px 14px rgba(30,58,138,0.25)"
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 16, fontWeight: 800 }}>
              Data Kepesertaan Telah Diverifikasi &amp; Siap Dihitung
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: 9999,
                background: "#10B981",
                color: "#FFFFFF"
              }}
            >
              TAHAP 1 SELESAI
            </span>
          </div>
          <div style={{ fontSize: 12.5, color: "#BFDBFE", marginTop: 4 }}>
            Lanjutkan ke modul <b>Perhitungan Iuran</b> untuk membandingkan SKP Kemenkeu, data BNBA gaji satker, dan dana yang ditagihkan.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <button
            onClick={() => onNavigateToKalkulator ? onNavigateToKalkulator("tht_pensiun") : alert("Membuka Perhitungan THT/Pensiun...")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "9px 16px",
              background: "#FFFFFF",
              border: "none",
              borderRadius: 8,
              color: "#1E3A8A",
              fontSize: 12.5,
              fontWeight: 800,
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
              transition: "transform 0.1s"
            }}
          >
            <Shield size={14} color="#1E40AF" />
            <span>Hitung THT / Pensiun</span>
          </button>

          <button
            onClick={() => onNavigateToKalkulator ? onNavigateToKalkulator("jkk") : alert("Membuka Perhitungan JKK...")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "9px 16px",
              background: "#10B981",
              border: "none",
              borderRadius: 8,
              color: "#FFFFFF",
              fontSize: 12.5,
              fontWeight: 800,
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
              transition: "transform 0.1s"
            }}
          >
            <Wallet size={14} color="#FFFFFF" />
            <span>Hitung JKK</span>
          </button>

          <button
            onClick={() => onNavigateToKalkulator ? onNavigateToKalkulator("jkm") : alert("Membuka Perhitungan JKM...")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "9px 16px",
              background: "#14B8A6",
              border: "none",
              borderRadius: 8,
              color: "#FFFFFF",
              fontSize: 12.5,
              fontWeight: 800,
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
              transition: "transform 0.1s"
            }}
          >
            <ShieldCheck size={14} color="#FFFFFF" />
            <span>Hitung JKM</span>
          </button>
        </div>
      </div>
    </div>
  );
};
