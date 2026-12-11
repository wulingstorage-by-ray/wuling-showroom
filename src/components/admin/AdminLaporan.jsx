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
  Search,
  PackageCheck,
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
  const [stockCheckQuery, setStockCheckQuery] = useState("");
  const [stockCheckType, setStockCheckType] = useState("Semua");
  const [stockCheckStatus, setStockCheckStatus] = useState("Semua");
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
      itemType: "Mobil",
      category: c.category,
      stock: Number(c.stock || 0),
      unit: "unit",
      location: "CABANG WULING KRAMATJATI",
    })),
    ...spareparts.map((p) => ({
      code: p.code,
      name: p.name,
      itemType: "Sparepart",
      category: p.category,
      stock: Number(p.stock || 0),
      unit: "pcs",
      location: "CABANG WULING KRAMATJATI",
    })),
  ];

  const getStockStatus = (stock) => {
    if (stock <= 0) return "Habis";
    if (stock <= 3) return "Menipis";
    return "Tersedia";
  };

  const filteredInventory = allInventory.filter((item) => {
    const q = stockCheckQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    const matchType =
      stockCheckType === "Semua" || item.itemType === stockCheckType;
    const status = getStockStatus(item.stock);
    const matchStatus =
      stockCheckStatus === "Semua" || status === stockCheckStatus;
    return matchQuery && matchType && matchStatus;
  });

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

  const handleDownloadPdf = async () => {
    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);

      const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 12;
      const contentW = pageW - margin * 2;
      const centerX = pageW / 2;

      // Header WULING MOTORS
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(17);
      doc.text("WULING MOTORS", centerX, 15, { align: "center" });

      doc.setFontSize(10.5);
      doc.setTextColor(51, 65, 85);
      doc.text("LAPORAN PERSEDIAAN DAN TRANSAKSI GUDANG", centerX, 20.5, {
        align: "center",
      });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Periode: ${periodLabel}`, centerX, 25, { align: "center" });
      doc.text(`Dicetak pada: ${printedAtLabel}`, centerX, 29, {
        align: "center",
      });

      // Red divider line
      doc.setDrawColor(220, 38, 38);
      doc.setLineWidth(0.7);
      doc.line(margin, 32, pageW - margin, 32);

      // 4 Summary Cards
      const boxGap = 4;
      const boxW = (contentW - boxGap * 3) / 4;
      const boxY = 35.5;
      const boxH = 15;
      const summaryCards = [
        { label: "Total Jenis Barang", val: String(totalJenisBarang), color: [15, 23, 42] },
        { label: "Total Stok Saat Ini", val: String(totalStokSaatIni), color: [15, 23, 42] },
        { label: "Total Barang Masuk", val: String(totalBarangMasuk), color: [4, 120, 87] },
        { label: "Total Barang Keluar", val: String(totalBarangKeluar), color: [220, 38, 38] },
      ];

      summaryCards.forEach((card, i) => {
        const bx = margin + i * (boxW + boxGap);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.3);
        doc.roundedRect(bx, boxY, boxW, boxH, 1.5, 1.5, "FD");

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(card.label, bx + boxW / 2, boxY + 5.2, { align: "center" });

        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.setTextColor(...card.color);
        doc.text(card.val, bx + boxW / 2, boxY + 12, { align: "center" });
      });

      const drawSectionBanner = (yPos, title) => {
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, yPos, contentW, 6.5, "F");
        doc.setFillColor(220, 38, 38);
        doc.rect(margin, yPos, 1.4, 6.5, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        doc.text(title, margin + 3.5, yPos + 4.4);
      };

      // Section 1: DATA PERSEDIAAN BARANG SAAT INI
      let curY = boxY + boxH + 5;
      drawSectionBanner(curY, "DATA PERSEDIAAN BARANG SAAT INI");

      autoTable(doc, {
        startY: curY + 8,
        margin: { left: margin, right: margin },
        head: [
          [
            "No",
            "Kode",
            "Nama Barang",
            "Kategori",
            "Stok",
            "Satuan",
            "Lokasi",
            "Status",
          ],
        ],
        body: allInventory.map((item, idx) => [
          idx + 1,
          item.code,
          item.name.toUpperCase(),
          item.category.toUpperCase(),
          item.stock,
          item.unit,
          item.location,
          getStockStatus(item.stock),
        ]),
        theme: "grid",
        styles: {
          font: "helvetica",
          fontSize: 7.5,
          cellPadding: 2,
          textColor: [15, 23, 42],
          lineColor: [226, 232, 240],
          lineWidth: 0.2,
          fillColor: [255, 255, 255],
        },
        headStyles: {
          fillColor: [30, 41, 59],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 7.5,
        },
        columnStyles: {
          0: { halign: "center", cellWidth: 10 },
          1: { cellWidth: 26 },
          4: { halign: "center", cellWidth: 14, fontStyle: "bold" },
          5: { halign: "center", cellWidth: 16 },
          7: { halign: "center", cellWidth: 22, fontStyle: "bold" },
        },
        didParseCell(data) {
          if (data.section === "body" && data.column.index === 7) {
            const val = String(data.cell.raw || "");
            if (val === "Tersedia") data.cell.styles.textColor = [4, 120, 87];
            else if (val === "Menipis") data.cell.styles.textColor = [217, 119, 6];
            else data.cell.styles.textColor = [220, 38, 38];
          }
        },
      });

      // Section 2: RIWAYAT TRANSAKSI GUDANG
      curY = (doc.lastAutoTable?.finalY || curY + 25) + 6;
      if (curY > pageH - 34) {
        doc.addPage();
        curY = 14;
      }
      drawSectionBanner(curY, "RIWAYAT TRANSAKSI GUDANG");

      autoTable(doc, {
        startY: curY + 8,
        margin: { left: margin, right: margin },
        head: [
          [
            "No",
            "Tanggal",
            "Kode Barang",
            "Nama Barang",
            "Jenis",
            "Jumlah",
            "Admin",
            "Keterangan",
          ],
        ],
        body:
          filteredTransactions.length > 0
            ? filteredTransactions.map((trx, idx) => [
                idx + 1,
                formatDateDash(trx.created_at),
                trx.item_code || "-",
                String(trx.item_name || "-").toUpperCase(),
                String(trx.transaction_type || "-").toUpperCase(),
                Number(trx.quantity || 0),
                "Administrator Wuling",
                trx.note || "-",
              ])
            : [["-", "-", "-", "Belum ada riwayat transaksi pada periode ini", "-", "-", "-", "-"]],
        theme: "grid",
        styles: {
          font: "helvetica",
          fontSize: 7.5,
          cellPadding: 2,
          textColor: [15, 23, 42],
          lineColor: [226, 232, 240],
          lineWidth: 0.2,
          fillColor: [255, 255, 255],
        },
        headStyles: {
          fillColor: [30, 41, 59],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 7.5,
        },
        columnStyles: {
          0: { halign: "center", cellWidth: 10 },
          1: { cellWidth: 24 },
          2: { cellWidth: 26 },
          4: { halign: "center", cellWidth: 20, fontStyle: "bold" },
          5: { halign: "center", cellWidth: 16, fontStyle: "bold" },
        },
        didParseCell(data) {
          if (data.section === "body" && data.column.index === 4) {
            const val = String(data.cell.raw || "");
            if (val === "MASUK") data.cell.styles.textColor = [4, 120, 87];
            else if (val === "KELUAR") data.cell.styles.textColor = [220, 38, 38];
          }
        },
      });

      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i += 1) {
        doc.setPage(i);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Laporan Gudang Wuling | Halaman ${i}${totalPages > 1 ? ` dari ${totalPages}` : ""}`,
          pageW - margin,
          pageH - 7,
          { align: "right" },
        );
      }

      doc.save("Laporan_Gudang_Wuling_2026.pdf");
      if (showToast) {
        showToast("File PDF berhasil diunduh!");
      }
    } catch (err) {
      console.error("Gagal membuat file PDF:", err);
      if (showToast) {
        showToast("Gagal membuat file PDF.", "error");
      }
    }
  };

  const formatDateDash = (isoStr) => {
    const d = isoStr ? new Date(isoStr) : new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  };

  const formatDateTimeDash = (dateObj = new Date()) => {
    const dd = String(dateObj.getDate()).padStart(2, "0");
    const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
    const yyyy = dateObj.getFullYear();
    const hh = String(dateObj.getHours()).padStart(2, "0");
    const mi = String(dateObj.getMinutes()).padStart(2, "0");
    return `${dd}-${mm}-${yyyy} ${hh}:${mi}`;
  };

  const periodLabel = `${startDate ? formatDateDash(startDate) : "Semua tanggal"} sampai ${endDate ? formatDateDash(endDate) : "Sekarang"}`;
  const printedAtLabel = formatDateTimeDash();

  const handleDownloadExcel = async () => {
    try {
      const mod = await import("exceljs");
      const ExcelJS = mod.default || mod;
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Administrator Wuling";
      workbook.created = new Date();

      const sheet = workbook.addWorksheet("Laporan Gudang", {
        pageSetup: { paperSize: 9, orientation: "landscape" },
      });

      sheet.columns = [
        { width: 14 },
        { width: 16 },
        { width: 34 },
        { width: 24 },
        { width: 12 },
        { width: 12 },
        { width: 28 },
        { width: 36 },
      ];

      const thinBorder = {
        top: { style: "thin", color: { argb: "FFE2E8F0" } },
        left: { style: "thin", color: { argb: "FFE2E8F0" } },
        bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
        right: { style: "thin", color: { argb: "FFE2E8F0" } },
      };

      const addMergedCenter = (rowIdx, text, fontSpec, bottomRed = false) => {
        const row = sheet.getRow(rowIdx);
        row.getCell(1).value = text;
        sheet.mergeCells(rowIdx, 1, rowIdx, 8);
        row.getCell(1).font = fontSpec;
        row.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
        if (bottomRed) {
          for (let c = 1; c <= 8; c += 1) {
            row.getCell(c).border = {
              bottom: { style: "medium", color: { argb: "FFDC2626" } },
            };
          }
        }
      };

      addMergedCenter(1, "WULING MOTORS", { bold: true, size: 16, color: { argb: "FF0F172A" } });
      addMergedCenter(2, "LAPORAN PERSEDIAAN DAN TRANSAKSI GUDANG", {
        bold: true,
        size: 11,
        color: { argb: "FF334155" },
      });
      addMergedCenter(3, `Periode: ${periodLabel}`, { size: 10, color: { argb: "FF64748B" } });
      addMergedCenter(
        4,
        `Dicetak pada: ${printedAtLabel}`,
        { size: 10, color: { argb: "FF64748B" } },
        true,
      );

      // Ringkasan Laporan
      let rIdx = 6;
      const sumTitle = sheet.getRow(rIdx);
      sumTitle.getCell(1).value = "RINGKASAN LAPORAN";
      sheet.mergeCells(rIdx, 1, rIdx, 8);
      sumTitle.getCell(1).font = { bold: true, size: 10, color: { argb: "FF0F172A" } };
      sumTitle.getCell(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFF1F5F9" },
      };
      sumTitle.getCell(1).border = {
        left: { style: "thick", color: { argb: "FFDC2626" } },
      };

      const summaryPairs = [
        ["Total Jenis Barang", totalJenisBarang],
        ["Total Stok Saat Ini", totalStokSaatIni],
        ["Total Transaksi", totalTransaksi],
        ["Total Barang Masuk", totalBarangMasuk],
        ["Total Barang Keluar", totalBarangKeluar],
      ];

      summaryPairs.forEach(([label, val]) => {
        rIdx += 1;
        const row = sheet.getRow(rIdx);
        row.getCell(1).value = label;
        sheet.mergeCells(rIdx, 1, rIdx, 2);
        row.getCell(1).font = { size: 10, color: { argb: "FF475569" } };
        row.getCell(3).value = val;
        row.getCell(3).font = { bold: true, size: 10, color: { argb: "FF0F172A" } };
        row.getCell(3).alignment = { horizontal: "left" };
      });

      // Data Persediaan Barang Saat Ini
      rIdx += 2;
      const invTitle = sheet.getRow(rIdx);
      invTitle.getCell(1).value = "DATA PERSEDIAAN BARANG SAAT INI";
      sheet.mergeCells(rIdx, 1, rIdx, 8);
      invTitle.getCell(1).font = { bold: true, size: 10, color: { argb: "FF0F172A" } };
      invTitle.getCell(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFF1F5F9" },
      };
      invTitle.getCell(1).border = {
        left: { style: "thick", color: { argb: "FFDC2626" } },
      };

      rIdx += 1;
      const invHeaders = [
        "No",
        "Kode Barang",
        "Nama Barang",
        "Kategori",
        "Stok",
        "Satuan",
        "Lokasi",
        "Status",
      ];
      const invHeaderRow = sheet.getRow(rIdx);
      invHeaders.forEach((h, i) => {
        const cell = invHeaderRow.getCell(i + 1);
        cell.value = h;
        cell.font = { bold: true, size: 10, color: { argb: "FFFFFFFF" } };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF1E293B" },
        };
        cell.alignment = {
          horizontal: i === 0 || i === 4 || i === 5 || i === 7 ? "center" : "left",
          vertical: "middle",
        };
      });

      allInventory.forEach((item, idx) => {
        rIdx += 1;
        const status = getStockStatus(item.stock);
        const row = sheet.getRow(rIdx);
        const vals = [
          idx + 1,
          item.code,
          item.name.toUpperCase(),
          item.category.toUpperCase(),
          item.stock,
          item.unit,
          item.location,
          status,
        ];
        vals.forEach((v, i) => {
          const cell = row.getCell(i + 1);
          cell.value = v;
          cell.border = thinBorder;
          cell.font = {
            size: 10,
            bold: i === 2 || i === 4 || i === 7,
            color:
              i === 7
                ? {
                    argb:
                      status === "Tersedia"
                        ? "FF047857"
                        : status === "Menipis"
                          ? "FFD97706"
                          : "FFDC2626",
                  }
                : { argb: "FF0F172A" },
          };
          cell.alignment = {
            horizontal: i === 0 || i === 4 || i === 5 || i === 7 ? "center" : "left",
            vertical: "middle",
          };
        });
      });

      // Riwayat Transaksi Gudang
      rIdx += 2;
      const trxTitle = sheet.getRow(rIdx);
      trxTitle.getCell(1).value = "RIWAYAT TRANSAKSI GUDANG";
      sheet.mergeCells(rIdx, 1, rIdx, 8);
      trxTitle.getCell(1).font = { bold: true, size: 10, color: { argb: "FF0F172A" } };
      trxTitle.getCell(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFF1F5F9" },
      };
      trxTitle.getCell(1).border = {
        left: { style: "thick", color: { argb: "FFDC2626" } },
      };

      rIdx += 1;
      const trxHeaders = [
        "No",
        "Tanggal",
        "Kode Barang",
        "Nama Barang",
        "Jenis",
        "Jumlah",
        "Admin",
        "Keterangan",
      ];
      const trxHeaderRow = sheet.getRow(rIdx);
      trxHeaders.forEach((h, i) => {
        const cell = trxHeaderRow.getCell(i + 1);
        cell.value = h;
        cell.font = { bold: true, size: 10, color: { argb: "FFFFFFFF" } };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF1E293B" },
        };
        cell.alignment = {
          horizontal: i === 0 || i === 4 || i === 5 ? "center" : "left",
          vertical: "middle",
        };
      });

      filteredTransactions.forEach((t, idx) => {
        rIdx += 1;
        const isMasuk = t.transaction_type === "Masuk";
        const row = sheet.getRow(rIdx);
        const vals = [
          idx + 1,
          formatDateDash(t.created_at),
          t.item_code || "-",
          String(t.item_name || "-").toUpperCase(),
          String(t.transaction_type || "-").toUpperCase(),
          Number(t.quantity || 0),
          "Administrator Wuling",
          t.note || "-",
        ];
        vals.forEach((v, i) => {
          const cell = row.getCell(i + 1);
          cell.value = v;
          cell.border = thinBorder;
          cell.font = {
            size: 10,
            bold: i === 3 || i === 4 || i === 5,
            color:
              i === 4
                ? { argb: isMasuk ? "FF047857" : "FFDC2626" }
                : { argb: "FF0F172A" },
          };
          cell.alignment = {
            horizontal: i === 0 || i === 4 || i === 5 ? "center" : "left",
            vertical: "middle",
          };
        });
      });

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", "Laporan_Gudang_Wuling_2026.xlsx");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      if (showToast) {
        showToast("File Excel (.xlsx) berhasil diunduh!");
      }
    } catch (err) {
      console.error("Gagal export Excel:", err);
      if (showToast) {
        showToast("Gagal membuat file Excel.", "error");
      }
    }
  };

  return (
    <>
    <div className="space-y-8 print:hidden">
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
                  closeBeforeRun: true,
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
                    "Apakah Anda yakin ingin langsung mengunduh file PDF Laporan Gudang?",
                  confirmLabel: "Ya, Download PDF",
                  tone: "primary",
                  closeBeforeRun: true,
                  onConfirm: () => handleDownloadPdf(),
                });
              } else {
                handleDownloadPdf();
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
                  title: "Download Excel (.xlsx) Laporan?",
                  message:
                    "Apakah Anda yakin ingin mengunduh file Excel (.xlsx) rekap Laporan Gudang?",
                  confirmLabel: "Ya, Download Excel",
                  tone: "primary",
                  onConfirm: () => handleDownloadExcel(),
                });
              } else {
                handleDownloadExcel();
              }
            }}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Download Excel (.xlsx)</span>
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
      {(() => {
        const totalVolume = totalBarangMasuk + totalBarangKeluar;
        const masukPct =
          totalVolume > 0
            ? Math.round((totalBarangMasuk / totalVolume) * 100)
            : 0;
        const keluarPct =
          totalVolume > 0 ? Math.max(0, 100 - masukPct) : 0;

        return (
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-5 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Barang Masuk dan Barang Keluar Tahun 2026</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Perbandingan volume &amp; persentase stok masuk vs keluar per bulan
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <span className="w-3.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
                  Barang Masuk ({masukPct}%)
                </span>
                <span className="flex items-center gap-1.5 text-slate-700">
                  <span className="w-3.5 h-2.5 rounded-xs bg-red-600 inline-block" />
                  Barang Keluar ({keluarPct}%)
                </span>
              </div>
            </div>

            {/* Bar Persentase Ringkas */}
            <div className="space-y-1.5">
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
                {totalVolume > 0 ? (
                  <>
                    <div
                      style={{ width: `${masukPct}%` }}
                      className="h-full bg-emerald-600 transition-all"
                      title={`Masuk ${masukPct}%`}
                    />
                    <div
                      style={{ width: `${keluarPct}%` }}
                      className="h-full bg-red-600 transition-all"
                      title={`Keluar ${keluarPct}%`}
                    />
                  </>
                ) : (
                  <div className="w-full h-full bg-slate-200" />
                )}
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                <span>
                  Masuk: <strong className="text-emerald-700">{totalBarangMasuk}</strong> ({masukPct}%)
                </span>
                <span>
                  Keluar: <strong className="text-red-600">{totalBarangKeluar}</strong> ({keluarPct}%)
                </span>
              </div>
            </div>

            {/* Visual Bar Chart */}
            <div className="pt-2 overflow-x-auto">
              <div className="min-w-[300px] w-full">
                <div className="h-52 sm:h-56 flex items-end justify-between gap-1 sm:gap-2 border-b border-slate-200 px-1 sm:px-2 pb-1">
                  {monthlyStats.map((m) => {
                    const masukHeight = Math.round(
                      (m.masuk / maxChartValue) * 164,
                    );
                    const keluarHeight = Math.round(
                      (m.keluar / maxChartValue) * 164,
                    );

                    return (
                      <div
                        key={m.label}
                        className="flex-1 min-w-0 flex flex-col items-center justify-end h-full group"
                      >
                        <div className="flex items-end justify-center gap-0.5 sm:gap-1 h-48 w-full">
                          <div className="flex flex-col items-center justify-end h-full">
                            {m.masuk > 0 && (
                              <span className="text-[9px] sm:text-[10px] font-bold text-emerald-700 mb-0.5 leading-none">
                                {m.masuk}
                              </span>
                            )}
                            <div
                              title={`Masuk ${m.label}: ${m.masuk}`}
                              style={{
                                height: `${Math.max(m.masuk > 0 ? 8 : 3, masukHeight)}px`,
                              }}
                              className={`w-2 sm:w-4 md:w-5 rounded-t-sm transition-all ${
                                m.masuk > 0 ? "bg-emerald-600" : "bg-slate-100"
                              }`}
                            />
                          </div>
                          <div className="flex flex-col items-center justify-end h-full">
                            {m.keluar > 0 && (
                              <span className="text-[9px] sm:text-[10px] font-bold text-red-600 mb-0.5 leading-none">
                                {m.keluar}
                              </span>
                            )}
                            <div
                              title={`Keluar ${m.label}: ${m.keluar}`}
                              style={{
                                height: `${Math.max(m.keluar > 0 ? 8 : 3, keluarHeight)}px`,
                              }}
                              className={`w-2 sm:w-4 md:w-5 rounded-t-sm transition-all ${
                                m.keluar > 0 ? "bg-red-600" : "bg-slate-100"
                              }`}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between gap-1 sm:gap-2 px-1 sm:px-2 pt-2 text-[10px] sm:text-[11px] font-medium text-slate-500">
                  {monthlyStats.map((m) => (
                    <span key={m.label} className="flex-1 text-center truncate">
                      {m.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Cek Ketersediaan Stok di Gudang (Unit Mobil & Sparepart) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-red-600" />
              <span>Cek Ketersediaan Stok Gudang (Mobil & Sparepart)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Pantau stok real-time unit mobil maupun suku cadang di Cabang Wuling Kramat Jati.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari kode / nama..."
                value={stockCheckQuery}
                onChange={(e) => setStockCheckQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl bg-stone-50 border border-slate-200 text-xs focus:outline-none focus:border-red-600"
              />
            </div>

            <select
              value={stockCheckType}
              onChange={(e) => setStockCheckType(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
            >
              <option value="Semua">Semua Jenis</option>
              <option value="Mobil">Unit Mobil</option>
              <option value="Sparepart">Sparepart</option>
            </select>

            <select
              value={stockCheckStatus}
              onChange={(e) => setStockCheckStatus(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
            >
              <option value="Semua">Semua Status</option>
              <option value="Tersedia">Tersedia</option>
              <option value="Menipis">Menipis (&le; 3)</option>
              <option value="Habis">Habis (0)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="p-3 rounded-tl-lg">No</th>
                <th className="p-3">Kode</th>
                <th className="p-3">Nama Barang</th>
                <th className="p-3">Kategori</th>
                <th className="p-3">Stok</th>
                <th className="p-3">Satuan</th>
                <th className="p-3">Lokasi</th>
                <th className="p-3 rounded-tr-lg">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-400 italic">
                    Tidak ada item gudang yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item, idx) => {
                  const status = getStockStatus(item.stock);
                  return (
                    <tr key={`${item.itemType}-${item.code}`}>
                      <td className="p-3">{idx + 1}</td>
                      <td className="p-3 font-mono font-semibold text-slate-700">
                        {item.code}
                      </td>
                      <td className="p-3 font-semibold text-slate-900">
                        {item.name}
                      </td>
                      <td className="p-3 text-slate-600 uppercase">
                        {item.category}
                      </td>
                      <td className="p-3 font-bold text-slate-900">
                        {item.stock}
                      </td>
                      <td className="p-3 text-slate-600">{item.unit}</td>
                      <td className="p-3 text-slate-500 text-[11px]">
                        {item.location}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            status === "Tersedia"
                              ? "bg-emerald-50 text-emerald-700"
                              : status === "Menipis"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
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

    {/* TEMPLATE CETAK / DOWNLOAD PDF RESMI (WULING MOTORS) */}
    <div className="hidden print:block text-slate-900 font-sans text-[10px] bg-white p-0 m-0">
      <div className="text-center space-y-0.5 pb-2.5 border-b-2 border-red-600">
        <h1 className="text-lg font-extrabold tracking-widest text-slate-900">
          WULING MOTORS
        </h1>
        <p className="text-[11px] font-bold tracking-wide text-slate-700">
          LAPORAN PERSEDIAAN DAN TRANSAKSI GUDANG
        </p>
        <p className="text-[9.5px] text-slate-500">Periode: {periodLabel}</p>
        <p className="text-[9.5px] text-slate-500">
          Dicetak pada: {printedAtLabel}
        </p>
      </div>

      {/* 4 Kotak Ringkasan */}
      <div className="grid grid-cols-4 gap-2.5 my-3">
        <div className="border border-slate-200 rounded-md p-2 text-center bg-white">
          <span className="text-[9px] text-slate-500 block">
            Total Jenis Barang
          </span>
          <strong className="text-base font-extrabold text-slate-900">
            {totalJenisBarang}
          </strong>
        </div>
        <div className="border border-slate-200 rounded-md p-2 text-center bg-white">
          <span className="text-[9px] text-slate-500 block">
            Total Stok Saat Ini
          </span>
          <strong className="text-base font-extrabold text-slate-900">
            {totalStokSaatIni}
          </strong>
        </div>
        <div className="border border-slate-200 rounded-md p-2 text-center bg-white">
          <span className="text-[9px] text-slate-500 block">
            Total Barang Masuk
          </span>
          <strong className="text-base font-extrabold text-emerald-700">
            {totalBarangMasuk}
          </strong>
        </div>
        <div className="border border-slate-200 rounded-md p-2 text-center bg-white">
          <span className="text-[9px] text-slate-500 block">
            Total Barang Keluar
          </span>
          <strong className="text-base font-extrabold text-red-600">
            {totalBarangKeluar}
          </strong>
        </div>
      </div>

      {/* DATA PERSEDIAAN BARANG SAAT INI */}
      <div className="mt-3 space-y-1.5">
        <div className="bg-slate-100 border-l-4 border-red-600 px-2.5 py-1 font-bold text-[10px] uppercase tracking-wide text-slate-900 [break-after:avoid]">
          DATA PERSEDIAAN BARANG SAAT INI
        </div>
        <table className="w-full border-collapse text-[9.5px]">
          <thead className="[display:table-header-group]">
            <tr className="bg-slate-800 text-white text-left">
              <th className="p-1.5 border border-slate-700">No</th>
              <th className="p-1.5 border border-slate-700">Kode</th>
              <th className="p-1.5 border border-slate-700">Nama Barang</th>
              <th className="p-1.5 border border-slate-700">Kategori</th>
              <th className="p-1.5 border border-slate-700 text-center">Stok</th>
              <th className="p-1.5 border border-slate-700 text-center">Satuan</th>
              <th className="p-1.5 border border-slate-700">Lokasi</th>
              <th className="p-1.5 border border-slate-700 text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {allInventory.map((item, idx) => {
              const status = getStockStatus(item.stock);
              return (
                <tr
                  key={`print-inv-${item.code}`}
                  className="border-b border-slate-200 [break-inside:avoid]"
                >
                  <td className="p-1 border border-slate-200">{idx + 1}</td>
                  <td className="p-1 border border-slate-200 font-mono">
                    {item.code}
                  </td>
                  <td className="p-1 border border-slate-200 font-semibold uppercase">
                    {item.name}
                  </td>
                  <td className="p-1 border border-slate-200 uppercase">
                    {item.category}
                  </td>
                  <td className="p-1 border border-slate-200 text-center font-bold">
                    {item.stock}
                  </td>
                  <td className="p-1 border border-slate-200 text-center">
                    {item.unit}
                  </td>
                  <td className="p-1 border border-slate-200">
                    {item.location}
                  </td>
                  <td
                    className={`p-1 border border-slate-200 text-center font-bold ${
                      status === "Tersedia"
                        ? "text-emerald-700"
                        : status === "Menipis"
                          ? "text-amber-600"
                          : "text-red-600"
                    }`}
                  >
                    {status}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* RIWAYAT TRANSAKSI GUDANG (keep header attached to table!) */}
      <div className="mt-4 space-y-1.5 [break-inside:avoid-page]">
        <div className="bg-slate-100 border-l-4 border-red-600 px-2.5 py-1 font-bold text-[10px] uppercase tracking-wide text-slate-900 [break-after:avoid]">
          RIWAYAT TRANSAKSI GUDANG
        </div>
        <table className="w-full border-collapse text-[9.5px]">
          <thead className="[display:table-header-group]">
            <tr className="bg-slate-800 text-white text-left">
              <th className="p-1.5 border border-slate-700">No</th>
              <th className="p-1.5 border border-slate-700">Tanggal</th>
              <th className="p-1.5 border border-slate-700">Kode Barang</th>
              <th className="p-1.5 border border-slate-700">Nama Barang</th>
              <th className="p-1.5 border border-slate-700 text-center">Jenis</th>
              <th className="p-1.5 border border-slate-700 text-center">Jumlah</th>
              <th className="p-1.5 border border-slate-700">Admin</th>
              <th className="p-1.5 border border-slate-700">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((trx, idx) => (
              <tr
                key={`print-trx-${trx.id}`}
                className="border-b border-slate-200 [break-inside:avoid]"
              >
                <td className="p-1 border border-slate-200">{idx + 1}</td>
                <td className="p-1 border border-slate-200">
                  {formatDateDash(trx.created_at)}
                </td>
                <td className="p-1 border border-slate-200 font-mono">
                  {trx.item_code || "-"}
                </td>
                <td className="p-1 border border-slate-200 font-semibold uppercase">
                  {trx.item_name}
                </td>
                <td
                  className={`p-1 border border-slate-200 text-center font-bold uppercase ${
                    trx.transaction_type === "Masuk"
                      ? "text-emerald-700"
                      : "text-red-600"
                  }`}
                >
                  {trx.transaction_type}
                </td>
                <td className="p-1 border border-slate-200 text-center font-bold">
                  {trx.quantity}
                </td>
                <td className="p-1 border border-slate-200">
                  Administrator Wuling
                </td>
                <td className="p-1 border border-slate-200">
                  {trx.note || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 pt-1.5 border-t border-slate-200 text-right text-[9px] text-slate-400">
        Laporan Gudang Wuling | Halaman 1
      </div>
    </div>
    </>
  );
}
