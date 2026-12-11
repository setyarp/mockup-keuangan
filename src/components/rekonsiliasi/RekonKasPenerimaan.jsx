import React, { useState, Fragment } from "react";
import {
  Wallet,
  Landmark,
  CheckCircle2,
  AlertCircle,
  Search,
  Download,
  Eye,
  Copy,
  Check,
  Filter,
  ArrowUpRight,
  Shield,
  ShieldCheck,
  Building2,
  FileSpreadsheet,
  Calendar,
  ChevronDown,
  ChevronRight,
  X
} from "lucide-react";
import { COLORS } from "../../constants/colors";
import { Table, Badge, Btn } from "../common";

export const RekonKasPenerimaan = ({
  selectedMonth = "2026-09",
  namaBulan = "September 2026",
  onOpenPreview,
  allowedPrograms = null,
  title = null,
  subtitle = null,
  badgeText = null,
  kolomNilaiSistemHeader = null,
  noSuratHeader = null,
  hideProgramFilter = false,
  hideBanner = false
}) => {
  const [selectedBatch, setSelectedBatch] = useState("ALL"); // ALL | BATCH_1 | BATCH_2
  const [filterProgram, setFilterProgram] = useState("ALL"); // ALL | JKK | JKM | THT | PENSIUN
  const [filterMatra, setFilterMatra] = useState("ALL"); // ALL | TNI | POLRI
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSP2DModal, setSelectedSP2DModal] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [expandedGroups, setExpandedGroups] = useState({});

  const toggleGroup = (id) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const fmtB = (n) => `Rp ${Number(n || 0).toLocaleString("id-ID")}`;

  // =========================================================================
  // DATASET KOMPARASI PENERIMAAN KAS (HEADER–DETAIL / SUM + BREAKDOWN)
  // - THT, JKK, JKM: disimpan sebagai Total (SUM TNI + POLRI) dengan breakdown
  // - PENSIUN: disimpan terpisah per matra (tidak di-SUM)
  // =========================================================================
  const kasData = [
    // JKK — TOTAL SUM (TNI + POLRI)
    {
      id: "KAS-JKK-SUM",
      isSumGroup: true,
      program: "JKK",
      programLabel: "JKK (0,62%) • Total SUM",
      matra: "ALL",
      matraLabel: "TNI & POLRI (Gabungan)",
      pilar: "JKK (Total TNI + Polri)",
      noSuratTagihan: "002/ASABRI/TGH-JKK/VII/2026",
      tglSurat: "15 Juli 2026",
      noSP2D: "SP2D-260728-004128",
      tglCair: "28 Juli 2026",
      bankTujuan: "Bank Mandiri - Rek. Giro 120-00-1122334-5",
      ntpn: "9812480192309123",
      nilaiSistem: 2630000000,
      nilaiDiterima: 2630000000,
      selisih: 0,
      status: "Match",
      keterangan: "Total SP2D JKK klop 100% dengan Surat Tagihan JKK (SUM TNI & Polri)",
      breakdown: [
        {
          id: "KAS-JKK-TNI",
          program: "JKK",
          programLabel: "JKK (0,62%)",
          matra: "TNI",
          matraLabel: "TNI & ASN Kemhan",
          pilar: "JKK TNI",
          noSuratTagihan: "002/ASABRI/TGH-JKK/VII/2026",
          tglSurat: "15 Juli 2026",
          noSP2D: "SP2D-260728-004128",
          tglCair: "28 Juli 2026",
          bankTujuan: "Bank Mandiri - Rek. Giro 120-00-1122334-5",
          ntpn: "9812480192309123",
          nilaiSistem: 1223040000,
          nilaiDiterima: 1223040000,
          selisih: 0,
          status: "Match",
          keterangan: "Breakdown JKK TNI & ASN Kemhan klop 100%"
        },
        {
          id: "KAS-JKK-POLRI",
          program: "JKK",
          programLabel: "JKK (0,62%)",
          matra: "POLRI",
          matraLabel: "POLRI & PNS Polri",
          pilar: "JKK Polri",
          noSuratTagihan: "002/ASABRI/TGH-JKK/VII/2026",
          tglSurat: "15 Juli 2026",
          noSP2D: "SP2D-260728-004128",
          tglCair: "28 Juli 2026",
          bankTujuan: "Bank Mandiri - Rek. Giro 120-00-1122334-5",
          ntpn: "9812480192309124",
          nilaiSistem: 1406960000,
          nilaiDiterima: 1406960000,
          selisih: 0,
          status: "Match",
          keterangan: "Breakdown JKK POLRI & PNS Polri klop 100%"
        }
      ]
    },

    // JKM — TOTAL SUM (TNI + POLRI)
    {
      id: "KAS-JKM-SUM",
      isSumGroup: true,
      program: "JKM",
      programLabel: "JKM (0,81%) • Total SUM",
      matra: "ALL",
      matraLabel: "TNI & POLRI (Gabungan)",
      pilar: "JKM (Total TNI + Polri)",
      noSuratTagihan: "003/ASABRI/TGH-JKM/VII/2026",
      tglSurat: "15 Juli 2026",
      noSP2D: "SP2D-260728-004129",
      tglCair: "28 Juli 2026",
      bankTujuan: "Bank Mandiri - Rek. Giro 120-00-1122334-5",
      ntpn: "9812480192309125",
      nilaiSistem: 2209960000,
      nilaiDiterima: 2209960000,
      selisih: 0,
      status: "Match",
      keterangan: "Total SP2D JKM klop 100% dengan Surat Tagihan JKM (SUM TNI & Polri)",
      breakdown: [
        {
          id: "KAS-JKM-TNI",
          program: "JKM",
          programLabel: "JKM (0,81%)",
          matra: "TNI",
          matraLabel: "TNI & ASN Kemhan",
          pilar: "JKM TNI",
          noSuratTagihan: "003/ASABRI/TGH-JKM/VII/2026",
          tglSurat: "15 Juli 2026",
          noSP2D: "SP2D-260728-004129",
          tglCair: "28 Juli 2026",
          bankTujuan: "Bank Mandiri - Rek. Giro 120-00-1122334-5",
          ntpn: "9812480192309125",
          nilaiSistem: 1019200000,
          nilaiDiterima: 1019200000,
          selisih: 0,
          status: "Match",
          keterangan: "Breakdown JKM TNI & ASN Kemhan klop 100%"
        },
        {
          id: "KAS-JKM-POLRI",
          program: "JKM",
          programLabel: "JKM (0,81%)",
          matra: "POLRI",
          matraLabel: "POLRI & PNS Polri",
          pilar: "JKM Polri",
          noSuratTagihan: "003/ASABRI/TGH-JKM/VII/2026",
          tglSurat: "15 Juli 2026",
          noSP2D: "SP2D-260728-004129",
          tglCair: "28 Juli 2026",
          bankTujuan: "Bank Mandiri - Rek. Giro 120-00-1122334-5",
          ntpn: "9812480192309126",
          nilaiSistem: 1190760000,
          nilaiDiterima: 1190760000,
          selisih: 0,
          status: "Match",
          keterangan: "Breakdown JKM POLRI & PNS Polri klop 100%"
        }
      ]
    },

    // THT BATCH 1 — TOTAL SUM (TNI + POLRI)
    {
      id: "KAS-THT-SUM-B1",
      isSumGroup: true,
      program: "THT",
      batch: "BATCH_1",
      batchLabel: "Batch 1 (Gaji Induk)",
      programLabel: "THT (3,25%) • Total SUM",
      matra: "ALL",
      matraLabel: "TNI & POLRI (Gabungan)",
      pilar: "THT (Total TNI + Polri) - Gaji Induk",
      noSuratTagihan: "1180/KU.06.06/KMR.N/IX/2026",
      tglSurat: "1 September 2026",
      noSP2D: "SP2D-260905-001201",
      tglCair: "5 September 2026",
      bankTujuan: "Bank Mandiri - Rek. Giro Penampungan Iuran Kemenkeu",
      ntpn: "7712390192301101",
      nilaiSistem: 40840575000,
      nilaiDiterima: 40840575000,
      selisih: 0,
      status: "Match",
      keterangan: "Total SKP THT Batch 1 (SUM TNI & Polri) klop 100% dengan SP2D",
      breakdown: [
        {
          id: "KAS-THT-TNI-B1",
          program: "THT",
          batch: "BATCH_1",
          batchLabel: "Batch 1 (Gaji Induk)",
          programLabel: "THT (3,25%)",
          matra: "TNI",
          matraLabel: "TNI & ASN Kemhan",
          pilar: "THT TNI - Gaji Induk",
          noSuratTagihan: "1180/KU.06.06/KMR.N/IX/2026",
          tglSurat: "1 September 2026",
          noSP2D: "SP2D-260905-001201",
          tglCair: "5 September 2026",
          bankTujuan: "Bank Mandiri - Rek. Giro Penampungan Iuran Kemenkeu",
          ntpn: "7712390192301101",
          nilaiSistem: 27255700000,
          nilaiDiterima: 27255700000,
          selisih: 0,
          status: "Match",
          keterangan: "Sesuai penetapan SKP Kemenkeu S-180/PB.2/2026 (Batch 1 Gaji Induk)"
        },
        {
          id: "KAS-THT-POLRI-B1",
          program: "THT",
          batch: "BATCH_1",
          batchLabel: "Batch 1 (Gaji Induk)",
          programLabel: "THT (3,25%)",
          matra: "POLRI",
          matraLabel: "POLRI & PNS Polri",
          pilar: "THT POLRI - Gaji Induk",
          noSuratTagihan: "1180/KU.06.06/KMR.N/IX/2026",
          tglSurat: "1 September 2026",
          noSP2D: "SP2D-260905-001201",
          tglCair: "5 September 2026",
          bankTujuan: "Bank Mandiri - Rek. Giro Penampungan Iuran Kemenkeu",
          ntpn: "7712390192301102",
          nilaiSistem: 13584875000,
          nilaiDiterima: 13584875000,
          selisih: 0,
          status: "Match",
          keterangan: "Sesuai penetapan SKP Kemenkeu S-180/PB.2/2026 (Batch 1 Gaji Induk)"
        }
      ]
    },

    // PENSIUN BATCH 1 — TERPISAH PER MATRA (TIDAK DI-SUM)
    {
      id: "KAS-PEN-TNI-B1",
      isSumGroup: false,
      program: "PENSIUN",
      batch: "BATCH_1",
      batchLabel: "Batch 1 (Gaji Induk)",
      programLabel: "Pensiun (4,75%)",
      matra: "TNI",
      matraLabel: "TNI & ASN Kemhan",
      pilar: "Pensiun TNI - Gaji Induk",
      noSuratTagihan: "1182/KU.06.06/KMR.N/IX/2026",
      tglSurat: "1 September 2026",
      noSP2D: "SP2D-260905-001203",
      tglCair: "5 September 2026",
      bankTujuan: "Bank BNI - Rek. Giro Penampungan Iuran Kemenkeu",
      ntpn: "7712390192301103",
      nilaiSistem: 39833050000,
      nilaiDiterima: 39833050000,
      selisih: 0,
      status: "Match",
      keterangan: "Sesuai penetapan SKP Kemenkeu S-180/PB.2/2026 (Batch 1 Gaji Induk)"
    },
    {
      id: "KAS-PEN-POLRI-B1",
      isSumGroup: false,
      program: "PENSIUN",
      batch: "BATCH_1",
      batchLabel: "Batch 1 (Gaji Induk)",
      programLabel: "Pensiun (4,75%)",
      matra: "POLRI",
      matraLabel: "POLRI & PNS Polri",
      pilar: "Pensiun POLRI - Gaji Induk",
      noSuratTagihan: "1183/KU.06.06/KMR.N/IX/2026",
      tglSurat: "1 September 2026",
      noSP2D: "SP2D-260905-001204",
      tglCair: "5 September 2026",
      bankTujuan: "Bank BNI - Rek. Giro Penampungan Iuran Kemenkeu",
      ntpn: "7712390192301104",
      nilaiSistem: 19868775000,
      nilaiDiterima: 19868775000,
      selisih: 0,
      status: "Match",
      keterangan: "Sesuai penetapan SKP Kemenkeu S-180/PB.2/2026 (Batch 1 Gaji Induk)"
    },

    // THT BATCH 2 — TOTAL SUM (TNI + POLRI)
    {
      id: "KAS-THT-SUM-B2",
      isSumGroup: true,
      program: "THT",
      batch: "BATCH_2",
      batchLabel: "Batch 2 (Gaji Susulan)",
      programLabel: "THT (3,25%) • Total SUM",
      matra: "ALL",
      matraLabel: "TNI & POLRI (Gabungan)",
      pilar: "THT (Total TNI + Polri) - Gaji Susulan",
      noSuratTagihan: "1190/KU.06.06/KMR.N/IX/2026",
      tglSurat: "15 September 2026",
      noSP2D: "SP2D-260918-008921",
      tglCair: "18 September 2026",
      bankTujuan: "Bank Mandiri - Rek. Giro Penampungan Iuran Kemenkeu",
      ntpn: "7712390192301111",
      nilaiSistem: 1924425000,
      nilaiDiterima: 1924425000,
      selisih: 0,
      status: "Match",
      keterangan: "Total SKP THT Batch 2 (SUM TNI & Polri) klop 100% dengan SP2D",
      breakdown: [
        {
          id: "KAS-THT-TNI-B2",
          program: "THT",
          batch: "BATCH_2",
          batchLabel: "Batch 2 (Gaji Susulan)",
          programLabel: "THT (3,25%)",
          matra: "TNI",
          matraLabel: "TNI & ASN Kemhan",
          pilar: "THT TNI - Gaji Susulan",
          noSuratTagihan: "1190/KU.06.06/KMR.N/IX/2026",
          tglSurat: "15 September 2026",
          noSP2D: "SP2D-260918-008921",
          tglCair: "18 September 2026",
          bankTujuan: "Bank Mandiri - Rek. Giro Penampungan Iuran Kemenkeu",
          ntpn: "7712390192301111",
          nilaiSistem: 1284300000,
          nilaiDiterima: 1284300000,
          selisih: 0,
          status: "Match",
          keterangan: "Sesuai penetapan SKP Kemenkeu S-184/PB.2/2026 (Batch 2 Susulan & Rapel)"
        },
        {
          id: "KAS-THT-POLRI-B2",
          program: "THT",
          batch: "BATCH_2",
          batchLabel: "Batch 2 (Gaji Susulan)",
          programLabel: "THT (3,25%)",
          matra: "POLRI",
          matraLabel: "POLRI & PNS Polri",
          pilar: "THT POLRI - Gaji Susulan",
          noSuratTagihan: "1190/KU.06.06/KMR.N/IX/2026",
          tglSurat: "15 September 2026",
          noSP2D: "SP2D-260918-008921",
          tglCair: "18 September 2026",
          bankTujuan: "Bank Mandiri - Rek. Giro Penampungan Iuran Kemenkeu",
          ntpn: "7712390192301112",
          nilaiSistem: 640125000,
          nilaiDiterima: 640125000,
          selisih: 0,
          status: "Match",
          keterangan: "Sesuai penetapan SKP Kemenkeu S-184/PB.2/2026 (Batch 2 Susulan & Rapel)"
        }
      ]
    },

    // PENSIUN BATCH 2 — TERPISAH PER MATRA (TIDAK DI-SUM)
    {
      id: "KAS-PEN-TNI-B2",
      isSumGroup: false,
      program: "PENSIUN",
      batch: "BATCH_2",
      batchLabel: "Batch 2 (Gaji Susulan)",
      programLabel: "Pensiun (4,75%)",
      matra: "TNI",
      matraLabel: "TNI & ASN Kemhan",
      pilar: "Pensiun TNI - Gaji Susulan",
      noSuratTagihan: "1192/KU.06.06/KMR.N/IX/2026",
      tglSurat: "15 September 2026",
      noSP2D: "SP2D-260918-008923",
      tglCair: "18 September 2026",
      bankTujuan: "Bank BNI - Rek. Giro Penampungan Iuran Kemenkeu",
      ntpn: "7712390192301113",
      nilaiSistem: 1876950000,
      nilaiDiterima: 1876950000,
      selisih: 0,
      status: "Match",
      keterangan: "Sesuai penetapan SKP Kemenkeu S-184/PB.2/2026 (Batch 2 Susulan & Rapel)"
    },
    {
      id: "KAS-PEN-POLRI-B2",
      isSumGroup: false,
      program: "PENSIUN",
      batch: "BATCH_2",
      batchLabel: "Batch 2 (Gaji Susulan)",
      programLabel: "Pensiun (4,75%)",
      matra: "POLRI",
      matraLabel: "POLRI & PNS Polri",
      pilar: "Pensiun POLRI - Gaji Susulan",
      noSuratTagihan: "1193/KU.06.06/KMR.N/IX/2026",
      tglSurat: "15 September 2026",
      noSP2D: "SP2D-260918-008924",
      tglCair: "18 September 2026",
      bankTujuan: "Bank BNI - Rek. Giro Penampungan Iuran Kemenkeu",
      ntpn: "7712390192301114",
      nilaiSistem: 936225000,
      nilaiDiterima: 936225000,
      selisih: 0,
      status: "Match",
      keterangan: "Sesuai penetapan SKP Kemenkeu S-184/PB.2/2026 (Batch 2 Susulan & Rapel)"
    }
  ];

  // Filter Data (mendukung mode Total SUM saat Matra = ALL, dan breakdown otomatis saat Matra = TNI/POLRI)
  const filteredData = kasData
    .flatMap((item) => {
      if (allowedPrograms && !allowedPrograms.includes(item.program)) return [];
      if (filterProgram !== "ALL" && item.program !== filterProgram) return [];
      if (item.batch && selectedBatch !== "ALL" && item.batch !== selectedBatch) return [];

      // Jika filter matra spesifik (TNI / POLRI), tampilkan langsung rincian matra yang cocok
      if (filterMatra !== "ALL") {
        if (item.isSumGroup && item.breakdown) {
          return item.breakdown.filter((b) => b.matra === filterMatra);
        }
        return item.matra === filterMatra ? [item] : [];
      }
      return [item];
    })
    .filter((item) => {
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      const matchSelf =
        item.pilar.toLowerCase().includes(q) ||
        item.noSP2D.toLowerCase().includes(q) ||
        item.noSuratTagihan.toLowerCase().includes(q) ||
        item.matraLabel.toLowerCase().includes(q) ||
        (item.batchLabel && item.batchLabel.toLowerCase().includes(q));
      const matchChild =
        item.breakdown?.some(
          (b) =>
            b.pilar.toLowerCase().includes(q) ||
            b.matraLabel.toLowerCase().includes(q)
        ) || false;
      return matchSelf || matchChild;
    });

  const totalSistem = filteredData.reduce((acc, curr) => acc + curr.nilaiSistem, 0);
  const totalDiterima = filteredData.reduce((acc, curr) => acc + curr.nilaiDiterima, 0);
  const totalSelisih = filteredData.reduce((acc, curr) => acc + curr.selisih, 0);

  const handleCopySP2D = (sp2d, id) => {
    navigator.clipboard?.writeText(sp2d);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div>
      {/* =========================================================================
          BANNER PENJELASAN PROSES KAS PENERIMAAN
         ========================================================================= */}
      {!hideBanner && (
        <div
          style={{
            background: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
            border: "1px solid #93C5FD",
            borderRadius: 12,
            padding: "16px 20px",
            marginBottom: 16,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 10,
                background: "#1E40AF",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 8px rgba(30,64,175,0.25)"
              }}
            >
              <Wallet size={26} />
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: "#1E3A8A" }}>
                  {title || "Rekonsiliasi Penerimaan Kas Masuk (SP2D Kemenkeu vs Nilai di Sistem)"}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    padding: "2px 8px",
                    borderRadius: 6,
                    fontWeight: 800,
                    background: "#10B981",
                    color: "#FFFFFF"
                  }}
                >
                  {badgeText || "KAS TERVERIFIKASI"}
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: "#1E40AF", marginTop: 3 }}>
                {subtitle || "Membandingkan nilai iuran yang benar-benar cair via SP2D Kemenkeu di rekening penampungan ASABRI dengan angka yang ditagihkan/tercatat di sistem."}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                background: "#FFFFFF",
                padding: "6px 14px",
                borderRadius: 8,
                border: "1px solid #BFDBFE",
                fontSize: 12,
                color: "#1E3A8A",
                fontWeight: 700
              }}
            >
              <Calendar size={13} style={{ display: "inline", marginRight: 5, verticalAlign: "middle" }} />
              Periode: <b>{namaBulan}</b>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          RINGKASAN PERBANDINGAN DANA (3 METRIK UTAMA)
         ========================================================================= */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: 12,
          border: `1px solid ${COLORS.gray200}`,
          marginBottom: 14,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          overflow: "hidden"
        }}
      >
        <div style={{ padding: "16px 20px", borderRight: `1px solid ${COLORS.gray100}` }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: COLORS.gray500 }}>
            {kolomNilaiSistemHeader ? kolomNilaiSistemHeader.replace(" (Rp)", "") : "Dana Ditagih"}
          </div>
          <div style={{ fontSize: 21, fontWeight: 800, color: COLORS.gray900, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
            {fmtB(totalSistem)}
          </div>
          <div style={{ fontSize: 11, color: COLORS.gray400, marginTop: 2 }}>
            {filteredData.length} item perbandingan
          </div>
        </div>

        <div style={{ padding: "16px 20px", borderRight: `1px solid ${COLORS.gray100}` }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: "#047857" }}>
            Kas Diterima (SP2D)
          </div>
          <div style={{ fontSize: 21, fontWeight: 800, color: "#065F46", marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
            {fmtB(totalDiterima)}
          </div>
          <div style={{ fontSize: 11, color: "#059669", marginTop: 2 }}>
            Realisasi cair di rekening penampung
          </div>
        </div>

        <div style={{ padding: "16px 20px", background: totalSelisih === 0 ? "#F8FAFC" : "#FFFBEB" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: totalSelisih === 0 ? COLORS.gray500 : "#B45309" }}>
              Selisih Dana
            </span>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: 9999,
                background: totalSelisih === 0 ? "#ECFDF5" : "#FEF3C7",
                color: totalSelisih === 0 ? "#047857" : "#B45309"
              }}
            >
              {totalSelisih === 0 ? "Klop 100%" : "Ada Selisih"}
            </span>
          </div>
          <div
            style={{
              fontSize: 21,
              fontWeight: 800,
              color: totalSelisih === 0 ? "#047857" : "#D97706",
              marginTop: 4,
              fontVariantNumeric: "tabular-nums"
            }}
          >
            {fmtB(totalSelisih)}
          </div>
          <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
            {totalSelisih === 0 ? "Nihil perbedaan transfer" : "Perlu verifikasi SP2D"}
          </div>
        </div>
      </div>

      {/* =========================================================================
          TABEL PERBANDINGAN DANA (TERINTEGRASI DENGAN FILTER RINGKAS)
         ========================================================================= */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: 12,
          border: `1px solid ${COLORS.gray200}`,
          overflow: "hidden",
          marginBottom: 20
        }}
      >
        {/* Compact Filter Toolbar */}
        <div
          style={{
            padding: "10px 16px",
            borderBottom: `1px solid ${COLORS.gray200}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10,
            background: "#FAFAFA"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {!hideProgramFilter && (!allowedPrograms || allowedPrograms.length > 1) && (
              <div style={{ display: "inline-flex", background: "#F1F5F9", padding: 2, borderRadius: 7, gap: 2 }}>
                {(allowedPrograms ? ["ALL", ...allowedPrograms] : ["ALL", "JKK", "JKM", "THT", "PENSIUN"]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setFilterProgram(p)}
                    style={{
                      padding: "4px 10px",
                      borderRadius: 5,
                      border: "none",
                      cursor: "pointer",
                      fontSize: 11.5,
                      fontWeight: filterProgram === p ? 700 : 500,
                      background: filterProgram === p ? COLORS.white : "transparent",
                      color: filterProgram === p ? COLORS.gray900 : COLORS.gray500,
                      boxShadow: filterProgram === p ? "0 1px 2px rgba(0,0,0,0.08)" : "none"
                    }}
                  >
                    {p === "ALL" ? "Semua" : p}
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: "inline-flex", background: "#F1F5F9", padding: 2, borderRadius: 7, gap: 2 }}>
              {[
                { k: "ALL", l: "Semua Matra" },
                { k: "TNI", l: "TNI" },
                { k: "POLRI", l: "POLRI" }
              ].map((m) => (
                <button
                  key={m.k}
                  onClick={() => setFilterMatra(m.k)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 5,
                    border: "none",
                    cursor: "pointer",
                    fontSize: 11.5,
                    fontWeight: filterMatra === m.k ? 700 : 500,
                    background: filterMatra === m.k ? COLORS.white : "transparent",
                    color: filterMatra === m.k ? COLORS.gray900 : COLORS.gray500,
                    boxShadow: filterMatra === m.k ? "0 1px 2px rgba(0,0,0,0.08)" : "none"
                  }}
                >
                  {m.l}
                </button>
              ))}
            </div>

            {(allowedPrograms?.includes("THT") || filterProgram === "THT" || filterProgram === "PENSIUN") && (
              <div style={{ display: "inline-flex", background: "#F1F5F9", padding: 2, borderRadius: 7, gap: 2 }}>
                {[
                  { k: "ALL", l: "Semua Batch" },
                  { k: "BATCH_1", l: "Batch 1 (Tgl 1)" },
                  { k: "BATCH_2", l: "Batch 2 (Tgl 15)" }
                ].map((b) => (
                  <button
                    key={b.k}
                    onClick={() => setSelectedBatch(b.k)}
                    style={{
                      padding: "4px 10px",
                      borderRadius: 5,
                      border: "none",
                      cursor: "pointer",
                      fontSize: 11.5,
                      fontWeight: selectedBatch === b.k ? 700 : 500,
                      background: selectedBatch === b.k ? COLORS.white : "transparent",
                      color: selectedBatch === b.k ? COLORS.gray900 : COLORS.gray500,
                      boxShadow: selectedBatch === b.k ? "0 1px 2px rgba(0,0,0,0.08)" : "none"
                    }}
                  >
                    {b.l}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ position: "relative", minWidth: 210 }}>
            <Search size={13} color={COLORS.gray400} style={{ position: "absolute", left: 10, top: 9 }} />
            <input
              type="text"
              placeholder="Cari matra, SKP, SP2D..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                padding: "6px 10px 6px 30px",
                borderRadius: 7,
                border: `1px solid ${COLORS.gray200}`,
                background: COLORS.white,
                fontSize: 12,
                width: "100%",
                outline: "none"
              }}
            />
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr style={{ background: "#F8FAFC", color: COLORS.gray500, textAlign: "left", fontSize: 11.5 }}>
                <th style={{ padding: "10px 16px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}` }}>Program &amp; Matra</th>
                <th style={{ padding: "10px 14px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}` }}>Ref. Dokumen &amp; SP2D</th>
                <th style={{ padding: "10px 14px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>
                  {kolomNilaiSistemHeader || "Dana Ditagih (Rp)"}
                </th>
                <th style={{ padding: "10px 14px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>
                  Kas Diterima (Rp)
                </th>
                <th style={{ padding: "10px 14px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>
                  Selisih
                </th>
                <th style={{ padding: "10px 16px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row) => {
                const isMatch = row.selisih === 0;
                const hasBreakdown = Boolean(row.isSumGroup && row.breakdown?.length);
                const isExpanded = Boolean(expandedGroups[row.id]);

                return (
                  <Fragment key={row.id}>
                    <tr
                      onClick={hasBreakdown ? () => toggleGroup(row.id) : undefined}
                      style={{
                        borderBottom: `1px solid ${COLORS.gray100}`,
                        transition: "background 0.12s",
                        cursor: hasBreakdown ? "pointer" : "default",
                        background: isExpanded ? "#F8FAFC" : "transparent"
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#F8FAFC")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = isExpanded ? "#F8FAFC" : "transparent")}
                    >
                      {/* Program & Matra */}
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          {hasBreakdown && (
                            <span
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: 5,
                                background: isExpanded ? "#EFF6FF" : "#F1F5F9",
                                color: isExpanded ? "#2563EB" : COLORS.gray500,
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0
                              }}
                            >
                              {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                            </span>
                          )}
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                              <span style={{ fontWeight: 700, color: COLORS.gray900 }}>{row.pilar}</span>
                              {hasBreakdown && (
                                <span
                                  style={{
                                    fontSize: 10,
                                    fontWeight: 700,
                                    padding: "1px 6px",
                                    borderRadius: 4,
                                    background: "#EFF6FF",
                                    color: "#1D4ED8"
                                  }}
                                >
                                  Total SUM
                                </span>
                              )}
                              {row.batchLabel && (
                                <span
                                  style={{
                                    fontSize: 10,
                                    fontWeight: 600,
                                    padding: "1px 6px",
                                    borderRadius: 4,
                                    background: "#F1F5F9",
                                    color: COLORS.gray600
                                  }}
                                >
                                  {row.batch === "BATCH_1" ? "Batch 1" : "Batch 2"}
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: 11, color: COLORS.gray400, marginTop: 2 }}>
                              {hasBreakdown
                                ? `${row.programLabel} • Klik untuk breakdown TNI & Polri`
                                : row.programLabel}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Referensi Dokumen & SP2D */}
                      <td style={{ padding: "12px 14px", fontSize: 11.5 }}>
                        <div style={{ fontFamily: "monospace", color: COLORS.gray700, fontWeight: 600 }}>
                          {row.noSuratTagihan}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2, color: COLORS.gray400, fontSize: 11 }}>
                          <span style={{ fontFamily: "monospace" }}>{row.noSP2D}</span>
                          <span>•</span>
                          <span>{row.tglCair}</span>
                        </div>
                      </td>

                      {/* Dana Sistem / SKP / Ditagih */}
                      <td style={{ padding: "12px 14px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: COLORS.gray900 }}>
                        {fmtB(row.nilaiSistem)}
                      </td>

                      {/* Kas Diterima */}
                      <td style={{ padding: "12px 14px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#065F46" }}>
                        {fmtB(row.nilaiDiterima)}
                      </td>

                      {/* Selisih */}
                      <td style={{ padding: "12px 14px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: isMatch ? COLORS.gray400 : "#DC2626" }}>
                        {isMatch ? "Rp 0" : fmtB(row.selisih)}
                      </td>

                      {/* Status & Bukti */}
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 600,
                              padding: "2px 8px",
                              borderRadius: 9999,
                              background: isMatch ? "#ECFDF5" : "#FEF2F2",
                              color: isMatch ? "#047857" : "#DC2626"
                            }}
                          >
                            {isMatch ? "Match" : "Selisih"}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSP2DModal(row);
                            }}
                            title="Lihat Bukti SP2D"
                            style={{
                              padding: "4px 8px",
                              borderRadius: 6,
                              border: `1px solid ${COLORS.gray200}`,
                              background: "#FFFFFF",
                              color: COLORS.gray600,
                              fontSize: 11,
                              fontWeight: 600,
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4
                            }}
                          >
                            <Eye size={12} />
                            SP2D
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* BREAKDOWN ROWS: TNI & POLRI */}
                    {hasBreakdown &&
                      isExpanded &&
                      row.breakdown.map((child) => {
                        const childMatch = child.selisih === 0;
                        return (
                          <tr
                            key={child.id}
                            style={{
                              background: "#FAFBFC",
                              borderBottom: `1px solid ${COLORS.gray100}`
                            }}
                          >
                            <td style={{ padding: "9px 16px 9px 44px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <span style={{ color: COLORS.gray300, fontSize: 12 }}>└</span>
                                <span style={{ fontWeight: 600, color: COLORS.gray700, fontSize: 12 }}>
                                  {child.pilar}
                                </span>
                                <span
                                  style={{
                                    fontSize: 10,
                                    fontWeight: 600,
                                    padding: "1px 6px",
                                    borderRadius: 4,
                                    background: child.matra === "TNI" ? "#EFF6FF" : "#F0FDF4",
                                    color: child.matra === "TNI" ? "#1D4ED8" : "#047857"
                                  }}
                                >
                                  {child.matra}
                                </span>
                              </div>
                              <div style={{ fontSize: 10.5, color: COLORS.gray400, marginLeft: 14, marginTop: 1 }}>
                                {child.matraLabel}
                              </div>
                            </td>
                            <td style={{ padding: "9px 14px", fontSize: 11, color: COLORS.gray400 }}>
                              <span style={{ fontFamily: "monospace" }}>NTPN: {child.ntpn}</span>
                            </td>
                            <td style={{ padding: "9px 14px", textAlign: "right", fontFamily: "monospace", fontWeight: 600, fontSize: 12, color: COLORS.gray700 }}>
                              {fmtB(child.nilaiSistem)}
                            </td>
                            <td style={{ padding: "9px 14px", textAlign: "right", fontFamily: "monospace", fontWeight: 600, fontSize: 12, color: "#047857" }}>
                              {fmtB(child.nilaiDiterima)}
                            </td>
                            <td style={{ padding: "9px 14px", textAlign: "right", fontFamily: "monospace", fontWeight: 600, fontSize: 12, color: childMatch ? COLORS.gray400 : "#DC2626" }}>
                              {childMatch ? "Rp 0" : fmtB(child.selisih)}
                            </td>
                            <td style={{ padding: "9px 16px", textAlign: "right" }}>
                              <span
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 600,
                                  padding: "2px 7px",
                                  borderRadius: 9999,
                                  background: childMatch ? "#ECFDF5" : "#FEF2F2",
                                  color: childMatch ? "#047857" : "#DC2626"
                                }}
                              >
                                {childMatch ? "Match" : "Selisih"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                  </Fragment>
                );
              })}
            </tbody>
            <tfoot>
              <tr style={{ background: "#F8FAFC", borderTop: `1.5px solid ${COLORS.gray200}`, fontWeight: 800 }}>
                <td colSpan={2} style={{ padding: "12px 16px", color: COLORS.gray700, fontSize: 12 }}>
                  Total ({filteredData.length} item)
                </td>
                <td style={{ padding: "12px 14px", textAlign: "right", fontFamily: "monospace", color: COLORS.gray900 }}>
                  {fmtB(totalSistem)}
                </td>
                <td style={{ padding: "12px 14px", textAlign: "right", fontFamily: "monospace", color: "#065F46" }}>
                  {fmtB(totalDiterima)}
                </td>
                <td style={{ padding: "12px 14px", textAlign: "right", fontFamily: "monospace", color: totalSelisih === 0 ? "#047857" : "#DC2626" }}>
                  {totalSelisih === 0 ? "Rp 0" : fmtB(totalSelisih)}
                </td>
                <td style={{ padding: "12px 16px", textAlign: "right", color: "#047857", fontSize: 11.5 }}>
                  {totalSelisih === 0 ? "Klop 100%" : "Ada Selisih"}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* =========================================================================
          MODAL BUKTI REALISASI SP2D & DANA CAIR
         ========================================================================= */}
      {selectedSP2DModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20
          }}
          onClick={() => setSelectedSP2DModal(null)}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 14,
              maxWidth: 600,
              width: "100%",
              overflow: "hidden",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.2)",
              border: `1px solid ${COLORS.gray200}`
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: "16px 20px",
                background: "linear-gradient(135deg, #1E3A8A 0%, #1E40AF 100%)",
                color: "#FFFFFF",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Landmark size={20} />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>
                    Bukti Realisasi Kas &amp; SP2D Kemenkeu
                  </div>
                  <div style={{ fontSize: 11.5, opacity: 0.85 }}>
                    {selectedSP2DModal.pilar} &bull; {selectedSP2DModal.matraLabel}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedSP2DModal(null)}
                style={{
                  border: "none",
                  background: "rgba(255,255,255,0.15)",
                  color: "#FFFFFF",
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: 20, maxHeight: "75vh", overflowY: "auto" }}>
              <div
                style={{
                  background: "#F8FAFC",
                  border: `1px dashed ${COLORS.gray300}`,
                  borderRadius: 10,
                  padding: 16,
                  marginBottom: 16
                }}
              >
                <div style={{ textAlign: "center", borderBottom: `1px solid ${COLORS.gray200}`, paddingBottom: 10, marginBottom: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.gray500, textTransform: "uppercase" }}>
                    Kementerian Keuangan Republik Indonesia
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 900, color: COLORS.gray900 }}>
                    SURAT PERINTAH PENCAIRAN DANA (SP2D)
                  </div>
                  <div style={{ fontSize: 11, color: COLORS.gray600, marginTop: 2 }}>
                    KPPN Khusus Jakarta II / Rekening Kas Umum Negara
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: 12 }}>
                  <div>
                    <div style={{ color: COLORS.gray500, fontSize: 11 }}>Nomor SP2D:</div>
                    <div style={{ fontWeight: 800, color: COLORS.gray900, fontFamily: "monospace" }}>
                      {selectedSP2DModal.noSP2D}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: COLORS.gray500, fontSize: 11 }}>Tanggal Cair / Valuta:</div>
                    <div style={{ fontWeight: 800, color: COLORS.gray900 }}>
                      {selectedSP2DModal.tglCair}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: COLORS.gray500, fontSize: 11 }}>Nomor Surat Tagihan:</div>
                    <div style={{ fontWeight: 700, color: COLORS.blue, fontFamily: "monospace" }}>
                      {selectedSP2DModal.noSuratTagihan}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: COLORS.gray500, fontSize: 11 }}>NTPN (Penerimaan Negara):</div>
                    <div style={{ fontWeight: 700, color: COLORS.gray800, fontFamily: "monospace" }}>
                      {selectedSP2DModal.ntpn}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${COLORS.gray200}` }}>
                  <div style={{ color: COLORS.gray500, fontSize: 11 }}>Rekening Bank Penampungan:</div>
                  <div style={{ fontWeight: 700, color: COLORS.gray900, fontSize: 12.5 }}>
                    {selectedSP2DModal.bankTujuan}
                  </div>
                  <div style={{ color: COLORS.gray500, fontSize: 11, marginTop: 2 }}>
                    Atas Nama: <b>PT ASABRI (Persero) — Penampungan Iuran Kemenkeu RI</b>
                  </div>
                </div>
              </div>

              {/* Box Rincian Nominal */}
              <div
                style={{
                  background: "#ECFDF5",
                  border: "1px solid #A7F3D0",
                  borderRadius: 10,
                  padding: 14,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#065F46" }}>
                    TOTAL DANA CAIR DITERIMA:
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: "#065F46" }}>
                    {fmtB(selectedSP2DModal.nilaiDiterima)}
                  </div>
                  <div style={{ fontSize: 11, color: "#059669", marginTop: 2 }}>
                    Status: <b>Lunas &bull; Klop 100% dengan Nilai di Sistem</b>
                  </div>
                </div>
                <CheckCircle2 size={32} color="#10B981" />
              </div>

              {/* Rincian Breakdown Matra (Khusus Total SUM: THT / JKK / JKM) */}
              {selectedSP2DModal.breakdown?.length > 0 && (
                <div
                  style={{
                    marginTop: 14,
                    background: "#FFFFFF",
                    border: `1px solid ${COLORS.gray200}`,
                    borderRadius: 10,
                    overflow: "hidden"
                  }}
                >
                  <div
                    style={{
                      padding: "8px 14px",
                      background: "#F8FAFC",
                      borderBottom: `1px solid ${COLORS.gray200}`,
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: COLORS.gray700
                    }}
                  >
                    Rincian Breakdown per Matra (TNI &amp; POLRI)
                  </div>
                  <div style={{ padding: "8px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
                    {selectedSP2DModal.breakdown.map((b) => (
                      <div
                        key={b.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          fontSize: 12,
                          padding: "4px 0",
                          borderBottom: `1px dashed ${COLORS.gray100}`
                        }}
                      >
                        <div>
                          <span style={{ fontWeight: 700, color: COLORS.gray800 }}>{b.pilar}</span>
                          <span style={{ fontSize: 11, color: COLORS.gray400, marginLeft: 6 }}>({b.matraLabel})</span>
                        </div>
                        <span style={{ fontFamily: "monospace", fontWeight: 700, color: "#065F46" }}>
                          {fmtB(b.nilaiDiterima)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div
              style={{
                padding: "12px 20px",
                background: "#F8FAFC",
                borderTop: `1px solid ${COLORS.gray200}`,
                display: "flex",
                justifyContent: "flex-end",
                gap: 8
              }}
            >
              <Btn size="sm" variant="ghost" onClick={() => setSelectedSP2DModal(null)}>
                Tutup
              </Btn>
              <Btn
                size="sm"
                style={{ background: COLORS.blue, color: "#FFFFFF" }}
                onClick={() => {
                  alert(`Mengunduh salinan resmi SP2D: ${selectedSP2DModal.noSP2D}`);
                }}
              >
                <Download size={13} style={{ marginRight: 4 }} />
                Unduh PDF SP2D
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

