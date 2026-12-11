import React, { useState, Fragment } from "react";
import {
  Building2,
  FileCheck,
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  FileText,
  Landmark,
  Layers,
  Printer,
  ChevronDown,
  ChevronRight,
  X
} from "lucide-react";
import { COLORS } from "../../constants/colors";
import { Btn, Badge } from "../common";

export const RekonThtSKP = ({
  selectedMonth = "2026-09",
  namaBulan = "September 2026",
  onOpenBARPreview,
  onOpenSatkerModal
}) => {
  const [selectedBatch, setSelectedBatch] = useState("ALL"); // ALL | BATCH_1 | BATCH_2
  const [filterPilar, setFilterPilar] = useState("ALL"); // ALL | THT | PENSIUN
  const [filterMatra, setFilterMatra] = useState("ALL"); // ALL | TNI | POLRI
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSatkerBreakdown, setSelectedSatkerBreakdown] = useState(null);
  const [expandedGroups, setExpandedGroups] = useState({});

  const toggleGroup = (id) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const fmtB = (n) => `Rp ${Number(n || 0).toLocaleString("id-ID")}`;
  const fmtNum = (n) => Number(n || 0).toLocaleString("id-ID");

  // =========================================================================
  // DATASET UTAMA: REKONSILIASI SKP KEMENKEU VS DATA KEPESERTAAN
  // - THT: disimpan secara Total SUM (TNI + POLRI) dengan rincian breakdown
  // - PENSIUN: disimpan terpisah per matra (tidak di-SUM)
  // =========================================================================
  const thtSkpData = [
    // -------------------------------------------------------------
    // BATCH 1: GAJI INDUK (Terbit Tgl 1 - Cut-off Akhir Bulan Lalu: 31 Agt)
    // -------------------------------------------------------------
    {
      id: "SKP-THT-SUM-B1",
      isSumGroup: true,
      batch: "BATCH_1",
      batchLabel: "Batch 1 (Gaji Induk)",
      cutOffLabel: "31 Agustus 2026 (Akhir Bln Lalu)",
      program: "THT",
      programNama: "Tabungan Hari Tua (THT)",
      tarif: "3,25%",
      pilar: "THT (Total TNI + Polri) - Gaji Induk",
      matra: "ALL",
      matraLabel: "TNI & POLRI (Gabungan)",
      noSKP: "S-180/PB.2/2026",
      tglSKP: "1 September 2026",
      sumberSKP: "Inputan Officer Penagihan",
      dikeluarkanOleh: "Direktorat Jenderal Perbendaharaan Kemenkeu RI",
      pesertaSKP: 408450,
      nominalSKP: 40840575000,
      pesertaKepesertaan: 408370,
      nominalKepesertaan: 40827645000,
      selisihPeserta: -80,
      selisihNominal: -12930000,
      status: "Selisih Mutasi (-80)",
      keterangan: "Selisih berasal dari 80 personil TNI pensiun TMT 1 September; porsi POLRI klop 100%",
      tglSelesai: "5 September 2026",
      breakdown: [
        {
          id: "SKP-THT-TNI-B1",
          batch: "BATCH_1",
          batchLabel: "Batch 1 (Gaji Induk)",
          cutOffLabel: "31 Agustus 2026 (Akhir Bln Lalu)",
          program: "THT",
          programNama: "Tabungan Hari Tua (THT)",
          tarif: "3,25%",
          pilar: "THT TNI - Gaji Induk",
          matra: "TNI",
          matraLabel: "TNI AD, AL, AU, Kemhan",
          noSKP: "S-180/PB.2/2026",
          tglSKP: "1 September 2026",
          sumberSKP: "Inputan Officer Penagihan",
          dikeluarkanOleh: "Direktorat Jenderal Perbendaharaan Kemenkeu RI",
          pesertaSKP: 272650,
          nominalSKP: 27255700000,
          pesertaKepesertaan: 272570,
          nominalKepesertaan: 27242770000,
          selisihPeserta: -80,
          selisihNominal: -12930000,
          status: "Selisih Mutasi (-80)",
          keterangan: "80 personil pensiun TMT 1 September telah diproses ASABRI namun SKP Kemenkeu masih memotong gaji induk",
          tglSelesai: "5 September 2026"
        },
        {
          id: "SKP-THT-POLRI-B1",
          batch: "BATCH_1",
          batchLabel: "Batch 1 (Gaji Induk)",
          cutOffLabel: "31 Agustus 2026 (Akhir Bln Lalu)",
          program: "THT",
          programNama: "Tabungan Hari Tua (THT)",
          tarif: "3,25%",
          pilar: "THT POLRI - Gaji Induk",
          matra: "POLRI",
          matraLabel: "Kepolisian Negara RI & PNS Polri",
          noSKP: "S-180/PB.2/2026",
          tglSKP: "1 September 2026",
          sumberSKP: "Inputan Officer Penagihan",
          dikeluarkanOleh: "Direktorat Jenderal Perbendaharaan Kemenkeu RI",
          pesertaSKP: 135800,
          nominalSKP: 13584875000,
          pesertaKepesertaan: 135800,
          nominalKepesertaan: 13584875000,
          selisihPeserta: 0,
          selisihNominal: 0,
          status: "Match (100%)",
          keterangan: "Data SKP klop sempurna dengan basis data kepesertaan cut-off 31 Agustus 2026",
          tglSelesai: "5 September 2026"
        }
      ]
    },
    {
      id: "SKP-PEN-TNI-B1",
      isSumGroup: false,
      batch: "BATCH_1",
      batchLabel: "Batch 1 (Gaji Induk)",
      cutOffLabel: "31 Agustus 2026 (Akhir Bln Lalu)",
      program: "PENSIUN",
      programNama: "Program Pensiun",
      tarif: "4,75%",
      pilar: "Pensiun TNI - Gaji Induk",
      matra: "TNI",
      matraLabel: "TNI AD, AL, AU, Kemhan",
      noSKP: "S-180/PB.2/2026",
      tglSKP: "1 September 2026",
      sumberSKP: "Inputan Officer Penagihan",
      dikeluarkanOleh: "Direktorat Jenderal Perbendaharaan Kemenkeu RI",
      pesertaSKP: 272650,
      nominalSKP: 39833050000,
      pesertaKepesertaan: 272570,
      nominalKepesertaan: 39798230000,
      selisihPeserta: -80,
      selisihNominal: -34820000,
      status: "Selisih Mutasi (-80)",
      keterangan: "Terkait selisih mutasi 80 personil pensiun TMT 1 September 2026",
      tglSelesai: "5 September 2026"
    },
    {
      id: "SKP-PEN-POLRI-B1",
      isSumGroup: false,
      batch: "BATCH_1",
      batchLabel: "Batch 1 (Gaji Induk)",
      cutOffLabel: "31 Agustus 2026 (Akhir Bln Lalu)",
      program: "PENSIUN",
      programNama: "Program Pensiun",
      tarif: "4,75%",
      pilar: "Pensiun POLRI - Gaji Induk",
      matra: "POLRI",
      matraLabel: "Kepolisian Negara RI & PNS Polri",
      noSKP: "S-180/PB.2/2026",
      tglSKP: "1 September 2026",
      sumberSKP: "Inputan Officer Penagihan",
      dikeluarkanOleh: "Direktorat Jenderal Perbendaharaan Kemenkeu RI",
      pesertaSKP: 135800,
      nominalSKP: 19868775000,
      pesertaKepesertaan: 135800,
      nominalKepesertaan: 19868775000,
      selisihPeserta: 0,
      selisihNominal: 0,
      status: "Match (100%)",
      keterangan: "Data SKP klop sempurna dengan basis data kepesertaan cut-off 31 Agustus 2026",
      tglSelesai: "5 September 2026"
    },

    // -------------------------------------------------------------
    // BATCH 2: GAJI SUSULAN & RAPEL (Terbit Tgl 15 - Cut-off Tgl 14 Sep)
    // -------------------------------------------------------------
    {
      id: "SKP-THT-SUM-B2",
      isSumGroup: true,
      batch: "BATCH_2",
      batchLabel: "Batch 2 (Gaji Susulan)",
      cutOffLabel: "14 September 2026 (Tgl 14)",
      program: "THT",
      programNama: "Tabungan Hari Tua (THT)",
      tarif: "3,25%",
      pilar: "THT (Total TNI + Polri) - Gaji Susulan",
      matra: "ALL",
      matraLabel: "TNI & POLRI (Gabungan)",
      noSKP: "S-184/PB.2/2026",
      tglSKP: "15 September 2026",
      sumberSKP: "Inputan Officer Penagihan",
      dikeluarkanOleh: "Direktorat Jenderal Perbendaharaan Kemenkeu RI",
      pesertaSKP: 19250,
      nominalSKP: 1924425000,
      pesertaKepesertaan: 19250,
      nominalKepesertaan: 1923815000,
      selisihPeserta: 0,
      selisihNominal: -610000,
      status: "Selisih Pembulatan",
      keterangan: "Selisih pembulatan pada porsi THT TNI; porsi THT POLRI klop 100%",
      tglSelesai: "18 September 2026",
      breakdown: [
        {
          id: "SKP-THT-TNI-B2",
          batch: "BATCH_2",
          batchLabel: "Batch 2 (Gaji Susulan)",
          cutOffLabel: "14 September 2026 (Tgl 14)",
          program: "THT",
          programNama: "Tabungan Hari Tua (THT)",
          tarif: "3,25%",
          pilar: "THT TNI - Gaji Susulan",
          matra: "TNI",
          matraLabel: "TNI AD, AL, AU, Kemhan",
          noSKP: "S-184/PB.2/2026",
          tglSKP: "15 September 2026",
          sumberSKP: "Inputan Officer Penagihan",
          dikeluarkanOleh: "Direktorat Jenderal Perbendaharaan Kemenkeu RI",
          pesertaSKP: 12850,
          nominalSKP: 1284300000,
          pesertaKepesertaan: 12850,
          nominalKepesertaan: 1283690000,
          selisihPeserta: 0,
          selisihNominal: -610000,
          status: "Selisih Pembulatan",
          keterangan: "Gaji susulan mutasi baru & rapel KGB tgl 1-14 September 2026 (selisih pembulatan sen)",
          tglSelesai: "18 September 2026"
        },
        {
          id: "SKP-THT-POLRI-B2",
          batch: "BATCH_2",
          batchLabel: "Batch 2 (Gaji Susulan)",
          cutOffLabel: "14 September 2026 (Tgl 14)",
          program: "THT",
          programNama: "Tabungan Hari Tua (THT)",
          tarif: "3,25%",
          pilar: "THT POLRI - Gaji Susulan",
          matra: "POLRI",
          matraLabel: "Kepolisian Negara RI & PNS Polri",
          noSKP: "S-184/PB.2/2026",
          tglSKP: "15 September 2026",
          sumberSKP: "Inputan Officer Penagihan",
          dikeluarkanOleh: "Direktorat Jenderal Perbendaharaan Kemenkeu RI",
          pesertaSKP: 6400,
          nominalSKP: 640125000,
          pesertaKepesertaan: 6400,
          nominalKepesertaan: 640125000,
          selisihPeserta: 0,
          selisihNominal: 0,
          status: "Match (100%)",
          keterangan: "Gaji susulan klop 100% dengan data mutasi kepesertaan cut-off 14 September 2026",
          tglSelesai: "18 September 2026"
        }
      ]
    },
    {
      id: "SKP-PEN-TNI-B2",
      isSumGroup: false,
      batch: "BATCH_2",
      batchLabel: "Batch 2 (Gaji Susulan)",
      cutOffLabel: "14 September 2026 (Tgl 14)",
      program: "PENSIUN",
      programNama: "Program Pensiun",
      tarif: "4,75%",
      pilar: "Pensiun TNI - Gaji Susulan",
      matra: "TNI",
      matraLabel: "TNI AD, AL, AU, Kemhan",
      noSKP: "S-184/PB.2/2026",
      tglSKP: "15 September 2026",
      sumberSKP: "Inputan Officer Penagihan",
      dikeluarkanOleh: "Direktorat Jenderal Perbendaharaan Kemenkeu RI",
      pesertaSKP: 12850,
      nominalSKP: 1876950000,
      pesertaKepesertaan: 12850,
      nominalKepesertaan: 1875310000,
      selisihPeserta: 0,
      selisihNominal: -1640000,
      status: "Selisih Pembulatan",
      keterangan: "Gaji susulan mutasi baru & rapel KGB tgl 1-14 September 2026 (selisih pembulatan sen)",
      tglSelesai: "18 September 2026"
    },
    {
      id: "SKP-PEN-POLRI-B2",
      isSumGroup: false,
      batch: "BATCH_2",
      batchLabel: "Batch 2 (Gaji Susulan)",
      cutOffLabel: "14 September 2026 (Tgl 14)",
      program: "PENSIUN",
      programNama: "Program Pensiun",
      tarif: "4,75%",
      pilar: "Pensiun POLRI - Gaji Susulan",
      matra: "POLRI",
      matraLabel: "Kepolisian Negara RI & PNS Polri",
      noSKP: "S-184/PB.2/2026",
      tglSKP: "15 September 2026",
      sumberSKP: "Inputan Officer Penagihan",
      dikeluarkanOleh: "Direktorat Jenderal Perbendaharaan Kemenkeu RI",
      pesertaSKP: 6400,
      nominalSKP: 936225000,
      pesertaKepesertaan: 6400,
      nominalKepesertaan: 936225000,
      selisihPeserta: 0,
      selisihNominal: 0,
      status: "Match (100%)",
      keterangan: "Gaji susulan klop 100% dengan data mutasi kepesertaan cut-off 14 September 2026",
      tglSelesai: "18 September 2026"
    }
  ];

  // =========================================================================
  // SAMPLE BREAKDOWN SATKER PEMBAYAR (KPPN) UNTUK THT
  // =========================================================================
  const sampleSatkerList = [
    { kode: "683100", nama: "Mabes TNI Cilangkap", kppn: "KPPN Jakarta II", iuranSKP: 3450000000, iuranKep: 3450000000, selisih: 0, status: "Match" },
    { kode: "683200", nama: "Kopassus Grup 1 Serang", kppn: "KPPN Serang", iuranSKP: 1850000000, iuranKep: 1850000000, selisih: 0, status: "Match" },
    { kode: "683300", nama: "Kodam Jaya / Jayakarta", kppn: "KPPN Jakarta I", iuranSKP: 4120000000, iuranKep: 4112000000, selisih: -8000000, status: "Selisih (-8 Jt)" },
    { kode: "683400", nama: "Kodam III / Siliwangi", kppn: "KPPN Bandung I", iuranSKP: 3950000000, iuranKep: 3944460000, selisih: -5540000, status: "Selisih (-5,5 Jt)" },
    { kode: "683500", nama: "Kostrad Cilodong & Gambir", kppn: "KPPN Jakarta II", iuranSKP: 5120000000, iuranKep: 5120000000, selisih: 0, status: "Match" },
    { kode: "684100", nama: "Mabes Polri Trunojoyo", kppn: "KPPN Khusus Jakarta II", iuranSKP: 4250000000, iuranKep: 4250000000, selisih: 0, status: "Match" },
    { kode: "684200", nama: "Polda Metro Jaya", kppn: "KPPN Jakarta IV", iuranSKP: 3820000000, iuranKep: 3820000000, selisih: 0, status: "Match" },
    { kode: "684300", nama: "Korbrimob Kelapa Dua", kppn: "KPPN Depok", iuranSKP: 2150000000, iuranKep: 2150000000, selisih: 0, status: "Match" }
  ];

  // Filter Data (Total SUM untuk THT saat Matra = ALL; breakdown otomatis saat Matra = TNI / POLRI)
  const filteredData = thtSkpData
    .flatMap((item) => {
      if (selectedBatch !== "ALL" && item.batch !== selectedBatch) return [];
      if (filterPilar !== "ALL" && item.program !== filterPilar) return [];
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
        item.noSKP.toLowerCase().includes(q) ||
        item.matraLabel.toLowerCase().includes(q) ||
        item.batchLabel.toLowerCase().includes(q);
      const matchChild =
        item.breakdown?.some(
          (b) =>
            b.pilar.toLowerCase().includes(q) ||
            b.matraLabel.toLowerCase().includes(q)
        ) || false;
      return matchSelf || matchChild;
    });

  const totalSKP = filteredData.reduce((acc, curr) => acc + curr.nominalSKP, 0);
  const totalKep = filteredData.reduce((acc, curr) => acc + curr.nominalKepesertaan, 0);
  const totalSelisih = filteredData.reduce((acc, curr) => acc + curr.selisihNominal, 0);

  return (
    <div>
      {/* =========================================================================
          RINGKASAN PERBANDINGAN DANA (SKP VS DATA KEPESERTAAN)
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
            Dana Ketetapan SKP
          </div>
          <div style={{ fontSize: 21, fontWeight: 800, color: COLORS.gray900, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
            {fmtB(totalSKP)}
          </div>
          <div style={{ fontSize: 11, color: COLORS.gray400, marginTop: 2 }}>
            {selectedBatch === "BATCH_1"
              ? "SKP S-180/PB.2/2026 • Input Officer"
              : selectedBatch === "BATCH_2"
              ? "SKP S-184/PB.2/2026 • Input Officer"
              : "SKP S-180 & S-184/PB.2/2026 • Input Officer"}
          </div>
        </div>

        <div style={{ padding: "16px 20px", borderRight: `1px solid ${COLORS.gray100}` }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: "#047857" }}>
            Dana Data Kepesertaan
          </div>
          <div style={{ fontSize: 21, fontWeight: 800, color: "#065F46", marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
            {fmtB(totalKep)}
          </div>
          <div style={{ fontSize: 11, color: "#059669", marginTop: 2 }}>
            {selectedBatch === "BATCH_1"
              ? "Cut-off 31 Agustus 2026 (Akhir bulan lalu)"
              : selectedBatch === "BATCH_2"
              ? "Cut-off 14 September 2026 (Tgl 14)"
              : "Cut-off: Batch 1 (31 Agt) • Batch 2 (14 Sep)"}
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
            {totalSelisih === 0 ? "Nihil perbedaan cut-off" : "Selisih cut-off mutasi / pembulatan"}
          </div>
        </div>
      </div>

      {/* =========================================================================
          TABEL UTAMA PERBANDINGAN DANA SKP VS KEPESERTAAN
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
            {/* Batch */}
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

            {/* Program */}
            <div style={{ display: "inline-flex", background: "#F1F5F9", padding: 2, borderRadius: 7, gap: 2 }}>
              {[
                { k: "ALL", l: "THT & Pensiun" },
                { k: "THT", l: "THT" },
                { k: "PENSIUN", l: "Pensiun" }
              ].map((p) => (
                <button
                  key={p.k}
                  onClick={() => setFilterPilar(p.k)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 5,
                    border: "none",
                    cursor: "pointer",
                    fontSize: 11.5,
                    fontWeight: filterPilar === p.k ? 700 : 500,
                    background: filterPilar === p.k ? COLORS.white : "transparent",
                    color: filterPilar === p.k ? COLORS.gray900 : COLORS.gray500,
                    boxShadow: filterPilar === p.k ? "0 1px 2px rgba(0,0,0,0.08)" : "none"
                  }}
                >
                  {p.l}
                </button>
              ))}
            </div>

            {/* Matra */}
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
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <div style={{ position: "relative", minWidth: 190 }}>
              <Search size={13} color={COLORS.gray400} style={{ position: "absolute", left: 10, top: 9 }} />
              <input
                type="text"
                placeholder="Cari matra atau SKP..."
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

            <button
              type="button"
              onClick={() => {
                if (onOpenBARPreview) {
                  onOpenBARPreview({
                    noBAR: "BAR-09/REKON-THT-PFK/IX/2026",
                    hariTanggal: "Kamis, 18 September 2026",
                    programJudul: "Rekonsiliasi Iuran Tabungan Hari Tua (THT 3,25%)",
                    periode: `${namaBulan}`,
                    totalSKP: fmtB(totalSKP),
                    totalKep: fmtB(totalKep),
                    selisih: fmtB(totalSelisih)
                  });
                } else {
                  alert("Membuka Pratinjau Dokumen BAR Resmi THT Kemenkeu...");
                }
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 11px",
                borderRadius: 7,
                border: `1px solid ${COLORS.gray200}`,
                background: COLORS.white,
                color: COLORS.gray700,
                fontSize: 11.5,
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              <FileText size={13} color="#2563EB" />
              Draft BAR (.pdf)
            </button>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr style={{ background: "#F8FAFC", color: COLORS.gray500, textAlign: "left", fontSize: 11.5 }}>
                <th style={{ padding: "10px 16px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}` }}>Program &amp; Matra</th>
                <th style={{ padding: "10px 14px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}` }}>No. SKP &amp; Cut-off</th>
                <th style={{ padding: "10px 14px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Dana SKP (Rp)</th>
                <th style={{ padding: "10px 14px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Dana Kepesertaan (Rp)</th>
                <th style={{ padding: "10px 14px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Selisih Dana</th>
                <th style={{ padding: "10px 16px", fontWeight: 600, borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row) => {
                const isMatch = row.selisihNominal === 0;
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
                                    padding: "1px 6px",
                                    borderRadius: 4,
                                    fontWeight: 700,
                                    background: "#EFF6FF",
                                    color: "#1D4ED8"
                                  }}
                                >
                                  Total SUM
                                </span>
                              )}
                              <span
                                style={{
                                  fontSize: 10,
                                  padding: "1px 6px",
                                  borderRadius: 4,
                                  fontWeight: 600,
                                  background: "#F1F5F9",
                                  color: COLORS.gray600
                                }}
                              >
                                {row.batch === "BATCH_1" ? "Batch 1" : "Batch 2"}
                              </span>
                            </div>
                            <div style={{ fontSize: 11, color: COLORS.gray400, marginTop: 2 }}>
                              {hasBreakdown
                                ? `Tarif ${row.tarif} • Klik untuk breakdown TNI & Polri`
                                : `Tarif ${row.tarif} • ${row.matraLabel}`}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* No SKP & Cut-off */}
                      <td style={{ padding: "12px 14px", fontSize: 11.5 }}>
                        <div style={{ fontFamily: "monospace", fontWeight: 600, color: COLORS.gray700 }}>
                          {row.noSKP}
                        </div>
                        <div style={{ fontSize: 11, color: COLORS.gray400, marginTop: 2 }}>
                          Cut-off: {row.cutOffLabel}
                        </div>
                      </td>

                      {/* Dana SKP */}
                      <td style={{ padding: "12px 14px", textAlign: "right" }}>
                        <div style={{ fontFamily: "monospace", fontWeight: 700, color: COLORS.gray900 }}>
                          {fmtB(row.nominalSKP)}
                        </div>
                        <div style={{ fontSize: 10.5, color: COLORS.gray400, marginTop: 2 }}>
                          {fmtNum(row.pesertaSKP)} jiwa
                        </div>
                      </td>

                      {/* Dana Kepesertaan */}
                      <td style={{ padding: "12px 14px", textAlign: "right" }}>
                        <div style={{ fontFamily: "monospace", fontWeight: 700, color: "#065F46" }}>
                          {fmtB(row.nominalKepesertaan)}
                        </div>
                        <div style={{ fontSize: 10.5, color: COLORS.gray400, marginTop: 2 }}>
                          {fmtNum(row.pesertaKepesertaan)} jiwa
                        </div>
                      </td>

                      {/* Selisih Dana */}
                      <td style={{ padding: "12px 14px", textAlign: "right" }}>
                        <div style={{ fontFamily: "monospace", fontWeight: 700, color: isMatch ? COLORS.gray400 : "#D97706" }}>
                          {isMatch ? "Rp 0" : fmtB(row.selisihNominal)}
                        </div>
                        {row.selisihPeserta !== 0 && (
                          <div style={{ fontSize: 10.5, color: "#D97706", marginTop: 2 }}>
                            {row.selisihPeserta > 0 ? `+${row.selisihPeserta}` : row.selisihPeserta} jiwa
                          </div>
                        )}
                      </td>

                      {/* Status & Rincian */}
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                          <span
                            title={row.keterangan}
                            style={{
                              fontSize: 11,
                              fontWeight: 600,
                              padding: "2px 8px",
                              borderRadius: 9999,
                              background: isMatch ? "#ECFDF5" : "#FEF3C7",
                              color: isMatch ? "#047857" : "#B45309"
                            }}
                          >
                            {isMatch ? "Match" : "Selisih"}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSatkerBreakdown(row);
                            }}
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
                            <Layers size={12} />
                            Satker
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* BREAKDOWN ROWS: THT TNI & THT POLRI */}
                    {hasBreakdown &&
                      isExpanded &&
                      row.breakdown.map((child) => {
                        const childMatch = child.selisihNominal === 0;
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
                              <span style={{ fontFamily: "monospace" }}>{child.noSKP}</span>
                            </td>
                            <td style={{ padding: "9px 14px", textAlign: "right" }}>
                              <div style={{ fontFamily: "monospace", fontWeight: 600, fontSize: 12, color: COLORS.gray700 }}>
                                {fmtB(child.nominalSKP)}
                              </div>
                              <div style={{ fontSize: 10, color: COLORS.gray400 }}>
                                {fmtNum(child.pesertaSKP)} jiwa
                              </div>
                            </td>
                            <td style={{ padding: "9px 14px", textAlign: "right" }}>
                              <div style={{ fontFamily: "monospace", fontWeight: 600, fontSize: 12, color: "#047857" }}>
                                {fmtB(child.nominalKepesertaan)}
                              </div>
                              <div style={{ fontSize: 10, color: COLORS.gray400 }}>
                                {fmtNum(child.pesertaKepesertaan)} jiwa
                              </div>
                            </td>
                            <td style={{ padding: "9px 14px", textAlign: "right" }}>
                              <div style={{ fontFamily: "monospace", fontWeight: 600, fontSize: 12, color: childMatch ? COLORS.gray400 : "#D97706" }}>
                                {childMatch ? "Rp 0" : fmtB(child.selisihNominal)}
                              </div>
                              {child.selisihPeserta !== 0 && (
                                <div style={{ fontSize: 10, color: "#D97706" }}>
                                  {child.selisihPeserta > 0 ? `+${child.selisihPeserta}` : child.selisihPeserta} jiwa
                                </div>
                              )}
                            </td>
                            <td style={{ padding: "9px 16px", textAlign: "right" }}>
                              <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                                <span
                                  title={child.keterangan}
                                  style={{
                                    fontSize: 10.5,
                                    fontWeight: 600,
                                    padding: "2px 7px",
                                    borderRadius: 9999,
                                    background: childMatch ? "#ECFDF5" : "#FEF3C7",
                                    color: childMatch ? "#047857" : "#B45309"
                                  }}
                                >
                                  {childMatch ? "Match" : "Selisih"}
                                </span>
                                <button
                                  onClick={() => setSelectedSatkerBreakdown(child)}
                                  style={{
                                    padding: "3px 7px",
                                    borderRadius: 5,
                                    border: `1px solid ${COLORS.gray200}`,
                                    background: "#FFFFFF",
                                    color: COLORS.gray600,
                                    fontSize: 10.5,
                                    fontWeight: 600,
                                    cursor: "pointer"
                                  }}
                                >
                                  Satker
                                </button>
                              </div>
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
                  {fmtB(totalSKP)}
                </td>
                <td style={{ padding: "12px 14px", textAlign: "right", fontFamily: "monospace", color: "#065F46" }}>
                  {fmtB(totalKep)}
                </td>
                <td style={{ padding: "12px 14px", textAlign: "right", fontFamily: "monospace", color: totalSelisih === 0 ? "#047857" : "#D97706" }}>
                  {fmtB(totalSelisih)}
                </td>
                <td style={{ padding: "12px 16px", textAlign: "right", fontSize: 11.5, color: totalSelisih === 0 ? "#047857" : "#B45309" }}>
                  {totalSelisih === 0 ? "Klop 100%" : "Ada Selisih"}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* =========================================================================
          MODAL BREAKDOWN SATKER PEMBAYAR (KPPN)
         ========================================================================= */}
      {selectedSatkerBreakdown && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20
          }}
          onClick={() => setSelectedSatkerBreakdown(null)}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 14,
              maxWidth: 850,
              width: "100%",
              overflow: "hidden",
              boxShadow: "0 25px 30px -5px rgba(0, 0, 0, 0.25)",
              border: `1px solid ${COLORS.gray200}`,
              maxHeight: "85vh",
              display: "flex",
              flexDirection: "column"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div
              style={{
                padding: "16px 20px",
                background: "linear-gradient(135deg, #6D28D9 0%, #5B21B6 100%)",
                color: "#FFFFFF",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Building2 size={22} />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>
                    Rincian Pemotongan Satker Pembayar (KPPN Mitra)
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.9 }}>
                    Pilar: <b>{selectedSatkerBreakdown.pilar}</b> &bull; Dokumen SKP: <b>{selectedSatkerBreakdown.noSKP}</b>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedSatkerBreakdown(null)}
                style={{
                  border: "none",
                  background: "rgba(255,255,255,0.2)",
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

            {/* Table Satker */}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ background: "#F1F5F9", color: COLORS.gray700, textAlign: "left" }}>
                    <th style={{ padding: "9px 12px", borderBottom: `1px solid ${COLORS.gray200}` }}>Kode Satker</th>
                    <th style={{ padding: "9px 12px", borderBottom: `1px solid ${COLORS.gray200}` }}>Nama Satuan Kerja</th>
                    <th style={{ padding: "9px 12px", borderBottom: `1px solid ${COLORS.gray200}` }}>KPPN Mitra Bayar</th>
                    <th style={{ padding: "9px 12px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Iuran SKP (3,25%)</th>
                    <th style={{ padding: "9px 12px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Iuran Kepesertaan</th>
                    <th style={{ padding: "9px 12px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "right" }}>Selisih</th>
                    <th style={{ padding: "9px 12px", borderBottom: `1px solid ${COLORS.gray200}`, textAlign: "center" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sampleSatkerList.map((sat, idx) => {
                    const isMatch = sat.selisih === 0;
                    return (
                      <tr
                        key={sat.kode}
                        style={{
                          borderBottom: `1px solid ${COLORS.gray100}`,
                          background: idx % 2 === 0 ? "#FFFFFF" : "#F8FAFC"
                        }}
                      >
                        <td style={{ padding: "10px 12px", fontFamily: "monospace", fontWeight: 700, color: COLORS.blue }}>
                          {sat.kode}
                        </td>
                        <td style={{ padding: "10px 12px", fontWeight: 700, color: COLORS.gray900 }}>
                          {sat.nama}
                        </td>
                        <td style={{ padding: "10px 12px", color: COLORS.gray600 }}>
                          {sat.kppn}
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace" }}>
                          {fmtB(sat.iuranSKP)}
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", color: "#065F46" }}>
                          {fmtB(sat.iuranKep)}
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: isMatch ? "#065F46" : "#DC2626" }}>
                          {isMatch ? "Rp 0" : fmtB(sat.selisih)}
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "center" }}>
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              padding: "2px 6px",
                              borderRadius: 4,
                              background: isMatch ? "#ECFDF5" : "#FEF3C7",
                              color: isMatch ? "#065F46" : "#92400E"
                            }}
                          >
                            {sat.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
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
              <Btn size="sm" variant="ghost" onClick={() => setSelectedSatkerBreakdown(null)}>
                Tutup
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

