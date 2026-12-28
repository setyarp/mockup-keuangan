import React, { useState, useEffect, useMemo, Fragment } from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  Edit3,
  Eye,
  FileSpreadsheet,
  FileText,
  Lock,
  Plus,
  Receipt,
  Search,
  Send,
  ShieldCheck,
  AlertTriangle,
  X
} from "lucide-react";
import { COLORS } from "../../constants/colors";
import { Btn, StatCard } from "../common";

// Helper konversi Excel serial date (mis. 46142) atau ISO string (YYYY-MM-DD) ke YYYY-MM-DD
const isoFromParts = (y, m, d) =>
  `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

const addWorkDaysISO = (isoDateStr, workDays = 14) => {
  if (!isoDateStr) return "";
  const dt = new Date(`${isoDateStr}T00:00:00`);
  if (isNaN(dt.getTime())) return "";
  let added = 0;
  while (added < workDays) {
    dt.setDate(dt.getDate() + 1);
    const day = dt.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return isoFromParts(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
};

const diffCalendarDays = (fromIso, toIso) => {
  if (!fromIso || !toIso) return 0;
  const a = new Date(`${fromIso}T00:00:00`);
  const b = new Date(`${toIso}T00:00:00`);
  if (isNaN(a.getTime()) || isNaN(b.getTime())) return 0;
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
};

const formatTglShort = (isoStr) => {
  if (!isoStr) return "—";
  const dt = new Date(`${isoStr}T00:00:00`);
  if (isNaN(dt.getTime())) return isoStr;
  const bln = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${String(dt.getDate()).padStart(2, "0")} ${bln[dt.getMonth()]} ${dt.getFullYear()}`;
};

// ============================================================================
// SOURCE DATA SISTEM: REKAP PENYALURAN PEMBAYARAN PENSIUN (DAPEM INDUK, SUSULAN, PP)
// Berdasarkan Laporan_rekap_imbaljasa_oten.xlsx (13 Mitra Bayar, TW I 2026)
// + Simulasi TW II 2026 (baru terisi 2 bulan: April & Mei) untuk demo Gate Triwulan
// ============================================================================
const PENYALURAN_SYSTEM_DATA = {
  TW1: {
    id: "TW1",
    label: "TW I 2026 (Jan – Mar)",
    periodeShort: "TW I 2026",
    months: ["JANUARI", "FEBRUARI", "MARET"],
    mitras: [
      {
        kode: "BJB",
        nama: "BJB",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 10615, dapemSusulan: 61, pp: 112 },
          { nama: "FEBRUARI", dapemInduk: 10694, dapemSusulan: 72, pp: 70 },
          { nama: "MARET", dapemInduk: 10630, dapemSusulan: 124, pp: 70 }
        ]
      },
      {
        kode: "BNI",
        nama: "BNI",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 6877, dapemSusulan: 25, pp: 14 },
          { nama: "FEBRUARI", dapemInduk: 6900, dapemSusulan: 22, pp: 22 },
          { nama: "MARET", dapemInduk: 6732, dapemSusulan: 124, pp: 15 }
        ]
      },
      {
        kode: "JATENG",
        nama: "JATENG",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 4068, dapemSusulan: 2, pp: 28 },
          { nama: "FEBRUARI", dapemInduk: 4077, dapemSusulan: 9, pp: 40 },
          { nama: "MARET", dapemInduk: 4100, dapemSusulan: 5, pp: 27 }
        ]
      },
      {
        kode: "JATIM",
        nama: "JATIM",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 2463, dapemSusulan: 17, pp: 21 },
          { nama: "FEBRUARI", dapemInduk: 2475, dapemSusulan: 24, pp: 23 },
          { nama: "MARET", dapemInduk: 2447, dapemSusulan: 47, pp: 9 }
        ]
      },
      {
        kode: "BRI",
        nama: "BRI",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 130915, dapemSusulan: 857, pp: 1163 },
          { nama: "FEBRUARI", dapemInduk: 131912, dapemSusulan: 872, pp: 1029 },
          { nama: "MARET", dapemInduk: 129773, dapemSusulan: 2323, pp: 884 }
        ]
      },
      {
        kode: "BTN",
        nama: "BTN",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 9009, dapemSusulan: 55, pp: 53 },
          { nama: "FEBRUARI", dapemInduk: 9038, dapemSusulan: 48, pp: 39 },
          { nama: "MARET", dapemInduk: 8854, dapemSusulan: 98, pp: 41 }
        ]
      },
      {
        kode: "SMBC",
        nama: "SMBC",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 53008, dapemSusulan: 295, pp: 164 },
          { nama: "FEBRUARI", dapemInduk: 53247, dapemSusulan: 156, pp: 186 },
          { nama: "MARET", dapemInduk: 52078, dapemSusulan: 1023, pp: 134 }
        ]
      },
      {
        kode: "BBA",
        nama: "BBA",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 4047, dapemSusulan: 15, pp: 6 },
          { nama: "FEBRUARI", dapemInduk: 4046, dapemSusulan: 10, pp: 4 },
          { nama: "MARET", dapemInduk: 3933, dapemSusulan: 74, pp: 7 }
        ]
      },
      {
        kode: "KB BANK",
        nama: "KB BANK",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 19840, dapemSusulan: 130, pp: 87 },
          { nama: "FEBRUARI", dapemInduk: 19923, dapemSusulan: 103, pp: 80 },
          { nama: "MARET", dapemInduk: 19231, dapemSusulan: 422, pp: 53 }
        ]
      },
      {
        kode: "MANDIRI TASPEN",
        nama: "MANDIRI TASPEN",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 55221, dapemSusulan: 635, pp: 674 },
          { nama: "FEBRUARI", dapemInduk: 56379, dapemSusulan: 455, pp: 616 },
          { nama: "MARET", dapemInduk: 56185, dapemSusulan: 1187, pp: 453 }
        ]
      },
      {
        kode: "BSI",
        nama: "BSI",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 12477, dapemSusulan: 108, pp: 135 },
          { nama: "FEBRUARI", dapemInduk: 12644, dapemSusulan: 77, pp: 137 },
          { nama: "MARET", dapemInduk: 12534, dapemSusulan: 222, pp: 131 }
        ]
      },
      {
        kode: "BWS",
        nama: "BWS",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 68248, dapemSusulan: 282, pp: 332 },
          { nama: "FEBRUARI", dapemInduk: 68482, dapemSusulan: 226, pp: 252 },
          { nama: "MARET", dapemInduk: 67379, dapemSusulan: 1153, pp: 173 }
        ]
      },
      {
        kode: "POSINDO",
        nama: "POSINDO",
        kompensasi: 3500,
        bulan: [
          { nama: "JANUARI", dapemInduk: 124096, dapemSusulan: 250, pp: 172 },
          { nama: "FEBRUARI", dapemInduk: 123747, dapemSusulan: 293, pp: 168 },
          { nama: "MARET", dapemInduk: 121751, dapemSusulan: 1193, pp: 145 }
        ]
      }
    ]
  },
  TW2: {
    id: "TW2",
    label: "TW II 2026 (Apr – Jun)",
    periodeShort: "TW II 2026",
    months: ["APRIL", "MEI", "JUNI"],
    mitras: [
      {
        kode: "BJB",
        nama: "BJB",
        kompensasi: 3500,
        bulan: [
          { nama: "APRIL", dapemInduk: 10680, dapemSusulan: 55, pp: 68 },
          { nama: "MEI", dapemInduk: 10710, dapemSusulan: 64, pp: 72 },
          { nama: "JUNI", dapemInduk: 10745, dapemSusulan: 58, pp: 65 }
        ]
      },
      {
        kode: "BNI",
        nama: "BNI",
        kompensasi: 3500,
        bulan: [
          { nama: "APRIL", dapemInduk: 6890, dapemSusulan: 30, pp: 18 },
          { nama: "MEI", dapemInduk: 6912, dapemSusulan: 28, pp: 21 },
          { nama: "JUNI", dapemInduk: 6935, dapemSusulan: 34, pp: 19 }
        ]
      },
      {
        kode: "BRI",
        nama: "BRI",
        kompensasi: 3500,
        bulan: [
          { nama: "APRIL", dapemInduk: 131200, dapemSusulan: 890, pp: 940 },
          { nama: "MEI", dapemInduk: 131450, dapemSusulan: 910, pp: 965 },
          { nama: "JUNI", dapemInduk: 131720, dapemSusulan: 945, pp: 920 }
        ]
      },
      {
        kode: "MANDIRI TASPEN",
        nama: "MANDIRI TASPEN",
        kompensasi: 3500,
        bulan: [
          { nama: "APRIL", dapemInduk: 56420, dapemSusulan: 490, pp: 480 },
          { nama: "MEI", dapemInduk: 56680, dapemSusulan: 512, pp: 495 },
          { nama: "JUNI", dapemInduk: 56910, dapemSusulan: 530, pp: 470 }
        ]
      },
      {
        kode: "BWS",
        nama: "BWS",
        kompensasi: 3500,
        bulan: [
          { nama: "APRIL", dapemInduk: 68510, dapemSusulan: 310, pp: 240 },
          { nama: "MEI", dapemInduk: 68700, dapemSusulan: 295, pp: 255 },
          { nama: "JUNI", dapemInduk: 68890, dapemSusulan: 320, pp: 235 }
        ]
      },
      {
        kode: "POSINDO",
        nama: "POSINDO",
        kompensasi: 3500,
        bulan: [
          { nama: "APRIL", dapemInduk: 123900, dapemSusulan: 310, pp: 165 },
          { nama: "MEI", dapemInduk: 124120, dapemSusulan: 325, pp: 170 },
          { nama: "JUNI", dapemInduk: 124350, dapemSusulan: 340, pp: 160 }
        ]
      }
    ]
  }
};

// Initial Tagihan TW I 2026 sesuai Sheet "TW I" (13 Mitra, dengan BWS & POSINDO belum setor)
const INITIAL_TAGIHAN_TW = [
  { id: "AUT-TW1-01", triwulan: "TW1", periode: "TW I 2026", namaMitra: "BJB", kompensasi: 3500, peserta: 32448, noSurat: "S-1101/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-21", tglSetoran: "2026-05-29" },
  { id: "AUT-TW1-02", triwulan: "TW1", periode: "TW I 2026", namaMitra: "BNI", kompensasi: 3500, peserta: 20731, noSurat: "S-1102/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-12", tglSetoran: "2026-05-13" },
  { id: "AUT-TW1-03", triwulan: "TW1", periode: "TW I 2026", namaMitra: "JATENG", kompensasi: 3500, peserta: 12356, noSurat: "S-1103/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-08", tglSetoran: "2026-05-11" },
  { id: "AUT-TW1-04", triwulan: "TW1", periode: "TW I 2026", namaMitra: "JATIM", kompensasi: 3500, peserta: 7526, noSurat: "S-1104/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-14", tglSetoran: "2026-06-08" },
  { id: "AUT-TW1-05", triwulan: "TW1", periode: "TW I 2026", namaMitra: "BRI", kompensasi: 3500, peserta: 399728, noSurat: "S-1105/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-08", tglSetoran: "2026-05-22" },
  { id: "AUT-TW1-06", triwulan: "TW1", periode: "TW I 2026", namaMitra: "BTN", kompensasi: 3500, peserta: 27235, noSurat: "S-1106/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-08", tglSetoran: "2026-05-22" },
  { id: "AUT-TW1-07", triwulan: "TW1", periode: "TW I 2026", namaMitra: "SMBC", kompensasi: 3500, peserta: 160291, noSurat: "S-1107/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-18", tglSetoran: "2026-05-25" },
  { id: "AUT-TW1-08", triwulan: "TW1", periode: "TW I 2026", namaMitra: "BBA", kompensasi: 3500, peserta: 12142, noSurat: "S-1108/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-13", tglSetoran: "2026-05-20" },
  { id: "AUT-TW1-09", triwulan: "TW1", periode: "TW I 2026", namaMitra: "KB BANK", kompensasi: 3500, peserta: 59869, noSurat: "S-1109/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-09", tglSetoran: "2026-06-03" },
  { id: "AUT-TW1-10", triwulan: "TW1", periode: "TW I 2026", namaMitra: "MANDIRI TASPEN", kompensasi: 3500, peserta: 171805, noSurat: "S-1110/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-21", tglSetoran: "2026-06-02" },
  { id: "AUT-TW1-11", triwulan: "TW1", periode: "TW I 2026", namaMitra: "BSI", kompensasi: 3500, peserta: 38465, noSurat: "S-1111/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-08", tglSetoran: "2026-05-13" },
  { id: "AUT-TW1-12", triwulan: "TW1", periode: "TW I 2026", namaMitra: "BWS", kompensasi: 3500, peserta: 206527, noSurat: "S-1112/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-12", tglSetoran: "" },
  { id: "AUT-TW1-13", triwulan: "TW1", periode: "TW I 2026", namaMitra: "POSINDO", kompensasi: 3500, peserta: 371815, noSurat: "S-1113/KU05.05/N/IV/2026", tglSurat: "2026-04-30", tglKirimEmail: "2026-05-04", tglDiterimaBerkas: "2026-05-14", tglSetoran: "" }
];

// Data Awal Surat Tagihan Denda Keterlambatan (untuk tagihan pokok yang selesai dibayar melewati jatuh tempo)
const INITIAL_DENDA_TW = [
  {
    id: "DEN-TW1-01",
    tagihanId: "AUT-TW1-04",
    tahun: "2026",
    triwulan: "TW1",
    periode: "TW I 2026",
    namaMitra: "JATIM",
    noSuratPokok: "S-1104/KU05.05/N/IV/2026",
    hariTerlambat: 5,
    nominalDenda: 18691,
    noSuratDenda: "S-1201/KU05.05/N/VI/2026",
    tglSuratDenda: "2026-06-12",
    perihal: "Tagihan Denda Keterlambatan Pembayaran Imbal Jasa Autentikasi Digital TW I 2026 — JATIM",
    lampiran: "1 (Satu) Berkas Rincian Perhitungan Denda Keterlambatan",
    pejabat: "HELMI I. SATRIYONO",
    jabatan: "DIREKTUR KEUANGAN DAN MANAJEMEN RISIKO",
    nppPejabat: "NPP. 1974081201",
    tglDiterimaBerkas: "2026-06-15",
    tglSetoranDenda: ""
  }
];

export const AuthDigitalWorkflow = ({
  defaultSubTab = "rekap_tagihan",
  biRate = 4.75,
  tarifPpn = 12,
  tarifPph23 = 2,
  onOpenPreview
}) => {
  // Sub-Tab: "penyaluran" (Output 1) | "rekap_tagihan" (Output 2)
  const [subTab, setSubTab] = useState(defaultSubTab);

  useEffect(() => {
    if (defaultSubTab) {
      setSubTab(defaultSubTab);
    }
  }, [defaultSubTab]);
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedTW, setSelectedTW] = useState("TW1");
  const [filterBulan, setFilterBulan] = useState("Semua");
  const [viewModeOutput1, setViewModeOutput1] = useState("mitra"); // "mitra" | "bulan"
  const [expandedMitras, setExpandedMitras] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");

  // State Data Tagihan (Output 2) & Denda Keterlambatan
  const [tagihanList, setTagihanList] = useState(INITIAL_TAGIHAN_TW);
  const [dendaList, setDendaList] = useState(INITIAL_DENDA_TW);
  const [filterStatusDenda, setFilterStatusDenda] = useState("Semua");

  // State Modal Form Terbitkan Surat Tagihan Denda Keterlambatan
  const [dendaModal, setDendaModal] = useState(null);
  const [dendaForm, setDendaForm] = useState({
    perihal: "",
    lampiran: "",
    pejabat: "HELMI I. SATRIYONO",
    jabatan: "DIREKTUR KEUANGAN DAN MANAJEMEN RISIKO",
    nppPejabat: "NPP. 1974081201"
  });

  // State Modal Update Monitoring Surat & Setoran Denda
  const [updateDendaModal, setUpdateDendaModal] = useState(null);
  const [dendaDateForm, setDendaDateForm] = useState({
    noSuratDenda: "",
    tglSuratDenda: "",
    tglDiterimaBerkas: "",
    tglSetoranDenda: ""
  });

  // State Modal Form Terbitkan Surat Tagihan (dari Output 1 -> Output 2)
  const [billingModal, setBillingModal] = useState(null);
  const [billingForm, setBillingForm] = useState({
    noSurat: "",
    tglSurat: "2026-04-30",
    tglKirimEmail: "2026-05-04",
    pejabat: "Helmi I. Satriyono"
  });

  // State Modal Update Tanggal Diterima Berkas & Tanggal Setoran (Output 2)
  const [updateDateModal, setUpdateDateModal] = useState(null);
  const [dateForm, setDateForm] = useState({
    tglDiterimaBerkas: "",
    tglSetoran: ""
  });

  // State Modal Daftar Nominatif Penyaluran Pensiun (saat klik baris bulan)
  const [nominatifModal, setNominatifModal] = useState(null);
  const [nomFilterJenis, setNomFilterJenis] = useState("Semua");
  const [nomFilterMitra, setNomFilterMitra] = useState("Semua");
  const [nomSearch, setNomSearch] = useState("");

  const [notice, setNotice] = useState(null);

  const fmt = (n) => `Rp ${Math.round(n || 0).toLocaleString("id-ID")}`;
  const fmtNum = (n) => Math.round(n || 0).toLocaleString("id-ID");

  const toggleMitra = (kode) =>
    setExpandedMitras((prev) => ({ ...prev, [kode]: !prev[kode] }));

  // =========================================================================
  // DATA OUTPUT 1: REKAP PENYALURAN PEMBAYARAN PENSIUN PER MITRA PER TRIWULAN
  // =========================================================================
  const currentTWData = PENYALURAN_SYSTEM_DATA[selectedTW] || PENYALURAN_SYSTEM_DATA.TW1;

  const penyaluranRows = useMemo(() => {
    if (selectedYear !== "2026") return [];
    return currentTWData.mitras
      .map((m) => {
        const bulanRows = m.bulan.map((b) => {
          const subIndukSusulan = b.dapemInduk + b.dapemSusulan;
          const jumlahTotal = subIndukSusulan + b.pp;
          const totalRp = jumlahTotal * m.kompensasi;
          return { ...b, subIndukSusulan, jumlahTotal, totalRp };
        });

        const totalInduk = bulanRows.reduce((a, b) => a + b.dapemInduk, 0);
        const totalSusulan = bulanRows.reduce((a, b) => a + b.dapemSusulan, 0);
        const totalIndukSusulan = totalInduk + totalSusulan;
        const totalPP = bulanRows.reduce((a, b) => a + b.pp, 0);
        const totalPesertaTW = totalIndukSusulan + totalPP;
        const totalRpTW = totalPesertaTW * m.kompensasi;
        const isTwComplete = bulanRows.length >= 3;

        const existingBill = tagihanList.find(
          (t) => (t.tahun || "2026") === selectedYear && t.triwulan === selectedTW && t.namaMitra === m.nama
        );

        return {
          ...m,
          bulanRows,
          totalInduk,
          totalSusulan,
          totalIndukSusulan,
          totalPP,
          totalPesertaTW,
          totalRpTW,
          isTwComplete,
          existingBill
        };
      })
      .filter((m) => {
        if (!searchQuery.trim()) return true;
        return m.nama.toLowerCase().includes(searchQuery.toLowerCase());
      });
  }, [currentTWData, tagihanList, selectedYear, selectedTW, searchQuery]);

  // Summary list per Bulan untuk View Mode "Per Bulan" pada Output 1 (berdasarkan Tahun & Bulan terpilih)
  const penyaluranMonthlySummary = useMemo(() => {
    if (selectedYear !== "2026") return [];
    const map = new Map();
    Object.values(PENYALURAN_SYSTEM_DATA).forEach((twObj) => {
      twObj.mitras.forEach((m) => {
        m.bulan.forEach((b) => {
          if (filterBulan !== "Semua" && b.nama !== filterBulan) return;
          if (!map.has(b.nama)) {
            map.set(b.nama, {
              nama: b.nama,
              tahun: selectedYear,
              mitraCount: 0,
              dapemInduk: 0,
              dapemSusulan: 0,
              subIndukSusulan: 0,
              pp: 0,
              jumlahTotal: 0,
              totalRp: 0,
              mitraList: []
            });
          }
          const entry = map.get(b.nama);
          const sub = b.dapemInduk + b.dapemSusulan;
          const tot = sub + b.pp;
          entry.mitraCount += 1;
          entry.dapemInduk += b.dapemInduk;
          entry.dapemSusulan += b.dapemSusulan;
          entry.subIndukSusulan += sub;
          entry.pp += b.pp;
          entry.jumlahTotal += tot;
          entry.totalRp += tot * m.kompensasi;
          entry.mitraList.push({ nama: m.nama, kompensasi: m.kompensasi, ...b, subIndukSusulan: sub, jumlahTotal: tot });
        });
      });
    });
    return Array.from(map.values());
  }, [selectedYear, filterBulan]);

  // Generator daftar nominatif representatif saat bulan diklik
  const nominatifSampleRows = useMemo(() => {
    if (!nominatifModal) return [];
    const sampleProfiles = [
      { nrp: "6104128901", nama: "Peltu (Purn) Sutrisno", kpa: "KPA-3201-004182", mitra: "BRI", jenis: "Dapem Induk", nominal: 3485000, authAt: "01", authVia: "ASABRI Mobile (Biometrik)" },
      { nrp: "6309145210", nama: "Serma (Purn) Bambang Hermanto", kpa: "KPA-3204-008914", mitra: "POSINDO", jenis: "Dapem Induk", nominal: 3120000, authAt: "01", authVia: "POSPAY / Biometrik Wajah" },
      { nrp: "6402198304", nama: "AKBP (Purn) Hendra Wijaya", kpa: "KPA-3171-012450", mitra: "BWS", jenis: "Dapem Induk", nominal: 4890000, authAt: "02", authVia: "ASABRI Mobile (Biometrik)" },
      { nrp: "6208114722", nama: "Kopka (Purn) Slamet Riyadi", kpa: "KPA-3302-005671", mitra: "MANDIRI TASPEN", jenis: "Dapem Induk", nominal: 2780000, authAt: "02", authVia: "Mantap Mobile (Liveness)" },
      { nrp: "6505163908", nama: "Mayor (Purn) Agus Salim", kpa: "KPA-3273-009312", mitra: "SMBC", jenis: "Dapem Induk", nominal: 4410000, authAt: "03", authVia: "ASABRI Mobile (Biometrik)" },
      { nrp: "6701129455", nama: "Aiptu (Purn) Dedi Kurniawan", kpa: "KPA-3201-014820", mitra: "BJB", jenis: "Dapem Susulan", nominal: 3350000, authAt: "14", authVia: "BJB DIGI / ASABRI Auth" },
      { nrp: "6607182201", nama: "Serka (Purn) Joko Santoso", kpa: "KPA-3578-003219", mitra: "BRI", jenis: "Dapem Susulan", nominal: 3040000, authAt: "15", authVia: "ASABRI Mobile (Biometrik)" },
      { nrp: "6811154309", nama: "Letkol (Purn) Wahyu Hidayat", kpa: "KPA-3174-019044", mitra: "KB BANK", jenis: "Dapem Susulan", nominal: 5120000, authAt: "15", authVia: "KBstar / ASABRI Auth" },
      { nrp: "7003196412", nama: "Kolonel (Purn) R. Hartono", kpa: "KPA-3171-021908", mitra: "BSI", jenis: "Pensiun Pertama (PP)", nominal: 5640000, authAt: "18", authVia: "BYOND BSI / Biometrik" },
      { nrp: "7106142890", nama: "Kompol (Purn) Siti Aminah", kpa: "KPA-3275-024115", mitra: "BNI", jenis: "Pensiun Pertama (PP)", nominal: 4675000, authAt: "19", authVia: "ASABRI Mobile (Biometrik)" },
      { nrp: "6904178123", nama: "Pelda (Purn) M. Yusuf", kpa: "KPA-3374-018230", mitra: "BTN", jenis: "Pensiun Pertama (PP)", nominal: 3590000, authAt: "20", authVia: "ASABRI Mobile (Biometrik)" },
      { nrp: "6512130987", nama: "PNS Gol III/d (Purn) Ratna Sari", kpa: "KPA-3471-007741", mitra: "JATENG", jenis: "Dapem Induk", nominal: 3290000, authAt: "02", authVia: "ASABRI Mobile (Biometrik)" }
    ];
    return sampleProfiles
      .map((p, idx) => ({
        no: idx + 1,
        ...p,
        waktuAuth: `${p.authAt} ${nominatifModal.nama.slice(0, 3)} 2026`,
        kompensasi: 3500
      }))
      .filter((r) => {
        if (nomFilterJenis !== "Semua" && r.jenis !== nomFilterJenis) return false;
        if (nomFilterMitra !== "Semua" && r.mitra !== nomFilterMitra) return false;
        if (nomSearch.trim()) {
          const q = nomSearch.toLowerCase();
          return (
            r.nama.toLowerCase().includes(q) ||
            r.nrp.toLowerCase().includes(q) ||
            r.kpa.toLowerCase().includes(q) ||
            r.mitra.toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [nominatifModal, nomFilterJenis, nomFilterMitra, nomSearch]);

  // =========================================================================
  // DATA OUTPUT 2: REKAPITULASI TAGIHAN IMBAL JASA AUTHENTIKASI DIGITAL
  // =========================================================================
  const computedTagihan = useMemo(() => {
    return tagihanList
      .filter((t) => (t.tahun || "2026") === selectedYear && t.triwulan === selectedTW)
      .map((item, idx) => {
        const nilaiImbalJasa = item.kompensasi * item.peserta;
        const dppPpn = Math.round((11 / 12) * nilaiImbalJasa);
        const ppn = Math.round((tarifPpn / 100) * dppPpn);
        const totalTagihan = nilaiImbalJasa + ppn;
        const pph23 = Math.round((tarifPph23 / 100) * nilaiImbalJasa);
        const jumlahDiterima = totalTagihan - pph23;

        const jatuhTempo = item.tglDiterimaBerkas
          ? addWorkDaysISO(item.tglDiterimaBerkas, 14)
          : "";

        let selisihHari = 0;
        let status = "Menunggu Berkas";
        if (item.tglDiterimaBerkas && item.tglSetoran) {
          selisihHari = diffCalendarDays(jatuhTempo, item.tglSetoran);
          status = selisihHari > 0 ? "Terlambat" : "Dibayar Tepat Waktu";
        } else if (item.tglDiterimaBerkas && !item.tglSetoran) {
          status = "Belum Dibayar";
        }

        const hariTerlambat = selisihHari > 0 ? selisihHari : 0;
        const denda =
          hariTerlambat > 0
            ? Math.round((totalTagihan * (biRate / 100) * hariTerlambat) / 365)
            : 0;

        return {
          ...item,
          no: idx + 1,
          nilaiImbalJasa,
          dppPpn,
          ppn,
          totalTagihan,
          pph23,
          jumlahDiterima,
          jatuhTempo,
          selisihHari,
          hariTerlambat,
          denda,
          status
        };
      });
  }, [tagihanList, selectedYear, selectedTW, biRate, tarifPpn, tarifPph23]);

  const filteredTagihan = useMemo(() => {
    return computedTagihan.filter((row) => {
      if (filterStatus !== "Semua" && row.status !== filterStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          row.namaMitra.toLowerCase().includes(q) ||
          row.noSurat.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [computedTagihan, filterStatus, searchQuery]);

  const aggTagihan = useMemo(() => {
    return filteredTagihan.reduce(
      (acc, r) => ({
        peserta: acc.peserta + r.peserta,
        imbalJasa: acc.imbalJasa + r.nilaiImbalJasa,
        dpp: acc.dpp + r.dppPpn,
        ppn: acc.ppn + r.ppn,
        totalTagihan: acc.totalTagihan + r.totalTagihan,
        pph23: acc.pph23 + r.pph23,
        diterima: acc.diterima + r.jumlahDiterima,
        denda: acc.denda + r.denda
      }),
      { peserta: 0, imbalJasa: 0, dpp: 0, ppn: 0, totalTagihan: 0, pph23: 0, diterima: 0, denda: 0 }
    );
  }, [filteredTagihan]);

  // Buka Form Buat Surat Tagihan (bisa dari tombol toolbar atau tombol per baris mitra)
  const handleOpenBillingModal = (mitraRow = null) => {
    const targetMitra =
      mitraRow ||
      penyaluranRows.find((m) => m.isTwComplete && !m.existingBill) ||
      penyaluranRows[0] ||
      null;
    if (!targetMitra) return;
    setBillingModal(targetMitra);
    setBillingForm({
      mitraKode: targetMitra.kode,
      perihal: `Tagihan Imbal Jasa Pemanfaatan Data Autentikasi Digital Periode ${currentTWData.periodeShort}`,
      lampiran: "1 (Satu) Berkas Rekapitulasi Penyaluran Pembayaran Pensiun",
      pejabat: "HELMI I. SATRIYONO",
      jabatan: "DIREKTUR KEUANGAN DAN MANAJEMEN RISIKO",
      nppPejabat: "NPP. 1974081201"
    });
  };

  // Submit Form Buat Surat Tagihan -> Masuk ke Output 2 (No. & Tgl Surat diupdate di Menu Tagihan Imbal Jasa)
  const handleSubmitBilling = (e) => {
    e.preventDefault();
    const activeMitra =
      penyaluranRows.find((m) => m.kode === billingForm.mitraKode) || billingModal;
    if (!activeMitra) return;
    const newBill = {
      id: `AUT-${selectedTW}-${Date.now().toString().slice(-4)}`,
      tahun: selectedYear,
      triwulan: selectedTW,
      periode: currentTWData.periodeShort,
      namaMitra: activeMitra.nama,
      kompensasi: activeMitra.kompensasi,
      peserta: activeMitra.totalPesertaTW,
      noSurat: "",
      tglSurat: "",
      tglKirimEmail: "",
      perihal: billingForm.perihal,
      lampiran: billingForm.lampiran,
      pejabat: billingForm.pejabat,
      jabatan: billingForm.jabatan,
      nppPejabat: billingForm.nppPejabat,
      tglDiterimaBerkas: "",
      tglSetoran: ""
    };
    setTagihanList((prev) => [...prev, newBill]);
    setNotice(`Draft Surat Tagihan untuk ${newBill.namaMitra} (${fmtNum(newBill.peserta)} peserta) berhasil dibuat. Silakan update Nomor Surat, Tanggal Surat & Penerimaan di Menu Tagihan Imbal Jasa.`);
    setBillingModal(null);
    setSubTab("rekap_tagihan");
    setTimeout(() => setNotice(null), 6000);
  };

  // Buka Modal Update Nomor Surat, Tanggal Surat, Penerimaan Surat & Tanggal Setoran
  const handleOpenUpdateDate = (row) => {
    setUpdateDateModal(row);
    setDateForm({
      noSurat: row.noSurat || "",
      tglSurat: row.tglSurat || "",
      tglDiterimaBerkas: row.tglDiterimaBerkas || "",
      tglSetoran: row.tglSetoran || ""
    });
  };

  const handleSaveDates = (e) => {
    e.preventDefault();
    if (!updateDateModal) return;
    setTagihanList((prev) =>
      prev.map((t) =>
        t.id === updateDateModal.id
          ? {
              ...t,
              noSurat: dateForm.noSurat.trim(),
              tglSurat: dateForm.tglSurat,
              tglDiterimaBerkas: dateForm.tglDiterimaBerkas,
              tglSetoran: dateForm.tglSetoran
            }
          : t
      )
    );
    setNotice(`Monitoring surat ${updateDateModal.namaMitra} (${dateForm.noSurat.trim() || "Draft"}) berhasil diperbarui.`);
    setUpdateDateModal(null);
    setTimeout(() => setNotice(null), 4000);
  };

  // Preview Surat Tagihan Resmi
  const handlePrintSurat = (row) => {
    if (!onOpenPreview) return;
    onOpenPreview({
      title: `Surat Tagihan Imbal Jasa Auth Digital — ${row.namaMitra}`,
      subtitle: `${row.noSurat} • ${row.periode}`,
      type: "surat",
      fileName: `Tagihan_AuthDigital_${row.namaMitra}_${row.periode.replace(/\s+/g, "_")}.pdf`,
      content: {
        noSurat: row.noSurat,
        tujuan: `Direksi / Pimpinan Divisi Kemitraan — ${row.namaMitra}`,
        periode: `Imbal Jasa Pemanfaatan Data Autentikasi Digital — ${row.periode}`,
        cutoff: formatTglShort(row.jatuhTempo),
        tanggal: formatTglShort(row.tglSurat),
        items: [
          {
            jenis: `Imbal Jasa Autentikasi Digital (${fmt(row.kompensasi)} / peserta)`,
            peserta: `${fmtNum(row.peserta)} Orang`,
            nominal: fmt(row.nilaiImbalJasa)
          },
          {
            jenis: "DPP PPN (11/12 × Nilai Imbal Jasa)",
            peserta: "—",
            nominal: fmt(row.dppPpn)
          },
          {
            jenis: `PPN (${tarifPpn}% × DPP)`,
            peserta: "—",
            nominal: fmt(row.ppn)
          },
          {
            jenis: "Total Tagihan (Termasuk PPN)",
            peserta: "—",
            nominal: fmt(row.totalTagihan)
          },
          {
            jenis: `PPh Pasal 23 (${tarifPph23}% × Nilai Imbal Jasa)`,
            peserta: "—",
            nominal: `-${fmt(row.pph23)}`
          },
          {
            jenis: "Jumlah Yang Diterima ASABRI (NAT)",
            peserta: "—",
            nominal: fmt(row.jumlahDiterima)
          }
        ],
        totalNominal: fmt(row.totalTagihan)
      }
    });
  };

  // Data Monitoring Denda Keterlambatan (HANYA surat tagihan denda yang sudah dibuat)
  const monitoringDendaRows = useMemo(() => {
    return dendaList
      .filter((d) => (d.tahun || "2026") === selectedYear && d.triwulan === selectedTW)
      .map((dendaRecord, idx) => {
        const bill = computedTagihan.find((t) => t.id === dendaRecord.tagihanId) || {
          id: dendaRecord.tagihanId,
          namaMitra: dendaRecord.namaMitra,
          noSurat: dendaRecord.noSuratPokok,
          periode: dendaRecord.periode,
          totalTagihan: 0,
          jatuhTempo: "",
          tglSetoran: "",
          hariTerlambat: dendaRecord.hariTerlambat,
          denda: dendaRecord.nominalDenda,
        };
        const jatuhTempoDenda = dendaRecord.tglDiterimaBerkas
          ? addWorkDaysISO(dendaRecord.tglDiterimaBerkas, 14)
          : "";
        let statusDenda = "Menunggu Berkas";
        if (dendaRecord.tglSetoranDenda) {
          statusDenda = "Denda Lunas";
        } else if (dendaRecord.tglDiterimaBerkas) {
          statusDenda = "Belum Dibayar";
        }
        return {
          no: idx + 1,
          bill,
          dendaRecord,
          jatuhTempoDenda,
          statusDenda,
        };
      });
  }, [computedTagihan, dendaList, selectedYear, selectedTW]);

  const filteredDendaRows = useMemo(() => {
    return monitoringDendaRows.filter((r) => {
      if (filterStatusDenda !== "Semua" && r.statusDenda !== filterStatusDenda) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const noDenda = r.dendaRecord?.noSuratDenda || "";
        return (
          r.bill.namaMitra.toLowerCase().includes(q) ||
          r.bill.noSurat.toLowerCase().includes(q) ||
          noDenda.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [monitoringDendaRows, filterStatusDenda, searchQuery]);

  // Buka Form Buat Surat Tagihan Denda Keterlambatan (mekanisme sama dengan Buat Surat Tagihan Imbal Jasa)
  const handleOpenDendaModal = (billRow) => {
    if (!billRow) return;
    setDendaModal(billRow);
    setDendaForm({
      perihal: `Tagihan Denda Keterlambatan Pembayaran Imbal Jasa Autentikasi Digital ${billRow.periode} — ${billRow.namaMitra}`,
      lampiran: "1 (Satu) Berkas Rincian Perhitungan Denda Keterlambatan",
      pejabat: "HELMI I. SATRIYONO",
      jabatan: "DIREKTUR KEUANGAN DAN MANAJEMEN RISIKO",
      nppPejabat: "NPP. 1974081201"
    });
  };

  // Submit Form Buat Surat Tagihan Denda -> Masuk ke Monitoring Denda Keterlambatan
  const handleSubmitDenda = (e) => {
    e.preventDefault();
    if (!dendaModal) return;
    const newDenda = {
      id: `DEN-${selectedTW}-${Date.now().toString().slice(-4)}`,
      tagihanId: dendaModal.id,
      tahun: dendaModal.tahun || selectedYear,
      triwulan: dendaModal.triwulan,
      periode: dendaModal.periode,
      namaMitra: dendaModal.namaMitra,
      noSuratPokok: dendaModal.noSurat,
      hariTerlambat: dendaModal.hariTerlambat,
      nominalDenda: dendaModal.denda,
      noSuratDenda: "",
      tglSuratDenda: "",
      perihal: dendaForm.perihal,
      lampiran: dendaForm.lampiran,
      pejabat: dendaForm.pejabat,
      jabatan: dendaForm.jabatan,
      nppPejabat: dendaForm.nppPejabat,
      tglDiterimaBerkas: "",
      tglSetoranDenda: ""
    };
    setDendaList((prev) => [...prev, newDenda]);
    setNotice(
      `Draft Surat Tagihan Denda untuk ${dendaModal.namaMitra} (${fmt(dendaModal.denda)}) berhasil dibuat. Silakan lengkapi No. & Tgl Surat di Monitoring Denda Keterlambatan.`
    );
    setDendaModal(null);
    setSubTab("monitoring_denda");
    setTimeout(() => setNotice(null), 6000);
  };

  const handleOpenUpdateDenda = (row) => {
    if (!row?.dendaRecord) return;
    setUpdateDendaModal(row);
    setDendaDateForm({
      noSuratDenda: row.dendaRecord.noSuratDenda || "",
      tglSuratDenda: row.dendaRecord.tglSuratDenda || "",
      tglDiterimaBerkas: row.dendaRecord.tglDiterimaBerkas || "",
      tglSetoranDenda: row.dendaRecord.tglSetoranDenda || ""
    });
  };

  const handleSaveDendaDates = (e) => {
    e.preventDefault();
    if (!updateDendaModal?.dendaRecord) return;
    setDendaList((prev) =>
      prev.map((d) =>
        d.id === updateDendaModal.dendaRecord.id
          ? {
              ...d,
              noSuratDenda: dendaDateForm.noSuratDenda.trim(),
              tglSuratDenda: dendaDateForm.tglSuratDenda,
              tglDiterimaBerkas: dendaDateForm.tglDiterimaBerkas,
              tglSetoranDenda: dendaDateForm.tglSetoranDenda
            }
          : d
      )
    );
    setNotice(
      `Monitoring surat denda ${updateDendaModal.bill.namaMitra} (${dendaDateForm.noSuratDenda.trim() || "Draft"}) berhasil diperbarui.`
    );
    setUpdateDendaModal(null);
    setTimeout(() => setNotice(null), 4000);
  };

  const handlePrintSuratDenda = (row) => {
    if (!onOpenPreview || !row?.dendaRecord) return;
    const { bill, dendaRecord, jatuhTempoDenda } = row;
    onOpenPreview({
      title: `Surat Tagihan Denda Keterlambatan — ${bill.namaMitra}`,
      subtitle: `${dendaRecord.noSuratDenda || "Draft Surat Denda"} • Ref: ${bill.noSurat}`,
      type: "surat",
      fileName: `Tagihan_Denda_AuthDigital_${bill.namaMitra}_${bill.periode.replace(/\s+/g, "_")}.pdf`,
      content: {
        noSurat: dendaRecord.noSuratDenda || "(Belum Bernomor)",
        tujuan: `Direksi / Pimpinan Divisi Kemitraan — ${bill.namaMitra}`,
        periode: dendaRecord.perihal || `Denda Keterlambatan Pembayaran Imbal Jasa — ${bill.periode}`,
        cutoff: jatuhTempoDenda ? formatTglShort(jatuhTempoDenda) : "14 Hari Kerja setelah surat diterima",
        tanggal: dendaRecord.tglSuratDenda ? formatTglShort(dendaRecord.tglSuratDenda) : "—",
        items: [
          {
            jenis: `Referensi Tagihan Pokok (${bill.noSurat || "—"})`,
            peserta: `Jatuh Tempo: ${formatTglShort(bill.jatuhTempo)}`,
            nominal: fmt(bill.totalTagihan)
          },
          {
            jenis: `Tanggal Setoran Pokok Diterima`,
            peserta: formatTglShort(bill.tglSetoran),
            nominal: `Terlambat ${bill.hariTerlambat} Hari`
          },
          {
            jenis: `Formula Denda (Total Tagihan × BI Rate ${biRate}% × ${bill.hariTerlambat}/365)`,
            peserta: `${bill.hariTerlambat} Hari`,
            nominal: fmt(bill.denda)
          }
        ],
        totalNominal: fmt(bill.denda)
      }
    });
  };

  // Hitung preview jatuh tempo & denda live di modal Update Tanggal
  const previewJatuhTempo = dateForm.tglDiterimaBerkas
    ? addWorkDaysISO(dateForm.tglDiterimaBerkas, 14)
    : "";
  const previewSelisih =
    previewJatuhTempo && dateForm.tglSetoran
      ? diffCalendarDays(previewJatuhTempo, dateForm.tglSetoran)
      : 0;
  const previewDenda =
    updateDateModal && previewSelisih > 0
      ? Math.round((updateDateModal.totalTagihan * (biRate / 100) * previewSelisih) / 365)
      : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Notice Toast */}
      {notice && (
        <div
          style={{
            background: "#ECFDF5",
            border: "1px solid #A7F3D0",
            color: "#065F46",
            padding: "10px 14px",
            borderRadius: 10,
            fontSize: 12.5,
            fontWeight: 600,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <CheckCircle2 size={16} color="#059669" />
            {notice}
          </span>
          <button
            onClick={() => setNotice(null)}
            style={{ border: "none", background: "none", cursor: "pointer", color: "#065F46" }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 1: REKAP PENYALURAN PEMBAYARAN PENSIUN PER MITRA / PER BULAN
         ===================================================================== */}
      {subTab === "penyaluran" && (
        <div
          style={{
            background: COLORS.white,
            borderRadius: 12,
            border: `1px solid ${COLORS.gray200}`,
            overflow: "hidden"
          }}
        >
          {/* Toolbar */}
          <div
            style={{
              padding: "12px 16px",
              borderBottom: `1px solid ${COLORS.gray200}`,
              background: "#FAFAFA",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {/* Mode Tampilan */}
              <select
                value={viewModeOutput1}
                onChange={(e) => setViewModeOutput1(e.target.value)}
                style={{
                  padding: "6px 10px",
                  borderRadius: 7,
                  border: `1px solid ${COLORS.gray200}`,
                  background: COLORS.white,
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.gray800
                }}
              >
                <option value="mitra">Tampilan: Per Mitra Bayar</option>
                <option value="bulan">Tampilan: Per Bulan</option>
              </select>

              {/* Filter Tahun */}
              <select
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(e.target.value);
                  setFilterBulan("Semua");
                }}
                style={{
                  padding: "6px 10px",
                  borderRadius: 7,
                  border: `1px solid ${COLORS.gray200}`,
                  background: COLORS.white,
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.gray800
                }}
              >
                <option value="2026">Tahun 2026</option>
                <option value="2025">Tahun 2025</option>
              </select>

              {/* Filter Triwulan (untuk Per Mitra Bayar) ATAU Filter Bulan (untuk Per Bulan) */}
              {viewModeOutput1 === "mitra" ? (
                <select
                  value={selectedTW}
                  onChange={(e) => setSelectedTW(e.target.value)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 7,
                    border: `1px solid ${COLORS.gray200}`,
                    background: COLORS.white,
                    fontSize: 12,
                    fontWeight: 600,
                    color: COLORS.gray800
                  }}
                >
                  <option value="TW1">TW I (Jan–Mar)</option>
                  <option value="TW2">TW II (Apr–Jun)</option>
                </select>
              ) : (
                <select
                  value={filterBulan}
                  onChange={(e) => setFilterBulan(e.target.value)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 7,
                    border: `1px solid ${COLORS.gray200}`,
                    background: COLORS.white,
                    fontSize: 12,
                    fontWeight: 600,
                    color: COLORS.gray800
                  }}
                >
                  <option value="Semua">Semua Bulan</option>
                  {["JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI", "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"].map((bln) => (
                    <option key={bln} value={bln}>{bln}</option>
                  ))}
                </select>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ position: "relative", minWidth: 190 }}>
                <Search size={13} color={COLORS.gray400} style={{ position: "absolute", left: 10, top: 9 }} />
                <input
                  type="text"
                  placeholder="Cari nama mitra..."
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
              <Btn
                size="sm"
                variant="outline"
                onClick={() => alert(`Mengekspor Rekap Penyaluran Pensiun ${currentTWData.periodeShort} ke Excel...`)}
              >
                <FileSpreadsheet size={13} /> Ekspor (.xlsx)
              </Btn>
              <Btn
                size="sm"
                variant="primary"
                onClick={() => handleOpenBillingModal()}
                disabled={penyaluranRows.length === 0}
              >
                <Plus size={13} /> Buat Surat Tagihan
              </Btn>
            </div>
          </div>

          {viewModeOutput1 === "mitra" ? (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ background: "#F8FAFC", color: COLORS.gray500, fontSize: 11.5 }}>
                    <th style={{ padding: "10px 16px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Mitra Bayar</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Dapem Induk</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Dapem Susulan</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Induk + Susulan</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Pensiun Pertama (PP)</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Total Peserta TW</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Total Imbal Jasa (Rp)</th>
                    <th style={{ padding: "10px 16px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Status &amp; Terbitkan Tagihan</th>
                  </tr>
                </thead>
                <tbody>
                  {penyaluranRows.map((m) => {
                    const isExp = Boolean(expandedMitras[m.kode]);
                    return (
                      <Fragment key={m.kode}>
                        <tr
                          onClick={() => toggleMitra(m.kode)}
                          style={{
                            borderBottom: `1px solid ${COLORS.gray100}`,
                            cursor: "pointer",
                            background: isExp ? "#F8FAFC" : "transparent"
                          }}
                        >
                          <td style={{ padding: "11px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span
                                style={{
                                  width: 20,
                                  height: 20,
                                  borderRadius: 5,
                                  background: isExp ? "#EFF6FF" : "#F1F5F9",
                                  color: isExp ? "#2563EB" : COLORS.gray500,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center"
                                }}
                              >
                                {isExp ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                              </span>
                              <div>
                                <div style={{ fontWeight: 700, color: COLORS.gray900 }}>{m.nama}</div>
                                <div style={{ fontSize: 10.5, color: COLORS.gray400 }}>
                                  {m.bulanRows.length}/3 bulan terisi • Rp {fmtNum(m.kompensasi)}/org
                                </div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmtNum(m.totalInduk)}</td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmtNum(m.totalSusulan)}</td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 600 }}>{fmtNum(m.totalIndukSusulan)}</td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmtNum(m.totalPP)}</td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 800, color: "#1D4ED8" }}>{fmtNum(m.totalPesertaTW)}</td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 800, color: COLORS.gray900 }}>{fmt(m.totalRpTW)}</td>
                          <td style={{ padding: "11px 16px", textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                            {m.existingBill ? (
                              <button
                                type="button"
                                onClick={() => setSubTab("rekap_tagihan")}
                                style={{
                                  padding: "4px 10px",
                                  borderRadius: 6,
                                  border: "1px solid #A7F3D0",
                                  background: "#ECFDF5",
                                  color: "#047857",
                                  fontSize: 11,
                                  fontWeight: 700,
                                  cursor: "pointer"
                                }}
                              >
                                Sudah Ditagih ({m.existingBill.noSurat.split("/")[0]})
                              </button>
                            ) : m.isTwComplete ? (
                              <Btn
                                size="xs"
                                variant="primary"
                                onClick={() => handleOpenBillingModal(m)}
                              >
                                <Plus size={12} /> Buat Surat Tagihan
                              </Btn>
                            ) : (
                              <span
                                title="Triwulan belum genap 3 bulan"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  padding: "4px 9px",
                                  borderRadius: 6,
                                  background: "#FEF3C7",
                                  color: "#B45309",
                                  fontSize: 11,
                                  fontWeight: 600
                                }}
                              >
                                <Lock size={11} /> Menunggu Bulan Ke-3
                              </span>
                            )}
                          </td>
                        </tr>
                        {isExp &&
                          m.bulanRows.map((b) => (
                            <tr key={`${m.kode}-${b.nama}`} style={{ background: "#FAFBFC", borderBottom: `1px solid ${COLORS.gray100}` }}>
                              <td style={{ padding: "8px 16px 8px 44px", fontSize: 11.5, color: COLORS.gray600 }}>
                                └ {b.nama}
                              </td>
                              <td style={{ padding: "8px 12px", textAlign: "right", fontFamily: "monospace", fontSize: 11.5, color: COLORS.gray600 }}>{fmtNum(b.dapemInduk)}</td>
                              <td style={{ padding: "8px 12px", textAlign: "right", fontFamily: "monospace", fontSize: 11.5, color: COLORS.gray600 }}>{fmtNum(b.dapemSusulan)}</td>
                              <td style={{ padding: "8px 12px", textAlign: "right", fontFamily: "monospace", fontSize: 11.5, color: COLORS.gray700 }}>{fmtNum(b.subIndukSusulan)}</td>
                              <td style={{ padding: "8px 12px", textAlign: "right", fontFamily: "monospace", fontSize: 11.5, color: COLORS.gray600 }}>{fmtNum(b.pp)}</td>
                              <td style={{ padding: "8px 12px", textAlign: "right", fontFamily: "monospace", fontSize: 11.5, fontWeight: 700, color: "#1D4ED8" }}>{fmtNum(b.jumlahTotal)}</td>
                              <td style={{ padding: "8px 12px", textAlign: "right", fontFamily: "monospace", fontSize: 11.5, fontWeight: 700, color: COLORS.gray800 }}>{fmt(b.totalRp)}</td>
                              <td style={{ padding: "8px 16px" }}></td>
                            </tr>
                          ))}
                      </Fragment>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr style={{ background: "#F8FAFC", borderTop: `1.5px solid ${COLORS.gray200}`, fontWeight: 800 }}>
                    <td style={{ padding: "11px 16px", color: COLORS.gray700 }}>
                      Total {currentTWData.periodeShort} ({penyaluranRows.length} Mitra)
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>
                      {fmtNum(penyaluranRows.reduce((a, b) => a + b.totalInduk, 0))}
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>
                      {fmtNum(penyaluranRows.reduce((a, b) => a + b.totalSusulan, 0))}
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>
                      {fmtNum(penyaluranRows.reduce((a, b) => a + b.totalIndukSusulan, 0))}
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>
                      {fmtNum(penyaluranRows.reduce((a, b) => a + b.totalPP, 0))}
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace", color: "#1D4ED8" }}>
                      {fmtNum(penyaluranRows.reduce((a, b) => a + b.totalPesertaTW, 0))}
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>
                      {fmt(penyaluranRows.reduce((a, b) => a + b.totalRpTW, 0))}
                    </td>
                    <td style={{ padding: "11px 16px" }}></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ background: "#F8FAFC", color: COLORS.gray500, fontSize: 11.5 }}>
                    <th style={{ padding: "10px 16px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Bulan</th>
                    <th style={{ padding: "10px 12px", textAlign: "center", borderBottom: `1px solid ${COLORS.gray200}` }}>Mitra Aktif</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Dapem Induk</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Dapem Susulan</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Pensiun Pertama (PP)</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Total Peserta</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Total Imbal Jasa (Rp)</th>
                    <th style={{ padding: "10px 16px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Daftar Nominatif</th>
                  </tr>
                </thead>
                <tbody>
                  {penyaluranMonthlySummary.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ padding: 28, textAlign: "center", color: COLORS.gray500 }}>
                        Tidak ada data penyaluran pensiun untuk Tahun {selectedYear}{filterBulan !== "Semua" ? ` bulan ${filterBulan}` : ""}.
                      </td>
                    </tr>
                  ) : penyaluranMonthlySummary.map((r) => (
                    <tr
                      key={r.nama}
                      onClick={() => {
                        setNomFilterJenis("Semua");
                        setNomFilterMitra("Semua");
                        setNomSearch("");
                        setNominatifModal(r);
                      }}
                      style={{ borderBottom: `1px solid ${COLORS.gray100}`, cursor: "pointer" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#F8FAFC")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ fontWeight: 700, color: COLORS.gray900 }}>{r.nama} {r.tahun}</div>
                        <div style={{ fontSize: 11, color: COLORS.gray400 }}>Klik baris untuk lihat daftar nominatif</div>
                      </td>
                      <td style={{ padding: "12px 12px", textAlign: "center", color: COLORS.gray600 }}>{r.mitraCount} Mitra</td>
                      <td style={{ padding: "12px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmtNum(r.dapemInduk)}</td>
                      <td style={{ padding: "12px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmtNum(r.dapemSusulan)}</td>
                      <td style={{ padding: "12px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmtNum(r.pp)}</td>
                      <td style={{ padding: "12px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#1D4ED8" }}>{fmtNum(r.jumlahTotal)}</td>
                      <td style={{ padding: "12px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 700 }}>{fmt(r.totalRp)}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}>
                        <Btn
                          size="xs"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            setNomFilterJenis("Semua");
                            setNomFilterMitra("Semua");
                            setNomSearch("");
                            setNominatifModal(r);
                          }}
                        >
                          <Eye size={12} /> Daftar Nominatif
                        </Btn>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ background: "#F8FAFC", borderTop: `1.5px solid ${COLORS.gray200}`, fontWeight: 800 }}>
                    <td colSpan={2} style={{ padding: "11px 16px", color: COLORS.gray700 }}>
                      Total {currentTWData.periodeShort} ({penyaluranMonthlySummary.length} Bulan)
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>
                      {fmtNum(penyaluranMonthlySummary.reduce((a, b) => a + b.dapemInduk, 0))}
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>
                      {fmtNum(penyaluranMonthlySummary.reduce((a, b) => a + b.dapemSusulan, 0))}
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>
                      {fmtNum(penyaluranMonthlySummary.reduce((a, b) => a + b.pp, 0))}
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace", color: "#1D4ED8" }}>
                      {fmtNum(penyaluranMonthlySummary.reduce((a, b) => a + b.jumlahTotal, 0))}
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>
                      {fmt(penyaluranMonthlySummary.reduce((a, b) => a + b.totalRp, 0))}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 2: REKAPITULASI TAGIHAN IMBAL JASA AUTHENTIKASI DIGITAL (OUTPUT 2)
         ===================================================================== */}
      {subTab === "rekap_tagihan" && (
        <>
          {/* Ringkasan 3 Metrik Utama */}
          <div
            style={{
              background: COLORS.white,
              borderRadius: 12,
              border: `1px solid ${COLORS.gray200}`,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              overflow: "hidden"
            }}
          >
            <div style={{ padding: "14px 18px", borderRight: `1px solid ${COLORS.gray100}` }}>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: COLORS.gray500 }}>
                Total Tagihan Bruto ({currentTWData.periodeShort})
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.gray900, marginTop: 4 }}>
                {fmt(aggTagihan.totalTagihan)}
              </div>
              <div style={{ fontSize: 11, color: COLORS.gray400, marginTop: 2 }}>
                {fmtNum(aggTagihan.peserta)} peserta • Imbal Jasa {fmt(aggTagihan.imbalJasa)} + PPN {fmt(aggTagihan.ppn)}
              </div>
            </div>

            <div style={{ padding: "14px 18px", borderRight: `1px solid ${COLORS.gray100}` }}>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: "#047857" }}>
                Jumlah Yang Diterima (NAT)
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#065F46", marginTop: 4 }}>
                {fmt(aggTagihan.diterima)}
              </div>
              <div style={{ fontSize: 11, color: "#059669", marginTop: 2 }}>
                Setelah potong PPh 23 ({tarifPph23}%): -{fmt(aggTagihan.pph23)}
              </div>
            </div>

            <div style={{ padding: "14px 18px", background: aggTagihan.denda > 0 ? "#FFF5F5" : "#F8FAFC" }}>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: aggTagihan.denda > 0 ? "#DC2626" : COLORS.gray500 }}>
                Total Denda Keterlambatan (BI Rate {biRate.toFixed(2)}%)
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, color: aggTagihan.denda > 0 ? "#DC2626" : "#047857", marginTop: 4 }}>
                {fmt(aggTagihan.denda)}
              </div>
              <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
                Klik <b>Update Tgl</b> pada baris mitra untuk catat berkas &amp; setoran
              </div>
            </div>
          </div>

          {/* Tabel Rekapitulasi Tagihan */}
          <div
            style={{
              background: COLORS.white,
              borderRadius: 12,
              border: `1px solid ${COLORS.gray200}`,
              overflow: "hidden"
            }}
          >
            {/* Toolbar */}
            <div
              style={{
                padding: "10px 16px",
                borderBottom: `1px solid ${COLORS.gray200}`,
                background: "#FAFAFA",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 7,
                    border: `1px solid ${COLORS.gray200}`,
                    background: COLORS.white,
                    fontSize: 12,
                    fontWeight: 600,
                    color: COLORS.gray800
                  }}
                >
                  <option value="2026">Tahun 2026</option>
                  <option value="2025">Tahun 2025</option>
                </select>

                <select
                  value={selectedTW}
                  onChange={(e) => setSelectedTW(e.target.value)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 7,
                    border: `1px solid ${COLORS.gray200}`,
                    background: COLORS.white,
                    fontSize: 12,
                    fontWeight: 600,
                    color: COLORS.gray800
                  }}
                >
                  <option value="TW1">TW I (Jan–Mar)</option>
                  <option value="TW2">TW II (Apr–Jun)</option>
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 7,
                    border: `1px solid ${COLORS.gray200}`,
                    background: COLORS.white,
                    fontSize: 12,
                    fontWeight: 600,
                    color: COLORS.gray800
                  }}
                >
                  <option value="Semua">Status: Semua</option>
                  <option value="Dibayar Tepat Waktu">Dibayar Tepat Waktu</option>
                  <option value="Terlambat">Terlambat</option>
                  <option value="Belum Dibayar">Belum Dibayar</option>
                  <option value="Menunggu Berkas">Menunggu Berkas</option>
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ position: "relative", minWidth: 190 }}>
                  <Search size={13} color={COLORS.gray400} style={{ position: "absolute", left: 10, top: 9 }} />
                  <input
                    type="text"
                    placeholder="Cari mitra atau no. surat..."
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
                <Btn size="sm" variant="outline" onClick={() => setSubTab("penyaluran")}>
                  <Plus size={13} /> Terbitkan dari Penyaluran
                </Btn>
              </div>
            </div>

            {filteredTagihan.length === 0 ? (
              <div style={{ padding: 36, textAlign: "center", color: COLORS.gray500, fontSize: 13 }}>
                Belum ada surat tagihan diterbitkan untuk periode {currentTWData.periodeShort}. Silakan buka tab <b>1. Rekap Penyaluran Pensiun</b> untuk menerbitkan tagihan per mitra.
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, whiteSpace: "nowrap" }}>
                  <thead>
                    <tr style={{ background: "#F8FAFC", color: COLORS.gray500, fontSize: 11 }}>
                      <th style={{ padding: "10px 12px", textAlign: "center", borderBottom: `1px solid ${COLORS.gray200}` }}>No</th>
                      <th style={{ padding: "10px 14px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Nama Bank</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Peserta</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Imbal Jasa (Rp)</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>PPN (12%)</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Total Tagihan</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>PPh 23 (2%)</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Jml Diterima (NAT)</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>No. &amp; Tgl Surat</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Tgl Diterima Berkas</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Jatuh Tempo (14 HK)</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Tgl Setoran</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Denda</th>
                      <th style={{ padding: "10px 14px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTagihan.map((row) => (
                      <tr
                        key={row.id}
                        style={{
                          borderBottom: `1px solid ${COLORS.gray100}`,
                          background: row.status === "Terlambat" ? "#FFFBEB" : row.status === "Belum Dibayar" ? "#FFF8F8" : "transparent"
                        }}
                      >
                        <td style={{ padding: "10px 12px", textAlign: "center", color: COLORS.gray500 }}>{row.no}</td>
                        <td style={{ padding: "10px 14px", fontWeight: 700, color: COLORS.gray900 }}>{row.namaMitra}</td>
                        <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmtNum(row.peserta)}</td>
                        <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmt(row.nilaiImbalJasa)}</td>
                        <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", color: "#4F46E5" }}>{fmt(row.ppn)}</td>
                        <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 700 }}>{fmt(row.totalTagihan)}</td>
                        <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", color: "#DC2626" }}>{fmt(row.pph23)}</td>
                        <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: "#065F46" }}>{fmt(row.jumlahDiterima)}</td>
                        <td style={{ padding: "10px 12px" }}>
                          <button
                            type="button"
                            onClick={() => handleOpenUpdateDate(row)}
                            title="Klik untuk update Nomor Surat & Tanggal Surat"
                            style={{
                              border: "1px dashed #CBD5E1",
                              background: row.noSurat ? "#F8FAFC" : "#FFFBEB",
                              borderRadius: 5,
                              padding: "3px 8px",
                              textAlign: "left",
                              cursor: "pointer"
                            }}
                          >
                            {row.noSurat ? (
                              <>
                                <div style={{ fontFamily: "monospace", fontWeight: 600, color: "#1D4ED8", fontSize: 11.5 }}>{row.noSurat}</div>
                                <div style={{ fontSize: 10.5, color: COLORS.gray500 }}>{row.tglSurat ? formatTglShort(row.tglSurat) : "Isi Tgl Surat"}</div>
                              </>
                            ) : (
                              <span style={{ fontSize: 11.5, fontWeight: 600, color: "#B45309" }}>+ Isi No. &amp; Tgl Surat</span>
                            )}
                          </button>
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          <button
                            type="button"
                            onClick={() => handleOpenUpdateDate(row)}
                            title="Klik untuk update Tanggal Diterima Berkas"
                            style={{
                              border: "1px dashed #CBD5E1",
                              background: "#F8FAFC",
                              borderRadius: 5,
                              padding: "3px 8px",
                              fontSize: 11.5,
                              fontWeight: 600,
                              color: row.tglDiterimaBerkas ? COLORS.gray800 : "#B45309",
                              cursor: "pointer"
                            }}
                          >
                            {row.tglDiterimaBerkas ? formatTglShort(row.tglDiterimaBerkas) : "+ Isi Tgl Berkas"}
                          </button>
                        </td>
                        <td style={{ padding: "10px 12px", fontWeight: 600, color: "#D97706" }}>
                          {row.jatuhTempo ? formatTglShort(row.jatuhTempo) : "—"}
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          <button
                            type="button"
                            onClick={() => handleOpenUpdateDate(row)}
                            title="Klik untuk update Tanggal Setoran"
                            style={{
                              border: "1px dashed #CBD5E1",
                              background: row.tglSetoran ? "#ECFDF5" : "#FEF2F2",
                              borderRadius: 5,
                              padding: "3px 8px",
                              fontSize: 11.5,
                              fontWeight: 600,
                              color: row.tglSetoran ? "#047857" : "#DC2626",
                              cursor: "pointer"
                            }}
                          >
                            {row.tglSetoran ? formatTglShort(row.tglSetoran) : "+ Isi Tgl Setor"}
                          </button>
                          {row.tglSetoran && row.selisihHari > 0 && (
                            <div style={{ fontSize: 10, color: "#D97706", fontWeight: 700, marginTop: 2 }}>
                              Terlambat {row.selisihHari} hari
                            </div>
                          )}
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: row.denda > 0 ? "#DC2626" : COLORS.gray400 }}>
                          {row.denda > 0 ? fmt(row.denda) : "Rp 0"}
                        </td>
                        <td style={{ padding: "10px 14px", textAlign: "right" }}>
                          <div style={{ display: "inline-flex", gap: 6, flexWrap: "nowrap" }}>
                            {row.status === "Terlambat" && (() => {
                              const existingDenda = dendaList.find((d) => d.tagihanId === row.id);
                              return existingDenda ? (
                                <Btn
                                  size="xs"
                                  variant="outline"
                                  onClick={() => setSubTab("monitoring_denda")}
                                  title="Surat tagihan denda sudah terbit — lihat di Monitoring Denda"
                                >
                                  <CheckCircle2 size={12} color="#059669" /> Denda Terbit
                                </Btn>
                              ) : (
                                <Btn
                                  size="xs"
                                  variant="primary"
                                  onClick={() => handleOpenDendaModal(row)}
                                  title="Terbitkan Surat Tagihan Denda Keterlambatan"
                                >
                                  <FileText size={12} /> Buat Surat Denda
                                </Btn>
                              );
                            })()}
                            <Btn size="xs" variant="outline" onClick={() => handleOpenUpdateDate(row)}>
                              <Edit3 size={12} /> Update
                            </Btn>
                            <Btn size="xs" variant="outline" onClick={() => handlePrintSurat(row)}>
                              <Eye size={12} /> Surat
                            </Btn>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: "#F8FAFC", borderTop: `1.5px solid ${COLORS.gray200}`, fontWeight: 800 }}>
                      <td colSpan={2} style={{ padding: "11px 14px" }}>Total ({filteredTagihan.length} Mitra)</td>
                      <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmtNum(aggTagihan.peserta)}</td>
                      <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmt(aggTagihan.imbalJasa)}</td>
                      <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace", color: "#4F46E5" }}>{fmt(aggTagihan.ppn)}</td>
                      <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmt(aggTagihan.totalTagihan)}</td>
                      <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace", color: "#DC2626" }}>{fmt(aggTagihan.pph23)}</td>
                      <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace", color: "#065F46" }}>{fmt(aggTagihan.diterima)}</td>
                      <td colSpan={4}></td>
                      <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: "monospace", color: "#DC2626" }}>{fmt(aggTagihan.denda)}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* =====================================================================
          OUTPUT 3: MONITORING DENDA KETERLAMBATAN AUTH DIGITAL
         ===================================================================== */}
      {subTab === "monitoring_denda" && (
        <>
          {/* KPI Summary Strip */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: 12
            }}
          >
            <div style={{ background: COLORS.white, border: `1px solid ${COLORS.gray200}`, borderRadius: 12, padding: "14px 16px" }}>
              <div style={{ fontSize: 11.5, color: COLORS.gray500, fontWeight: 600 }}>Surat Denda Terbit ({currentTWData.periodeShort})</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.gray900, marginTop: 4 }}>
                {monitoringDendaRows.length} Surat
              </div>
              <div style={{ fontSize: 11, color: "#DC2626", marginTop: 2 }}>
                Total Denda: {fmt(monitoringDendaRows.reduce((a, b) => a + b.dendaRecord.nominalDenda, 0))}
              </div>
            </div>

            <div style={{ background: COLORS.white, border: `1px solid ${COLORS.gray200}`, borderRadius: 12, padding: "14px 16px" }}>
              <div style={{ fontSize: 11.5, color: COLORS.gray500, fontWeight: 600 }}>Menunggu Berkas</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#475569", marginTop: 4 }}>
                {monitoringDendaRows.filter((r) => r.statusDenda === "Menunggu Berkas").length} Surat
              </div>
              <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
                Belum diterima mitra
              </div>
            </div>

            <div style={{ background: COLORS.white, border: `1px solid ${COLORS.gray200}`, borderRadius: 12, padding: "14px 16px" }}>
              <div style={{ fontSize: 11.5, color: COLORS.gray500, fontWeight: 600 }}>Belum Dibayar</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#DC2626", marginTop: 4 }}>
                {monitoringDendaRows.filter((r) => r.statusDenda === "Belum Dibayar").length} Surat
              </div>
              <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
                BI Rate acuan: {biRate.toFixed(2)}% p.a.
              </div>
            </div>

            <div style={{ background: COLORS.white, border: `1px solid ${COLORS.gray200}`, borderRadius: 12, padding: "14px 16px" }}>
              <div style={{ fontSize: 11.5, color: COLORS.gray500, fontWeight: 600 }}>Denda Lunas</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#059669", marginTop: 4 }}>
                {monitoringDendaRows.filter((r) => r.statusDenda === "Denda Lunas").length} Mitra
              </div>
              <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
                Setoran denda sudah diterima
              </div>
            </div>
          </div>

          <div
            style={{
              background: COLORS.white,
              borderRadius: 12,
              border: `1px solid ${COLORS.gray200}`,
              overflow: "hidden"
            }}
          >
            {/* Filter Toolbar */}
            <div
              style={{
                padding: "12px 16px",
                background: "#F8FAFC",
                borderBottom: `1px solid ${COLORS.gray200}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 7,
                    border: `1px solid ${COLORS.gray200}`,
                    background: COLORS.white,
                    fontSize: 12,
                    fontWeight: 600,
                    color: COLORS.gray800
                  }}
                >
                  <option value="2026">Tahun 2026</option>
                  <option value="2025">Tahun 2025</option>
                </select>

                <select
                  value={selectedTW}
                  onChange={(e) => setSelectedTW(e.target.value)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 7,
                    border: `1px solid ${COLORS.gray200}`,
                    background: COLORS.white,
                    fontSize: 12,
                    fontWeight: 600,
                    color: COLORS.gray800
                  }}
                >
                  <option value="TW1">TW I (Jan–Mar)</option>
                  <option value="TW2">TW II (Apr–Jun)</option>
                </select>

                <select
                  value={filterStatusDenda}
                  onChange={(e) => setFilterStatusDenda(e.target.value)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 7,
                    border: `1px solid ${COLORS.gray200}`,
                    background: COLORS.white,
                    fontSize: 12,
                    fontWeight: 600,
                    color: COLORS.gray800
                  }}
                >
                  <option value="Semua">Status Denda: Semua</option>
                  <option value="Menunggu Berkas">Menunggu Berkas</option>
                  <option value="Belum Dibayar">Belum Dibayar</option>
                  <option value="Denda Lunas">Denda Lunas</option>
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ position: "relative", minWidth: 200 }}>
                  <Search size={13} color={COLORS.gray400} style={{ position: "absolute", left: 10, top: 9 }} />
                  <input
                    type="text"
                    placeholder="Cari mitra atau no. surat..."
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
                <Btn size="sm" variant="outline" onClick={() => setSubTab("rekap_tagihan")}>
                  <FileText size={13} /> Lihat Tagihan Pokok
                </Btn>
              </div>
            </div>

            {filteredDendaRows.length === 0 ? (
              <div style={{ padding: 36, textAlign: "center", color: COLORS.gray500, fontSize: 13 }}>
                Belum ada surat tagihan denda yang diterbitkan untuk periode {currentTWData.periodeShort}. Silakan terbitkan surat denda dari menu <b>Tagihan Imbal Jasa</b> pada tagihan yang terlambat.
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, whiteSpace: "nowrap" }}>
                  <thead>
                    <tr style={{ background: "#F8FAFC", color: COLORS.gray500, fontSize: 11 }}>
                      <th style={{ padding: "10px 12px", textAlign: "center", borderBottom: `1px solid ${COLORS.gray200}` }}>No</th>
                      <th style={{ padding: "10px 14px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Mitra Bayar</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Ref. Surat Pokok</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Jatuh Tempo → Tgl Setor Pokok</th>
                      <th style={{ padding: "10px 10px", textAlign: "center", borderBottom: `1px solid ${COLORS.gray200}` }}>Telat</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Nominal Denda</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>No. &amp; Tgl Surat Denda</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Tgl Diterima Mitra</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Jatuh Tempo Denda</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Tgl Setor Denda</th>
                      <th style={{ padding: "10px 12px", textAlign: "center", borderBottom: `1px solid ${COLORS.gray200}` }}>Status</th>
                      <th style={{ padding: "10px 14px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDendaRows.map((row) => {
                      const { bill, dendaRecord, jatuhTempoDenda, statusDenda } = row;
                      return (
                        <tr key={bill.id} style={{ borderBottom: `1px solid ${COLORS.gray100}` }}>
                          <td style={{ padding: "10px 12px", textAlign: "center", color: COLORS.gray500 }}>{row.no}</td>
                          <td style={{ padding: "10px 14px", fontWeight: 700, color: COLORS.gray900 }}>{bill.namaMitra}</td>
                          <td style={{ padding: "10px 12px" }}>
                            <div style={{ fontFamily: "monospace", fontSize: 11.5, fontWeight: 600, color: COLORS.gray700 }}>
                              {bill.noSurat || "—"}
                            </div>
                            <div style={{ fontSize: 10.5, color: COLORS.gray500 }}>Pokok: {fmt(bill.totalTagihan)}</div>
                          </td>
                          <td style={{ padding: "10px 12px", fontSize: 11.5 }}>
                            <span style={{ color: "#D97706", fontWeight: 600 }}>{formatTglShort(bill.jatuhTempo)}</span>
                            <span style={{ color: COLORS.gray400, margin: "0 4px" }}>→</span>
                            <span style={{ color: "#059669", fontWeight: 600 }}>{formatTglShort(bill.tglSetoran)}</span>
                          </td>
                          <td style={{ padding: "10px 10px", textAlign: "center", fontWeight: 700, color: "#DC2626" }}>
                            {bill.hariTerlambat} Hari
                          </td>
                          <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 800, color: "#DC2626" }}>
                            {fmt(bill.denda)}
                          </td>
                          <td style={{ padding: "10px 12px" }}>
                            {dendaRecord ? (
                              <button
                                type="button"
                                onClick={() => handleOpenUpdateDenda(row)}
                                style={{
                                  border: "1px dashed #CBD5E1",
                                  background: dendaRecord.noSuratDenda ? "#F8FAFC" : "#FFFBEB",
                                  borderRadius: 5,
                                  padding: "3px 8px",
                                  textAlign: "left",
                                  cursor: "pointer"
                                }}
                              >
                                {dendaRecord.noSuratDenda ? (
                                  <>
                                    <div style={{ fontFamily: "monospace", fontWeight: 600, color: "#1D4ED8", fontSize: 11.5 }}>{dendaRecord.noSuratDenda}</div>
                                    <div style={{ fontSize: 10.5, color: COLORS.gray500 }}>{dendaRecord.tglSuratDenda ? formatTglShort(dendaRecord.tglSuratDenda) : "Isi Tgl Surat"}</div>
                                  </>
                                ) : (
                                  <span style={{ fontSize: 11.5, fontWeight: 600, color: "#B45309" }}>+ Isi No. &amp; Tgl Surat</span>
                                )}
                              </button>
                            ) : (
                              <span style={{ color: COLORS.gray400, fontSize: 11.5 }}>Belum diterbitkan</span>
                            )}
                          </td>
                          <td style={{ padding: "10px 12px" }}>
                            {dendaRecord ? (
                              <button
                                type="button"
                                onClick={() => handleOpenUpdateDenda(row)}
                                style={{
                                  border: "1px dashed #CBD5E1",
                                  background: "#F8FAFC",
                                  borderRadius: 5,
                                  padding: "3px 8px",
                                  fontSize: 11.5,
                                  fontWeight: 600,
                                  color: dendaRecord.tglDiterimaBerkas ? COLORS.gray800 : "#B45309",
                                  cursor: "pointer"
                                }}
                              >
                                {dendaRecord.tglDiterimaBerkas ? formatTglShort(dendaRecord.tglDiterimaBerkas) : "+ Isi Tgl Berkas"}
                              </button>
                            ) : (
                              <span style={{ color: COLORS.gray400 }}>—</span>
                            )}
                          </td>
                          <td style={{ padding: "10px 12px", fontWeight: 600, color: "#D97706" }}>
                            {jatuhTempoDenda ? formatTglShort(jatuhTempoDenda) : "—"}
                          </td>
                          <td style={{ padding: "10px 12px" }}>
                            {dendaRecord ? (
                              <button
                                type="button"
                                onClick={() => handleOpenUpdateDenda(row)}
                                style={{
                                  border: "1px dashed #CBD5E1",
                                  background: dendaRecord.tglSetoranDenda ? "#ECFDF5" : "#FEF2F2",
                                  borderRadius: 5,
                                  padding: "3px 8px",
                                  fontSize: 11.5,
                                  fontWeight: 600,
                                  color: dendaRecord.tglSetoranDenda ? "#047857" : "#DC2626",
                                  cursor: "pointer"
                                }}
                              >
                                {dendaRecord.tglSetoranDenda ? formatTglShort(dendaRecord.tglSetoranDenda) : "+ Isi Tgl Setor"}
                              </button>
                            ) : (
                              <span style={{ color: COLORS.gray400 }}>—</span>
                            )}
                          </td>
                          <td style={{ padding: "10px 12px", textAlign: "center" }}>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: "3px 8px",
                                borderRadius: 12,
                                background:
                                  statusDenda === "Denda Lunas"
                                    ? "#ECFDF5"
                                    : statusDenda === "Siap Ditagih Denda"
                                    ? "#FEF3C7"
                                    : statusDenda === "Belum Dibayar"
                                    ? "#FEE2E2"
                                    : "#F1F5F9",
                                color:
                                  statusDenda === "Denda Lunas"
                                    ? "#047857"
                                    : statusDenda === "Siap Ditagih Denda"
                                    ? "#B45309"
                                    : statusDenda === "Belum Dibayar"
                                    ? "#DC2626"
                                    : "#475569"
                              }}
                            >
                              {statusDenda}
                            </span>
                          </td>
                          <td style={{ padding: "10px 14px", textAlign: "right" }}>
                            <div style={{ display: "inline-flex", gap: 6 }}>
                              <Btn size="xs" variant="outline" onClick={() => handleOpenUpdateDenda(row)}>
                                <Edit3 size={12} /> Update
                              </Btn>
                              <Btn size="xs" variant="outline" onClick={() => handlePrintSuratDenda(row)}>
                                <Eye size={12} /> Surat
                              </Btn>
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
        </>
      )}

      {/* =====================================================================
          MODAL 1: FORM PENERBITAN SURAT TAGIHAN IMBAL JASA (OUTPUT 1 -> OUTPUT 2)
         ===================================================================== */}
      {billingModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(3px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20
          }}
          onClick={() => setBillingModal(null)}
        >
          <div
            style={{
              background: COLORS.white,
              borderRadius: 14,
              maxWidth: 540,
              width: "100%",
              overflow: "hidden",
              boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "16px 20px",
                background: "#1E3A8A",
                color: COLORS.white,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <div style={{ fontSize: 15, fontWeight: 800 }}>Buat Surat Tagihan Imbal Jasa</div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  {billingModal.nama} • {currentTWData.periodeShort}
                </div>
              </div>
              <button
                onClick={() => setBillingModal(null)}
                style={{ border: "none", background: "rgba(255,255,255,0.15)", color: "#FFF", borderRadius: 6, width: 28, height: 28, cursor: "pointer" }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitBilling} style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14, maxHeight: "78vh", overflowY: "auto" }}>
              {/* Pilih Mitra Bayar */}
              {(() => {
                const activeMitra =
                  penyaluranRows.find((m) => m.kode === billingForm.mitraKode) || billingModal;
                const nilaiJasa = activeMitra.totalRpTW;
                const dpp = Math.round((11 / 12) * nilaiJasa);
                const ppnVal = Math.round((tarifPpn / 100) * dpp);
                const pphVal = Math.round((tarifPph23 / 100) * nilaiJasa);
                return (
                  <>
                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                        Mitra Bayar ({currentTWData.periodeShort})
                      </label>
                      <select
                        value={billingForm.mitraKode || activeMitra.kode}
                        onChange={(e) => setBillingForm({ ...billingForm, mitraKode: e.target.value })}
                        style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, background: COLORS.white, fontSize: 12.5, fontWeight: 600 }}
                      >
                        {penyaluranRows.map((m) => (
                          <option key={m.kode} value={m.kode}>
                            {m.nama} — {fmtNum(m.totalPesertaTW)} peserta ({m.isTwComplete ? "TW Lengkap" : "Belum Lengkap 3 Bln"})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Ringkasan Otomatis dari Output 1 */}
                    <div style={{ background: "#F8FAFC", border: `1px solid ${COLORS.gray200}`, borderRadius: 10, padding: 12, fontSize: 12 }}>
                      <div style={{ fontWeight: 700, color: COLORS.gray700, marginBottom: 6 }}>
                        Ringkasan Perhitungan (Otomatis dari Rekap Penyaluran):
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
                        <span style={{ color: COLORS.gray500 }}>Total Peserta (Induk + Susulan + PP):</span>
                        <span style={{ textAlign: "right", fontWeight: 700 }}>{fmtNum(activeMitra.totalPesertaTW)} Orang</span>
                        <span style={{ color: COLORS.gray500 }}>Imbal Jasa ({fmt(activeMitra.kompensasi)}/org):</span>
                        <span style={{ textAlign: "right", fontWeight: 700 }}>{fmt(nilaiJasa)}</span>
                        <span style={{ color: COLORS.gray500 }}>PPN ({tarifPpn}% × 11/12 DPP):</span>
                        <span style={{ textAlign: "right", fontWeight: 600 }}>{fmt(ppnVal)}</span>
                        <span style={{ color: COLORS.gray500 }}>PPh 23 ({tarifPph23}%):</span>
                        <span style={{ textAlign: "right", fontWeight: 600, color: "#DC2626" }}>-{fmt(pphVal)}</span>
                      </div>
                    </div>
                  </>
                );
              })()}

              {/* Field Perihal */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                  Perihal
                </label>
                <textarea
                  rows={2}
                  required
                  value={billingForm.perihal || ""}
                  onChange={(e) => setBillingForm({ ...billingForm, perihal: e.target.value })}
                  placeholder="Isi perihal surat tagihan..."
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12.5, fontFamily: "inherit", resize: "vertical", boxSizing: "border-box" }}
                />
              </div>

              {/* Field Lampiran */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                  Lampiran
                </label>
                <input
                  type="text"
                  required
                  value={billingForm.lampiran || ""}
                  onChange={(e) => setBillingForm({ ...billingForm, lampiran: e.target.value })}
                  placeholder="Contoh: 1 (Satu) Berkas Rekapitulasi Penyaluran Pembayaran Pensiun"
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12.5, boxSizing: "border-box" }}
                />
              </div>

              {/* Section Tanda Tangan Pejabat */}
              <div
                style={{
                  border: `1px solid ${COLORS.gray200}`,
                  borderRadius: 10,
                  padding: 14,
                  background: "#F8FAFC",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 800, color: "#1E3A8A", textTransform: "uppercase", letterSpacing: "0.3px" }}>
                  Tanda Tangan Pejabat
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                      Nama Pejabat
                    </label>
                    <input
                      type="text"
                      required
                      value={billingForm.pejabat || ""}
                      onChange={(e) => setBillingForm({ ...billingForm, pejabat: e.target.value })}
                      style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${COLORS.gray300}`, fontSize: 12, boxSizing: "border-box" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                      NPP / NIP
                    </label>
                    <input
                      type="text"
                      value={billingForm.nppPejabat || ""}
                      onChange={(e) => setBillingForm({ ...billingForm, nppPejabat: e.target.value })}
                      style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${COLORS.gray300}`, fontSize: 12, fontFamily: "monospace", boxSizing: "border-box" }}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                    Jabatan Pejabat
                  </label>
                  <input
                    type="text"
                    required
                    value={billingForm.jabatan || ""}
                    onChange={(e) => setBillingForm({ ...billingForm, jabatan: e.target.value })}
                    style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${COLORS.gray300}`, fontSize: 12, boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
                <Btn type="button" variant="ghost" size="sm" onClick={() => setBillingModal(null)}>
                  Batal
                </Btn>
                <Btn type="submit" variant="primary" size="sm">
                  <Send size={13} /> Terbitkan Surat Tagihan
                </Btn>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: UPDATE TANGGAL DITERIMA BERKAS & TANGGAL SETORAN (OUTPUT 2)
         ===================================================================== */}
      {updateDateModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(3px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20
          }}
          onClick={() => setUpdateDateModal(null)}
        >
          <div
            style={{
              background: COLORS.white,
              borderRadius: 14,
              maxWidth: 480,
              width: "100%",
              overflow: "hidden",
              boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "16px 20px",
                background: "#0F172A",
                color: COLORS.white,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <div style={{ fontSize: 15, fontWeight: 800 }}>Update Monitoring Surat &amp; Setoran</div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  {updateDateModal.namaMitra} • {updateDateModal.noSurat || "Belum Bernomor"}
                </div>
              </div>
              <button
                onClick={() => setUpdateDateModal(null)}
                style={{ border: "none", background: "rgba(255,255,255,0.15)", color: "#FFF", borderRadius: 6, width: 28, height: 28, cursor: "pointer" }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveDates} style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                    Nomor Surat
                  </label>
                  <input
                    type="text"
                    placeholder={`Contoh: S-1114/KU05.05/N/VII/${selectedYear}`}
                    value={dateForm.noSurat || ""}
                    onChange={(e) => setDateForm({ ...dateForm, noSurat: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12, fontFamily: "monospace", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                    Tanggal Surat
                  </label>
                  <input
                    type="date"
                    value={dateForm.tglSurat || ""}
                    onChange={(e) => setDateForm({ ...dateForm, tglSurat: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12, boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                  Tanggal Penerimaan Surat (Diterima Berkas oleh Mitra)
                </label>
                <input
                  type="date"
                  value={dateForm.tglDiterimaBerkas}
                  onChange={(e) => setDateForm({ ...dateForm, tglDiterimaBerkas: e.target.value })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12.5, boxSizing: "border-box" }}
                />
                {previewJatuhTempo && (
                  <div style={{ fontSize: 11.5, color: "#D97706", fontWeight: 600, marginTop: 4 }}>
                    Jatuh Tempo Otomatis (14 Hari Kerja): <b>{formatTglShort(previewJatuhTempo)}</b>
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                  Tanggal Setoran (Penerimaan Dana Mitra)
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="date"
                    value={dateForm.tglSetoran}
                    onChange={(e) => setDateForm({ ...dateForm, tglSetoran: e.target.value })}
                    style={{ flex: 1, padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12.5, boxSizing: "border-box" }}
                  />
                  {dateForm.tglSetoran && (
                    <Btn type="button" size="sm" variant="ghost" onClick={() => setDateForm({ ...dateForm, tglSetoran: "" })}>
                      Kosongkan
                    </Btn>
                  )}
                </div>
              </div>

              {/* Live Preview Denda & Status */}
              <div
                style={{
                  background: previewSelisih > 0 ? "#FFFBEB" : "#F8FAFC",
                  border: `1px solid ${previewSelisih > 0 ? "#FDE68A" : COLORS.gray200}`,
                  borderRadius: 10,
                  padding: 12,
                  fontSize: 12
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: COLORS.gray500 }}>Total Tagihan:</span>
                  <span style={{ fontWeight: 700 }}>{fmt(updateDateModal.totalTagihan)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: COLORS.gray500 }}>Status Pembayaran:</span>
                  <span style={{ fontWeight: 700, color: !dateForm.tglSetoran ? "#DC2626" : previewSelisih > 0 ? "#D97706" : "#047857" }}>
                    {!dateForm.tglDiterimaBerkas
                      ? "Menunggu Berkas"
                      : !dateForm.tglSetoran
                      ? "Belum Dibayar"
                      : previewSelisih > 0
                      ? `Terlambat (${previewSelisih} hari)`
                      : "Dibayar Tepat Waktu"}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: COLORS.gray500 }}>Estimasi Denda (BI Rate {biRate.toFixed(2)}%):</span>
                  <span style={{ fontWeight: 800, color: previewDenda > 0 ? "#DC2626" : "#047857" }}>
                    {fmt(previewDenda)}
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
                <Btn type="button" variant="ghost" size="sm" onClick={() => setUpdateDateModal(null)}>
                  Batal
                </Btn>
                <Btn type="submit" variant="primary" size="sm">
                  <CheckCircle2 size={13} /> Simpan Perubahan
                </Btn>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2B: FORM BUAT SURAT TAGIHAN DENDA KETERLAMBATAN
         ===================================================================== */}
      {dendaModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(3px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20
          }}
          onClick={() => setDendaModal(null)}
        >
          <div
            style={{
              background: COLORS.white,
              borderRadius: 14,
              maxWidth: 540,
              width: "100%",
              overflow: "hidden",
              boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "16px 20px",
                background: "#991B1B",
                color: COLORS.white,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <div style={{ fontSize: 15, fontWeight: 800 }}>Buat Surat Tagihan Denda Keterlambatan</div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  {dendaModal.namaMitra} • Ref: {dendaModal.noSurat || "—"} ({dendaModal.periode})
                </div>
              </div>
              <button
                onClick={() => setDendaModal(null)}
                style={{ border: "none", background: "rgba(255,255,255,0.15)", color: "#FFF", borderRadius: 6, width: 28, height: 28, cursor: "pointer" }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitDenda} style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14, maxHeight: "78vh", overflowY: "auto" }}>
              {/* Ringkasan Otomatis dari Tagihan Pokok */}
              <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 10, padding: 12, fontSize: 12 }}>
                <div style={{ fontWeight: 700, color: "#991B1B", marginBottom: 6 }}>
                  Ringkasan Perhitungan Denda (Otomatis dari Tagihan Pokok):
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
                  <span style={{ color: COLORS.gray600 }}>Total Tagihan Pokok:</span>
                  <span style={{ textAlign: "right", fontWeight: 700 }}>{fmt(dendaModal.totalTagihan)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jatuh Tempo → Tgl Setor Pokok:</span>
                  <span style={{ textAlign: "right", fontWeight: 600 }}>
                    {formatTglShort(dendaModal.jatuhTempo)} → {formatTglShort(dendaModal.tglSetoran)}
                  </span>
                  <span style={{ color: COLORS.gray600 }}>Lama Keterlambatan:</span>
                  <span style={{ textAlign: "right", fontWeight: 700, color: "#DC2626" }}>{dendaModal.hariTerlambat} Hari</span>
                  <span style={{ color: COLORS.gray600 }}>BI Rate Acuan:</span>
                  <span style={{ textAlign: "right", fontWeight: 600 }}>{biRate.toFixed(2)}% p.a.</span>
                  <span style={{ color: "#991B1B", fontWeight: 700 }}>Nominal Denda Final:</span>
                  <span style={{ textAlign: "right", fontWeight: 800, color: "#991B1B", fontSize: 13 }}>{fmt(dendaModal.denda)}</span>
                </div>
              </div>

              {/* Field Perihal */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                  Perihal
                </label>
                <textarea
                  rows={2}
                  required
                  value={dendaForm.perihal}
                  onChange={(e) => setDendaForm({ ...dendaForm, perihal: e.target.value })}
                  placeholder="Isi perihal surat tagihan denda..."
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12.5, fontFamily: "inherit", resize: "vertical", boxSizing: "border-box" }}
                />
              </div>

              {/* Field Lampiran */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                  Lampiran
                </label>
                <input
                  type="text"
                  required
                  value={dendaForm.lampiran}
                  onChange={(e) => setDendaForm({ ...dendaForm, lampiran: e.target.value })}
                  placeholder="Contoh: 1 (Satu) Berkas Rincian Perhitungan Denda Keterlambatan"
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12.5, boxSizing: "border-box" }}
                />
              </div>

              {/* Section Tanda Tangan Pejabat */}
              <div
                style={{
                  border: `1px solid ${COLORS.gray200}`,
                  borderRadius: 10,
                  padding: 14,
                  background: "#F8FAFC",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 800, color: "#1E3A8A", textTransform: "uppercase", letterSpacing: "0.3px" }}>
                  Tanda Tangan Pejabat
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                      Nama Pejabat
                    </label>
                    <input
                      type="text"
                      required
                      value={dendaForm.pejabat}
                      onChange={(e) => setDendaForm({ ...dendaForm, pejabat: e.target.value })}
                      style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${COLORS.gray300}`, fontSize: 12, boxSizing: "border-box" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                      NPP / NIP
                    </label>
                    <input
                      type="text"
                      value={dendaForm.nppPejabat}
                      onChange={(e) => setDendaForm({ ...dendaForm, nppPejabat: e.target.value })}
                      style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${COLORS.gray300}`, fontSize: 12, fontFamily: "monospace", boxSizing: "border-box" }}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                    Jabatan Pejabat
                  </label>
                  <input
                    type="text"
                    required
                    value={dendaForm.jabatan}
                    onChange={(e) => setDendaForm({ ...dendaForm, jabatan: e.target.value })}
                    style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${COLORS.gray300}`, fontSize: 12, boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
                <Btn type="button" variant="ghost" size="sm" onClick={() => setDendaModal(null)}>
                  Batal
                </Btn>
                <Btn type="submit" variant="primary" size="sm">
                  <Send size={13} /> Terbitkan Surat Tagihan Denda
                </Btn>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2C: UPDATE MONITORING SURAT & SETORAN DENDA KETERLAMBATAN
         ===================================================================== */}
      {updateDendaModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(3px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20
          }}
          onClick={() => setUpdateDendaModal(null)}
        >
          <div
            style={{
              background: COLORS.white,
              borderRadius: 14,
              maxWidth: 480,
              width: "100%",
              overflow: "hidden",
              boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "16px 20px",
                background: "#0F172A",
                color: COLORS.white,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <div style={{ fontSize: 15, fontWeight: 800 }}>Update Monitoring Surat &amp; Setoran Denda</div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  {updateDendaModal.bill.namaMitra} • {updateDendaModal.dendaRecord?.noSuratDenda || "Belum Bernomor"}
                </div>
              </div>
              <button
                onClick={() => setUpdateDendaModal(null)}
                style={{ border: "none", background: "rgba(255,255,255,0.15)", color: "#FFF", borderRadius: 6, width: 28, height: 28, cursor: "pointer" }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveDendaDates} style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                    Nomor Surat Denda
                  </label>
                  <input
                    type="text"
                    placeholder={`Contoh: S-1202/KU05.05/N/VI/${selectedYear}`}
                    value={dendaDateForm.noSuratDenda || ""}
                    onChange={(e) => setDendaDateForm({ ...dendaDateForm, noSuratDenda: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12, fontFamily: "monospace", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                    Tanggal Surat Denda
                  </label>
                  <input
                    type="date"
                    value={dendaDateForm.tglSuratDenda || ""}
                    onChange={(e) => setDendaDateForm({ ...dendaDateForm, tglSuratDenda: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12, boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                  Tanggal Penerimaan Surat Denda oleh Mitra
                </label>
                <input
                  type="date"
                  value={dendaDateForm.tglDiterimaBerkas}
                  onChange={(e) => setDendaDateForm({ ...dendaDateForm, tglDiterimaBerkas: e.target.value })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12.5, boxSizing: "border-box" }}
                />
                {dendaDateForm.tglDiterimaBerkas && (
                  <div style={{ fontSize: 11.5, color: "#D97706", fontWeight: 600, marginTop: 4 }}>
                    Jatuh Tempo Denda (14 Hari Kerja): <b>{formatTglShort(addWorkDaysISO(dendaDateForm.tglDiterimaBerkas, 14))}</b>
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray700, marginBottom: 4 }}>
                  Tanggal Setoran Denda Diterima ASABRI
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="date"
                    value={dendaDateForm.tglSetoranDenda}
                    onChange={(e) => setDendaDateForm({ ...dendaDateForm, tglSetoranDenda: e.target.value })}
                    style={{ flex: 1, padding: "8px 10px", borderRadius: 7, border: `1px solid ${COLORS.gray300}`, fontSize: 12.5 }}
                  />
                  {dendaDateForm.tglSetoranDenda && (
                    <Btn type="button" size="sm" variant="ghost" onClick={() => setDendaDateForm({ ...dendaDateForm, tglSetoranDenda: "" })}>
                      Kosongkan
                    </Btn>
                  )}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
                <Btn type="button" variant="ghost" size="sm" onClick={() => setUpdateDendaModal(null)}>
                  Batal
                </Btn>
                <Btn type="submit" variant="primary" size="sm">
                  <CheckCircle2 size={13} /> Simpan Perubahan
                </Btn>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: DAFTAR NOMINATIF PENYALURAN PENSIUN PER BULAN
         ===================================================================== */}
      {nominatifModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(3px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20
          }}
          onClick={() => setNominatifModal(null)}
        >
          <div
            style={{
              background: COLORS.white,
              borderRadius: 14,
              maxWidth: 1020,
              width: "100%",
              maxHeight: "88vh",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              boxShadow: "0 20px 25px -5px rgba(0,0,0,0.22)"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                padding: "16px 20px",
                background: "#1E3A8A",
                color: COLORS.white,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <div style={{ fontSize: 15.5, fontWeight: 800 }}>
                  Daftar Nominatif Penyaluran Pembayaran Pensiun — {nominatifModal.nama} 2026
                </div>
                <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>
                  Total Terautentikasi: {fmtNum(nominatifModal.jumlahTotal)} Peserta (Induk: {fmtNum(nominatifModal.dapemInduk)} • Susulan: {fmtNum(nominatifModal.dapemSusulan)} • PP: {fmtNum(nominatifModal.pp)})
                </div>
              </div>
              <button
                onClick={() => setNominatifModal(null)}
                style={{ border: "none", background: "rgba(255,255,255,0.15)", color: "#FFF", borderRadius: 6, width: 28, height: 28, cursor: "pointer" }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Filter Toolbar */}
            <div
              style={{
                padding: "10px 18px",
                background: "#F8FAFC",
                borderBottom: `1px solid ${COLORS.gray200}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <select
                  value={nomFilterJenis}
                  onChange={(e) => setNomFilterJenis(e.target.value)}
                  style={{ padding: "6px 10px", borderRadius: 6, border: `1px solid ${COLORS.gray300}`, background: COLORS.white, fontSize: 12, fontWeight: 600 }}
                >
                  <option value="Semua">Jenis: Semua</option>
                  <option value="Dapem Induk">Dapem Induk</option>
                  <option value="Dapem Susulan">Dapem Susulan</option>
                  <option value="Pensiun Pertama (PP)">Pensiun Pertama (PP)</option>
                </select>

                <select
                  value={nomFilterMitra}
                  onChange={(e) => setNomFilterMitra(e.target.value)}
                  style={{ padding: "6px 10px", borderRadius: 6, border: `1px solid ${COLORS.gray300}`, background: COLORS.white, fontSize: 12, fontWeight: 600 }}
                >
                  <option value="Semua">Mitra: Semua</option>
                  {nominatifModal.mitraList.map((m) => (
                    <option key={m.nama} value={m.nama}>{m.nama}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ position: "relative", minWidth: 200 }}>
                  <Search size={13} color={COLORS.gray400} style={{ position: "absolute", left: 10, top: 9 }} />
                  <input
                    type="text"
                    placeholder="Cari nama, NRP, No. KPA..."
                    value={nomSearch}
                    onChange={(e) => setNomSearch(e.target.value)}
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
                <Btn
                  size="sm"
                  variant="outline"
                  onClick={() => alert(`Mengekspor Daftar Nominatif Penyaluran Pensiun ${nominatifModal.nama} 2026 ke Excel...`)}
                >
                  <FileSpreadsheet size={13} /> Ekspor (.xlsx)
                </Btn>
              </div>
            </div>

            {/* Table Nominatif */}
            <div style={{ overflow: "auto", flex: 1 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, whiteSpace: "nowrap" }}>
                <thead style={{ position: "sticky", top: 0, background: "#F8FAFC", zIndex: 2 }}>
                  <tr style={{ color: COLORS.gray500, fontSize: 11 }}>
                    <th style={{ padding: "10px 12px", textAlign: "center", borderBottom: `1px solid ${COLORS.gray200}` }}>No</th>
                    <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>NRP / NIP</th>
                    <th style={{ padding: "10px 14px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Nama Penerima Pensiun</th>
                    <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>No. KPA</th>
                    <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Mitra Bayar</th>
                    <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Jenis Penyaluran</th>
                    <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.gray200}` }}>Autentikasi Digital</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Nominal Manfaat</th>
                    <th style={{ padding: "10px 14px", textAlign: "right", borderBottom: `1px solid ${COLORS.gray200}` }}>Imbal Jasa</th>
                  </tr>
                </thead>
                <tbody>
                  {nominatifSampleRows.map((row) => (
                    <tr key={row.nrp} style={{ borderBottom: `1px solid ${COLORS.gray100}` }}>
                      <td style={{ padding: "9px 12px", textAlign: "center", color: COLORS.gray500 }}>{row.no}</td>
                      <td style={{ padding: "9px 12px", fontFamily: "monospace", fontWeight: 600 }}>{row.nrp}</td>
                      <td style={{ padding: "9px 14px", fontWeight: 700, color: COLORS.gray900 }}>{row.nama}</td>
                      <td style={{ padding: "9px 12px", fontFamily: "monospace", fontSize: 11.5, color: COLORS.gray600 }}>{row.kpa}</td>
                      <td style={{ padding: "9px 12px", fontWeight: 600, color: "#1D4ED8" }}>{row.mitra}</td>
                      <td style={{ padding: "9px 12px" }}>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 600,
                            padding: "2px 7px",
                            borderRadius: 5,
                            background:
                              row.jenis === "Dapem Induk"
                                ? "#EFF6FF"
                                : row.jenis === "Dapem Susulan"
                                ? "#FEF3C7"
                                : "#ECFDF5",
                            color:
                              row.jenis === "Dapem Induk"
                                ? "#1D4ED8"
                                : row.jenis === "Dapem Susulan"
                                ? "#B45309"
                                : "#047857"
                          }}
                        >
                          {row.jenis}
                        </span>
                      </td>
                      <td style={{ padding: "9px 12px", fontSize: 11 }}>
                        <div style={{ color: "#047857", fontWeight: 600 }}>{row.authVia}</div>
                        <div style={{ color: COLORS.gray400, fontSize: 10.5 }}>{row.waktuAuth}</div>
                      </td>
                      <td style={{ padding: "9px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmt(row.nominal)}</td>
                      <td style={{ padding: "9px 14px", textAlign: "right", fontFamily: "monospace", fontWeight: 700, color: COLORS.gray800 }}>
                        {fmt(row.kompensasi)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div
              style={{
                padding: "10px 18px",
                background: "#F8FAFC",
                borderTop: `1px solid ${COLORS.gray200}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: 11.5,
                color: COLORS.gray500
              }}
            >
              <span>
                Menampilkan {nominatifSampleRows.length} sampel baris nominatif dari total <b>{fmtNum(nominatifModal.jumlahTotal)}</b> penerima terautentikasi bulan {nominatifModal.nama} 2026.
              </span>
              <Btn size="sm" variant="ghost" onClick={() => setNominatifModal(null)}>
                Tutup
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

