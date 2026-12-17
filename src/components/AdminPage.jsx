import React, { useState, useEffect, useCallback } from "react";
import {
  PanelLeftOpen,
  UserCircle2,
  LogOut,
  Bell,
  AlertTriangle,
  RefreshCw,
  X,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import { INITIAL_SPAREPARTS } from "./admin/adminData";
import AdminSidebar from "./admin/AdminSidebar";
import AdminDashboard from "./admin/AdminDashboard";
import AdminStokMobil from "./admin/AdminStokMobil";
import AdminStokSparepart from "./admin/AdminStokSparepart";
import AdminNotifikasi from "./admin/AdminNotifikasi";
import AdminLaporan from "./admin/AdminLaporan";
import AdminInfoContact from "./admin/AdminInfoContact";
import AdminUpdateBrosur from "./admin/AdminUpdateBrosur";
import AdminBookingServis from "./admin/AdminBookingServis";
import AdminVoucher from "./admin/AdminVoucher";
import ModalPortal from "./ModalPortal";
import {
  SERVICE_BOOKINGS_STORAGE_KEY,
  SERVICE_BOOKINGS_EVENT,
  VOUCHER_CLAIMS_STORAGE_KEY,
  VOUCHER_CLAIMS_EVENT,
  loadLocalList,
  saveLocalList,
} from "../lib/serviceVoucherData";
import {
  BROCHURE_DOWNLOADS_EVENT,
  BROCHURE_DOWNLOADS_STORAGE_KEY,
  fetchBrochureDownloads,
  loadBrochureDownloads,
  markAllBrochureDownloadsRead,
  markBrochureDownloadRead,
} from "../lib/brochureConfig";
import {
  DashboardCardsSkeleton,
  NotificationListSkeleton,
  TablePanelSkeleton,
} from "./Skeletons";

export default function AdminPage({
  cars,
  setCars,
  bookings,
  currentUser,
  handleLogout,
  handleAddCar,
  handleDeleteCar,
  handleUpdateBookingStatus,
  newCarForm,
  setNewCarForm,
  onUpdateCarStock,
  onRefreshSharedData,
  stockSyncTick = 0,
  showToast,
  contacts = [],
  onAddContact,
  onUpdateContact,
  onDeleteContact,
  testDriveLocations = [],
  onAddTestLocation,
  onUpdateTestLocation,
  onDeleteTestLocation,
  vouchers = [],
  onAddVoucher,
  onUpdateVoucher,
  onDeleteVoucher,
}) {
  const [adminTab, setAdminTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true,
  );
  const [spareparts, setSpareparts] = useState(
    isSupabaseConfigured ? [] : INITIAL_SPAREPARTS,
  );
  const [requests, setRequests] = useState([]);
  const [brochureDownloads, setBrochureDownloads] = useState(() =>
    loadBrochureDownloads(),
  );
  const [serviceBookings, setServiceBookings] = useState(() =>
    loadLocalList(SERVICE_BOOKINGS_STORAGE_KEY, []),
  );
  const [voucherClaims, setVoucherClaims] = useState(() =>
    loadLocalList(VOUCHER_CLAIMS_STORAGE_KEY, []),
  );
  const [transactions, setTransactions] = useState([]);
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(isSupabaseConfigured);
  const [confirmState, setConfirmState] = useState(null);
  const [isConfirmLoading, setIsConfirmLoading] = useState(false);

  const requestConfirm = ({
    title = "Konfirmasi Tindakan Admin",
    message = "Apakah Anda yakin ingin melanjutkan tindakan ini?",
    confirmLabel = "Ya, Lanjutkan",
    cancelLabel = "Batal",
    tone = "danger",
    closeBeforeRun = false,
    onConfirm,
  }) => {
    setConfirmState({
      title,
      message,
      confirmLabel,
      cancelLabel,
      tone,
      closeBeforeRun,
      onConfirm,
    });
  };

  const executeConfirm = async () => {
    if (!confirmState?.onConfirm || isConfirmLoading) return;
    const action = confirmState.onConfirm;
    const shouldCloseBeforeRun = Boolean(confirmState.closeBeforeRun);
    if (shouldCloseBeforeRun) {
      setConfirmState(null);
      setTimeout(() => {
        action();
      }, 90);
      return;
    }
    setIsConfirmLoading(true);
    try {
      await action();
    } finally {
      setIsConfirmLoading(false);
      setConfirmState(null);
    }
  };

  const fetchAdminTables = useCallback(async ({ showSkeleton = false } = {}) => {
    if (!isSupabaseConfigured) return;
    if (showSkeleton) setIsLoadingAdmin(true);
    try {
      const [partsRes, reqRes, trxRes, dlList, srvRes, claimRes] =
        await Promise.all([
          supabase
            .from("spareparts")
            .select("*")
            .order("id", { ascending: false }),
          supabase
            .from("item_requests")
            .select("*")
            .order("id", { ascending: false }),
          supabase
            .from("stock_transactions")
            .select("*")
            .order("id", { ascending: false }),
          fetchBrochureDownloads(),
          supabase
            .from("service_bookings")
            .select("*")
            .order("id", { ascending: false }),
          supabase
            .from("voucher_claims")
            .select("*")
            .order("id", { ascending: false }),
        ]);

      if (partsRes.data) setSpareparts(partsRes.data);
      if (reqRes.data) setRequests(reqRes.data);
      if (trxRes.data) setTransactions(trxRes.data);
      if (dlList) setBrochureDownloads(dlList);
      if (!srvRes.error && srvRes.data) {
        setServiceBookings(srvRes.data);
      } else {
        setServiceBookings(loadLocalList(SERVICE_BOOKINGS_STORAGE_KEY, []));
      }
      if (!claimRes.error && claimRes.data) {
        setVoucherClaims(claimRes.data);
      } else {
        setVoucherClaims(loadLocalList(VOUCHER_CLAIMS_STORAGE_KEY, []));
      }
    } catch (err) {
      console.error("Gagal mengambil data admin:", err);
    } finally {
      setIsLoadingAdmin(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminTables({ showSkeleton: true });
  }, [fetchAdminTables, stockSyncTick]);

  // Realtime notifikasi masuk untuk Admin
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel("admin-live-notifs")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "item_requests" },
        (payload) => {
          const newReq = payload.new;
          if (!newReq) return;
          setRequests((prev) =>
            prev.some((r) => r.id === newReq.id) ? prev : [newReq, ...prev],
          );
          if (showToast) {
            showToast(
              `Notifikasi baru: ${newReq.customer_name} mengajukan ${newReq.item_name}!`,
            );
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "bookings" },
        (payload) => {
          const newBooking = payload.new;
          if (!newBooking) return;
          if (onRefreshSharedData) onRefreshSharedData();
          if (showToast) {
            showToast(
              `Booking Test Drive baru: ${newBooking.customer_name} (${newBooking.car_name})!`,
            );
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "brochure_downloads" },
        (payload) => {
          const dl = payload.new;
          if (!dl) return;
          setBrochureDownloads((prev) =>
            prev.some((d) => String(d.id) === String(dl.id))
              ? prev
              : [dl, ...prev],
          );
          if (showToast) {
            showToast(
              `Notifikasi Brosur: ${dl.customer_name} mengunduh E-Brosur ${dl.car_name}!`,
            );
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "service_bookings" },
        (payload) => {
          const sb = payload.new;
          if (!sb) return;
          setServiceBookings((prev) =>
            prev.some((s) => String(s.id) === String(sb.id))
              ? prev
              : [sb, ...prev],
          );
          if (showToast) {
            showToast(
              `Booking Servis baru: ${sb.customer_name} (${sb.vehicle_type})!`,
            );
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "voucher_claims" },
        (payload) => {
          const vc = payload.new;
          if (!vc) return;
          setVoucherClaims((prev) =>
            prev.some((c) => String(c.id) === String(vc.id))
              ? prev
              : [vc, ...prev],
          );
          if (showToast) {
            showToast(
              `Klaim Voucher baru: ${vc.customer_name} (${vc.voucher_code})!`,
            );
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync lokal / lintas tab untuk notifikasi download brosur, service bookings & klaim voucher
  useEffect(() => {
    const syncLocalDownloads = () => {
      setBrochureDownloads(loadBrochureDownloads());
    };
    const syncLocalServices = () => {
      setServiceBookings(loadLocalList(SERVICE_BOOKINGS_STORAGE_KEY, []));
    };
    const syncLocalClaims = () => {
      setVoucherClaims(loadLocalList(VOUCHER_CLAIMS_STORAGE_KEY, []));
    };
    const handleStorage = (e) => {
      if (e.key === BROCHURE_DOWNLOADS_STORAGE_KEY) {
        syncLocalDownloads();
      } else if (e.key === SERVICE_BOOKINGS_STORAGE_KEY) {
        syncLocalServices();
      } else if (e.key === VOUCHER_CLAIMS_STORAGE_KEY) {
        syncLocalClaims();
      }
    };
    window.addEventListener(BROCHURE_DOWNLOADS_EVENT, syncLocalDownloads);
    window.addEventListener(SERVICE_BOOKINGS_EVENT, syncLocalServices);
    window.addEventListener(VOUCHER_CLAIMS_EVENT, syncLocalClaims);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(BROCHURE_DOWNLOADS_EVENT, syncLocalDownloads);
      window.removeEventListener(SERVICE_BOOKINGS_EVENT, syncLocalServices);
      window.removeEventListener(VOUCHER_CLAIMS_EVENT, syncLocalClaims);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const appendTransaction = (trx) => {
    if (!trx) return;
    setTransactions((prev) => [trx, ...prev]);
  };

  const handleQuickStockTransaction = async ({
    itemType,
    itemId,
    transactionType,
    quantity,
    note,
  }) => {
    const qty = Number(quantity);
    if (!itemId || !qty || qty < 1) {
      showToast("Pilih barang dan masukkan jumlah minimal 1!", "error");
      return false;
    }

    const delta = transactionType === "Masuk" ? qty : -qty;

    if (itemType === "Mobil") {
      const target = cars.find((c) => Number(c.id) === Number(itemId));
      if (!target) return false;
      if (Number(target.stock || 0) + delta < 0) {
        showToast(
          `Stok mobil tidak mencukupi. Stok tersedia: ${target.stock} unit.`,
          "error",
        );
        return false;
      }
    } else {
      const target = spareparts.find((p) => Number(p.id) === Number(itemId));
      if (!target) return false;
      if (Number(target.stock || 0) + delta < 0) {
        showToast(
          `Stok sparepart tidak mencukupi. Stok tersedia: ${target.stock} pcs.`,
          "error",
        );
        return false;
      }
    }

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc("adjust_inventory_stock", {
        p_item_type: itemType,
        p_item_id: Number(itemId),
        p_delta: delta,
        p_note: note || "",
      });

      if (error) {
        showToast("Gagal mencatat transaksi: " + error.message, "error");
        return false;
      }

      if (data) {
        if (itemType === "Mobil" && setCars) {
          setCars((prev) =>
            prev.map((c) =>
              Number(c.id) === Number(itemId)
                ? { ...c, stock: data.new_stock }
                : c,
            ),
          );
        } else if (itemType === "Sparepart") {
          setSpareparts((prev) =>
            prev.map((p) =>
              Number(p.id) === Number(itemId)
                ? { ...p, stock: data.new_stock }
                : p,
            ),
          );
        }
        appendTransaction(data.transaction);
      }
    } else {
      if (itemType === "Mobil" && setCars) {
        setCars((prev) =>
          prev.map((c) =>
            Number(c.id) === Number(itemId)
              ? { ...c, stock: Math.max(0, Number(c.stock || 0) + delta) }
              : c,
          ),
        );
      } else {
        setSpareparts((prev) =>
          prev.map((p) =>
            Number(p.id) === Number(itemId)
              ? { ...p, stock: Math.max(0, Number(p.stock || 0) + delta) }
              : p,
          ),
        );
      }
    }

    showToast(`Transaksi barang ${transactionType.toLowerCase()} berhasil dicatat!`);
    return true;
  };

  const handleUpdateCar = async (updatedCar) => {
    const prevCar = cars.find((c) => c.id === updatedCar.id);
    const prevStock = Number(prevCar?.stock ?? updatedCar.stock);
    const payload = {
      name: updatedCar.name,
      category: updatedCar.category,
      price: Number(updatedCar.price),
      range_or_engine: updatedCar.range_or_engine,
      transmission: updatedCar.transmission,
      seats: updatedCar.seats,
      stock: Math.max(0, Number(updatedCar.stock)),
      badge: updatedCar.badge,
      image: updatedCar.image,
      description: updatedCar.description,
    };

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from("cars")
        .update(payload)
        .eq("id", updatedCar.id);

      if (error) {
        showToast("Gagal memperbarui data mobil: " + error.message, "error");
        return false;
      }

      const diff = payload.stock - prevStock;
      if (diff !== 0) {
        const { data: trxData } = await supabase
          .from("stock_transactions")
          .insert([
            {
              item_type: "Mobil",
              item_code: `MBL-${updatedCar.id}`,
              item_name: payload.name,
              transaction_type: diff > 0 ? "Masuk" : "Keluar",
              quantity: Math.abs(diff),
              note: "Penyesuaian stok via edit unit mobil",
            },
          ])
          .select()
          .single();
        if (trxData) appendTransaction(trxData);
      }
    }

    if (setCars) {
      setCars(
        cars.map((c) => (c.id === updatedCar.id ? { ...c, ...payload } : c)),
      );
    }
    showToast(`Data unit ${updatedCar.name} berhasil diperbarui!`);
    return true;
  };

  // Admin menandai notifikasi sudah dibaca
  const handleMarkAdminRead = async (reqId) => {
    if (isSupabaseConfigured) {
      await supabase
        .from("item_requests")
        .update({ admin_read: true })
        .eq("id", reqId);
    }
    setRequests(
      requests.map((r) => (r.id === reqId ? { ...r, admin_read: true } : r)),
    );
  };

  // Admin membalas permintaan barang Customer secara atomik (validasi stok + update stok + catat transaksi)
  const handleReplyRequest = async (req, decision, replyNote) => {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc("process_item_request", {
        p_request_id: req.id,
        p_decision: decision,
        p_admin_reply: replyNote || "",
      });

      if (error) {
        showToast(error.message || "Gagal memproses permintaan.", "error");
        return;
      }

      if (data?.request) {
        setRequests((prev) =>
          prev.map((r) => (r.id === req.id ? data.request : r)),
        );
      }

      if (decision === "Disetujui" && data?.new_stock !== null && data?.new_stock !== undefined) {
        if (req.item_type === "Mobil" && setCars) {
          setCars((prev) =>
            prev.map((c) =>
              (req.item_id && Number(c.id) === Number(req.item_id)) ||
              c.name === req.item_name
                ? { ...c, stock: data.new_stock }
                : c,
            ),
          );
        } else if (req.item_type === "Sparepart") {
          setSpareparts((prev) =>
            prev.map((p) =>
              (req.item_id && Number(p.id) === Number(req.item_id)) ||
              p.code === req.item_code ||
              p.name === req.item_name
                ? { ...p, stock: data.new_stock }
                : p,
            ),
          );
        }
        if (data?.transaction) {
          appendTransaction(data.transaction);
        }
      }

      showToast(
        `Permintaan ${req.item_name} telah ${decision.toLowerCase()}!`,
      );
      return;
    }

    // Fallback mode lokal tanpa Supabase
    if (decision === "Disetujui") {
      if (req.item_type === "Mobil") {
        const targetCar = cars.find((c) => c.name === req.item_name);
        if (targetCar && Number(targetCar.stock) < Number(req.quantity)) {
          showToast(
            `Stok mobil tidak mencukupi. Tersedia: ${targetCar.stock} unit.`,
            "error",
          );
          return;
        }
        if (targetCar) {
          const newStock = Number(targetCar.stock) - Number(req.quantity);
          setCars(
            cars.map((c) =>
              c.id === targetCar.id ? { ...c, stock: newStock } : c,
            ),
          );
        }
      } else {
        const targetPart = spareparts.find(
          (p) => p.code === req.item_code || p.name === req.item_name,
        );
        if (targetPart && Number(targetPart.stock) < Number(req.quantity)) {
          showToast(
            `Stok sparepart tidak mencukupi. Tersedia: ${targetPart.stock} pcs.`,
            "error",
          );
          return;
        }
        if (targetPart) {
          const newStock = Number(targetPart.stock) - Number(req.quantity);
          setSpareparts(
            spareparts.map((p) =>
              p.id === targetPart.id ? { ...p, stock: newStock } : p,
            ),
          );
        }
      }

      appendTransaction({
        id: Date.now(),
        item_type: req.item_type,
        item_code: req.item_code || "-",
        item_name: req.item_name,
        transaction_type: "Keluar",
        quantity: Number(req.quantity),
        note: `Order disetujui untuk ${req.customer_name}`,
        created_at: new Date().toISOString(),
      });
    }

    setRequests(
      requests.map((r) =>
        r.id === req.id
          ? {
              ...r,
              status: decision,
              admin_reply: replyNote,
              admin_read: true,
              customer_read: false,
            }
          : r,
      ),
    );
    showToast(`Permintaan ${req.item_name} telah ${decision.toLowerCase()}!`);
  };

  const carCategories = ["Electric Vehicle", "SUV", "MPV"];
  const partCategories = [
    "Komponen EV & Baterai",
    "Mesin & Oli",
    "Rem & Kaki-Kaki",
    "Filter & Aksesoris",
  ];

  const totalCarUnits = cars.reduce((sum, c) => sum + Number(c.stock || 0), 0);
  const totalSparepartUnits = spareparts.reduce(
    (sum, p) => sum + Number(p.stock || 0),
    0,
  );
  const unreadNotifCount =
    requests.filter((r) => !r.admin_read).length +
    brochureDownloads.filter((d) => !d.admin_read).length +
    serviceBookings.filter((s) => !s.admin_read).length +
    voucherClaims.filter((c) => !c.admin_read).length;
  const pendingRequestsCount = requests.filter(
    (r) => r.status === "Pending",
  ).length;
  const pendingBookingsCount = bookings.filter(
    (b) => b.status === "Pending",
  ).length;
  const pendingServiceCount = serviceBookings.filter(
    (s) => s.status === "Pending",
  ).length;

  const switchAdminTab = (tab) => {
    setAdminTab(tab);
    if (tab === "notifikasi") {
      setBrochureDownloads(loadBrochureDownloads());
      setServiceBookings(loadLocalList(SERVICE_BOOKINGS_STORAGE_KEY, []));
      setVoucherClaims(loadLocalList(VOUCHER_CLAIMS_STORAGE_KEY, []));
    }
    if (
      tab === "notifikasi" ||
      tab === "laporan" ||
      tab === "stok-sparepart" ||
      tab === "booking-servis" ||
      tab === "kupon-voucher"
    ) {
      fetchAdminTables({ showSkeleton: true });
    }
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const handleRefreshAdmin = async () => {
    await fetchAdminTables({ showSkeleton: true });
    const latestDownloads = await fetchBrochureDownloads();
    setBrochureDownloads(latestDownloads);
    if (onRefreshSharedData) await onRefreshSharedData();
    showToast("Data Admin & notifikasi berhasil diperbarui!");
  };

  const handleMarkBrochureRead = async (downloadId) => {
    const updated = await markBrochureDownloadRead(downloadId);
    setBrochureDownloads(updated);
  };

  const handleUpdateServiceStatus = async (
    serviceId,
    newStatus,
    replyNote = "",
  ) => {
    if (isSupabaseConfigured && typeof serviceId === "number") {
      await supabase
        .from("service_bookings")
        .update({
          status: newStatus,
          admin_reply: replyNote,
          admin_read: true,
          customer_read: false,
        })
        .eq("id", serviceId);
    }
    const updateList = (list) =>
      list.map((s) =>
        String(s.id) === String(serviceId)
          ? {
              ...s,
              status: newStatus,
              admin_reply: replyNote,
              admin_read: true,
              customer_read: false,
            }
          : s,
      );
    setServiceBookings(updateList);
    saveLocalList(
      SERVICE_BOOKINGS_STORAGE_KEY,
      SERVICE_BOOKINGS_EVENT,
      updateList(loadLocalList(SERVICE_BOOKINGS_STORAGE_KEY, [])),
    );
    showToast?.(`Status Booking Servis diubah menjadi ${newStatus}.`);
  };

  const confirmUpdateServiceStatus = (serviceId, newStatus, replyNote = "") => {
    const target = serviceBookings.find((s) => String(s.id) === String(serviceId));
    const actionLabel =
      newStatus === "Confirmed"
        ? "menyetujui"
        : newStatus === "Completed"
          ? "menandai selesai"
          : "menolak";
    requestConfirm({
      title:
        newStatus === "Confirmed"
          ? "Setujui Booking Servis?"
          : newStatus === "Completed"
            ? "Tandai Servis Selesai?"
            : "Tolak Booking Servis?",
      message: `Apakah Anda yakin ingin ${actionLabel} jadwal servis ${target?.vehicle_type || "unit"} atas nama ${target?.customer_name || "customer"}?`,
      confirmLabel:
        newStatus === "Rejected" ? "Ya, Tolak" : "Ya, Konfirmasi",
      tone: newStatus === "Rejected" ? "danger" : "primary",
      onConfirm: () =>
        handleUpdateServiceStatus(serviceId, newStatus, replyNote),
    });
  };

  const confirmMarkClaimUsed = (claim) => {
    requestConfirm({
      title: "Tandai Voucher Sudah Digunakan?",
      message: `Tandai kode klaim "${claim.claim_code}" milik ${claim.customer_name} sudah ditukarkan?`,
      confirmLabel: "Ya, Tandai Dipakai",
      tone: "primary",
      onConfirm: async () => {
        if (isSupabaseConfigured && typeof claim.id === "number") {
          await supabase
            .from("voucher_claims")
            .update({
              status: "Digunakan",
              used_in: claim.used_in || "Showroom Kramat Jati",
              admin_read: true,
            })
            .eq("id", claim.id);
        }
        const updateClaims = (list) =>
          list.map((c) =>
            String(c.id) === String(claim.id)
              ? {
                  ...c,
                  status: "Digunakan",
                  used_in: c.used_in || "Showroom Kramat Jati",
                  admin_read: true,
                }
              : c,
          );
        setVoucherClaims(updateClaims);
        saveLocalList(
          VOUCHER_CLAIMS_STORAGE_KEY,
          VOUCHER_CLAIMS_EVENT,
          updateClaims(loadLocalList(VOUCHER_CLAIMS_STORAGE_KEY, [])),
        );
        showToast?.(`Voucher ${claim.claim_code} ditandai sudah digunakan.`);
      },
    });
  };

  const confirmMarkAllAdminRead = () => {
    requestConfirm({
      title: "Tandai Semua Notifikasi Dibaca?",
      message: `Apakah Anda yakin menandai seluruh ${unreadNotifCount} notifikasi sudah dibaca?`,
      confirmLabel: "Ya, Tandai Semua",
      tone: "primary",
      onConfirm: async () => {
        if (isSupabaseConfigured) {
          await Promise.all([
            supabase
              .from("item_requests")
              .update({ admin_read: true })
              .eq("admin_read", false),
            supabase
              .from("service_bookings")
              .update({ admin_read: true })
              .eq("admin_read", false),
            supabase
              .from("voucher_claims")
              .update({ admin_read: true })
              .eq("admin_read", false),
          ]);
        }
        setRequests((prev) => prev.map((r) => ({ ...r, admin_read: true })));
        setServiceBookings((prev) =>
          prev.map((s) => ({ ...s, admin_read: true })),
        );
        setVoucherClaims((prev) =>
          prev.map((c) => ({ ...c, admin_read: true })),
        );
        const updatedDl = await markAllBrochureDownloadsRead();
        setBrochureDownloads(updatedDl);
        showToast("Semua notifikasi ditandai sudah dibaca.");
      },
    });
  };

  const confirmLogout = () => {
    requestConfirm({
      title: "Keluar dari Panel Admin?",
      message:
        "Apakah Anda yakin ingin keluar (Logout) dari sesi Administrator sekarang?",
      confirmLabel: "Ya, Logout",
      tone: "danger",
      onConfirm: () => handleLogout(),
    });
  };

  const confirmUpdateBookingStatus = (id, newStatus) => {
    const target = bookings.find((b) => b.id === id);
    const isApprove = newStatus === "Confirmed";
    requestConfirm({
      title: isApprove
        ? "Setujui Jadwal Test Drive?"
        : "Tolak Jadwal Test Drive?",
      message: `Apakah Anda yakin ingin ${isApprove ? "menyetujui" : "menolak"} booking test drive ${target?.car_name || "unit ini"} atas nama ${target?.customer_name || "customer"}?`,
      confirmLabel: isApprove ? "Ya, Setujui" : "Ya, Tolak",
      tone: isApprove ? "primary" : "danger",
      onConfirm: () => handleUpdateBookingStatus(id, newStatus),
    });
  };

  const confirmReplyRequest = (req, decision, replyNote) => {
    const isApprove = decision === "Disetujui";
    requestConfirm({
      title: isApprove
        ? "Setujui Pembelian & Kurangi Stok?"
        : "Tolak Permintaan Customer?",
      message: isApprove
        ? `Apakah Anda yakin menyetujui ${req.quantity} ${req.item_type === "Mobil" ? "unit" : "pcs"} "${req.item_name}" untuk ${req.customer_name}? Stok gudang akan langsung berkurang.`
        : `Apakah Anda yakin menolak permintaan "${req.item_name}" dari ${req.customer_name}?`,
      confirmLabel: isApprove ? "Ya, Setujui" : "Ya, Tolak",
      tone: isApprove ? "primary" : "danger",
      onConfirm: () => handleReplyRequest(req, decision, replyNote),
    });
  };

  const confirmMarkAdminRead = (reqId) => {
    requestConfirm({
      title: "Tandai Notifikasi Sudah Dibaca?",
      message:
        "Apakah Anda yakin ingin menandai permintaan barang ini sudah dibaca?",
      confirmLabel: "Ya, Tandai Dibaca",
      tone: "primary",
      onConfirm: () => handleMarkAdminRead(reqId),
    });
  };

  const confirmAddCar = (e, onSuccess) => {
    e?.preventDefault?.();
    if (!newCarForm.name || !newCarForm.price) {
      showToast("Nama mobil dan harga wajib diisi!", "error");
      return;
    }
    requestConfirm({
      title: "Tambah Unit Mobil Baru?",
      message: `Apakah Anda yakin ingin menambahkan "${newCarForm.name}" (${newCarForm.category}, stok ${Number(newCarForm.stock || 0)}) ke database showroom?`,
      confirmLabel: "Ya, Tambah Mobil",
      tone: "primary",
      onConfirm: async () => {
        const ok = await handleAddCar();
        if (ok !== false && onSuccess) onSuccess();
      },
    });
  };

  const confirmDeleteCar = (id) => {
    const target = cars.find((c) => c.id === id);
    requestConfirm({
      title: "Hapus Unit Mobil?",
      message: `Apakah Anda yakin ingin menghapus permanen unit "${target?.name || "mobil ini"}" dari daftar showroom?`,
      confirmLabel: "Ya, Hapus Unit",
      tone: "danger",
      onConfirm: () => handleDeleteCar(id),
    });
  };

  const confirmUpdateCarStock = (id, delta) => {
    const target = cars.find((c) => c.id === id);
    const isAdd = delta > 0;
    requestConfirm({
      title: isAdd ? "Tambah Stok Mobil?" : "Kurangi Stok Mobil?",
      message: `Apakah Anda yakin ingin ${isAdd ? `menambah +${delta}` : `mengurangi ${delta}`} unit stok "${target?.name || "mobil ini"}"? Perubahan akan tercatat di laporan gudang.`,
      confirmLabel: isAdd ? "Ya, Tambah Stok" : "Ya, Kurangi Stok",
      tone: isAdd ? "primary" : "danger",
      onConfirm: () => onUpdateCarStock(id, delta),
    });
  };

  const getPageTitle = () => {
    if (adminTab === "dashboard") return "Dashboard Utama Admin";
    if (adminTab === "notifikasi") return "Notifikasi Permintaan Barang";
    if (adminTab === "stok-mobil") return "Manajemen Stok Mobil";
    if (adminTab === "stok-sparepart") return "Manajemen Stok Sparepart";
    if (adminTab === "laporan") return "Laporan Gudang & Grafik";
    if (adminTab === "booking-servis") return "Booking Servis Pelanggan";
    if (adminTab === "kupon-voucher") return "Manajemen Kupon & Voucher";
    if (adminTab === "info-contact") return "Info Contact Showroom";
    if (adminTab === "update-brosur") return "Update E-Brosur & Form User";
    return "Panel Admin";
  };

  return (
    <div className="min-h-screen flex bg-stone-50 text-slate-800 print:block print:bg-white print:min-h-0">
      <AdminSidebar
        adminTab={adminTab}
        switchAdminTab={switchAdminTab}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        totalCarUnits={totalCarUnits}
        totalSparepartUnits={totalSparepartUnits}
        unreadNotifCount={unreadNotifCount}
        pendingServiceCount={pendingServiceCount}
        vouchersCount={vouchers.length}
        handleLogout={confirmLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* NAVBAR ATAS ADMIN */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3.5 sm:px-8 py-3 sm:py-3.5 print:hidden">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
              {!isSidebarOpen && (
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(true)}
                  className="p-2 rounded-lg border border-slate-200 bg-stone-50 hover:bg-slate-100 text-slate-700 transition flex items-center gap-2 text-xs font-medium shrink-0"
                  title="Tampilkan Sidebar"
                >
                  <PanelLeftOpen className="w-4 h-4" />
                  <span className="hidden sm:inline">Menu</span>
                </button>
              )}

              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-sm sm:text-base text-slate-900 leading-tight truncate">
                  {getPageTitle()}
                </h2>
                <span className="hidden sm:block text-[11px] text-slate-500 truncate">
                  Panel Pengelolaan Showroom Wuling
                </span>
              </div>
            </div>

            {/* KANAN ATAS: REFRESH + LONCENG NOTIF + ICON PROFIL + NAMA AKUN + LOGOUT */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleRefreshAdmin}
                disabled={isLoadingAdmin}
                className="p-2 sm:p-2.5 rounded-xl bg-stone-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition"
                title="Muat ulang data & notifikasi"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoadingAdmin ? "animate-spin" : ""}`}
                />
              </button>

              <button
                onClick={() => switchAdminTab("notifikasi")}
                className="relative p-2 sm:p-2.5 rounded-xl bg-stone-50 hover:bg-red-50 border border-slate-200 text-slate-700 hover:text-red-600 transition"
                title="Notifikasi Permintaan Barang"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-50 border border-slate-200">
                <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0">
                  <UserCircle2 className="w-4 h-4" />
                </div>
                <div className="text-left leading-tight">
                  <span className="text-xs font-bold text-slate-900 block">
                    {currentUser?.name || "Admin Showroom"}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {currentUser?.email || "Administrator"}
                  </span>
                </div>
              </div>

              <button
                onClick={confirmLogout}
                className="px-2.5 sm:px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5 transition shrink-0"
                title="Keluar dari akun Admin"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main
          key={adminTab}
          className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 space-y-8 animate-enter print:p-0 print:max-w-none print:space-y-0"
        >
          {isLoadingAdmin ? (
            adminTab === "notifikasi" ? (
              <NotificationListSkeleton count={3} />
            ) : adminTab === "stok-mobil" ||
              adminTab === "stok-sparepart" ||
              adminTab === "kupon-voucher" ||
              adminTab === "booking-servis" ||
              adminTab === "laporan" ? (
              <TablePanelSkeleton rows={5} />
            ) : (
              <DashboardCardsSkeleton count={4} />
            )
          ) : (
            <>
              {adminTab === "dashboard" && (
                <AdminDashboard
                  cars={cars}
                  spareparts={spareparts}
                  bookings={bookings}
                  serviceBookings={serviceBookings}
                  requests={requests}
                  testDriveLocations={testDriveLocations}
                  onAddTestLocation={onAddTestLocation}
                  onUpdateTestLocation={onUpdateTestLocation}
                  onDeleteTestLocation={onDeleteTestLocation}
                  carCategories={carCategories}
                  partCategories={partCategories}
                  totalCarUnits={totalCarUnits}
                  totalSparepartUnits={totalSparepartUnits}
                  unreadNotifCount={unreadNotifCount}
                  pendingRequestsCount={pendingRequestsCount}
                  pendingBookingsCount={pendingBookingsCount}
                  pendingServiceCount={pendingServiceCount}
                  switchAdminTab={switchAdminTab}
                  handleUpdateBookingStatus={confirmUpdateBookingStatus}
                  onUpdateServiceStatus={confirmUpdateServiceStatus}
                  requestConfirm={requestConfirm}
                  showToast={showToast}
                />
              )}

              {adminTab === "notifikasi" && (
                <AdminNotifikasi
                  requests={requests}
                  brochureDownloads={brochureDownloads}
                  bookings={bookings}
                  serviceBookings={serviceBookings}
                  voucherClaims={voucherClaims}
                  cars={cars}
                  spareparts={spareparts}
                  onReplyRequest={confirmReplyRequest}
                  onMarkAdminRead={confirmMarkAdminRead}
                  onMarkBrochureRead={handleMarkBrochureRead}
                  onMarkAllAdminRead={confirmMarkAllAdminRead}
                  onUpdateBookingStatus={confirmUpdateBookingStatus}
                  onUpdateServiceStatus={confirmUpdateServiceStatus}
                />
              )}

              {adminTab === "stok-mobil" && (
                <AdminStokMobil
                  cars={cars}
                  carCategories={carCategories}
                  newCarForm={newCarForm}
                  setNewCarForm={setNewCarForm}
                  handleAddCar={confirmAddCar}
                  handleDeleteCar={confirmDeleteCar}
                  onUpdateCarStock={confirmUpdateCarStock}
                  onUpdateCar={handleUpdateCar}
                  requestConfirm={requestConfirm}
                />
              )}

              {adminTab === "stok-sparepart" && (
                <AdminStokSparepart
                  spareparts={spareparts}
                  setSpareparts={setSpareparts}
                  partCategories={partCategories}
                  onTransactionLogged={appendTransaction}
                  requestConfirm={requestConfirm}
                  showToast={showToast}
                />
              )}

              {adminTab === "laporan" && (
                <AdminLaporan
                  cars={cars}
                  spareparts={spareparts}
                  transactions={transactions}
                  onQuickStockTransaction={handleQuickStockTransaction}
                  requestConfirm={requestConfirm}
                  showToast={showToast}
                />
              )}

              {adminTab === "booking-servis" && (
                <AdminBookingServis
                  serviceBookings={serviceBookings}
                  onUpdateServiceStatus={confirmUpdateServiceStatus}
                />
              )}

              {adminTab === "kupon-voucher" && (
                <AdminVoucher
                  vouchers={vouchers}
                  voucherClaims={voucherClaims}
                  onAddVoucher={onAddVoucher}
                  onUpdateVoucher={onUpdateVoucher}
                  onDeleteVoucher={onDeleteVoucher}
                  onMarkClaimUsed={confirmMarkClaimUsed}
                  requestConfirm={requestConfirm}
                  showToast={showToast}
                />
              )}

              {adminTab === "info-contact" && (
                <AdminInfoContact
                  contacts={contacts}
                  onAddContact={onAddContact}
                  onUpdateContact={onUpdateContact}
                  onDeleteContact={onDeleteContact}
                  requestConfirm={requestConfirm}
                  showToast={showToast}
                />
              )}

              {adminTab === "update-brosur" && (
                <AdminUpdateBrosur
                  cars={cars}
                  requestConfirm={requestConfirm}
                  showToast={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modal Konfirmasi Terpusat untuk Semua Aksi Admin */}
      {confirmState && (
        <ModalPortal
          zClass="z-[100]"
          disableBackdropClose={isConfirmLoading}
          onClose={() => {
            if (!isConfirmLoading) setConfirmState(null);
          }}
        >
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden animate-modal">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    confirmState.tone === "danger"
                      ? "bg-red-50 text-red-600"
                      : "bg-amber-50 text-amber-600"
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Konfirmasi Admin
                  </span>
                  <h4 className="font-bold text-sm text-slate-900">
                    {confirmState.title}
                  </h4>
                </div>
              </div>
              <button
                type="button"
                disabled={isConfirmLoading}
                onClick={() => setConfirmState(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {confirmState.message}
              </p>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isConfirmLoading}
                  onClick={() => setConfirmState(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-stone-50 text-xs font-semibold text-slate-700 transition disabled:opacity-50"
                >
                  {confirmState.cancelLabel || "Batal"}
                </button>
                <button
                  type="button"
                  disabled={isConfirmLoading}
                  onClick={executeConfirm}
                  className={`px-4 py-2.5 rounded-xl text-white text-xs font-semibold transition disabled:opacity-60 ${
                    confirmState.tone === "danger"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-slate-900 hover:bg-slate-800"
                  }`}
                >
                  {isConfirmLoading
                    ? "Memproses..."
                    : confirmState.confirmLabel || "Ya, Lanjutkan"}
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
