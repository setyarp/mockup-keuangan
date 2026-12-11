import React, { useState } from "react";
import {
  Users,
  Search,
  Filter,
  Download,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Building2,
  Calendar,
  Layers,
  ArrowRight
} from "lucide-react";
import { COLORS } from "../../constants/colors";
import { Btn, Badge } from "../common";

export const RekonKepesertaanBNBA = ({
  namaBulan = "September 2026",
  selectedYear = "2026",
  programMode = "ALL" // "ALL" | "THT_PENSIUN" | "JKK" | "JKM"
}) => {
  // State Filter
  const [filterMatra, setFilterMatra] = useState("ALL"); // ALL | TNI_AD | TNI_AL | TNI_AU | MABES | POLRI | ASN
  const [filterPangkat, setFilterPangkat] = useState("ALL"); // ALL | TAMTAMA | BINTARA | PAMA | PAMEN | PATI | PNS
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("ALL"); // ALL | BATCH_1 | BATCH_2

  // State Accordion Matra mana saja yang di-expand (default 1 matra terbuka agar ringkas)
  const [expandedMatras, setExpandedMatras] = useState({
    TNI_AD: true,
    TNI_AL: false,
    TNI_AU: false,
    MABES: false,
    POLRI: false,
    ASN: false
  });

  const fmtNum = (n) => Number(n || 0).toLocaleString("id-ID");
  const fmtB = (n) => `Rp ${Number(n || 0).toLocaleString("id-ID")}`;

  const toggleExpand = (matraKey) => {
    setExpandedMatras((prev) => ({
      ...prev,
      [matraKey]: !prev[matraKey]
    }));
  };

  const expandAll = () => {
    setExpandedMatras({
      TNI_AD: true,
      TNI_AL: true,
      TNI_AU: true,
      MABES: true,
      POLRI: true,
      ASN: true
    });
  };

  const collapseAll = () => {
    setExpandedMatras({
      TNI_AD: false,
      TNI_AL: false,
      TNI_AU: false,
      MABES: false,
      POLRI: false,
      ASN: false
    });
  };

  // =========================================================================
  // DATASET REKONSILIASI KEPESERTAAN VS BNBA PER MATRA & PANGKAT/GOLONGAN
  // =========================================================================
  const matraList = [
    {
      key: "TNI_AD",
      nama: "TNI Angkatan Darat (AD)",
      badgeColor: "#15803D",
      bgColor: "#DCFCE7",
      pangkatList: [
        {
          key: "TAMTAMA",
          namaPangkat: "Tamtama (Prada s/d Kopka)",
          kategori: "Tamtama",
          rangePangkat: "Prada, Pratu, Praka, Kopda, Koptu, Kopka",
          pesertaKepesertaan: 148520,
          pesertaBNBA: 148480,
          selisihJiwa: -40,
          gapokKepesertaan: 356448000000,
          gapokBNBA: 356352000000,
          selisihGapok: -96000000,
          jkkSeharusnya: 2209382400,
          jkmSeharusnya: 2886451200,
          thtSeharusnya: 11581440000,
          status: "Selisih Mutasi (-40)",
          keterangan: "40 personil mutasi satuan belum terlaporkan di data induk"
        },
        {
          key: "BINTARA",
          namaPangkat: "Bintara (Serda s/d Pelda/Peltu)",
          kategori: "Bintara",
          rangePangkat: "Serda, Sertu, Serka, Serma, Pelda, Peltu",
          pesertaKepesertaan: 122310,
          pesertaBNBA: 122310,
          selisihJiwa: 0,
          gapokKepesertaan: 391392000000,
          gapokBNBA: 391392000000,
          selisihGapok: 0,
          jkkSeharusnya: 2426630400,
          jkmSeharusnya: 3170275200,
          thtSeharusnya: 12720240000,
          status: "Match (100%)",
          keterangan: "Data personil dan payroll klop 100%"
        },
        {
          key: "PAMA",
          namaPangkat: "Perwira Pertama (Letda s/d Kapten)",
          kategori: "Pama",
          rangePangkat: "Letda, Lettu, Kapten",
          pesertaKepesertaan: 24600,
          pesertaBNBA: 24615,
          selisihJiwa: 15,
          gapokKepesertaan: 98400000000,
          gapokBNBA: 98460000000,
          selisihGapok: 60000000,
          jkkSeharusnya: 610452000,
          jkmSeharusnya: 797526000,
          thtSeharusnya: 3199950000,
          status: "Penambahan (+15)",
          keterangan: "15 lulusan Akmil baru terdaftar di BNBA Kemenkeu"
        },
        {
          key: "PAMEN",
          namaPangkat: "Perwira Menengah (Mayor s/d Kolonel)",
          kategori: "Pamen",
          rangePangkat: "Mayor, Letkol, Kolonel",
          pesertaKepesertaan: 11200,
          pesertaBNBA: 11200,
          selisihJiwa: 0,
          gapokKepesertaan: 56000000000,
          gapokBNBA: 56000000000,
          selisihGapok: 0,
          jkkSeharusnya: 347200000,
          jkmSeharusnya: 453600000,
          thtSeharusnya: 1820000000,
          status: "Match (100%)",
          keterangan: "Data personil dan payroll klop 100%"
        },
        {
          key: "PATI",
          namaPangkat: "Perwira Tinggi (Brigjen s/d Jenderal)",
          kategori: "Pati",
          rangePangkat: "Brigjen, Mayjen, Letjen, Jenderal",
          pesertaKepesertaan: 420,
          pesertaBNBA: 420,
          selisihJiwa: 0,
          gapokKepesertaan: 2520000000,
          gapokBNBA: 2520000000,
          selisihGapok: 0,
          jkkSeharusnya: 15624000,
          jkmSeharusnya: 20412000,
          thtSeharusnya: 81900000,
          status: "Match (100%)",
          keterangan: "Data personil dan payroll klop 100%"
        }
      ]
    },
    {
      key: "TNI_AL",
      nama: "TNI Angkatan Laut (AL)",
      badgeColor: "#0284C7",
      bgColor: "#E0F2FE",
      pangkatList: [
        {
          key: "TAMTAMA",
          namaPangkat: "Tamtama (Kelasi s/d Koptu)",
          kategori: "Tamtama",
          rangePangkat: "Kld, Kls, Klk, Kopda, Koptu, Kopka",
          pesertaKepesertaan: 32400,
          pesertaBNBA: 32400,
          selisihJiwa: 0,
          gapokKepesertaan: 77760000000,
          gapokBNBA: 77760000000,
          selisihGapok: 0,
          jkkSeharusnya: 482112000,
          jkmSeharusnya: 629856000,
          thtSeharusnya: 2527200000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        },
        {
          key: "BINTARA",
          namaPangkat: "Bintara (Serda s/d Peltu)",
          kategori: "Bintara",
          rangePangkat: "Serda, Sertu, Serka, Serma, Pelda, Peltu",
          pesertaKepesertaan: 28150,
          pesertaBNBA: 28145,
          selisihJiwa: -5,
          gapokKepesertaan: 90080000000,
          gapokBNBA: 90064000000,
          selisihGapok: -16000000,
          jkkSeharusnya: 558396800,
          jkmSeharusnya: 729518400,
          thtSeharusnya: 2927080000,
          status: "Selisih Mutasi (-5)",
          keterangan: "5 personil pindah pangkalan (Lantamal) cut-off gaji"
        },
        {
          key: "PAMA",
          namaPangkat: "Perwira Pertama (Letda s/d Kapten)",
          kategori: "Pama",
          rangePangkat: "Letda, Lettu, Kapten Laut",
          pesertaKepesertaan: 6800,
          pesertaBNBA: 6800,
          selisihJiwa: 0,
          gapokKepesertaan: 27200000000,
          gapokBNBA: 27200000000,
          selisihGapok: 0,
          jkkSeharusnya: 168640000,
          jkmSeharusnya: 220320000,
          thtSeharusnya: 884000000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        },
        {
          key: "PAMEN",
          namaPangkat: "Perwira Menengah (Mayor s/d Kolonel)",
          kategori: "Pamen",
          rangePangkat: "Mayor, Letkol, Kolonel Laut",
          pesertaKepesertaan: 3100,
          pesertaBNBA: 3100,
          selisihJiwa: 0,
          gapokKepesertaan: 15500000000,
          gapokBNBA: 15500000000,
          selisihGapok: 0,
          jkkSeharusnya: 96100000,
          jkmSeharusnya: 125550000,
          thtSeharusnya: 503750000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        },
        {
          key: "PATI",
          namaPangkat: "Perwira Tinggi (Laksma s/d Laksamana)",
          kategori: "Pati",
          rangePangkat: "Laksma, Laksda, Laksdya, Laksamana",
          pesertaKepesertaan: 145,
          pesertaBNBA: 145,
          selisihJiwa: 0,
          gapokKepesertaan: 870000000,
          gapokBNBA: 870000000,
          selisihGapok: 0,
          jkkSeharusnya: 5394000,
          jkmSeharusnya: 7047000,
          thtSeharusnya: 28275000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        }
      ]
    },
    {
      key: "TNI_AU",
      nama: "TNI Angkatan Udara (AU)",
      badgeColor: "#0F766E",
      bgColor: "#CCFBF1",
      pangkatList: [
        {
          key: "TAMTAMA",
          namaPangkat: "Tamtama (Prada s/d Kopka)",
          kategori: "Tamtama",
          rangePangkat: "Prada, Pratu, Praka, Kopda, Koptu, Kopka",
          pesertaKepesertaan: 12100,
          pesertaBNBA: 12100,
          selisihJiwa: 0,
          gapokKepesertaan: 29040000000,
          gapokBNBA: 29040000000,
          selisihGapok: 0,
          jkkSeharusnya: 180048000,
          jkmSeharusnya: 235224000,
          thtSeharusnya: 943800000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        },
        {
          key: "BINTARA",
          namaPangkat: "Bintara (Serda s/d Peltu)",
          kategori: "Bintara",
          rangePangkat: "Serda, Sertu, Serka, Serma, Pelda, Peltu",
          pesertaKepesertaan: 15400,
          pesertaBNBA: 15400,
          selisihJiwa: 0,
          gapokKepesertaan: 49280000000,
          gapokBNBA: 49280000000,
          selisihGapok: 0,
          jkkSeharusnya: 305536000,
          jkmSeharusnya: 399168000,
          thtSeharusnya: 1601600000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        },
        {
          key: "PAMA",
          namaPangkat: "Perwira Pertama (Letda s/d Kapten)",
          kategori: "Pama",
          rangePangkat: "Letda, Lettu, Kapten",
          pesertaKepesertaan: 3900,
          pesertaBNBA: 3900,
          selisihJiwa: 0,
          gapokKepesertaan: 15600000000,
          gapokBNBA: 15600000000,
          selisihGapok: 0,
          jkkSeharusnya: 96720000,
          jkmSeharusnya: 126360000,
          thtSeharusnya: 507000000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        },
        {
          key: "PAMEN",
          namaPangkat: "Perwira Menengah (Mayor s/d Kolonel)",
          kategori: "Pamen",
          rangePangkat: "Mayor, Letkol, Kolonel",
          pesertaKepesertaan: 2100,
          pesertaBNBA: 2100,
          selisihJiwa: 0,
          gapokKepesertaan: 10500000000,
          gapokBNBA: 10500000000,
          selisihGapok: 0,
          jkkSeharusnya: 65100000,
          jkmSeharusnya: 85050000,
          thtSeharusnya: 341250000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        },
        {
          key: "PATI",
          namaPangkat: "Perwira Tinggi (Marsma s/d Marsekal)",
          kategori: "Pati",
          rangePangkat: "Marsma, Marsda, Marsdya, Marsekal",
          pesertaKepesertaan: 110,
          pesertaBNBA: 110,
          selisihJiwa: 0,
          gapokKepesertaan: 660000000,
          gapokBNBA: 660000000,
          selisihGapok: 0,
          jkkSeharusnya: 4092000,
          jkmSeharusnya: 5346000,
          thtSeharusnya: 21450000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        }
      ]
    },
    {
      key: "MABES",
      nama: "Mabes TNI",
      badgeColor: "#6B21A8",
      bgColor: "#F3E8FF",
      pangkatList: [
        {
          key: "TAMTAMA",
          namaPangkat: "Tamtama Mabes TNI",
          kategori: "Tamtama",
          rangePangkat: "Prada s/d Kopka",
          pesertaKepesertaan: 3100,
          pesertaBNBA: 3100,
          selisihJiwa: 0,
          gapokKepesertaan: 9300000000,
          gapokBNBA: 9300000000,
          selisihGapok: 0,
          jkkSeharusnya: 57660000,
          jkmSeharusnya: 75330000,
          thtSeharusnya: 302250000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        },
        {
          key: "BINTARA",
          namaPangkat: "Bintara Mabes TNI",
          kategori: "Bintara",
          rangePangkat: "Serda s/d Peltu",
          pesertaKepesertaan: 6200,
          pesertaBNBA: 6200,
          selisihJiwa: 0,
          gapokKepesertaan: 24800000000,
          gapokBNBA: 24800000000,
          selisihGapok: 0,
          jkkSeharusnya: 153760000,
          jkmSeharusnya: 200880000,
          thtSeharusnya: 806000000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        },
        {
          key: "PAMA",
          namaPangkat: "Pama & Pamen Mabes TNI",
          kategori: "Pama",
          rangePangkat: "Letda s/d Kolonel",
          pesertaKepesertaan: 6120,
          pesertaBNBA: 6120,
          selisihJiwa: 0,
          gapokKepesertaan: 30600000000,
          gapokBNBA: 30600000000,
          selisihGapok: 0,
          jkkSeharusnya: 189720000,
          jkmSeharusnya: 247860000,
          thtSeharusnya: 994500000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        }
      ]
    },
    {
      key: "POLRI",
      nama: "Kepolisian Negara Republik Indonesia (POLRI)",
      badgeColor: "#B45309",
      bgColor: "#FEF3C7",
      pangkatList: [
        {
          key: "TAMTAMA",
          namaPangkat: "Tamtama Polri (Bharada s/d Abripka)",
          kategori: "Tamtama",
          rangePangkat: "Bharada, Bharatu, Bharaka, Abripda, Abriptu, Abripka",
          pesertaKepesertaan: 42100,
          pesertaBNBA: 42100,
          selisihJiwa: 0,
          gapokKepesertaan: 101040000000,
          gapokBNBA: 101040000000,
          selisihGapok: 0,
          jkkSeharusnya: 626448000,
          jkmSeharusnya: 818424000,
          thtSeharusnya: 3283800000,
          status: "Match (100%)",
          keterangan: "Data payroll klop sempurna"
        },
        {
          key: "BINTARA",
          namaPangkat: "Bintara Polri (Bripda s/d Aiptu)",
          kategori: "Bintara",
          rangePangkat: "Bripda, Briptu, Brigadir, Bripka, Aipda, Aiptu",
          pesertaKepesertaan: 345000,
          pesertaBNBA: 345000,
          selisihJiwa: 0,
          gapokKepesertaan: 1104000000000,
          gapokBNBA: 1104000000000,
          selisihGapok: 0,
          jkkSeharusnya: 6844800000,
          jkmSeharusnya: 8942400000,
          thtSeharusnya: 35880000000,
          status: "Match (100%)",
          keterangan: "Klop 100% dengan penetapan gaji Kemenkeu"
        },
        {
          key: "PAMA",
          namaPangkat: "Perwira Pertama Polri (Ipda s/d AKP)",
          kategori: "Pama",
          rangePangkat: "Ipda, Iptu, AKP",
          pesertaKepesertaan: 38230,
          pesertaBNBA: 38230,
          selisihJiwa: 0,
          gapokKepesertaan: 152920000000,
          gapokBNBA: 152920000000,
          selisihGapok: 0,
          jkkSeharusnya: 948104000,
          jkmSeharusnya: 1238652000,
          thtSeharusnya: 4969900000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        },
        {
          key: "PAMEN",
          namaPangkat: "Perwira Menengah Polri (Kompol s/d Kombes)",
          kategori: "Pamen",
          rangePangkat: "Kompol, AKBP, Kombes Pol",
          pesertaKepesertaan: 6500,
          pesertaBNBA: 6500,
          selisihJiwa: 0,
          gapokKepesertaan: 32500000000,
          gapokBNBA: 32500000000,
          selisihGapok: 0,
          jkkSeharusnya: 201500000,
          jkmSeharusnya: 263250000,
          thtSeharusnya: 1056250000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        },
        {
          key: "PATI",
          namaPangkat: "Perwira Tinggi Polri (Brigjen Pol s/d Jenderal Pol)",
          kategori: "Pati",
          rangePangkat: "Brigjen Pol, Irjen Pol, Komjen Pol, Jenderal Pol",
          pesertaKepesertaan: 350,
          pesertaBNBA: 350,
          selisihJiwa: 0,
          gapokKepesertaan: 2100000000,
          gapokBNBA: 2100000000,
          selisihGapok: 0,
          jkkSeharusnya: 13020000,
          jkmSeharusnya: 17010000,
          thtSeharusnya: 68250000,
          status: "Match (100%)",
          keterangan: "Data klop 100%"
        }
      ]
    },
    {
      key: "ASN",
      nama: "PNS / ASN Kemhan & Polri",
      badgeColor: "#4F46E5",
      bgColor: "#EEF2FF",
      pangkatList: [
        {
          key: "PNS",
          namaPangkat: "PNS Kemhan & Polri (Golongan I s/d IV)",
          kategori: "PNS",
          rangePangkat: "Gol I (Juru), Gol II (Pengatur), Gol III (Penata), Gol IV (Pembina)",
          pesertaKepesertaan: 38400,
          pesertaBNBA: 38390,
          selisihJiwa: -10,
          gapokKepesertaan: 122880000000,
          gapokBNBA: 122848000000,
          selisihGapok: -32000000,
          jkkSeharusnya: 761657600,
          jkmSeharusnya: 995068800,
          thtSeharusnya: 3992560000,
          status: "Selisih Mutasi (-10)",
          keterangan: "10 pegawai pensiun TMT September masih proses sinkronisasi BKN"
        }
      ]
    }
  ];

  // Rasio Pembagian 2 Batch Penagihan THT & Pensiun:
  // - Batch 1 (Tanggal 1): Cut-off data kepesertaan akhir bulan sebelumnya (per 31 Agustus 2026) -> Gaji Induk (~95.5%)
  // - Batch 2 (Tanggal 15): Cut-off data kepesertaan tanggal 14 (per 14 September 2026) -> Gaji Susulan & Kekurangan (~4.5%)
  // - Semua Batch: 100% (Akumulasi Sebulan Penuh)
  const batchRatio = (programMode === "THT_PENSIUN" && selectedBatch === "BATCH_1")
    ? 0.955
    : (programMode === "THT_PENSIUN" && selectedBatch === "BATCH_2")
    ? 0.045
    : 1.0;

  // Fungsi kalkulasi Penghasilan (Dasar Pengenaan Iuran untuk THT & Pensiun)
  // Penghasilan = Gaji Pokok + Tunjangan Istri/Suami (10%) + Tunjangan Anak (4%)
  const calcPenghasilan = (gapok) => {
    const gp = Number(gapok || 0);
    const penghasilan = Math.round(gp * 1.14);
    return { gp, penghasilan };
  };

  // Filter Matra yang ditampilkan
  const filteredMatras = matraList.filter((m) => {
    if (filterMatra !== "ALL" && m.key !== filterMatra) return false;
    return true;
  });

  // Perhitungan Akumulasi Seluruh Matra
  let grandTotalKepesertaan = 0;
  let grandTotalBNBA = 0;
  let grandSelisihJiwa = 0;
  let grandTotalGapokKepesertaan = 0;
  let grandTotalGapokBNBA = 0;
  let grandTotalPenghasilanKepesertaan = 0;
  let grandTotalPenghasilanBNBA = 0;
  let grandTotalThtKep = 0;
  let grandTotalPensKep = 0;
  let grandTotalJkkKep = 0;
  let grandTotalJkmKep = 0;
  let grandTotalThtBNBA = 0;
  let grandTotalPensBNBA = 0;
  let grandTotalJkkBNBA = 0;
  let grandTotalJkmBNBA = 0;

  filteredMatras.forEach((m) => {
    m.pangkatList.forEach((p) => {
      const pesKep = Math.round(p.pesertaKepesertaan * batchRatio);
      const pesBNBA = Math.round(p.pesertaBNBA * batchRatio);
      const gpKep = Math.round(p.gapokKepesertaan * batchRatio);
      const gpBNBA = Math.round(p.gapokBNBA * batchRatio);

      grandTotalKepesertaan += pesKep;
      grandTotalBNBA += pesBNBA;
      grandSelisihJiwa += (pesBNBA - pesKep);
      grandTotalGapokKepesertaan += gpKep;
      grandTotalGapokBNBA += gpBNBA;

      const kepDPI = calcPenghasilan(gpKep);
      const bnbaDPI = calcPenghasilan(gpBNBA);

      grandTotalPenghasilanKepesertaan += kepDPI.penghasilan;
      grandTotalPenghasilanBNBA += bnbaDPI.penghasilan;
      grandTotalThtKep += Math.round(kepDPI.penghasilan * 0.0325);
      grandTotalPensKep += Math.round(kepDPI.penghasilan * 0.0475);
      grandTotalJkkKep += Math.round(gpKep * 0.0062);
      grandTotalJkmKep += Math.round(gpKep * 0.0081);
      grandTotalThtBNBA += Math.round(bnbaDPI.penghasilan * 0.0325);
      grandTotalPensBNBA += Math.round(bnbaDPI.penghasilan * 0.0475);
      grandTotalJkkBNBA += Math.round(gpBNBA * 0.0062);
      grandTotalJkmBNBA += Math.round(gpBNBA * 0.0081);
    });
  });

  const grandSelisihTht = grandTotalThtBNBA - grandTotalThtKep;
  const grandSelisihPens = grandTotalPensBNBA - grandTotalPensKep;
  const grandSelisihJkk = grandTotalJkkBNBA - grandTotalJkkKep;
  const grandSelisihJkm = grandTotalJkmBNBA - grandTotalJkmKep;

  return (
    <div>
      {/* =========================================================================
          RINGKASAN PERBANDINGAN DANA (KEPESERTAAN ASABRI VS BNBA KEMENKEU)
         ========================================================================= */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: 12,
          border: `1px solid ${COLORS.gray200}`,
          marginBottom: 14,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          overflow: "hidden"
        }}
      >
        {/* Dana Kepesertaan ASABRI */}
        <div style={{ padding: "16px 20px", borderRight: `1px solid ${COLORS.gray100}` }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: "#1E40AF" }}>
            Dana Iuran Kepesertaan (ASABRI)
          </div>
          {programMode === "THT_PENSIUN" ? (
            <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 3 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 11.5, color: COLORS.gray500 }}>THT (3,25%)</span>
                <span style={{ fontSize: 15, fontWeight: 800, color: COLORS.gray900, fontFamily: "monospace" }}>{fmtB(grandTotalThtKep)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 11.5, color: COLORS.gray500 }}>Pensiun (4,75%)</span>
                <span style={{ fontSize: 15, fontWeight: 800, color: COLORS.gray900, fontFamily: "monospace" }}>{fmtB(grandTotalPensKep)}</span>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 21, fontWeight: 800, color: COLORS.gray900, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
              {programMode === "JKK" ? fmtB(grandTotalJkkKep) : programMode === "JKM" ? fmtB(grandTotalJkmKep) : fmtB(grandTotalJkkKep + grandTotalJkmKep)}
            </div>
          )}
          <div style={{ fontSize: 11, color: COLORS.gray400, marginTop: 4 }}>
            {fmtNum(grandTotalKepesertaan)} jiwa • {programMode === "THT_PENSIUN" ? `Penghasilan ${fmtB(grandTotalPenghasilanKepesertaan)}` : `Gapok ${fmtB(grandTotalGapokKepesertaan)}`}
          </div>
        </div>

        {/* Dana BNBA Kemenkeu */}
        <div style={{ padding: "16px 20px", borderRight: `1px solid ${COLORS.gray100}` }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: "#047857" }}>
            Dana Iuran BNBA (Kemenkeu)
          </div>
          {programMode === "THT_PENSIUN" ? (
            <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 3 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 11.5, color: COLORS.gray500 }}>THT (3,25%)</span>
                <span style={{ fontSize: 15, fontWeight: 800, color: "#065F46", fontFamily: "monospace" }}>{fmtB(grandTotalThtBNBA)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 11.5, color: COLORS.gray500 }}>Pensiun (4,75%)</span>
                <span style={{ fontSize: 15, fontWeight: 800, color: "#065F46", fontFamily: "monospace" }}>{fmtB(grandTotalPensBNBA)}</span>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 21, fontWeight: 800, color: "#065F46", marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
              {programMode === "JKK" ? fmtB(grandTotalJkkBNBA) : programMode === "JKM" ? fmtB(grandTotalJkmBNBA) : fmtB(grandTotalJkkBNBA + grandTotalJkmBNBA)}
            </div>
          )}
          <div style={{ fontSize: 11, color: "#059669", marginTop: 4 }}>
            {fmtNum(grandTotalBNBA)} jiwa • {programMode === "THT_PENSIUN" ? `Penghasilan ${fmtB(grandTotalPenghasilanBNBA)}` : `Gapok ${fmtB(grandTotalGapokBNBA)}`}
          </div>
        </div>

        {/* Selisih Dana */}
        <div style={{ padding: "16px 20px", background: grandSelisihJiwa === 0 ? "#F8FAFC" : "#FFFBEB" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: grandSelisihJiwa === 0 ? COLORS.gray500 : "#B45309" }}>
              Selisih Dana (BNBA − ASABRI)
            </span>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: 9999,
                background: grandSelisihJiwa === 0 ? "#ECFDF5" : "#FEF3C7",
                color: grandSelisihJiwa === 0 ? "#047857" : "#B45309"
              }}
            >
              {grandSelisihJiwa === 0 ? "Klop 100%" : `${grandSelisihJiwa > 0 ? "+" : ""}${fmtNum(grandSelisihJiwa)} jiwa`}
            </span>
          </div>
          {programMode === "THT_PENSIUN" ? (
            <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 3 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 11.5, color: COLORS.gray500 }}>Δ THT</span>
                <span style={{ fontSize: 15, fontWeight: 800, color: grandSelisihTht === 0 ? "#047857" : "#D97706", fontFamily: "monospace" }}>
                  {grandSelisihTht === 0 ? "Rp 0" : fmtB(grandSelisihTht)}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 11.5, color: COLORS.gray500 }}>Δ Pensiun</span>
                <span style={{ fontSize: 15, fontWeight: 800, color: grandSelisihPens === 0 ? "#047857" : "#D97706", fontFamily: "monospace" }}>
                  {grandSelisihPens === 0 ? "Rp 0" : fmtB(grandSelisihPens)}
                </span>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 21, fontWeight: 800, color: grandSelisihJiwa === 0 ? "#047857" : "#D97706", marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
              {programMode === "JKK"
                ? (grandSelisihJkk === 0 ? "Rp 0" : fmtB(grandSelisihJkk))
                : programMode === "JKM"
                ? (grandSelisihJkm === 0 ? "Rp 0" : fmtB(grandSelisihJkm))
                : fmtB(grandSelisihJkk + grandSelisihJkm)}
            </div>
          )}
          <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 4 }}>
            {programMode === "THT_PENSIUN"
              ? selectedBatch === "BATCH_1"
                ? "Cut-off Batch 1: 31 Agustus 2026"
                : selectedBatch === "BATCH_2"
                ? "Cut-off Batch 2: 14 September 2026"
                : "Akumulasi Batch 1 (31 Agt) & Batch 2 (14 Sep)"
              : grandSelisihJiwa === 0
              ? "Nihil selisih iuran"
              : "Selisih mutasi data kepesertaan"}
          </div>
        </div>
      </div>

      {/* =========================================================================
          UNIFIED COMPACT TOOLBAR: BATCH (THT/PENSIUN), MATRA, SEARCH & TOGGLE
         ========================================================================= */}
      <div
        style={{
          background: "#FFFFFF",
          padding: "10px 14px",
          borderRadius: 10,
          border: `1px solid ${COLORS.gray200}`,
          marginBottom: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {/* Filter Batch (Khusus THT/Pensiun) */}
          {programMode === "THT_PENSIUN" && (
            <div style={{ display: "inline-flex", background: "#F1F5F9", padding: 2, borderRadius: 7, gap: 2 }}>
              {[
                { id: "ALL", label: "Semua Batch" },
                { id: "BATCH_1", label: "Batch 1 (31 Agt)" },
                { id: "BATCH_2", label: "Batch 2 (14 Sep)" }
              ].map((b) => (
                <button
                  key={b.id}
                  onClick={() => setSelectedBatch(b.id)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 5,
                    border: "none",
                    cursor: "pointer",
                    fontSize: 11.5,
                    fontWeight: selectedBatch === b.id ? 700 : 500,
                    background: selectedBatch === b.id ? COLORS.white : "transparent",
                    color: selectedBatch === b.id ? "#1D4ED8" : COLORS.gray500,
                    boxShadow: selectedBatch === b.id ? "0 1px 2px rgba(0,0,0,0.08)" : "none"
                  }}
                >
                  {b.label}
                </button>
              ))}
            </div>
          )}

          {/* Filter Matra */}
          <div style={{ display: "inline-flex", background: "#F1F5F9", padding: 2, borderRadius: 7, gap: 2, flexWrap: "wrap" }}>
            {[
              { k: "ALL", l: "Semua Matra" },
              { k: "TNI_AD", l: "TNI AD" },
              { k: "TNI_AL", l: "TNI AL" },
              { k: "TNI_AU", l: "TNI AU" },
              { k: "MABES", l: "Mabes" },
              { k: "POLRI", l: "POLRI" },
              { k: "ASN", l: "ASN" }
            ].map((m) => (
              <button
                key={m.k}
                onClick={() => setFilterMatra(m.k)}
                style={{
                  padding: "4px 9px",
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
          <div style={{ position: "relative", minWidth: 185 }}>
            <Search size={13} color={COLORS.gray400} style={{ position: "absolute", left: 10, top: 9 }} />
            <input
              type="text"
              placeholder="Cari matra atau pangkat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: "6px 10px 6px 30px",
                borderRadius: 7,
                border: `1px solid ${COLORS.gray200}`,
                fontSize: 12,
                width: "100%",
                outline: "none"
              }}
            />
          </div>

          <button
            onClick={expandAll}
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              color: COLORS.gray600,
              background: "#F8FAFC",
              border: `1px solid ${COLORS.gray200}`,
              borderRadius: 6,
              cursor: "pointer",
              padding: "5px 9px"
            }}
          >
            Buka Semua
          </button>
          <button
            onClick={collapseAll}
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              color: COLORS.gray600,
              background: "#F8FAFC",
              border: `1px solid ${COLORS.gray200}`,
              borderRadius: 6,
              cursor: "pointer",
              padding: "5px 9px"
            }}
          >
            Tutup Semua
          </button>
        </div>
      </div>

      {/* =========================================================================
          DAFTAR MATRA & TABEL SIDE-BY-SIDE
         ========================================================================= */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
        {filteredMatras.map((matra) => {
          const isExpanded = expandedMatras[matra.key] ?? false;

          // Subtotals
          const subtotalKepJiwa = matra.pangkatList.reduce((acc, p) => acc + Math.round(p.pesertaKepesertaan * batchRatio), 0);
          const subtotalBNBAJiwa = matra.pangkatList.reduce((acc, p) => acc + Math.round(p.pesertaBNBA * batchRatio), 0);
          const subtotalSelisihJiwa = subtotalBNBAJiwa - subtotalKepJiwa;
          const subtotalKepGapok = matra.pangkatList.reduce((acc, p) => acc + Math.round(p.gapokKepesertaan * batchRatio), 0);
          const subtotalBNBAGapok = matra.pangkatList.reduce((acc, p) => acc + Math.round(p.gapokBNBA * batchRatio), 0);
          const subtotalKepPenghasilan = matra.pangkatList.reduce((acc, p) => acc + calcPenghasilan(Math.round(p.gapokKepesertaan * batchRatio)).penghasilan, 0);
          const subtotalBNBAPenghasilan = matra.pangkatList.reduce((acc, p) => acc + calcPenghasilan(Math.round(p.gapokBNBA * batchRatio)).penghasilan, 0);
          const subtotalSelisihGapok = subtotalBNBAGapok - subtotalKepGapok;
          const subtotalSelisihPenghasilan = subtotalBNBAPenghasilan - subtotalKepPenghasilan;

          const subDanaKep =
            programMode === "THT_PENSIUN"
              ? Math.round(subtotalKepPenghasilan * 0.0325) + Math.round(subtotalKepPenghasilan * 0.0475)
              : programMode === "JKK"
              ? Math.round(subtotalKepGapok * 0.0062)
              : programMode === "JKM"
              ? Math.round(subtotalKepGapok * 0.0081)
              : Math.round(subtotalKepGapok * 0.0143);
          const subDanaBNBA =
            programMode === "THT_PENSIUN"
              ? Math.round(subtotalBNBAPenghasilan * 0.0325) + Math.round(subtotalBNBAPenghasilan * 0.0475)
              : programMode === "JKK"
              ? Math.round(subtotalBNBAGapok * 0.0062)
              : programMode === "JKM"
              ? Math.round(subtotalBNBAGapok * 0.0081)
              : Math.round(subtotalBNBAGapok * 0.0143);
          const subSelisihDana = subDanaBNBA - subDanaKep;

          // Filter rows
          const displayPangkatList = matra.pangkatList.filter((p) => {
            if (filterPangkat !== "ALL") {
              if (filterPangkat === "PAMA") {
                return p.kategori === "Pama" || p.kategori === "Pamen" || p.kategori === "Pati";
              }
              return p.key === filterPangkat;
            }
            if (searchQuery) {
              const q = searchQuery.toLowerCase();
              return (
                p.namaPangkat.toLowerCase().includes(q) ||
                p.rangePangkat.toLowerCase().includes(q) ||
                matra.nama.toLowerCase().includes(q)
              );
            }
            return true;
          });

          return (
            <div
              key={matra.key}
              style={{
                background: "#FFFFFF",
                borderRadius: 10,
                border: `1px solid ${COLORS.gray200}`,
                overflow: "hidden"
              }}
            >
              {/* Header Bar Matra (Ringkasan Dana per Matra) */}
              <div
                onClick={() => toggleExpand(matra.key)}
                style={{
                  padding: "12px 16px",
                  background: isExpanded ? "#F8FAFC" : "#FFFFFF",
                  borderBottom: isExpanded ? `1px solid ${COLORS.gray200}` : "none",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  cursor: "pointer",
                  userSelect: "none"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: isExpanded ? "#EFF6FF" : "#F1F5F9",
                      color: isExpanded ? "#2563EB" : COLORS.gray500,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  </div>
                  <div>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: COLORS.gray900 }}>
                      {matra.nama}
                    </span>
                    <span style={{ fontSize: 11.5, color: COLORS.gray400, marginLeft: 8 }}>
                      {fmtNum(subtotalBNBAJiwa)} jiwa • {matra.pangkatList.length} strata
                    </span>
                  </div>
                </div>

                {/* Perbandingan Dana per Matra */}
                <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 10, color: COLORS.gray400, fontWeight: 600 }}>
                      {programMode === "THT_PENSIUN" ? "Penghasilan ASABRI" : "Dana ASABRI"}
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: COLORS.gray800, fontFamily: "monospace" }}>
                      {programMode === "THT_PENSIUN" ? fmtB(subtotalKepPenghasilan) : fmtB(subDanaKep)}
                    </div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 10, color: "#059669", fontWeight: 600 }}>
                      {programMode === "THT_PENSIUN" ? "Penghasilan BNBA" : "Dana BNBA"}
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: "#065F46", fontFamily: "monospace" }}>
                      {programMode === "THT_PENSIUN" ? fmtB(subtotalBNBAPenghasilan) : fmtB(subDanaBNBA)}
                    </div>
                  </div>

                  <div style={{ textAlign: "right", minWidth: 110 }}>
                    <div style={{ fontSize: 10, color: COLORS.gray400, fontWeight: 600 }}>Selisih</div>
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 700,
                        fontFamily: "monospace",
                        color: subtotalSelisihJiwa === 0 ? "#047857" : "#D97706"
                      }}
                    >
                      {subtotalSelisihJiwa === 0
                        ? "Rp 0"
                        : programMode === "THT_PENSIUN"
                        ? fmtB(subtotalSelisihPenghasilan)
                        : fmtB(subSelisihDana)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabel Komparasi Side-by-Side */}
              {isExpanded && (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                    <thead>
                      {/* LEVEL 1: SUPER-HEADER (SIDE-BY-SIDE GROUPS) */}
                      <tr>
                        <th
                          rowSpan={2}
                          style={{
                            padding: "9px 14px",
                            background: "#F8FAFC",
                            color: COLORS.gray700,
                            fontWeight: 700,
                            borderBottom: `1.5px solid ${COLORS.gray200}`,
                            borderRight: `1px solid ${COLORS.gray200}`,
                            textAlign: "left",
                            minWidth: 170
                          }}
                        >
                          Pangkat / Golongan
                        </th>

                        {/* Group 1: Data Kepesertaan ASABRI */}
                        <th
                          colSpan={programMode === "THT_PENSIUN" ? 4 : (programMode === "ALL" ? 4 : 3)}
                          style={{
                            padding: "7px 12px",
                            background: "#F8FAFC",
                            color: "#1E40AF",
                            fontWeight: 700,
                            fontSize: 11,
                            textAlign: "center",
                            borderBottom: `1px solid ${COLORS.gray200}`,
                            borderRight: "1.5px solid #CBD5E1"
                          }}
                        >
                          Kepesertaan ASABRI
                        </th>

                        {/* Group 2: Data BNBA Kemenkeu */}
                        <th
                          colSpan={programMode === "THT_PENSIUN" ? 4 : (programMode === "ALL" ? 4 : 3)}
                          style={{
                            padding: "7px 12px",
                            background: "#F8FAFC",
                            color: "#065F46",
                            fontWeight: 700,
                            fontSize: 11,
                            textAlign: "center",
                            borderBottom: `1px solid ${COLORS.gray200}`,
                            borderRight: "1.5px solid #CBD5E1"
                          }}
                        >
                          BNBA Kemenkeu
                        </th>

                        {/* Group 3: Selisih Komparasi */}
                        <th
                          colSpan={programMode === "THT_PENSIUN" ? 4 : (programMode === "ALL" ? 3 : 3)}
                          style={{
                            padding: "7px 12px",
                            background: "#F8FAFC",
                            color: "#B45309",
                            fontWeight: 700,
                            fontSize: 11,
                            textAlign: "center",
                            borderBottom: `1px solid ${COLORS.gray200}`,
                            borderRight: `1px solid ${COLORS.gray200}`
                          }}
                        >
                          Selisih (BNBA − ASABRI)
                        </th>

                        {/* Group 4: Status */}
                        <th
                          rowSpan={2}
                          style={{
                            padding: "9px 14px",
                            background: "#F8FAFC",
                            color: COLORS.gray700,
                            fontWeight: 700,
                            borderBottom: `1.5px solid ${COLORS.gray200}`,
                            textAlign: "center",
                            minWidth: 130
                          }}
                        >
                          Status
                        </th>
                      </tr>

                      {/* LEVEL 2: SUB-HEADER PER KOLOM */}
                      <tr style={{ fontSize: 11, fontWeight: 700 }}>
                        {/* Under ASABRI */}
                        <th style={{ padding: "8px 10px", background: "#F0F7FF", color: "#1E3A8A", textAlign: "right" }}>Jiwa</th>
                        {programMode === "THT_PENSIUN" ? (
                          <>
                            <th style={{ padding: "8px 10px", background: "#F0F7FF", color: "#1E3A8A", textAlign: "right" }}>
                              Penghasilan
                            </th>
                            <th style={{ padding: "8px 10px", background: "#F0F7FF", color: "#1E3A8A", textAlign: "right" }}>THT (3,25%)</th>
                            <th style={{ padding: "8px 10px", background: "#F0F7FF", color: "#1E3A8A", textAlign: "right", borderRight: "2px solid #93C5FD" }}>Pensiun (4,75%)</th>
                          </>
                        ) : programMode === "JKK" ? (
                          <>
                            <th style={{ padding: "8px 10px", background: "#F0F7FF", color: "#1E3A8A", textAlign: "right" }}>Gaji Pokok</th>
                            <th style={{ padding: "8px 10px", background: "#F0F7FF", color: "#1E3A8A", textAlign: "right", borderRight: "2px solid #93C5FD" }}>JKK (0,62%)</th>
                          </>
                        ) : programMode === "JKM" ? (
                          <>
                            <th style={{ padding: "8px 10px", background: "#F0F7FF", color: "#1E3A8A", textAlign: "right" }}>Gaji Pokok</th>
                            <th style={{ padding: "8px 10px", background: "#F0F7FF", color: "#1E3A8A", textAlign: "right", borderRight: "2px solid #93C5FD" }}>JKM (0,81%)</th>
                          </>
                        ) : (
                          <>
                            <th style={{ padding: "8px 10px", background: "#F0F7FF", color: "#1E3A8A", textAlign: "right" }}>Gaji Pokok</th>
                            <th style={{ padding: "8px 10px", background: "#F0F7FF", color: "#1E3A8A", textAlign: "right" }}>JKK (0,62%)</th>
                            <th style={{ padding: "8px 10px", background: "#F0F7FF", color: "#1E3A8A", textAlign: "right", borderRight: "2px solid #93C5FD" }}>JKM (0,81%)</th>
                          </>
                        )}

                        {/* Under BNBA */}
                        <th style={{ padding: "8px 10px", background: "#F0FDF4", color: "#065F46", textAlign: "right" }}>Jiwa</th>
                        {programMode === "THT_PENSIUN" ? (
                          <>
                            <th style={{ padding: "8px 10px", background: "#F0FDF4", color: "#065F46", textAlign: "right" }}>
                              Penghasilan
                            </th>
                            <th style={{ padding: "8px 10px", background: "#F0FDF4", color: "#065F46", textAlign: "right" }}>THT (3,25%)</th>
                            <th style={{ padding: "8px 10px", background: "#F0FDF4", color: "#065F46", textAlign: "right", borderRight: "2px solid #86EFAC" }}>Pensiun (4,75%)</th>
                          </>
                        ) : programMode === "JKK" ? (
                          <>
                            <th style={{ padding: "8px 10px", background: "#F0FDF4", color: "#065F46", textAlign: "right" }}>Gaji Pokok</th>
                            <th style={{ padding: "8px 10px", background: "#F0FDF4", color: "#065F46", textAlign: "right", borderRight: "2px solid #86EFAC" }}>JKK (0,62%)</th>
                          </>
                        ) : programMode === "JKM" ? (
                          <>
                            <th style={{ padding: "8px 10px", background: "#F0FDF4", color: "#065F46", textAlign: "right" }}>Gaji Pokok</th>
                            <th style={{ padding: "8px 10px", background: "#F0FDF4", color: "#065F46", textAlign: "right", borderRight: "2px solid #86EFAC" }}>JKM (0,81%)</th>
                          </>
                        ) : (
                          <>
                            <th style={{ padding: "8px 10px", background: "#F0FDF4", color: "#065F46", textAlign: "right" }}>Gaji Pokok</th>
                            <th style={{ padding: "8px 10px", background: "#F0FDF4", color: "#065F46", textAlign: "right" }}>JKK (0,62%)</th>
                            <th style={{ padding: "8px 10px", background: "#F0FDF4", color: "#065F46", textAlign: "right", borderRight: "2px solid #86EFAC" }}>JKM (0,81%)</th>
                          </>
                        )}

                        {/* Under Selisih */}
                        <th style={{ padding: "8px 10px", background: "#FFFBEB", color: "#92400E", textAlign: "right" }}>Δ Jiwa</th>
                        {programMode === "THT_PENSIUN" ? (
                          <>
                            <th style={{ padding: "8px 10px", background: "#FFFBEB", color: "#92400E", textAlign: "right" }}>Δ Penghasilan</th>
                            <th style={{ padding: "8px 10px", background: "#FFFBEB", color: "#92400E", textAlign: "right" }}>Δ THT</th>
                            <th style={{ padding: "8px 10px", background: "#FFFBEB", color: "#92400E", textAlign: "right", borderRight: `1px solid ${COLORS.gray200}` }}>Δ Pensiun</th>
                          </>
                        ) : programMode === "JKK" ? (
                          <>
                            <th style={{ padding: "8px 10px", background: "#FFFBEB", color: "#92400E", textAlign: "right" }}>Δ Gaji Pokok</th>
                            <th style={{ padding: "8px 10px", background: "#FFFBEB", color: "#92400E", textAlign: "right", borderRight: `1px solid ${COLORS.gray200}` }}>Δ JKK</th>
                          </>
                        ) : programMode === "JKM" ? (
                          <>
                            <th style={{ padding: "8px 10px", background: "#FFFBEB", color: "#92400E", textAlign: "right" }}>Δ Gaji Pokok</th>
                            <th style={{ padding: "8px 10px", background: "#FFFBEB", color: "#92400E", textAlign: "right", borderRight: `1px solid ${COLORS.gray200}` }}>Δ JKM</th>
                          </>
                        ) : (
                          <>
                            <th style={{ padding: "8px 10px", background: "#FFFBEB", color: "#92400E", textAlign: "right" }}>Δ Gaji Pokok</th>
                            <th style={{ padding: "8px 10px", background: "#FFFBEB", color: "#92400E", textAlign: "right", borderRight: `1px solid ${COLORS.gray200}` }}>Δ Iuran</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {displayPangkatList.map((p) => {
                        const pesKep = Math.round(p.pesertaKepesertaan * batchRatio);
                        const pesBNBA = Math.round(p.pesertaBNBA * batchRatio);
                        const gpKep = Math.round(p.gapokKepesertaan * batchRatio);
                        const gpBNBA = Math.round(p.gapokBNBA * batchRatio);

                        const isMatch = (pesBNBA - pesKep) === 0;

                        // Penghasilan Kepesertaan vs BNBA (Gapok + Tunj Istri + Tunj Anak)
                        const kepDPI = calcPenghasilan(gpKep);
                        const bnbaDPI = calcPenghasilan(gpBNBA);

                        // Perhitungan Iuran Kepesertaan
                        // THT (3,25%) & Pensiun (4,75%) dari Penghasilan (GP + Tunj. Istri + Tunj. Anak)
                        // JKK (0,62%) & JKM (0,81%) dari Gaji Pokok
                        const thtKep = Math.round(kepDPI.penghasilan * 0.0325);
                        const pensKep = Math.round(kepDPI.penghasilan * 0.0475);
                        const jkkKep = Math.round(gpKep * 0.0062);
                        const jkmKep = Math.round(gpKep * 0.0081);

                        // Perhitungan Iuran BNBA
                        const thtBNBA = Math.round(bnbaDPI.penghasilan * 0.0325);
                        const pensBNBA = Math.round(bnbaDPI.penghasilan * 0.0475);
                        const jkkBNBA = Math.round(gpBNBA * 0.0062);
                        const jkmBNBA = Math.round(gpBNBA * 0.0081);

                        // Selisih
                        const diffJiwa = pesBNBA - pesKep;
                        const diffGapok = gpBNBA - gpKep;
                        const diffPenghasilan = bnbaDPI.penghasilan - kepDPI.penghasilan;
                        const diffTHT = thtBNBA - thtKep;
                        const diffPens = pensBNBA - pensKep;
                        const diffJKK = jkkBNBA - jkkKep;
                        const diffJKM = jkmBNBA - jkmKep;

                        return (
                          <tr
                            key={p.key}
                            style={{
                              borderBottom: `1px solid ${COLORS.gray100}`,
                              transition: "background 0.12s"
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = "#F8FAFC")}
                            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                          >
                            {/* Pangkat / Golongan */}
                            <td style={{ padding: "11px 14px", borderRight: `1px solid ${COLORS.gray200}` }}>
                              <div style={{ fontWeight: 800, color: COLORS.gray900 }}>
                                {p.namaPangkat}
                              </div>
                              <div style={{ fontSize: 10.5, color: COLORS.gray500, marginTop: 1 }}>
                                {p.rangePangkat}
                              </div>
                            </td>

                            {/* ====== GROUP 1: DATA KEPESERTAAN ASABRI ====== */}
                            <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", fontSize: 12, color: "#1E3A8A" }}>
                              {fmtNum(pesKep)}
                            </td>
                            {programMode === "THT_PENSIUN" ? (
                              <>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#1E3A8A" }}>
                                  {fmtB(kepDPI.penghasilan)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#1E40AF" }}>
                                  {fmtB(thtKep)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#4338CA", borderRight: "2px solid #93C5FD" }}>
                                  {fmtB(pensKep)}
                                </td>
                              </>
                            ) : programMode === "JKK" ? (
                              <>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: COLORS.gray800 }}>
                                  {fmtB(gpKep)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#065F46", borderRight: "2px solid #93C5FD" }}>
                                  {fmtB(jkkKep)}
                                </td>
                              </>
                            ) : programMode === "JKM" ? (
                              <>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: COLORS.gray800 }}>
                                  {fmtB(gpKep)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#0F766E", borderRight: "2px solid #93C5FD" }}>
                                  {fmtB(jkmKep)}
                                </td>
                              </>
                            ) : (
                              <>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: COLORS.gray800 }}>
                                  {fmtB(gpKep)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#065F46" }}>
                                  {fmtB(jkkKep)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#0F766E", borderRight: "2px solid #93C5FD" }}>
                                  {fmtB(jkmKep)}
                                </td>
                              </>
                            )}

                            {/* ====== GROUP 2: DATA BNBA KEMENKEU ====== */}
                            <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, fontSize: 12, color: "#065F46" }}>
                              {fmtNum(pesBNBA)}
                            </td>
                            {programMode === "THT_PENSIUN" ? (
                              <>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#065F46" }}>
                                  {fmtB(bnbaDPI.penghasilan)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#1E40AF", fontWeight: 700 }}>
                                  {fmtB(thtBNBA)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#4338CA", fontWeight: 700, borderRight: "2px solid #86EFAC" }}>
                                  {fmtB(pensBNBA)}
                                </td>
                              </>
                            ) : programMode === "JKK" ? (
                              <>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", fontWeight: 600, color: COLORS.gray900 }}>
                                  {fmtB(gpBNBA)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#065F46", fontWeight: 700, borderRight: "2px solid #86EFAC" }}>
                                  {fmtB(jkkBNBA)}
                                </td>
                              </>
                            ) : programMode === "JKM" ? (
                              <>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", fontWeight: 600, color: COLORS.gray900 }}>
                                  {fmtB(gpBNBA)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#0F766E", fontWeight: 700, borderRight: "2px solid #86EFAC" }}>
                                  {fmtB(jkmBNBA)}
                                </td>
                              </>
                            ) : (
                              <>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", fontWeight: 600, color: COLORS.gray900 }}>
                                  {fmtB(gpBNBA)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#065F46", fontWeight: 700 }}>
                                  {fmtB(jkkBNBA)}
                                </td>
                                <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", color: "#0F766E", fontWeight: 700, borderRight: "2px solid #86EFAC" }}>
                                  {fmtB(jkmBNBA)}
                                </td>
                              </>
                            )}

                            {/* ====== GROUP 3: SELISIH (VARIASI) ====== */}
                            <td style={{ padding: "11px 10px", textAlign: "right", fontFamily: "monospace", fontWeight: 800 }}>
                              <span
                                style={{
                                  padding: "2px 6px",
                                  borderRadius: 4,
                                  background: isMatch ? "#ECFDF5" : diffJiwa > 0 ? "#EFF6FF" : "#FEF2F2",
                                  color: isMatch ? "#065F46" : diffJiwa > 0 ? "#1E40AF" : "#DC2626"
                                }}
                              >
                                {isMatch ? "0" : diffJiwa > 0 ? `+${fmtNum(diffJiwa)}` : fmtNum(diffJiwa)}
                              </span>
                            </td>
                            {programMode === "THT_PENSIUN" ? (
                              <>
                                <td
                                  style={{
                                    padding: "11px 10px",
                                    textAlign: "right",
                                    fontFamily: "monospace",
                                    fontWeight: 700,
                                    color: diffPenghasilan === 0 ? COLORS.gray500 : (diffPenghasilan > 0 ? "#1E40AF" : "#DC2626")
                                  }}
                                >
                                  <div>{diffPenghasilan === 0 ? "Rp 0" : (diffPenghasilan > 0 ? `+${fmtB(diffPenghasilan)}` : `-${fmtB(Math.abs(diffPenghasilan))}`)}</div>
                                </td>
                                <td
                                  style={{
                                    padding: "11px 10px",
                                    textAlign: "right",
                                    fontFamily: "monospace",
                                    color: diffTHT === 0 ? COLORS.gray500 : (diffTHT > 0 ? "#1E40AF" : "#DC2626")
                                  }}
                                >
                                  {diffTHT === 0 ? "Rp 0" : (diffTHT > 0 ? `+${fmtB(diffTHT)}` : `-${fmtB(Math.abs(diffTHT))}`)}
                                </td>
                                <td
                                  style={{
                                    padding: "11px 10px",
                                    textAlign: "right",
                                    fontFamily: "monospace",
                                    borderRight: `1px solid ${COLORS.gray200}`,
                                    color: diffPens === 0 ? COLORS.gray500 : (diffPens > 0 ? "#4338CA" : "#DC2626")
                                  }}
                                >
                                  {diffPens === 0 ? "Rp 0" : (diffPens > 0 ? `+${fmtB(diffPens)}` : `-${fmtB(Math.abs(diffPens))}`)}
                                </td>
                              </>
                            ) : programMode === "JKK" ? (
                              <>
                                <td
                                  style={{
                                    padding: "11px 10px",
                                    textAlign: "right",
                                    fontFamily: "monospace",
                                    fontWeight: 600,
                                    color: diffGapok === 0 ? COLORS.gray500 : (diffGapok > 0 ? "#1E40AF" : "#DC2626")
                                  }}
                                >
                                  {diffGapok === 0 ? "Rp 0" : (diffGapok > 0 ? `+${fmtB(diffGapok)}` : `-${fmtB(Math.abs(diffGapok))}`)}
                                </td>
                                <td
                                  style={{
                                    padding: "11px 10px",
                                    textAlign: "right",
                                    fontFamily: "monospace",
                                    borderRight: `1px solid ${COLORS.gray200}`,
                                    color: diffJKK === 0 ? COLORS.gray500 : (diffJKK > 0 ? "#065F46" : "#DC2626")
                                  }}
                                >
                                  {diffJKK === 0 ? "Rp 0" : (diffJKK > 0 ? `+${fmtB(diffJKK)}` : `-${fmtB(Math.abs(diffJKK))}`)}
                                </td>
                              </>
                            ) : programMode === "JKM" ? (
                              <>
                                <td
                                  style={{
                                    padding: "11px 10px",
                                    textAlign: "right",
                                    fontFamily: "monospace",
                                    fontWeight: 600,
                                    color: diffGapok === 0 ? COLORS.gray500 : (diffGapok > 0 ? "#1E40AF" : "#DC2626")
                                  }}
                                >
                                  {diffGapok === 0 ? "Rp 0" : (diffGapok > 0 ? `+${fmtB(diffGapok)}` : `-${fmtB(Math.abs(diffGapok))}`)}
                                </td>
                                <td
                                  style={{
                                    padding: "11px 10px",
                                    textAlign: "right",
                                    fontFamily: "monospace",
                                    borderRight: `1px solid ${COLORS.gray200}`,
                                    color: diffJKM === 0 ? COLORS.gray500 : (diffJKM > 0 ? "#0F766E" : "#DC2626")
                                  }}
                                >
                                  {diffJKM === 0 ? "Rp 0" : (diffJKM > 0 ? `+${fmtB(diffJKM)}` : `-${fmtB(Math.abs(diffJKM))}`)}
                                </td>
                              </>
                            ) : (
                              <>
                                <td
                                  style={{
                                    padding: "11px 10px",
                                    textAlign: "right",
                                    fontFamily: "monospace",
                                    fontWeight: 600,
                                    color: diffGapok === 0 ? COLORS.gray500 : (diffGapok > 0 ? "#1E40AF" : "#DC2626")
                                  }}
                                >
                                  {diffGapok === 0 ? "Rp 0" : (diffGapok > 0 ? `+${fmtB(diffGapok)}` : `-${fmtB(Math.abs(diffGapok))}`)}
                                </td>
                                <td
                                  style={{
                                    padding: "11px 10px",
                                    textAlign: "right",
                                    fontFamily: "monospace",
                                    borderRight: `1px solid ${COLORS.gray200}`,
                                    color: (diffJKK + diffJKM) === 0 ? COLORS.gray500 : ((diffJKK + diffJKM) > 0 ? "#065F46" : "#DC2626")
                                  }}
                                >
                                  {(diffJKK + diffJKM) === 0 ? "Rp 0" : fmtB(diffJKK + diffJKM)}
                                </td>
                              </>
                            )}

                            {/* ====== GROUP 4: STATUS & KETERANGAN ====== */}
                            <td style={{ padding: "11px 14px", textAlign: "center" }}>
                              <span
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 700,
                                  padding: "2px 8px",
                                  borderRadius: 6,
                                  background: isMatch ? "#ECFDF5" : "#FFFBEB",
                                  color: isMatch ? "#065F46" : "#B45309",
                                  border: `1px solid ${isMatch ? "#A7F3D0" : "#FDE68A"}`
                                }}
                              >
                                {p.status}
                              </span>
                              <div style={{ fontSize: 10, color: COLORS.gray500, marginTop: 2, lineHeight: 1.3 }}>
                                {p.keterangan}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
