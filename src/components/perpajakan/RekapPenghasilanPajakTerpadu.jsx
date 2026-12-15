import { useState, useMemo } from "react";
import {
  Calculator,
  Calendar,
  Download,
  Search,
  Eye,
  X,
  Users,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Receipt,
  TrendingUp,
  Info,
  ChevronRight,
} from "lucide-react";
import { COLORS } from "../../constants/colors";
import { StatCard, Btn, Select, Badge, NoData } from "../common";

const BULAN_OPTIONS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const TAHUN_OPTIONS = ["2026", "2025", "2024"];

const fmt = (n) =>
  n < 0
    ? `-Rp ${Math.abs(Math.round(n)).toLocaleString("id-ID")}`
    : `Rp ${Math.round(n || 0).toLocaleString("id-ID")}`;

const getKodeJiwa4Digit = (p) => {
  if (p.kodeJiwa4Digit) return p.kodeJiwa4Digit;
  const status = p.kodeJiwa || "TK/0";
  const isWarakawuri = /janda|duda|warakawuri|ny\./i.test(`${p.nama} ${p.dapem} ${p.jabatan}`);
  const isAnakYatim = /anak/i.test(p.alasanBerhenti || "");
  if (isAnakYatim) return "0001";
  if (status === "TK/0" && isWarakawuri) return "0100";
  const [kawin, anakStr] = status.split("/");
  const anak = Number(anakStr || 0);
  const d1 = "1";
  const d2 = kawin === "K" ? "1" : "0";
  const d34 = String(anak).padStart(2, "0");
  return `${d1}${d2}${d34}`;
};

export const RekapPenghasilanPajakTerpadu = ({
  pesertaList,
  calcPPhPasal17,
  onOpenPreview,
  onGoToValidasiNIK,
}) => {
  const [tahun, setTahun] = useState("2026");
  const [masaBulan, setMasaBulan] = useState("Juli");
  const [statusFilter, setStatusFilter] = useState("Semua"); // Semua | Aktif | Berhenti | TunjukSilang
  const [satkerFilter, setSatkerFilter] = useState("Semua");
  const [makFilter, setMakFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerPeserta, setDrawerPeserta] = useState(null);

  const monthIdx = BULAN_OPTIONS.indexOf(masaBulan) + 1; // 1..12
  const isDesember = monthIdx === 12;

  const satkerOptions = useMemo(
    () => ["Semua", ...Array.from(new Set(pesertaList.map((p) => p.satker).filter(Boolean)))],
    [pesertaList]
  );

  const makOptions = useMemo(
    () => ["Semua", ...Array.from(new Set(pesertaList.map((p) => p.mak).filter(Boolean)))],
    [pesertaList]
  );

  // Hitung baris adaptif untuk Masa Pajak terpilih (1..12)
  const computedRows = useMemo(() => {
    return pesertaList.map((p) => {
      const tunjanganLainTotal =
        (p.tunjanganBeras || 0) + (p.tunjanganLain || 0);
      const isPascaBerhenti = Boolean(p.isBerhenti && monthIdx > p.bulanBerhentiIdx);
      const isDapemTerakhir = Boolean(p.isBerhenti && monthIdx === p.bulanBerhentiIdx);
      const isTunjukSilangBebas = Boolean(p.isBebasPajakTunjukSilang);

      // Bulan efektif penerima penghasilan s.d. masa terpilih
      const bulanAktifSdMasa = p.isBerhenti
        ? Math.min(monthIdx, p.bulanBerhentiIdx)
        : monthIdx;

      const brutoBulanIni = isPascaBerhenti ? 0 : p.brutoBulanan;
      const brutoKumulatif = p.brutoBulanan * bulanAktifSdMasa;

      // Hitung histori TER bulan-bulan sebelumnya (1 s.d. bulanAktifSdMasa - 1)
      const pphTERPerBulan = isTunjukSilangBebas ? 0 : p.brutoBulanan * p.tarifTER;
      const pphTERSebelumnya =
        bulanAktifSdMasa > 1 ? (bulanAktifSdMasa - 1) * pphTERPerBulan : 0;

      // Kalkulasi Pasal 17 (dipakai saat Desember atau Dapem Terakhir / Berhenti)
      const biayaPensiunKumulatif = Math.min(
        brutoKumulatif * 0.05,
        200000 * bulanAktifSdMasa
      );
      const nettoKumulatif = brutoKumulatif - biayaPensiunKumulatif;
      const pkpKumulatif = Math.max(0, nettoKumulatif - p.ptkp);
      const pphTerutangP17 = isTunjukSilangBebas ? 0 : calcPPhPasal17(pkpKumulatif);
      const pphPenyesuaianP17 = pphTerutangP17 - pphTERSebelumnya;

      let skemaPajak = "TER";
      let pphBulanIni = pphTERPerBulan;
      let pphKumulatifSdBulanIni = pphTERSebelumnya + pphBulanIni;
      let statusRekonsiliasi = "Normal";

      if (isTunjukSilangBebas) {
        skemaPajak = "Tunjuk Silang (Nihil)";
        pphBulanIni = 0;
        pphKumulatifSdBulanIni = 0;
        statusRekonsiliasi = "Bebas Pajak";
      } else if (isPascaBerhenti) {
        skemaPajak = "Non-Aktif (Tutup Hak)";
        pphBulanIni = 0;
        pphKumulatifSdBulanIni = pphTerutangP17;
        statusRekonsiliasi = "Sudah Final";
      } else if (isDapemTerakhir || isDesember) {
        skemaPajak = isDapemTerakhir ? "Pasal 17 (Berhenti)" : "Pasal 17 (Desember)";
        pphBulanIni = pphPenyesuaianP17;
        pphKumulatifSdBulanIni = pphTerutangP17;
        if (pphPenyesuaianP17 > 0) statusRekonsiliasi = "Kurang Potong";
        else if (pphPenyesuaianP17 < 0) statusRekonsiliasi = "Lebih Potong";
        else statusRekonsiliasi = "Nihil";
      }

      return {
        ...p,
        kodeJiwa4Digit: getKodeJiwa4Digit(p),
        statusPTKP: p.kodeJiwa,
        tunjanganLainTotal,
        bulanAktifSdMasa,
        isPascaBerhenti,
        isDapemTerakhir,
        isTunjukSilangBebas,
        brutoBulanIni,
        brutoKumulatif,
        biayaPensiunKumulatif,
        nettoKumulatif,
        pkpKumulatif,
        pphTERPerBulan,
        pphTERSebelumnya,
        pphTerutangP17,
        pphPenyesuaianP17,
        skemaPajak,
        pphBulanIni,
        pphKumulatifSdBulanIni,
        statusRekonsiliasi,
      };
    });
  }, [pesertaList, monthIdx, isDesember, calcPPhPasal17]);

  // Filter satker, MAK, search
  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return computedRows.filter((r) => {
      if (satkerFilter !== "Semua" && r.satker !== satkerFilter) return false;
      if (makFilter !== "Semua" && r.mak !== makFilter) return false;
      if (q) {
        const hay = `${r.nama} ${r.nrp} ${r.nopens} ${r.nik}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [computedRows, satkerFilter, makFilter, searchQuery]);

  // Hitung badge jumlah untuk sub-tab status
  const countAktif = baseFiltered.filter(
    (r) => !r.isPascaBerhenti && !r.isDapemTerakhir && !r.isTunjukSilangBebas
  ).length;
  const countBerhentiBulanIni = baseFiltered.filter((r) => r.isDapemTerakhir).length;
  const countPascaBerhenti = baseFiltered.filter((r) => r.isPascaBerhenti).length;
  const countTunjukSilang = baseFiltered.filter((r) => r.isTunjukSilangBebas).length;

  const displayedRows = useMemo(() => {
    if (statusFilter === "Aktif") {
      return baseFiltered.filter(
        (r) => !r.isPascaBerhenti && !r.isDapemTerakhir && !r.isTunjukSilangBebas
      );
    }
    if (statusFilter === "Berhenti") {
      return baseFiltered.filter((r) => r.isDapemTerakhir);
    }
    if (statusFilter === "TunjukSilang") {
      return baseFiltered.filter((r) => r.isTunjukSilangBebas);
    }
    if (statusFilter === "PascaBerhenti") {
      return baseFiltered.filter((r) => r.isPascaBerhenti);
    }
    // Di mode Semua, tampilkan peserta aktif + berhenti bulan ini + tunjuk silang (yang pasca berhenti taruh di paling bawah atau sembunyikan jika sudah tutup hak sebelumnya)
    return baseFiltered;
  }, [baseFiltered, statusFilter]);

  // Apakah saat ini user sedang memfokuskan view Pasal 17 (baik karena Desember maupun sub-tab Berhenti)
  const isPasal17View = isDesember || statusFilter === "Berhenti";

  // KPI Aggregates
  const activeRowsInMonth = displayedRows.filter((r) => !r.isPascaBerhenti);
  const totalBrutoBulan = activeRowsInMonth.reduce((a, b) => a + b.brutoBulanIni, 0);
  const totalBrutoKumulatif = displayedRows.reduce((a, b) => a + b.brutoKumulatif, 0);
  const totalPPhBulan = activeRowsInMonth.reduce((a, b) => a + b.pphBulanIni, 0);
  const totalPPhKumulatif = displayedRows.reduce((a, b) => a + b.pphKumulatifSdBulanIni, 0);

  // Timeline 12 bulan untuk Drawer per peserta
  const drawerTimeline = useMemo(() => {
    if (!drawerPeserta) return [];
    const rows = [];
    let kumBruto = 0;
    let kumPPh = 0;

    for (let m = 1; m <= 12; m++) {
      const namaBulan = BULAN_OPTIONS[m - 1];
      const pasca = Boolean(drawerPeserta.isBerhenti && m > drawerPeserta.bulanBerhentiIdx);
      const terakhir = Boolean(drawerPeserta.isBerhenti && m === drawerPeserta.bulanBerhentiIdx);
      const isFinalMonth = terakhir || (!drawerPeserta.isBerhenti && m === 12);

      if (pasca) {
        rows.push({
          m,
          namaBulan,
          pasca: true,
          terakhir: false,
          isFinalMonth: false,
          bruto: 0,
          kumBruto,
          skema: "Non-Aktif (Tutup Hak)",
          tarifStr: "—",
          pphBulan: 0,
          kumPPh,
        });
        continue;
      }

      const bruto = drawerPeserta.brutoBulanan;
      kumBruto += bruto;

      if (drawerPeserta.isBebasPajakTunjukSilang) {
        rows.push({
          m,
          namaBulan,
          pasca: false,
          terakhir,
          isFinalMonth,
          bruto,
          kumBruto,
          skema: "Tunjuk Silang (Nihil)",
          tarifStr: "0%",
          pphBulan: 0,
          kumPPh: 0,
        });
        continue;
      }

      if (isFinalMonth) {
        const biayaPensiun = Math.min(kumBruto * 0.05, 200000 * m);
        const netto = kumBruto - biayaPensiun;
        const pkp = Math.max(0, netto - drawerPeserta.ptkp);
        const pphTerutang = calcPPhPasal17(pkp);
        const pphBulan = pphTerutang - kumPPh;
        kumPPh = pphTerutang;
        rows.push({
          m,
          namaBulan,
          pasca: false,
          terakhir,
          isFinalMonth: true,
          bruto,
          kumBruto,
          biayaPensiun,
          netto,
          pkp,
          pphTerutang,
          pphTERSebelumnya: kumPPh - pphBulan,
          skema: terakhir ? "Pasal 17 (Berhenti)" : "Pasal 17 (Desember)",
          tarifStr: "Progresif Psl 17",
          pphBulan,
          kumPPh,
        });
      } else {
        const pphBulan = bruto * drawerPeserta.tarifTER;
        kumPPh += pphBulan;
        rows.push({
          m,
          namaBulan,
          pasca: false,
          terakhir: false,
          isFinalMonth: false,
          bruto,
          kumBruto,
          skema: `TER (${drawerPeserta.kategoriTER})`,
          tarifStr: `${(drawerPeserta.tarifTER * 100).toFixed(2)}%`,
          pphBulan,
          kumPPh,
        });
      }
    }
    return rows;
  }, [drawerPeserta, calcPPhPasal17]);

  // Handler Ekspor Sesuai Filter & Tampilan Tabel Aktif
  const handleExportFiltered = () => {
    if (!onOpenPreview) return;

    const filterSummary = [
      `Masa: ${masaBulan} ${tahun}`,
      satkerFilter !== "Semua" ? `Satker: ${satkerFilter}` : null,
      makFilter !== "Semua" ? `MAK: ${makFilter}` : null,
      statusFilter !== "Semua" ? `Status: ${statusFilter}` : null,
      searchQuery.trim() ? `Pencarian: "${searchQuery.trim()}"` : null,
    ]
      .filter(Boolean)
      .join(" • ");

    if (isPasal17View) {
      onOpenPreview({
        title: `Rekap Penghasilan & PPh Pasal 17 — ${masaBulan} ${tahun}`,
        subtitle: filterSummary,
        type: "table",
        fileName: `Rekap_Pasal17_${masaBulan}_${tahun}_${statusFilter}.xlsx`,
        content: {
          columns: [
            "No",
            "NIK",
            "NRP / Nopens",
            "Nama Peserta",
            "MAK",
            "Kode Jiwa",
            "PTKP",
            "Bln Aktif",
            "Bruto Kumulatif",
            "Biaya Pensiun",
            "PKP",
            "PPh Terutang (Psl 17)",
            "Sudah Dipotong (TER)",
            isDesember ? "PPh Desember" : "PPh Bulan Terakhir",
            "Status",
          ],
          alignments: [
            "center",
            "center",
            "center",
            "left",
            "center",
            "center",
            "right",
            "center",
            "right",
            "right",
            "right",
            "right",
            "right",
            "right",
            "center",
          ],
          rows: displayedRows.map((r, i) => [
            i + 1,
            r.nik,
            `${r.nrp} / ${r.nopens}`,
            r.nama,
            r.mak,
            r.kodeJiwa4Digit,
            r.statusPTKP,
            `${r.bulanAktifSdMasa} Bln`,
            fmt(r.brutoKumulatif),
            fmt(r.biayaPensiunKumulatif),
            fmt(r.pkpKumulatif),
            fmt(r.pphTerutangP17),
            fmt(r.pphTERSebelumnya),
            r.isPascaBerhenti ? "—" : fmt(r.pphPenyesuaianP17),
            r.statusRekonsiliasi,
          ]),
          totalRows: displayedRows.length,
        },
      });
    } else {
      onOpenPreview({
        title: `Rekap Penghasilan & PPh 21 — ${masaBulan} ${tahun}`,
        subtitle: filterSummary,
        type: "table",
        fileName: `Rekap_Penghasilan_PPh21_${masaBulan}_${tahun}_${statusFilter}.xlsx`,
        content: {
          columns: [
            "No",
            "NIK",
            "NRP / Nopens",
            "Nama Peserta",
            "MAK",
            "Kode Jiwa",
            "PTKP",
            `Bruto ${masaBulan}`,
            `Kumulatif s.d. ${masaBulan}`,
            "Skema Pajak",
            "Tarif",
            `PPh Dipotong (${masaBulan})`,
            "PPh Kumulatif",
          ],
          alignments: [
            "center",
            "center",
            "center",
            "left",
            "center",
            "center",
            "right",
            "right",
            "right",
            "left",
            "center",
            "right",
            "right",
          ],
          rows: displayedRows.map((r, i) => [
            i + 1,
            r.nik,
            `${r.nrp} / ${r.nopens}`,
            r.nama,
            r.mak,
            r.kodeJiwa4Digit,
            r.statusPTKP,
            r.isPascaBerhenti ? "Rp 0" : fmt(r.brutoBulanIni),
            fmt(r.brutoKumulatif),
            r.skemaPajak,
            r.isDapemTerakhir
              ? "Pasal 17"
              : r.isTunjukSilangBebas
              ? "0%"
              : r.isPascaBerhenti
              ? "—"
              : `${(r.tarifTER * 100).toFixed(2)}%`,
            fmt(r.pphBulanIni),
            fmt(r.pphKumulatifSdBulanIni),
          ]),
          totalRows: displayedRows.length,
        },
      });
    }
  };

  return (
    <div>
      {/* TOOLBAR FILTER & EKSPOR COMPACT (TANPA JUDUL GANDA) */}
      <div
        style={{
          background: "#FFFFFF",
          border: `1px solid ${COLORS.gray200}`,
          borderRadius: 10,
          padding: "12px 16px",
          marginBottom: 12,
        }}
      >
        {/* Baris 1: Mode Badge + Ekspor BRD */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
            paddingBottom: 10,
            borderBottom: `1px solid ${COLORS.gray100}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Badge color={isDesember ? "purple" : "blue"}>
              {isDesember
                ? "Mode Rekonsiliasi Pasal 17 (Desember)"
                : "Mode Bulanan TER + Pasal 17 Berhenti"}
            </Badge>
            <span style={{ fontSize: 12, color: COLORS.gray500 }}>
              {isDesember
                ? `Akumulasi Jan–Des ${tahun} & penyesuaian akhir tahun`
                : `Akumulasi bruto & pajak berjalan s.d. ${masaBulan} ${tahun}`}
            </span>
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Btn size="sm" onClick={handleExportFiltered}>
              <Download size={13} /> Ekspor (.xlsx)
            </Btn>
          </div>
        </div>

        {/* Baris 2: Filter Dropdowns & Search */}
        <div
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            alignItems: "flex-end",
            paddingTop: 10,
          }}
        >
          <div style={{ minWidth: 100 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.gray500, marginBottom: 4 }}>
              Tahun
            </div>
            <Select value={tahun} onChange={setTahun} options={TAHUN_OPTIONS} />
          </div>

          <div style={{ minWidth: 140 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.gray500, marginBottom: 4 }}>
              Masa Pajak
            </div>
            <Select
              value={masaBulan}
              onChange={(val) => {
                setMasaBulan(val);
                if (val === "Desember" && statusFilter === "Berhenti") {
                  setStatusFilter("Semua");
                }
              }}
              options={BULAN_OPTIONS}
            />
          </div>

          <div style={{ minWidth: 125 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.gray500, marginBottom: 4 }}>
              Matra / Satker
            </div>
            <Select value={satkerFilter} onChange={setSatkerFilter} options={satkerOptions} />
          </div>

          <div style={{ minWidth: 110 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.gray500, marginBottom: 4 }}>
              Kode MAK
            </div>
            <Select value={makFilter} onChange={setMakFilter} options={makOptions} />
          </div>

          <div style={{ flex: 1, minWidth: 210 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.gray500, marginBottom: 4 }}>
              Cari Peserta
            </div>
            <div style={{ position: "relative" }}>
              <Search
                size={14}
                style={{
                  position: "absolute",
                  left: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: COLORS.gray400,
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Nama, NRP, NOPENS, atau NIK..."
                style={{
                  width: "100%",
                  padding: "7px 10px 7px 32px",
                  borderRadius: 6,
                  border: `1px solid ${COLORS.gray300}`,
                  fontSize: 12.5,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* UNIFIED SUMMARY STRIP (4 METRIK TANPA TEKS TERPOTONG) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          background: "#FFFFFF",
          border: `1px solid ${COLORS.gray200}`,
          borderRadius: 10,
          marginBottom: 12,
          overflow: "hidden",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <div style={{ padding: "12px 16px", borderRight: `1px solid ${COLORS.gray100}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 600, color: COLORS.gray500 }}>
            <Users size={14} color={COLORS.blue} />
            <span>Penerima ({masaBulan})</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.gray900, marginTop: 4 }}>
            {activeRowsInMonth.length} Peserta
          </div>
          <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
            {countBerhentiBulanIni > 0
              ? `${countBerhentiBulanIni} berhenti bulan ini (Pasal 17)`
              : countPascaBerhenti > 0
              ? `${countPascaBerhenti} non-aktif sebelumnya`
              : "Semua aktif menerima Dapem"}
          </div>
        </div>

        <div style={{ padding: "12px 16px", borderRight: `1px solid ${COLORS.gray100}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 600, color: COLORS.gray500 }}>
            <TrendingUp size={14} color="#059669" />
            <span>Bruto ({masaBulan})</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.gray900, marginTop: 4 }}>
            {fmt(totalBrutoBulan)}
          </div>
          <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
            Kumulatif: {fmt(totalBrutoKumulatif)}
          </div>
        </div>

        <div style={{ padding: "12px 16px", borderRight: `1px solid ${COLORS.gray100}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 600, color: COLORS.gray500 }}>
            <Receipt size={14} color="#7C3AED" />
            <span>{isDesember ? "Penyesuaian PPh (Des)" : `PPh Dipotong (${masaBulan})`}</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.gray900, marginTop: 4 }}>
            {fmt(totalPPhBulan)}
          </div>
          <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
            {isDesember ? "Pasal 17 Setahun − TER Jan–Nov" : "TER Aktif + Pasal 17 Berhenti"}
          </div>
        </div>

        <div style={{ padding: "12px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 600, color: COLORS.gray500 }}>
            <Calculator size={14} color="#D97706" />
            <span>Kumulatif PPh (s.d. {masaBulan.slice(0, 3)})</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.gray900, marginTop: 4 }}>
            {fmt(totalPPhKumulatif)}
          </div>
          <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
            {isDesember ? "Total Terutang Setahun" : `Tahun Pajak ${tahun}`}
          </div>
        </div>
      </div>

      {/* SUB-TAB STATUS PESERTA (ADAPTIVE TOGGLE) */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 12,
        }}
      >
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {[
            { id: "Semua", label: "Semua Peserta", count: baseFiltered.length },
            { id: "Aktif", label: isDesember ? "Aktif Penuh (Des)" : "Aktif (TER)", count: countAktif },
            {
              id: "Berhenti",
              label: `Berhenti / Wafat di ${masaBulan} (Pasal 17)`,
              count: countBerhentiBulanIni,
              highlight: countBerhentiBulanIni > 0,
            },
            { id: "TunjukSilang", label: "Tunjuk Silang (Nihil)", count: countTunjukSilang },
            ...(countPascaBerhenti > 0
              ? [{ id: "PascaBerhenti", label: "Tutup Hak Sebelumnya", count: countPascaBerhenti }]
              : []),
          ].map((pill) => {
            const active = statusFilter === pill.id;
            return (
              <button
                key={pill.id}
                onClick={() => setStatusFilter(pill.id)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: active ? 700 : 500,
                  cursor: "pointer",
                  border: `1px solid ${
                    active ? COLORS.blue : pill.highlight ? "#DDD6FE" : COLORS.gray200
                  }`,
                  background: active
                    ? "#EFF6FF"
                    : pill.highlight
                    ? "#F5F3FF"
                    : "#FFFFFF",
                  color: active
                    ? COLORS.blue
                    : pill.highlight
                    ? "#6D28D9"
                    : COLORS.gray600,
                }}
              >
                <span>{pill.label}</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "1px 6px",
                    borderRadius: 10,
                    background: active ? COLORS.blue : COLORS.gray100,
                    color: active ? "#FFFFFF" : COLORS.gray600,
                  }}
                >
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ fontSize: 12, color: COLORS.gray500, display: "flex", alignItems: "center", gap: 6 }}>
          <Info size={14} color={COLORS.blue} />
          <span>Klik baris peserta untuk melihat <strong>Kartu Penghasilan & Pajak 12 Bulan</strong></span>
        </div>
      </div>

      {/* TABEL UTAMA ADAPTIF */}
      <div
        style={{
          background: "#FFFFFF",
          border: `1px solid ${COLORS.gray200}`,
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        {displayedRows.length === 0 ? (
          <div style={{ padding: 36 }}>
            <NoData message={`Tidak ada data peserta untuk filter ${masaBulan} (${statusFilter})`} />
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: 12.5,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <thead>
                {/* GROUP HEADER */}
                <tr style={{ background: "#F8FAFC", borderBottom: `1px solid ${COLORS.gray200}` }}>
                  <th
                    colSpan={4}
                    style={{
                      padding: "8px 12px",
                      textAlign: "left",
                      fontSize: 11,
                      fontWeight: 700,
                      color: COLORS.gray500,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    Identitas & PTKP
                  </th>
                  <th
                    colSpan={2}
                    style={{
                      padding: "8px 12px",
                      textAlign: "left",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#047857",
                      background: "#ECFDF5",
                      borderLeft: `1px solid ${COLORS.gray200}`,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {isPasal17View
                      ? `Rekap Penghasilan s.d. ${masaBulan}`
                      : `Penghasilan Dapem (${masaBulan})`}
                  </th>
                  <th
                    colSpan={isPasal17View ? 6 : 4}
                    style={{
                      padding: "8px 12px",
                      textAlign: "left",
                      fontSize: 11,
                      fontWeight: 700,
                      color: isPasal17View ? "#6D28D9" : COLORS.blue,
                      background: isPasal17View ? "#F5F3FF" : "#EFF6FF",
                      borderLeft: `1px solid ${COLORS.gray200}`,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {isPasal17View
                      ? "Rekonsiliasi PPh 21 Pasal 17"
                      : "Pengenaan Pajak (TER & Berhenti)"}
                  </th>
                  <th style={{ background: "#F8FAFC", borderLeft: `1px solid ${COLORS.gray200}` }} />
                </tr>

                {/* COLUMN HEADER */}
                <tr
                  style={{
                    background: "#F1F5F9",
                    borderBottom: `2px solid ${COLORS.gray200}`,
                    color: COLORS.gray700,
                    fontWeight: 700,
                    fontSize: 12,
                  }}
                >
                  <th style={{ padding: "10px 12px", textAlign: "left" }}>Peserta (NRP / NIK)</th>
                  <th style={{ padding: "10px 10px", textAlign: "center" }}>MAK</th>
                  <th style={{ padding: "10px 10px", textAlign: "center" }}>Kode Jiwa</th>
                  <th style={{ padding: "10px 10px", textAlign: "center" }}>PTKP</th>

                  {!isPasal17View ? (
                    <>
                      <th style={{ padding: "10px 12px", textAlign: "right", borderLeft: `1px solid ${COLORS.gray200}` }}>
                        Bruto {masaBulan}
                      </th>
                      <th style={{ padding: "10px 12px", textAlign: "right" }}>
                        Kumulatif Jan–{masaBulan.slice(0, 3)}
                      </th>

                      <th style={{ padding: "10px 12px", textAlign: "left", borderLeft: `1px solid ${COLORS.gray200}` }}>
                        Skema Pajak
                      </th>
                      <th style={{ padding: "10px 10px", textAlign: "center" }}>Tarif</th>
                      <th style={{ padding: "10px 12px", textAlign: "right" }}>
                        PPh Dipotong ({masaBulan.slice(0, 3)})
                      </th>
                      <th style={{ padding: "10px 12px", textAlign: "right" }}>
                        PPh Kumulatif
                      </th>
                    </>
                  ) : (
                    <>
                      <th style={{ padding: "10px 10px", textAlign: "center", borderLeft: `1px solid ${COLORS.gray200}` }}>
                        Bln Aktif
                      </th>
                      <th style={{ padding: "10px 12px", textAlign: "right" }}>
                        Bruto Kumulatif
                      </th>

                      <th style={{ padding: "10px 12px", textAlign: "right", borderLeft: `1px solid ${COLORS.gray200}` }}>
                        Biaya Pensiun
                      </th>
                      <th style={{ padding: "10px 12px", textAlign: "right" }}>PKP</th>
                      <th style={{ padding: "10px 12px", textAlign: "right" }}>
                        PPh Terutang (Psl 17)
                      </th>
                      <th style={{ padding: "10px 12px", textAlign: "right" }}>
                        Sudah Dipotong (TER)
                      </th>
                      <th style={{ padding: "10px 12px", textAlign: "right" }}>
                        PPh {isDesember ? "Desember" : "Bulan Terakhir"}
                      </th>
                      <th style={{ padding: "10px 10px", textAlign: "center" }}>Status</th>
                    </>
                  )}

                  <th style={{ padding: "10px 10px", textAlign: "center", borderLeft: `1px solid ${COLORS.gray200}` }}>
                    Kartu
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayedRows.map((r) => {
                  const rowBg = r.isPascaBerhenti
                    ? "#FAFAFA"
                    : r.isDapemTerakhir
                    ? "#FAF5FF"
                    : "#FFFFFF";
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setDrawerPeserta(r)}
                      style={{
                        background: rowBg,
                        borderBottom: `1px solid ${COLORS.gray100}`,
                        cursor: "pointer",
                        opacity: r.isPascaBerhenti ? 0.68 : 1,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#F8FAFC";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = rowBg;
                      }}
                    >
                      {/* IDENTITAS */}
                      <td style={{ padding: "10px 12px", minWidth: 210 }}>
                        <div style={{ fontWeight: 700, color: COLORS.gray900 }}>{r.nama}</div>
                        <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
                          NRP {r.nrp} • {r.satker}
                        </div>
                        <div style={{ fontSize: 11, marginTop: 2, display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ color: r.nikValid ? COLORS.gray500 : "#B45309", fontWeight: r.nikValid ? 400 : 600 }}>
                            NIK: {r.nik}
                          </span>
                          {!r.nikValid && onGoToValidasiNIK && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onGoToValidasiNIK();
                              }}
                              style={{
                                fontSize: 10,
                                padding: "1px 5px",
                                borderRadius: 4,
                                border: "1px solid #FDE68A",
                                background: "#FEF3C7",
                                color: "#92400E",
                                cursor: "pointer",
                                fontWeight: 600,
                              }}
                            >
                              Sementara
                            </button>
                          )}
                        </div>
                      </td>

                      <td style={{ padding: "10px 10px", textAlign: "center", fontFamily: "monospace", fontWeight: 700, color: COLORS.gray700 }}>
                        {r.mak}
                      </td>

                      <td style={{ padding: "10px 10px", textAlign: "center", fontFamily: "monospace", fontWeight: 700, color: COLORS.gray800 }}>
                        {r.kodeJiwa4Digit}
                      </td>

                      <td style={{ padding: "10px 10px", textAlign: "center", fontWeight: 700, color: COLORS.gray700 }}>
                        {r.statusPTKP}
                      </td>

                      {/* KOLOM ADAPTIF */}
                      {!isPasal17View ? (
                        <>
                          <td style={{ padding: "10px 12px", textAlign: "right", fontWeight: 600, color: COLORS.gray900, borderLeft: `1px solid ${COLORS.gray100}` }}>
                            {r.isPascaBerhenti ? "Rp 0" : fmt(r.brutoBulanIni)}
                          </td>

                          <td style={{ padding: "10px 12px", textAlign: "right", color: COLORS.gray700 }}>
                            {fmt(r.brutoKumulatif)}
                            <div style={{ fontSize: 10.5, color: COLORS.gray400 }}>
                              {r.bulanAktifSdMasa} bln efektif
                            </div>
                          </td>

                          <td style={{ padding: "10px 12px", borderLeft: `1px solid ${COLORS.gray100}` }}>
                            <Badge
                              color={
                                r.isDapemTerakhir
                                  ? "purple"
                                  : r.isTunjukSilangBebas
                                  ? "amber"
                                  : r.isPascaBerhenti
                                  ? "gray"
                                  : "blue"
                              }
                            >
                              {r.skemaPajak}
                            </Badge>
                            {r.isDapemTerakhir && (
                              <div style={{ fontSize: 10.5, color: "#6D28D9", marginTop: 3 }}>
                                {r.alasanBerhenti}
                              </div>
                            )}
                          </td>

                          <td style={{ padding: "10px 10px", textAlign: "center", fontWeight: 600 }}>
                            {r.isDapemTerakhir
                              ? "Pasal 17"
                              : r.isTunjukSilangBebas
                              ? "0%"
                              : r.isPascaBerhenti
                              ? "—"
                              : `${(r.tarifTER * 100).toFixed(2)}%`}
                          </td>

                          <td
                            style={{
                              padding: "10px 12px",
                              textAlign: "right",
                              fontWeight: 700,
                              color:
                                r.pphBulanIni < 0
                                  ? "#059669"
                                  : r.isDapemTerakhir
                                  ? "#6D28D9"
                                  : COLORS.gray900,
                            }}
                          >
                            {fmt(r.pphBulanIni)}
                            {r.isDapemTerakhir && (
                              <div style={{ fontSize: 10.5, fontWeight: 500, color: COLORS.gray500 }}>
                                {r.statusRekonsiliasi}
                              </div>
                            )}
                          </td>

                          <td style={{ padding: "10px 12px", textAlign: "right", color: COLORS.gray700 }}>
                            {fmt(r.pphKumulatifSdBulanIni)}
                          </td>
                        </>
                      ) : (
                        <>
                          <td
                            style={{
                              padding: "10px 10px",
                              textAlign: "center",
                              borderLeft: `1px solid ${COLORS.gray100}`,
                              fontWeight: 600,
                            }}
                          >
                            {r.bulanAktifSdMasa} Bln
                            {r.isBerhenti && (
                              <div style={{ fontSize: 10, color: "#6D28D9" }}>
                                s.d. {r.bulanBerhentiNama}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: "10px 12px", textAlign: "right", fontWeight: 600 }}>
                            {fmt(r.brutoKumulatif)}
                          </td>
                          <td
                            style={{
                              padding: "10px 12px",
                              textAlign: "right",
                              borderLeft: `1px solid ${COLORS.gray100}`,
                              color: COLORS.gray600,
                            }}
                          >
                            {fmt(r.biayaPensiunKumulatif)}
                          </td>
                          <td style={{ padding: "10px 12px", textAlign: "right", color: COLORS.gray800 }}>
                            {fmt(r.pkpKumulatif)}
                          </td>
                          <td style={{ padding: "10px 12px", textAlign: "right", fontWeight: 600, color: COLORS.gray900 }}>
                            {fmt(r.pphTerutangP17)}
                          </td>
                          <td style={{ padding: "10px 12px", textAlign: "right", color: COLORS.gray600 }}>
                            {fmt(r.pphTERSebelumnya)}
                          </td>
                          <td
                            style={{
                              padding: "10px 12px",
                              textAlign: "right",
                              fontWeight: 700,
                              color:
                                r.isPascaBerhenti
                                  ? COLORS.gray400
                                  : r.pphPenyesuaianP17 < 0
                                  ? "#059669"
                                  : r.pphPenyesuaianP17 > 0
                                  ? "#B91C1C"
                                  : COLORS.gray800,
                            }}
                          >
                            {r.isPascaBerhenti ? "—" : fmt(r.pphPenyesuaianP17)}
                          </td>
                          <td style={{ padding: "10px 10px", textAlign: "center" }}>
                            <Badge
                              color={
                                r.statusRekonsiliasi === "Lebih Potong"
                                  ? "green"
                                  : r.statusRekonsiliasi === "Kurang Potong"
                                  ? "red"
                                  : r.statusRekonsiliasi === "Sudah Final"
                                  ? "gray"
                                  : "blue"
                              }
                            >
                              {r.statusRekonsiliasi}
                            </Badge>
                          </td>
                        </>
                      )}

                      <td style={{ padding: "10px 10px", textAlign: "center", borderLeft: `1px solid ${COLORS.gray100}` }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDrawerPeserta(r);
                          }}
                          title="Lihat Kartu Penghasilan & Pajak 12 Bulan"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            padding: "5px 8px",
                            borderRadius: 6,
                            border: `1px solid ${COLORS.gray200}`,
                            background: "#FFFFFF",
                            color: COLORS.blue,
                            fontSize: 11.5,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          <Eye size={13} /> Detail
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SLIDE-OVER DRAWER: KARTU PENGHASILAN & PAJAK 12 BULAN */}
      {drawerPeserta && (
        <div
          onClick={() => setDrawerPeserta(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.45)",
            zIndex: 1000,
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(760px, 95vw)",
              height: "100%",
              background: "#FFFFFF",
              display: "flex",
              flexDirection: "column",
              boxShadow: "-8px 0 30px rgba(15, 23, 42, 0.16)",
            }}
          >
            {/* DRAWER HEADER */}
            <div
              style={{
                padding: "18px 24px",
                borderBottom: `1px solid ${COLORS.gray200}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                background: "#F8FAFC",
              }}
            >
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.blue, textTransform: "uppercase" }}>
                  Kartu Penghasilan & Pajak Tahunan — TA {tahun}
                </div>
                <h3 style={{ margin: "4px 0 2px", fontSize: 17, fontWeight: 700, color: COLORS.gray900 }}>
                  {drawerPeserta.nama}
                </h3>
                <div style={{ fontSize: 12, color: COLORS.gray500 }}>
                  NRP {drawerPeserta.nrp} • NOPENS {drawerPeserta.nopens} • NIK {drawerPeserta.nik} • PTKP {drawerPeserta.kodeJiwa} ({fmt(drawerPeserta.ptkp)})
                </div>
              </div>
              <button
                onClick={() => setDrawerPeserta(null)}
                style={{
                  border: `1px solid ${COLORS.gray200}`,
                  background: "#FFFFFF",
                  borderRadius: 6,
                  padding: 6,
                  cursor: "pointer",
                  color: COLORS.gray500,
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* DRAWER BODY */}
            <div style={{ flex: 1, overflowY: "auto", padding: "18px 24px" }}>
              {/* RINGKASAN KOMPONEN GAJI BULANAN */}
              <div
                style={{
                  background: "#F8FAFC",
                  border: `1px solid ${COLORS.gray200}`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  marginBottom: 16,
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                  gap: 10,
                  fontSize: 12,
                }}
              >
                <div>
                  <div style={{ color: COLORS.gray500 }}>GP Pensiun</div>
                  <div style={{ fontWeight: 700, color: COLORS.gray900 }}>{fmt(drawerPeserta.gpPensiun)}</div>
                </div>
                <div>
                  <div style={{ color: COLORS.gray500 }}>Tunj. Keluarga</div>
                  <div style={{ fontWeight: 700, color: COLORS.gray900 }}>{fmt(drawerPeserta.tunjanganKeluarga)}</div>
                </div>
                <div>
                  <div style={{ color: COLORS.gray500 }}>Tunj. Lainnya</div>
                  <div style={{ fontWeight: 700, color: COLORS.gray900 }}>
                    {fmt((drawerPeserta.tunjanganBeras || 0) + (drawerPeserta.tunjanganLain || 0))}
                  </div>
                </div>
                <div>
                  <div style={{ color: COLORS.gray500 }}>Bruto / Bulan</div>
                  <div style={{ fontWeight: 700, color: COLORS.blue }}>{fmt(drawerPeserta.brutoBulanan)}</div>
                </div>
              </div>

              {drawerPeserta.isBerhenti && (
                <div
                  style={{
                    background: "#F5F3FF",
                    border: "1px solid #DDD6FE",
                    borderRadius: 8,
                    padding: "10px 14px",
                    marginBottom: 14,
                    fontSize: 12,
                    color: "#5B21B6",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <AlertTriangle size={15} />
                  <span>
                    Peserta berhenti di bulan <strong>{drawerPeserta.bulanBerhentiNama}</strong> ({drawerPeserta.alasanBerhenti}). Bulan {drawerPeserta.bulanBerhentiNama} otomatis menggunakan rekonsiliasi <strong>PPh Pasal 17</strong>.
                  </span>
                </div>
              )}

              {/* TABEL TIMELINE JAN - DES */}
              <div style={{ border: `1px solid ${COLORS.gray200}`, borderRadius: 8, overflow: "hidden" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: 12,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <thead>
                    <tr style={{ background: "#F1F5F9", borderBottom: `1px solid ${COLORS.gray200}` }}>
                      <th style={{ padding: "8px 10px", textAlign: "left" }}>Masa Pajak</th>
                      <th style={{ padding: "8px 10px", textAlign: "right" }}>Bruto Bulan</th>
                      <th style={{ padding: "8px 10px", textAlign: "right" }}>Kumulatif Bruto</th>
                      <th style={{ padding: "8px 10px", textAlign: "left" }}>Skema & Tarif</th>
                      <th style={{ padding: "8px 10px", textAlign: "right" }}>PPh Dipotong</th>
                      <th style={{ padding: "8px 10px", textAlign: "right" }}>Kumulatif PPh</th>
                    </tr>
                  </thead>
                  <tbody>
                    {drawerTimeline.map((row) => {
                      const isCurrentSelected = row.m === monthIdx;
                      return (
                        <tr
                          key={row.m}
                          style={{
                            borderBottom: `1px solid ${COLORS.gray100}`,
                            background: row.isFinalMonth
                              ? "#FAF5FF"
                              : isCurrentSelected
                              ? "#EFF6FF"
                              : row.pasca
                              ? "#FAFAFA"
                              : "#FFFFFF",
                            opacity: row.pasca ? 0.55 : 1,
                          }}
                        >
                          <td style={{ padding: "8px 10px", fontWeight: isCurrentSelected || row.isFinalMonth ? 700 : 500 }}>
                            {row.namaBulan}
                            {isCurrentSelected && (
                              <span style={{ marginLeft: 6, fontSize: 10, color: COLORS.blue }}>(Dipilih)</span>
                            )}
                          </td>
                          <td style={{ padding: "8px 10px", textAlign: "right" }}>{fmt(row.bruto)}</td>
                          <td style={{ padding: "8px 10px", textAlign: "right", color: COLORS.gray600 }}>
                            {fmt(row.kumBruto)}
                          </td>
                          <td style={{ padding: "8px 10px" }}>
                            <span style={{ fontWeight: row.isFinalMonth ? 700 : 500, color: row.isFinalMonth ? "#6D28D9" : COLORS.gray700 }}>
                              {row.skema}
                            </span>
                            {row.tarifStr !== "—" && (
                              <span style={{ color: COLORS.gray400, marginLeft: 4 }}>({row.tarifStr})</span>
                            )}
                          </td>
                          <td
                            style={{
                              padding: "8px 10px",
                              textAlign: "right",
                              fontWeight: 700,
                              color: row.pphBulan < 0 ? "#059669" : row.isFinalMonth ? "#6D28D9" : COLORS.gray900,
                            }}
                          >
                            {fmt(row.pphBulan)}
                          </td>
                          <td style={{ padding: "8px 10px", textAlign: "right", color: COLORS.gray700 }}>
                            {fmt(row.kumPPh)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* PANEL KALKULASI REKONSILIASI PASAL 17 DI BULAN FINAL */}
              {(() => {
                const finalRow = drawerTimeline.find((x) => x.isFinalMonth && !drawerPeserta.isBebasPajakTunjukSilang);
                if (!finalRow) return null;
                return (
                  <div
                    style={{
                      marginTop: 16,
                      border: "1px solid #DDD6FE",
                      background: "#FAF5FF",
                      borderRadius: 8,
                      padding: "14px 16px",
                    }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: "#5B21B6", marginBottom: 10 }}>
                      Rincian Perhitungan Pasal 17 — Penutup ({finalRow.namaBulan})
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr auto",
                        rowGap: 6,
                        columnGap: 16,
                        fontSize: 12,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      <span style={{ color: COLORS.gray600 }}>Total Penghasilan Bruto ({finalRow.m} Bulan)</span>
                      <span style={{ fontWeight: 600, textAlign: "right" }}>{fmt(finalRow.kumBruto)}</span>

                      <span style={{ color: COLORS.gray600 }}>(-) Biaya Pensiun (5%, maks 200rb/bln)</span>
                      <span style={{ textAlign: "right" }}>({fmt(finalRow.biayaPensiun)})</span>

                      <span style={{ color: COLORS.gray600 }}>(-) PTKP ({drawerPeserta.kodeJiwa})</span>
                      <span style={{ textAlign: "right" }}>({fmt(drawerPeserta.ptkp)})</span>

                      <span style={{ fontWeight: 600, color: COLORS.gray800 }}>Penghasilan Kena Pajak (PKP)</span>
                      <span style={{ fontWeight: 700, textAlign: "right" }}>{fmt(finalRow.pkp)}</span>

                      <span style={{ color: COLORS.gray600 }}>PPh Terutang Pasal 17 (Tarif Progresif)</span>
                      <span style={{ fontWeight: 700, textAlign: "right" }}>{fmt(finalRow.pphTerutang)}</span>

                      <span style={{ color: COLORS.gray600 }}>(-) PPh TER Sudah Dipotong Sebelumnya</span>
                      <span style={{ textAlign: "right" }}>({fmt(finalRow.pphTERSebelumnya)})</span>

                      <span style={{ fontWeight: 700, color: "#5B21B6", borderTop: "1px dashed #C4B5FD", paddingTop: 6 }}>
                        PPh Harus Dipotong / Dikembalikan ({finalRow.namaBulan})
                      </span>
                      <span
                        style={{
                          fontWeight: 800,
                          textAlign: "right",
                          borderTop: "1px dashed #C4B5FD",
                          paddingTop: 6,
                          color: finalRow.pphBulan < 0 ? "#059669" : "#5B21B6",
                        }}
                      >
                        {fmt(finalRow.pphBulan)}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

