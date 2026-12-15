import { useState, useMemo } from "react";
import {
  FileSpreadsheet,
  Search,
  Download,
  Eye,
  X,
  Users,
  TrendingUp,
  Calculator,
  ShieldCheck,
  AlertTriangle,
  Info,
} from "lucide-react";
import { COLORS } from "../../constants/colors";
import { Btn, Select, Badge, NoData } from "../common";

const TAHUN_OPTIONS = ["2026", "2025", "2024"];

const fmt = (n) =>
  n < 0
    ? `-Rp ${Math.abs(Math.round(n)).toLocaleString("id-ID")}`
    : `Rp ${Math.round(n || 0).toLocaleString("id-ID")}`;

export const RekapSPTTahunan = ({
  dataTahunan,
  onOpenPreview,
  onGoToValidasiNIK,
}) => {
  const [tahun, setTahun] = useState("2026");
  const [satkerFilter, setSatkerFilter] = useState("Semua");
  const [nikStatusFilter, setNikStatusFilter] = useState("Semua"); // Semua | Valid | Sementara
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerItem, setDrawerItem] = useState(null);

  const satkerOptions = useMemo(
    () => ["Semua", ...Array.from(new Set(dataTahunan.map((d) => d.satker).filter(Boolean)))],
    [dataTahunan]
  );

  // Mapping setiap peserta ke struktur Tabel 23 (1721-A2)
  const mappedRows = useMemo(() => {
    return dataTahunan.map((d, idx) => {
      const blnAkhir = d.isBerhenti ? d.bulanBerhentiIdx : 12;
      const masaAwal = `${tahun}01`;
      const masaAkhir = `${tahun}${String(blnAkhir).padStart(2, "0")}`;
      const noBuktiPotong = `1.2-${String(blnAkhir).padStart(2, "0")}.${tahun.slice(-2)}-${String(
        170001 + d.id * 137
      ).padStart(7, "0")}`;

      // Breakdown komponen tahunan (Jumlah 1 s.d. Jumlah 11)
      const jumlah1 = (d.gpPensiun || 0) * blnAkhir;
      const jumlah2 = Math.round((d.tunjanganKeluarga || 0) * 0.7 * blnAkhir); // Tunj. Istri
      const jumlah3 = Math.round((d.tunjanganKeluarga || 0) * 0.3 * blnAkhir); // Tunj. Anak
      const jumlah4 = jumlah1 + jumlah2 + jumlah3;
      const jumlah5 = 0; // Tunj. Perbaikan Penghasilan
      const jumlah6 = 0; // Tunj. Struktural/Fungsional
      const jumlah7 = (d.tunjanganBeras || 0) * blnAkhir; // Tunj. Beras
      const jumlah8 = 0; // Tunj. Khusus
      const jumlah9 = (d.tunjanganLain || 0) * blnAkhir; // Tunj. Lain-lain
      const jumlah10 = 0;
      const jumlah11 = d.brutoSetahun; // Total Penghasilan Bruto

      const jumlah12 = d.biayaPensiunSetahun; // Biaya Pensiun
      const jumlah13 = 0; // Iuran Pensiun/THT (pensiunan = 0)
      const jumlah14 = jumlah12 + jumlah13;
      const jumlah15 = d.nettoSetahun; // Penghasilan Neto
      const jumlah16 = 0; // Neto Masa Sebelumnya
      const jumlah17 = jumlah15 + jumlah16; // Neto Setahun
      const jumlah18 = d.ptkp; // PTKP
      const jumlah19 = d.pkp; // PKP
      const jumlah20 = d.pphTerutangSetahunP17; // PPh 21 Terutang
      const jumlah21 = d.pphDipotongJanNov; // Kredit TER Jan-Nov / Sebelum Berhenti
      const jumlah22 = d.pphPenyesuaianAkhir; // PPh Masa Terakhir (Des / Berhenti)
      const jumlah23 = jumlah21 + jumlah22; // Total PPh 21 Dipotong/Dilunasi

      const tanggunganMatch = d.kodeJiwa?.match(/\/(\d+)/);
      const jumlahTanggungan = tanggunganMatch ? Number(tanggunganMatch[1]) : 0;
      const isNikSementara = Boolean(d.isNikSementara || !d.nikValid);

      return {
        ...d,
        noUrut: idx + 1,
        masaPajak: blnAkhir,
        tahunPajak: tahun,
        pembetulan: 0,
        noBuktiPotong,
        masaAwal,
        masaAkhir,
        kodePajak: "21-100-02",
        jumlahTanggungan,
        isNikSementara,
        jumlah1,
        jumlah2,
        jumlah3,
        jumlah4,
        jumlah5,
        jumlah6,
        jumlah7,
        jumlah8,
        jumlah9,
        jumlah10,
        jumlah11,
        jumlah12,
        jumlah13,
        jumlah14,
        jumlah15,
        jumlah16,
        jumlah17,
        jumlah18,
        jumlah19,
        jumlah20,
        jumlah21,
        jumlah22,
        jumlah23,
      };
    });
  }, [dataTahunan, tahun]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mappedRows.filter((r) => {
      if (satkerFilter !== "Semua" && r.satker !== satkerFilter) return false;
      if (nikStatusFilter === "Valid" && r.isNikSementara) return false;
      if (nikStatusFilter === "Sementara" && !r.isNikSementara) return false;
      if (q) {
        const hay = `${r.nama} ${r.nrp} ${r.nopens} ${r.nik}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [mappedRows, satkerFilter, nikStatusFilter, searchQuery]);

  // KPI Summary
  const totalWP = filteredRows.length;
  const countBerhenti = filteredRows.filter((r) => r.isBerhenti).length;
  const totalBruto = filteredRows.reduce((a, b) => a + b.jumlah11, 0);
  const totalPPhTerutang = filteredRows.reduce((a, b) => a + b.jumlah20, 0);
  const countNikSementara = filteredRows.filter((r) => r.isNikSementara).length;
  const countNikValid = totalWP - countNikSementara;

  // Ekspor format penuh Tabel 23 (45 kolom / 1721-A2)
  const handleExportTabel23 = () => {
    if (!onOpenPreview) return;
    onOpenPreview({
      title: `Tabel 23 — Rekap Perhitungan PPh Pasal 17 Tahunan (Format 1721-A2 / DJP) — TA ${tahun}`,
      subtitle: `Data Tarikan Lengkap (${filteredRows.length} WP) • Kode Pajak 21-100-02 • Format Excel`,
      type: "table",
      fileName: `Tabel23_SPT_Tahunan_PPh21_1721A2_${tahun}.xlsx`,
      content: {
        columns: [
          "No",
          "Masa Pajak",
          "Tahun Pajak",
          "No. Bukti Potong",
          "Masa Awal",
          "Masa Akhir",
          "Nopens",
          "NIP / NRP",
          "Nama sesuai KEP",
          "Jabatan",
          "NIK",
          "Status PTKP",
          "Kode Pajak",
          "Jml 1 (GP Pensiun)",
          "Jml 2 (Tunj. Istri)",
          "Jml 3 (Tunj. Anak)",
          "Jml 7 (Tunj. Beras)",
          "Jml 9 (Tunj. Lain)",
          "Jml 11 (Bruto)",
          "Jml 12 (Biaya Pensiun)",
          "Jml 15 (Neto)",
          "Jml 18 (PTKP)",
          "Jml 19 (PKP)",
          "Jml 20 (PPh Terutang)",
          "Jml 21 (Kredit TER)",
          "Jml 22 (PPh Akhir)",
        ],
        alignments: [
          "center",
          "center",
          "center",
          "center",
          "center",
          "center",
          "center",
          "center",
          "left",
          "left",
          "center",
          "center",
          "center",
          "right",
          "right",
          "right",
          "right",
          "right",
          "right",
          "right",
          "right",
          "right",
          "right",
          "right",
          "right",
          "right",
        ],
        rows: filteredRows.map((r, i) => [
          i + 1,
          r.masaPajak,
          r.tahunPajak,
          r.noBuktiPotong,
          r.masaAwal,
          r.masaAkhir,
          r.nopens,
          r.nrp,
          r.nama,
          r.jabatan,
          r.nik,
          r.kodeJiwa,
          r.kodePajak,
          fmt(r.jumlah1),
          fmt(r.jumlah2),
          fmt(r.jumlah3),
          fmt(r.jumlah7),
          fmt(r.jumlah9),
          fmt(r.jumlah11),
          fmt(r.jumlah12),
          fmt(r.jumlah15),
          fmt(r.jumlah18),
          fmt(r.jumlah19),
          fmt(r.jumlah20),
          fmt(r.jumlah21),
          fmt(r.jumlah22),
        ]),
        totalRows: filteredRows.length,
      },
    });
  };

  return (
    <div>
      {/* TOOLBAR 1 BARIS: TAHUN | SATKER | SEARCH | EXPORT */}
      <div
        style={{
          background: "#FFFFFF",
          border: `1px solid ${COLORS.gray200}`,
          borderRadius: 10,
          padding: "12px 16px",
          marginBottom: 12,
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          alignItems: "flex-end",
        }}
      >
        <div style={{ minWidth: 105 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.gray500, marginBottom: 4 }}>
            Tahun
          </div>
          <Select value={tahun} onChange={setTahun} options={TAHUN_OPTIONS} />
        </div>

        <div style={{ minWidth: 135 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.gray500, marginBottom: 4 }}>
            Satker
          </div>
          <Select value={satkerFilter} onChange={setSatkerFilter} options={satkerOptions} />
        </div>

        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.gray500, marginBottom: 4 }}>
            Cari Wajib Pajak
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

        <div>
          <Btn size="sm" onClick={handleExportTabel23}>
            <Download size={13} /> Ekspor (.xlsx)
          </Btn>
        </div>
      </div>

      {/* UNIFIED SUMMARY STRIP */}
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
            <span>WP Dilaporkan (SPT)</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.gray900, marginTop: 4 }}>
            {totalWP} Peserta
          </div>
          <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
            {totalWP - countBerhenti} aktif penuh • {countBerhenti} berhenti tengah tahun
          </div>
        </div>

        <div style={{ padding: "12px 16px", borderRight: `1px solid ${COLORS.gray100}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 600, color: COLORS.gray500 }}>
            <TrendingUp size={14} color="#059669" />
            <span>Total Bruto (Jml 11)</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.gray900, marginTop: 4 }}>
            {fmt(totalBruto)}
          </div>
          <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
            Akumulasi TA {tahun} (Kode 21-100-02)
          </div>
        </div>

        <div style={{ padding: "12px 16px", borderRight: `1px solid ${COLORS.gray100}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 600, color: COLORS.gray500 }}>
            <Calculator size={14} color="#7C3AED" />
            <span>PPh Terutang (Jml 20)</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.gray900, marginTop: 4 }}>
            {fmt(totalPPhTerutang)}
          </div>
          <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
            Dasar Bukti Potong 1721-A2
          </div>
        </div>

        <div style={{ padding: "12px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 600, color: COLORS.gray500 }}>
            <ShieldCheck size={14} color={countNikSementara > 0 ? "#D97706" : "#059669"} />
            <span>Kesiapan NIK Coretax</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.gray900, marginTop: 4 }}>
            {countNikValid} / {totalWP} Valid
          </div>
          <div style={{ fontSize: 11, color: countNikSementara > 0 ? "#B45309" : "#059669", marginTop: 2 }}>
            {countNikSementara > 0
              ? `${countNikSementara} NIK Sementara perlu tindak lanjut`
              : "100% siap e-Filing Coretax"}
          </div>
        </div>
      </div>

      {/* HINT BAR */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
          fontSize: 12,
          color: COLORS.gray500,
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Info size={14} color={COLORS.blue} />
          <span>
            Tabel menampilkan ringkasan kolom inti SPT agar mudah dibaca. Klik baris atau <strong>Detail 1721-A2</strong> untuk melihat seluruh field Tabel 23 (Jumlah 1 s.d. 23).
          </span>
        </div>
      </div>

      {/* TABEL RINGKAS PEMADANAN TABEL 23 */}
      <div
        style={{
          background: "#FFFFFF",
          border: `1px solid ${COLORS.gray200}`,
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        {filteredRows.length === 0 ? (
          <div style={{ padding: 36 }}>
            <NoData message="Tidak ada data SPT Tahunan yang sesuai filter" />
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
                <tr
                  style={{
                    background: "#F1F5F9",
                    borderBottom: `2px solid ${COLORS.gray200}`,
                    color: COLORS.gray700,
                    fontWeight: 700,
                    fontSize: 12,
                  }}
                >
                  <th style={{ padding: "10px 12px", textAlign: "left" }}>Wajib Pajak & No. Bukti Potong</th>
                  <th style={{ padding: "10px 10px", textAlign: "left" }}>NIK / Dukcapil</th>
                  <th style={{ padding: "10px 10px", textAlign: "center" }}>PTKP</th>
                  <th style={{ padding: "10px 10px", textAlign: "center" }}>Masa Perolehan</th>
                  <th style={{ padding: "10px 12px", textAlign: "right" }}>Bruto Setahun (Jml 11)</th>
                  <th style={{ padding: "10px 12px", textAlign: "right" }}>Biaya Pensiun (Jml 12)</th>
                  <th style={{ padding: "10px 12px", textAlign: "right" }}>Neto (Jml 15)</th>
                  <th style={{ padding: "10px 12px", textAlign: "right" }}>PKP (Jml 19)</th>
                  <th style={{ padding: "10px 12px", textAlign: "right" }}>PPh Terutang (Jml 20)</th>
                  <th style={{ padding: "10px 12px", textAlign: "right" }}>Kredit TER / Pelunasan</th>
                  <th style={{ padding: "10px 10px", textAlign: "center" }}>1721-A2</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setDrawerItem(r)}
                    style={{
                      borderBottom: `1px solid ${COLORS.gray100}`,
                      cursor: "pointer",
                      background: "#FFFFFF",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "#F8FAFC";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "#FFFFFF";
                    }}
                  >
                    <td style={{ padding: "10px 12px", minWidth: 215 }}>
                      <div style={{ fontWeight: 700, color: COLORS.gray900 }}>{r.nama}</div>
                      <div style={{ fontSize: 11, color: COLORS.gray500, marginTop: 2 }}>
                        NOPENS {r.nopens} • {r.satker}
                      </div>
                      <div style={{ fontSize: 10.5, fontFamily: "monospace", color: COLORS.blue, marginTop: 2 }}>
                        {r.noBuktiPotong}
                      </div>
                    </td>

                    <td style={{ padding: "10px 10px", minWidth: 155 }}>
                      <div style={{ fontFamily: "monospace", fontSize: 11.5, color: COLORS.gray800 }}>
                        {r.nik}
                      </div>
                      <div style={{ marginTop: 3, display: "flex", alignItems: "center", gap: 6 }}>
                        <Badge color={r.isNikSementara ? "yellow" : "green"}>
                          {r.isNikSementara ? "NIK Sementara" : "Valid Dukcapil"}
                        </Badge>
                        {r.isNikSementara && onGoToValidasiNIK && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onGoToValidasiNIK();
                            }}
                            style={{
                              fontSize: 10,
                              color: "#B45309",
                              background: "transparent",
                              border: "none",
                              textDecoration: "underline",
                              cursor: "pointer",
                              padding: 0,
                            }}
                          >
                            Tindak Lanjut
                          </button>
                        )}
                      </div>
                    </td>

                    <td style={{ padding: "10px 10px", textAlign: "center", fontWeight: 700 }}>
                      {r.kodeJiwa}
                    </td>

                    <td style={{ padding: "10px 10px", textAlign: "center" }}>
                      <Badge color={r.isBerhenti ? "purple" : "gray"}>
                        {r.masaAwal}–{r.masaAkhir}
                      </Badge>
                      <div style={{ fontSize: 10.5, color: COLORS.gray500, marginTop: 2 }}>
                        {r.masaPajak} Bln
                      </div>
                    </td>

                    <td style={{ padding: "10px 12px", textAlign: "right", fontWeight: 600 }}>
                      {fmt(r.jumlah11)}
                    </td>

                    <td style={{ padding: "10px 12px", textAlign: "right", color: COLORS.gray600 }}>
                      {fmt(r.jumlah12)}
                    </td>

                    <td style={{ padding: "10px 12px", textAlign: "right", color: COLORS.gray800 }}>
                      {fmt(r.jumlah15)}
                    </td>

                    <td style={{ padding: "10px 12px", textAlign: "right", fontWeight: 600 }}>
                      {fmt(r.jumlah19)}
                    </td>

                    <td style={{ padding: "10px 12px", textAlign: "right", fontWeight: 800, color: COLORS.blue }}>
                      {fmt(r.jumlah20)}
                    </td>

                    <td style={{ padding: "10px 12px", textAlign: "right" }}>
                      <div style={{ fontSize: 11.5, color: "#059669" }}>TER: {fmt(r.jumlah21)}</div>
                      <div style={{ fontSize: 11, color: "#6D28D9" }}>Akhir: {fmt(r.jumlah22)}</div>
                    </td>

                    <td style={{ padding: "10px 10px", textAlign: "center" }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDrawerItem(r);
                        }}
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SLIDE-OVER DRAWER: FORMULIR 1721-A2 / TABEL 23 LENGKAP */}
      {drawerItem && (
        <div
          onClick={() => setDrawerItem(null)}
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
              width: "min(740px, 95vw)",
              height: "100%",
              background: "#FFFFFF",
              display: "flex",
              flexDirection: "column",
              boxShadow: "-8px 0 30px rgba(15, 23, 42, 0.16)",
            }}
          >
            <div
              style={{
                padding: "16px 24px",
                borderBottom: `1px solid ${COLORS.gray200}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                background: "#F8FAFC",
              }}
            >
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.blue, textTransform: "uppercase" }}>
                  Formulir 1721-A2 / Tabel 23 Lengkap — TA {tahun}
                </div>
                <h3 style={{ margin: "4px 0 2px", fontSize: 17, fontWeight: 700, color: COLORS.gray900 }}>
                  {drawerItem.nama}
                </h3>
                <div style={{ fontSize: 12, color: COLORS.gray500 }}>
                  No. Bukti Potong: <strong>{drawerItem.noBuktiPotong}</strong> • Kode Pajak:{" "}
                  <strong>{drawerItem.kodePajak}</strong>
                </div>
              </div>
              <button
                onClick={() => setDrawerItem(null)}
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

            <div style={{ flex: 1, overflowY: "auto", padding: "18px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
              {drawerItem.isNikSementara && (
                <div
                  style={{
                    background: "#FFFBEB",
                    border: "1px solid #FDE68A",
                    borderRadius: 8,
                    padding: "10px 14px",
                    fontSize: 12,
                    color: "#92400E",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <AlertTriangle size={15} />
                  <span>
                    NIK masih berstatus <strong>NIK Sementara</strong> ({drawerItem.nik}). Lakukan pemadanan Dukcapil sebelum unggah ke Coretax DJP.
                  </span>
                </div>
              )}

              {/* A. IDENTITAS */}
              <div style={{ border: `1px solid ${COLORS.gray200}`, borderRadius: 8, padding: "12px 16px" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.gray800, marginBottom: 10 }}>
                  A. Identitas Pemotongan & Penerima Pensiun
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                    gap: 10,
                    fontSize: 12,
                  }}
                >
                  <div><span style={{ color: COLORS.gray500 }}>Masa / Tahun Pajak:</span> <strong>{drawerItem.masaPajak} / {drawerItem.tahunPajak}</strong></div>
                  <div><span style={{ color: COLORS.gray500 }}>Masa Perolehan:</span> <strong>{drawerItem.masaAwal} – {drawerItem.masaAkhir}</strong></div>
                  <div><span style={{ color: COLORS.gray500 }}>NOPENS:</span> <strong>{drawerItem.nopens}</strong></div>
                  <div><span style={{ color: COLORS.gray500 }}>NIP / NRP:</span> <strong>{drawerItem.nrp}</strong></div>
                  <div><span style={{ color: COLORS.gray500 }}>Jabatan / Satker:</span> <strong>{drawerItem.jabatan}</strong></div>
                  <div><span style={{ color: COLORS.gray500 }}>NIK:</span> <strong>{drawerItem.nik}</strong></div>
                  <div><span style={{ color: COLORS.gray500 }}>PTKP / Tanggungan:</span> <strong>{drawerItem.kodeJiwa} ({drawerItem.jumlahTanggungan} tanggungan)</strong></div>
                  <div><span style={{ color: COLORS.gray500 }}>Pembetulan:</span> <strong>{drawerItem.pembetulan}</strong></div>
                </div>
              </div>

              {/* B. RINCIAN PENGHASILAN BRUTO (JUMLAH 1 - 11) */}
              <div style={{ border: `1px solid ${COLORS.gray200}`, borderRadius: 8, padding: "12px 16px" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.gray800, marginBottom: 10 }}>
                  B. Rincian Penghasilan Bruto Setahun (Jumlah 1 s.d. 11)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", rowGap: 6, columnGap: 16, fontSize: 12, fontVariantNumeric: "tabular-nums" }}>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 1 — Gaji Pokok / Pensiun</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah1)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 2 — Tunjangan Isteri</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah2)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 3 — Tunjangan Anak</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah3)}</span>
                  <span style={{ fontWeight: 600, color: COLORS.gray800 }}>Jumlah 4 — Jumlah 1 s.d. 3</span>
                  <span style={{ fontWeight: 600, textAlign: "right" }}>{fmt(drawerItem.jumlah4)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 5 — Tunjangan Perbaikan Penghasilan</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah5)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 6 — Tunjangan Struktural / Fungsional</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah6)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 7 — Tunjangan Beras</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah7)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 8 — Tunjangan Khusus</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah8)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 9 & 10 — Tunjangan Lain-lain</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah9 + drawerItem.jumlah10)}</span>
                  <span style={{ fontWeight: 700, color: COLORS.gray900, borderTop: `1px solid ${COLORS.gray200}`, paddingTop: 6 }}>
                    Jumlah 11 — Total Penghasilan Bruto (Jml 4 s.d. 10)
                  </span>
                  <span style={{ fontWeight: 800, color: COLORS.gray900, textAlign: "right", borderTop: `1px solid ${COLORS.gray200}`, paddingTop: 6 }}>
                    {fmt(drawerItem.jumlah11)}
                  </span>
                </div>
              </div>

              {/* C. PENGURANG & PENGHITUNGAN PPH (JUMLAH 12 - 23) */}
              <div style={{ border: `1px solid ${COLORS.gray200}`, borderRadius: 8, padding: "12px 16px" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.gray800, marginBottom: 10 }}>
                  C. Pengurang & Penghitungan PPh Pasal 21 (Jumlah 12 s.d. 23)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", rowGap: 6, columnGap: 16, fontSize: 12, fontVariantNumeric: "tabular-nums" }}>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 12 — Biaya Pensiun</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah12)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 13 — Iuran Pensiun / THT</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah13)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 14 — Jumlah Pengurang (Jml 12 s.d. 13)</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah14)}</span>
                  <span style={{ fontWeight: 600, color: COLORS.gray800 }}>Jumlah 15 — Penghasilan Neto (Jml 11 − Jml 14)</span>
                  <span style={{ fontWeight: 700, textAlign: "right" }}>{fmt(drawerItem.jumlah15)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 16 — Neto Masa Sebelumnya</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah16)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 17 — Jumlah Neto Setahun / Disetahunkan</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah17)}</span>
                  <span style={{ color: COLORS.gray600 }}>Jumlah 18 — Penghasilan Tidak Kena Pajak (PTKP)</span>
                  <span style={{ textAlign: "right" }}>{fmt(drawerItem.jumlah18)}</span>
                  <span style={{ fontWeight: 600, color: COLORS.gray800 }}>Jumlah 19 — Penghasilan Kena Pajak (PKP)</span>
                  <span style={{ fontWeight: 700, textAlign: "right" }}>{fmt(drawerItem.jumlah19)}</span>
                  <span style={{ fontWeight: 700, color: COLORS.blue, borderTop: `1px solid ${COLORS.gray200}`, paddingTop: 6 }}>
                    Jumlah 20 — PPh 21 Terutang Setahun (Pasal 17)
                  </span>
                  <span style={{ fontWeight: 800, color: COLORS.blue, textAlign: "right", borderTop: `1px solid ${COLORS.gray200}`, paddingTop: 6 }}>
                    {fmt(drawerItem.jumlah20)}
                  </span>
                  <span style={{ color: "#059669" }}>Jumlah 21 — PPh 21 Dipotong Masa Sebelumnya (TER)</span>
                  <span style={{ textAlign: "right", color: "#059669" }}>{fmt(drawerItem.jumlah21)}</span>
                  <span style={{ color: "#6D28D9" }}>Jumlah 22 — PPh 21 Masa Terakhir (Des / Berhenti)</span>
                  <span style={{ textAlign: "right", color: "#6D28D9" }}>{fmt(drawerItem.jumlah22)}</span>
                  <span style={{ fontWeight: 700, color: COLORS.gray900, borderTop: `1px dashed ${COLORS.gray300}`, paddingTop: 6 }}>
                    Jumlah 23 — Total PPh 21 yang Telah Dipotong / Dilunasi
                  </span>
                  <span style={{ fontWeight: 800, color: COLORS.gray900, textAlign: "right", borderTop: `1px dashed ${COLORS.gray300}`, paddingTop: 6 }}>
                    {fmt(drawerItem.jumlah23)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

