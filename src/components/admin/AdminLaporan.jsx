import React, { useState } from "react";
import {
  Printer,
  FileDown,
  FileSpreadsheet,
  Filter,
  RotateCcw,
  AlertTriangle,
  BarChart3,
  ArrowDownUp,
} from "lucide-react";

export default function AdminLaporan({
  cars,
  spareparts,
  transactions,
  onQuickStockTransaction,
  requestConfirm,
  showToast,
}) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [trxForm, setTrxForm] = useState({
    itemType: "Sparepart",
    itemId: "",
    transactionType: "Masuk",
    quantity: 1,
    note: "",
  });
  const [isSavingTrx, setIsSavingTrx] = useState(false);

  const availableItems = trxForm.itemType === "Mobil" ? cars : spareparts;
  const selectedTrxItem = availableItems.find(
    (item) => Number(item.id) === Number(trxForm.itemId),
  );

  const handleTrxSubmit = async (e) => {
    e.preventDefault();
    if (!trxForm.itemId || !onQuickStockTransaction) {
      if (showToast) showToast("Pilih barang terlebih dahulu!", "error");
      return;
    }

    const commitTrx = async () => {
      setIsSavingTrx(true);
      const ok = await onQuickStockTransaction(trxForm);
      setIsSavingTrx(false);
      if (ok) {
        setTrxForm((prev) => ({ ...prev, quantity: 1, note: "" }));
      }
    };

    if (requestConfirm) {
      const itemLabel = selectedTrxItem?.name || "item terpilih";
      requestConfirm({
        title: `Catat Transaksi Barang ${trxForm.transactionType}?`,
        message: `Apakah Anda yakin mencatat ${trxForm.transactionType} sebanyak ${trxForm.quantity} untuk "${itemLabel}"? Stok gudang akan langsung diperbarui.`,
        confirmLabel: `Ya, Catat ${trxForm.transactionType}`,
        tone: trxForm.transactionType === "Keluar" ? "danger" : "primary",
        onConfirm: commitTrx,
      });
      return;
    }

    await commitTrx();
  };

  // Filter transaksi berdasarkan tanggal
  const filteredTransactions = transactions.filter((trx) => {
    if (!trx.created_at) return true;
    const trxDate = trx.created_at.slice(0, 10);
    if (startDate && trxDate < startDate) return false;
    if (endDate && trxDate > endDate) return false;
    return true;
  });

  // Gabungkan semua item gudang (Mobil + Sparepart)
  const allInventory = [
    ...cars.map((c) => ({
      code: `MBL-${c.id}`,
      name: c.name,
      category: c.category,
      stock: Number(c.stock || 0),
      unit: "Unit",
    })),
    ...spareparts.map((p) => ({
      code: p.code,
      name: p.name,
      category: p.category,
      stock: Number(p.stock || 0),
      unit: "Pcs",
    })),
  ];

  const totalJenisBarang = allInventory.length;
  const totalStokSaatIni = allInventory.reduce((s, item) => s + item.stock, 0);
  const totalTransaksi = filteredTransactions.length;

  const totalBarangMasuk = filteredTransactions
    .filter((t) => t.transaction_type === "Masuk")
    .reduce((s, t) => s + Number(t.quantity || 0), 0);

  const totalBarangKeluar = filteredTransactions
    .filter((t) => t.transaction_type === "Keluar")
    .reduce((s, t) => s + Number(t.quantity || 0), 0);

  const lowStockItems = allInventory.filter((item) => item.stock <= 3);
  const outOfStockCount = allInventory.filter(
    (item) => item.stock === 0,
  ).length;

  // Data Grafik Bulanan Jan - Des
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];

  const monthlyStats = months.map((label, idx) => {
    const masuk = filteredTransactions
      .filter((t) => {
        const d = new Date(t.created_at || Date.now());
        return d.getMonth() === idx && t.transaction_type === "Masuk";
      })
      .reduce((s, t) => s + Number(t.quantity || 0), 0);

    const keluar = filteredTransactions
      .filter((t) => {
        const d = new Date(t.created_at || Date.now());
        return d.getMonth() === idx && t.transaction_type === "Keluar";
      })
      .reduce((s, t) => s + Number(t.quantity || 0), 0);

    return { label, masuk, keluar };
  });

  const maxChartValue = Math.max(
    10,
    ...monthlyStats.map((m) => Math.max(m.masuk, m.keluar)),
  );

  const handlePrintOrPdf = () => {
    window.print();
  };

  const handleDownloadCsv = () => {
    const headers = [
      "Tanggal",
      "Tipe Transaksi",
      "Jenis",
      "Kode",
      "Nama Barang",
      "Jumlah",
      "Keterangan",
    ];
    const rows = filteredTransactions.map((t) => [
      new Date(t.created_at || Date.now()).toLocaleDateString("id-ID"),
      t.transaction_type,
      t.item_type,
      t.item_code || "-",
      `"${t.item_name}"`,
      t.quantity,
      `"${t.note || "-"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Laporan_Gudang_Wuling_2026.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 print:space-y-6">
      {/* Header Judul Laporan */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Laporan Gudang</h2>
          <p className="text-xs text-slate-500">
            Rekap persediaan stok dan grafik transaksi keluar masuk barang
            Wuling Showroom
          </p>
        </div>
      </div>

      {/* Form Catat Barang Masuk / Barang Keluar (Sinkron Gudang Wuling) */}
      {onQuickStockTransaction && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <ArrowDownUp className="w-4 h-4 text-red-600" />
                <span>Catat Transaksi Barang Masuk / Keluar Gudang</span>
              </h3>
              <p className="text-[11px] text-slate-500">
                Setiap transaksi otomatis memperbarui stok gudang dan tercatat
                pada laporan.
              </p>
            </div>
            {selectedTrxItem && (
              <span className="px-3 py-1 rounded-lg bg-stone-100 text-xs font-bold text-slate-800 self-start">
                Stok Saat Ini: {selectedTrxItem.stock}{" "}
                {trxForm.itemType === "Mobil" ? "Unit" : "Pcs"}
              </span>
            )}
          </div>

          <form
            onSubmit={handleTrxSubmit}
            className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jenis Barang
              </label>
              <select
                value={trxForm.itemType}
                onChange={(e) =>
                  setTrxForm({
                    ...trxForm,
                    itemType: e.target.value,
                    itemId: "",
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
              >
                <option value="Sparepart">Sparepart</option>
                <option value="Mobil">Unit Mobil</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pilih Item
              </label>
              <select
                required
                value={trxForm.itemId}
                onChange={(e) =>
                  setTrxForm({ ...trxForm, itemId: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option value="">-- Pilih Barang --</option>
                {availableItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code ? `[${item.code}] ` : ""}
                    {item.name} (Stok: {item.stock})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tipe & Jumlah
              </label>
              <div className="flex gap-2">
                <select
                  value={trxForm.transactionType}
                  onChange={(e) =>
                    setTrxForm({
                      ...trxForm,
                      transactionType: e.target.value,
                    })
                  }
                  className="flex-1 px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                >
                  <option value="Masuk">Masuk (+)</option>
                  <option value="Keluar">Keluar (-)</option>
                </select>
                <input
                  type="number"
                  min="1"
                  max={
                    trxForm.transactionType === "Keluar" && selectedTrxItem
                      ? Math.max(1, Number(selectedTrxItem.stock || 0))
                      : undefined
                  }
                  required
                  value={trxForm.quantity}
                  onChange={(e) =>
                    setTrxForm({ ...trxForm, quantity: e.target.value })
                  }
                  className="w-20 px-2.5 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Keterangan
              </label>
              <input
                type="text"
                placeholder="Mis. Restock / Pengambilan servis"
                value={trxForm.note}
                onChange={(e) =>
                  setTrxForm({ ...trxForm, note: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingTrx}
              className="py-2 px-4 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold transition"
            >
              {isSavingTrx ? "Menyimpan..." : "Catat Transaksi"}
            </button>
          </form>
        </div>
      )}

      {/* Filter & Tombol Cetak / Download PDF */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 print:hidden">
        <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
          <Filter className="w-4 h-4 text-red-600" />
          <span>Filter & Ekspor Laporan</span>
        </h3>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tanggal Mulai
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tanggal Selesai
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setStartDate("");
              setEndDate("");
            }}
            className="px-4 py-2 rounded-xl bg-slate-500 hover:bg-slate-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (requestConfirm) {
                requestConfirm({
                  title: "Cetak / Simpan PDF Laporan?",
                  message:
                    "Apakah Anda yakin ingin membuka dialog cetak / ekspor PDF Laporan Gudang?",
                  confirmLabel: "Ya, Cetak",
                  tone: "primary",
                  onConfirm: () => handlePrintOrPdf(),
                });
              } else {
                handlePrintOrPdf();
              }
            }}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (requestConfirm) {
                requestConfirm({
                  title: "Download PDF Laporan Gudang?",
                  message:
                    "Apakah Anda yakin ingin mengunduh / mencetak versi PDF Laporan Gudang?",
                  confirmLabel: "Ya, Download PDF",
                  tone: "primary",
                  onConfirm: () => handlePrintOrPdf(),
                });
              } else {
                handlePrintOrPdf();
              }
            }}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (requestConfirm) {
                requestConfirm({
                  title: "Download Excel (CSV) Laporan?",
                  message:
                    "Apakah Anda yakin ingin mengunduh file Excel (CSV) rekap Laporan Gudang?",
                  confirmLabel: "Ya, Download CSV",
                  tone: "primary",
                  onConfirm: () => handleDownloadCsv(),
                });
              } else {
                handleDownloadCsv();
              }
            }}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Download Excel (CSV)</span>
          </button>
        </div>
      </div>

      {/* 6 Kartu Ringkasan (Sesuai Desain Referensi) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-red-600">
          <span className="text-xs font-medium text-slate-500">
            Total Jenis Barang
          </span>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {totalJenisBarang}
          </div>
          <span className="text-[11px] text-slate-400">
            Jenis mobil & sparepart terdaftar
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-red-600">
          <span className="text-xs font-medium text-slate-500">
            Total Stok Saat Ini
          </span>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {totalStokSaatIni}
          </div>
          <span className="text-[11px] text-slate-400">
            Total seluruh persediaan gudang
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-red-600">
          <span className="text-xs font-medium text-slate-500">
            Total Transaksi
          </span>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {totalTransaksi}
          </div>
          <span className="text-[11px] text-slate-400">
            Transaksi keluar & masuk tercatat
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-emerald-600">
          <span className="text-xs font-medium text-slate-500">
            Total Barang Masuk
          </span>
          <div className="text-2xl font-bold text-emerald-700 mt-1">
            {totalBarangMasuk}
          </div>
          <span className="text-[11px] text-slate-400">
            Unit & Pcs barang masuk
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-red-600">
          <span className="text-xs font-medium text-slate-500">
            Total Barang Keluar
          </span>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {totalBarangKeluar}
          </div>
          <span className="text-[11px] text-slate-400">
            Unit & Pcs barang keluar / disetujui
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-amber-500">
          <span className="text-xs font-medium text-slate-500">
            Stok Kosong
          </span>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {outOfStockCount}
          </div>
          <span className="text-[11px] text-slate-400">
            Jenis barang dengan stok nol
          </span>
        </div>
      </div>

      {/* Grafik Batang Barang Masuk dan Keluar Tahun 2026 */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-red-600" />
              <span>Barang Masuk dan Barang Keluar Tahun 2026</span>
            </h3>
            <p className="text-xs text-slate-500">
              Perbandingan volume stok masuk vs keluar per bulan
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-slate-700">
              <span className="w-3.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
              Barang Masuk
            </span>
            <span className="flex items-center gap-1.5 text-slate-700">
              <span className="w-3.5 h-2.5 rounded-xs bg-red-600 inline-block" />
              Barang Keluar
            </span>
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div className="pt-4">
          <div className="h-56 flex items-end justify-between gap-2 border-b border-slate-200 px-2 pb-1">
            {monthlyStats.map((m) => {
              const masukHeight = Math.round((m.masuk / maxChartValue) * 180);
              const keluarHeight = Math.round((m.keluar / maxChartValue) * 180);

              return (
                <div
                  key={m.label}
                  className="flex-1 flex flex-col items-center justify-end h-full group"
                >
                  <div className="flex items-end gap-1 h-48">
                    <div
                      title={`Masuk ${m.label}: ${m.masuk}`}
                      style={{
                        height: `${Math.max(m.masuk > 0 ? 8 : 2, masukHeight)}px`,
                      }}
                      className={`w-3 sm:w-5 rounded-t-sm transition-all ${
                        m.masuk > 0 ? "bg-emerald-600" : "bg-slate-100"
                      }`}
                    />
                    <div
                      title={`Keluar ${m.label}: ${m.keluar}`}
                      style={{
                        height: `${Math.max(m.keluar > 0 ? 8 : 2, keluarHeight)}px`,
                      }}
                      className={`w-3 sm:w-5 rounded-t-sm transition-all ${
                        m.keluar > 0 ? "bg-red-600" : "bg-slate-100"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between px-2 pt-2 text-[11px] font-medium text-slate-500">
            {monthlyStats.map((m) => (
              <span key={m.label} className="flex-1 text-center">
                {m.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Tabel Daftar Barang Stok Menipis */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Daftar Barang Stok Menipis (≤ 3 Unit/Pcs)</span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="p-3 rounded-tl-lg">No</th>
                <th className="p-3">Kode Barang</th>
                <th className="p-3">Nama Barang</th>
                <th className="p-3">Stok</th>
                <th className="p-3">Satuan</th>
                <th className="p-3 rounded-tr-lg">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lowStockItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-6 text-center text-slate-400 italic"
                  >
                    Tidak ada barang dengan stok menipis.
                  </td>
                </tr>
              ) : (
                lowStockItems.map((item, idx) => (
                  <tr key={item.code}>
                    <td className="p-3">{idx + 1}</td>
                    <td className="p-3 font-mono font-semibold">{item.code}</td>
                    <td className="p-3 font-semibold text-slate-900">
                      {item.name}
                    </td>
                    <td className="p-3 font-bold text-red-600">{item.stock}</td>
                    <td className="p-3">{item.unit}</td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          item.stock === 0
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.stock === 0 ? "Habis" : "Menipis"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabel Riwayat Transaksi Keluar & Masuk Barang */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-bold text-base text-slate-900">
          Riwayat Transaksi Keluar & Masuk Barang ({filteredTransactions.length}
          )
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-100 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3">Tanggal</th>
                <th className="p-3">Jenis</th>
                <th className="p-3">Nama Barang</th>
                <th className="p-3">Tipe</th>
                <th className="p-3">Jumlah</th>
                <th className="p-3">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-6 text-center text-slate-400 italic"
                  >
                    Belum ada riwayat transaksi pada periode ini.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((trx) => (
                  <tr key={trx.id}>
                    <td className="p-3 text-slate-500">
                      {new Date(
                        trx.created_at || Date.now(),
                      ).toLocaleDateString("id-ID")}
                    </td>
                    <td className="p-3">{trx.item_type}</td>
                    <td className="p-3 font-semibold text-slate-900">
                      {trx.item_name}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          trx.transaction_type === "Masuk"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {trx.transaction_type}
                      </span>
                    </td>
                    <td className="p-3 font-bold">{trx.quantity}</td>
                    <td className="p-3 text-slate-600">{trx.note || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
