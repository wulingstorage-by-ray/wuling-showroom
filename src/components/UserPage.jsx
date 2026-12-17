import React, { useState, useEffect, useCallback } from "react";
import {
  LogOut,
  Calendar,
  Calculator,
  X,
  Search,
  PanelLeftOpen,
  Wrench,
  Sparkles,
  ShieldCheck,
  Zap,
  Gauge,
  Clock,
  ArrowRight,
  Info,
  Phone,
  Eye,
  PackageCheck,
  Bell,
  UserCircle2,
  Send,
  CheckCheck,
  ShoppingBag,
  RefreshCw,
  Printer,
  Boxes,
  MessageCircle,
  FileDown,
  Copy,
  Check,
  MapPin,
  Ticket,
} from "lucide-react";
import {
  supabase,
  isSupabaseConfigured,
  formatRupiah,
} from "../lib/supabaseClient";
import { INITIAL_SPAREPARTS } from "./admin/adminData";
import { INITIAL_CONTACTS, normalizeContact } from "../lib/contactsData";
import {
  INITIAL_TEST_DRIVE_LOCATIONS,
  INITIAL_VOUCHERS,
  SERVICE_BOOKINGS_STORAGE_KEY,
  SERVICE_BOOKINGS_EVENT,
  VOUCHER_CLAIMS_STORAGE_KEY,
  VOUCHER_CLAIMS_EVENT,
  generateClaimCode,
  loadLocalList,
  saveLocalList,
} from "../lib/serviceVoucherData";
import UserSidebar from "./UserSidebar";
import UserBrochureSection from "./UserBrochureSection";
import UserServiceBookingSection from "./UserServiceBookingSection";
import UserVoucherSection from "./UserVoucherSection";
import { getOfficialBrochureAsset } from "../lib/brochureAssets";
import ModalPortal from "./ModalPortal";
import {
  DashboardCardsSkeleton,
  NotificationListSkeleton,
  CatalogGridSkeleton,
  TablePanelSkeleton,
} from "./Skeletons";


export default function UserPage({
  cars,
  bookings,
  contacts = INITIAL_CONTACTS,
  testDriveLocations = INITIAL_TEST_DRIVE_LOCATIONS,
  vouchers = INITIAL_VOUCHERS,
  onVoucherClaimed,
  currentUser,
  handleLogout,
  onCreateBooking,
  onRefreshCatalog,
  showToast,
}) {
  const [activeTab, setActiveTab] = useState("beranda");
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true,
  );
  const [spareparts, setSpareparts] = useState(
    isSupabaseConfigured ? [] : INITIAL_SPAREPARTS,
  );
  const [myRequests, setMyRequests] = useState([]);
  const [serviceBookings, setServiceBookings] = useState(() => {
    const email = (currentUser?.email || "").toLowerCase();
    return loadLocalList(SERVICE_BOOKINGS_STORAGE_KEY, []).filter(
      (s) => !email || (s.customer_email || "").toLowerCase() === email,
    );
  });
  const [voucherClaims, setVoucherClaims] = useState(() => {
    const email = (currentUser?.email || "").toLowerCase();
    return loadLocalList(VOUCHER_CLAIMS_STORAGE_KEY, []).filter(
      (c) => !email || (c.customer_email || "").toLowerCase() === email,
    );
  });
  const [preselectedServiceVoucher, setPreselectedServiceVoucher] =
    useState("");
  const [readBookingIds, setReadBookingIds] = useState(() => {
    try {
      const saved = localStorage.getItem(
        `wuling_read_bookings_${currentUser?.email || "guest"}`,
      );
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isLoadingUserResources, setIsLoadingUserResources] =
    useState(isSupabaseConfigured);

  // Filter Katalog Mobil
  const [selectedCarCat, setSelectedCarCat] = useState("Semua");
  const [carSearch, setCarSearch] = useState("");

  // Filter Katalog Sparepart
  const [selectedPartCat, setSelectedPartCat] = useState("Semua");
  const [partSearch, setPartSearch] = useState("");

  // Cek Ketersediaan Stok Gudang & Kontak WA
  const [stockCheckQuery, setStockCheckQuery] = useState("");
  const [stockCheckType, setStockCheckType] = useState("Semua");
  const [stockCheckStatus, setStockCheckStatus] = useState("Semua");
  const [copiedPhoneId, setCopiedPhoneId] = useState(null);
  const [brochureInitialCar, setBrochureInitialCar] = useState("");
  const [userNotifSearch, setUserNotifSearch] = useState("");
  const [userNotifTypeFilter, setUserNotifTypeFilter] = useState("Semua");

  // Modal Interaktif Detail Mobil & Simulasi Kredit
  const [selectedCar, setSelectedCar] = useState(null);
  const [modalMode, setModalMode] = useState("detail");
  const [creditConfig, setCreditConfig] = useState({
    dpPercent: 20,
    tenorMonths: 36,
  });

  // Modal Interaktif Detail Sparepart
  const [selectedPart, setSelectedPart] = useState(null);

  const activeTestLocations = testDriveLocations.filter(
    (loc) => loc.is_active !== false,
  );
  const selectableTestLocations =
    activeTestLocations.length > 0 ? activeTestLocations : testDriveLocations;

  // Form Test Drive
  const [bookingForm, setBookingForm] = useState({
    car_name: cars[0]?.name || "Wuling Air ev Long Range",
    phone: "",
    booking_date: "",
    booking_time: "10:00",
    test_location: selectableTestLocations[0]?.name || "",
  });

  // Form Pengajuan Barang Customer
  const [orderForm, setOrderForm] = useState({
    item_type: "Sparepart",
    item_name: "",
    quantity: 1,
    payment_method: "Cash",
    voucher_code: "",
    customer_note: "",
  });

  const fetchUserResources = useCallback(
    async ({ showSkeleton = false } = {}) => {
      if (!isSupabaseConfigured) return;
      if (showSkeleton) setIsLoadingUserResources(true);
      try {
        const { data: partsData } = await supabase
          .from("spareparts")
          .select("*")
          .order("id", { ascending: false });
        if (partsData && partsData.length > 0) {
          setSpareparts(partsData);
        }

        if (currentUser?.email) {
          const lowerEmail = currentUser.email.toLowerCase();
          const [reqRes, srvRes, claimRes] = await Promise.all([
            supabase
              .from("item_requests")
              .select("*")
              .eq("customer_email", currentUser.email)
              .order("id", { ascending: false }),
            supabase
              .from("service_bookings")
              .select("*")
              .eq("customer_email", currentUser.email)
              .order("id", { ascending: false }),
            supabase
              .from("voucher_claims")
              .select("*")
              .eq("customer_email", currentUser.email)
              .order("id", { ascending: false }),
          ]);
          if (reqRes.data) setMyRequests(reqRes.data);
          if (!srvRes.error && srvRes.data) {
            setServiceBookings(srvRes.data);
          } else {
            setServiceBookings(
              loadLocalList(SERVICE_BOOKINGS_STORAGE_KEY, []).filter(
                (s) => (s.customer_email || "").toLowerCase() === lowerEmail,
              ),
            );
          }
          if (!claimRes.error && claimRes.data) {
            setVoucherClaims(claimRes.data);
          } else {
            setVoucherClaims(
              loadLocalList(VOUCHER_CLAIMS_STORAGE_KEY, []).filter(
                (c) => (c.customer_email || "").toLowerCase() === lowerEmail,
              ),
            );
          }
        }
      } catch (err) {
        console.error("Gagal memuat data customer:", err);
      } finally {
        setIsLoadingUserResources(false);
      }
    },
    [currentUser?.email],
  );

  useEffect(() => {
    fetchUserResources({ showSkeleton: true });
  }, [fetchUserResources]);

  // Realtime notifikasi update dari Admin (item_requests & bookings)
  useEffect(() => {
    if (!isSupabaseConfigured || !currentUser?.email) return;
    const lowerEmail = currentUser.email.toLowerCase();

    const channel = supabase
      .channel(`user-live-notifs-${lowerEmail}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "item_requests" },
        (payload) => {
          const updated = payload.new;
          if (!updated || (updated.customer_email || "").toLowerCase() !== lowerEmail) {
            return;
          }
          setMyRequests((prev) =>
            prev.some((r) => r.id === updated.id)
              ? prev.map((r) => (r.id === updated.id ? updated : r))
              : [updated, ...prev],
          );
          if (updated.status !== "Pending" && showToast) {
            showToast(
              `Notifikasi: Permintaan ${updated.item_name} ${updated.status.toLowerCase()} oleh Admin!`,
            );
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "bookings" },
        (payload) => {
          const updated = payload.new;
          if (!updated || (updated.customer_email || "").toLowerCase() !== lowerEmail) {
            return;
          }
          if (onRefreshCatalog) onRefreshCatalog();
          if (updated.status !== "Pending" && showToast) {
            showToast(
              `Update Test Drive: ${updated.car_name} (${updated.status})!`,
            );
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "service_bookings" },
        (payload) => {
          const updated = payload.new;
          if (!updated || (updated.customer_email || "").toLowerCase() !== lowerEmail) {
            return;
          }
          setServiceBookings((prev) =>
            prev.some((s) => s.id === updated.id)
              ? prev.map((s) => (s.id === updated.id ? updated : s))
              : [updated, ...prev],
          );
          if (updated.status !== "Pending" && showToast) {
            showToast(
              `Update Booking Servis: ${updated.vehicle_type} (${updated.status})!`,
            );
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.email]);

  useEffect(() => {
    if (cars.length > 0 && !bookingForm.car_name) {
      setBookingForm((prev) => ({ ...prev, car_name: cars[0].name }));
    }
  }, [cars, bookingForm.car_name]);

  useEffect(() => {
    if (
      selectableTestLocations.length > 0 &&
      !selectableTestLocations.some((l) => l.name === bookingForm.test_location)
    ) {
      setBookingForm((prev) => ({
        ...prev,
        test_location: selectableTestLocations[0].name,
      }));
    }
  }, [selectableTestLocations, bookingForm.test_location]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
    if (
      tab === "mobil" ||
      tab === "sparepart" ||
      tab === "cek-stok" ||
      tab === "pengajuan" ||
      tab === "booking-servis" ||
      tab === "kupon-voucher" ||
      tab === "notifikasi"
    ) {
      fetchUserResources({ showSkeleton: true });
      if (onRefreshCatalog) onRefreshCatalog();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectedOrderItem =
    orderForm.item_type === "Sparepart"
      ? spareparts.find((p) => p.name === orderForm.item_name)
      : cars.find((c) => c.name === orderForm.item_name);

  // Mengirim pengajuan pembelian / permintaan barang ke Admin (sinkron stok gudang)
  const handleSubmitOrderRequest = async (e) => {
    e.preventDefault();
    if (!orderForm.item_name || !selectedOrderItem) {
      showToast("Pilih barang yang ingin diajukan terlebih dahulu!", "error");
      return;
    }

    const qty = Math.max(1, Number(orderForm.quantity || 1));
    const availableStock = Number(selectedOrderItem.stock || 0);

    if (availableStock <= 0) {
      showToast(
        `Maaf, stok ${selectedOrderItem.name} saat ini sedang habis.`,
        "error",
      );
      return;
    }

    if (qty > availableStock) {
      showToast(
        orderForm.item_type === "Mobil"
          ? `Maaf, jumlah permintaan unit melebihi ketersediaan stok showroom saat ini.`
          : `Jumlah permintaan melebihi stok tersedia. Stok saat ini: ${availableStock}.`,
        "error",
      );
      return;
    }

    const totalOrderPrice = Number(selectedOrderItem.price || 0) * qty;
    const isCarCredit =
      orderForm.item_type === "Mobil" &&
      orderForm.payment_method === "Kredit / Leasing";
    const effectivePaymentMethod = isCarCredit
      ? `Kredit (DP ${creditConfig.dpPercent}% • ${creditConfig.tenorMonths} Bln • ${formatRupiah(calculateMonthlyInstallment(totalOrderPrice))}/bln)`
      : orderForm.payment_method;

    const selectedClaim = orderForm.voucher_code
      ? voucherClaims.find(
          (c) =>
            String(c.claim_code).toUpperCase() ===
              orderForm.voucher_code.toUpperCase() &&
            c.status === "Tersedia",
        )
      : null;

    const noteWithVoucher = selectedClaim
      ? `[Kupon: ${selectedClaim.voucher_code} / ${selectedClaim.claim_code} - ${selectedClaim.discount_label || selectedClaim.voucher_title}]${orderForm.customer_note ? ` ${orderForm.customer_note}` : ""}`
      : orderForm.customer_note;

    let savedReq = {
      id: Date.now(),
      created_at: new Date().toISOString(),
      customer_name: currentUser?.name || "Customer Wuling",
      customer_email: currentUser?.email || "customer@gmail.com",
      item_type: orderForm.item_type,
      item_id: selectedOrderItem.id,
      item_code:
        orderForm.item_type === "Sparepart"
          ? selectedOrderItem.code
          : `MBL-${selectedOrderItem.id}`,
      item_name: selectedOrderItem.name,
      quantity: qty,
      unit_price: Number(selectedOrderItem.price || 0),
      total_price: totalOrderPrice,
      payment_method: effectivePaymentMethod,
      customer_note: noteWithVoucher,
      status: "Pending",
      admin_reply: "",
      admin_read: false,
      customer_read: true,
    };

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc("submit_item_request", {
        p_item_type: orderForm.item_type,
        p_item_id: Number(selectedOrderItem.id),
        p_quantity: qty,
        p_payment_method: effectivePaymentMethod,
        p_customer_note: noteWithVoucher || "",
        p_customer_name: currentUser?.name || "",
      });

      if (error) {
        showToast("Gagal mengajukan pembelian: " + error.message, "error");
        return;
      }
      if (data) savedReq = data;

      if (selectedClaim) {
        await supabase
          .from("voucher_claims")
          .update({
            status: "Digunakan",
            used_in: `Pengajuan ${savedReq.item_name}`,
          })
          .eq("id", selectedClaim.id);
      }
    }

    if (selectedClaim) {
      const updatedClaims = voucherClaims.map((c) =>
        String(c.id) === String(selectedClaim.id)
          ? {
              ...c,
              status: "Digunakan",
              used_in: `Pengajuan ${savedReq.item_name}`,
            }
          : c,
      );
      setVoucherClaims(updatedClaims);
      const allLocalClaims = loadLocalList(VOUCHER_CLAIMS_STORAGE_KEY, []);
      saveLocalList(
        VOUCHER_CLAIMS_STORAGE_KEY,
        VOUCHER_CLAIMS_EVENT,
        allLocalClaims.map((c) =>
          String(c.id) === String(selectedClaim.id)
            ? {
                ...c,
                status: "Digunakan",
                used_in: `Pengajuan ${savedReq.item_name}`,
              }
            : c,
        ),
      );
    }

    setMyRequests([savedReq, ...myRequests]);
    setOrderForm({
      item_type: "Sparepart",
      item_name: "",
      quantity: 1,
      payment_method: "Cash",
      voucher_code: "",
      customer_note: "",
    });
    showToast(
      `Pengajuan ${savedReq.item_name} (${savedReq.quantity} unit) terkirim ke Admin!`,
    );
  };

  // Handler Booking Servis (Layanan Pelanggan 1-5)
  const handleCreateServiceBooking = async ({
    service_date,
    service_day,
    service_time,
    vehicle_type,
    current_km,
    complaint,
    phone,
    voucher_code,
    voucher_title,
    claim_id,
  }) => {
    const payload = {
      customer_name: currentUser?.name || "Customer Wuling",
      customer_email: currentUser?.email || "customer@gmail.com",
      phone,
      vehicle_type,
      current_km,
      complaint: complaint || "",
      service_date,
      service_day: service_day || "",
      service_time,
      voucher_code: voucher_code || "",
      voucher_title: voucher_title || "",
      status: "Pending",
      admin_reply: "",
      admin_read: false,
      customer_read: true,
    };

    let created = {
      id: Date.now(),
      created_at: new Date().toISOString(),
      ...payload,
    };

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from("service_bookings")
        .insert([payload])
        .select()
        .single();
      if (!error && data) {
        created = data;
      }

      if (claim_id && typeof claim_id === "number") {
        await supabase
          .from("voucher_claims")
          .update({
            status: "Digunakan",
            used_in: `Booking Servis ${vehicle_type}`,
          })
          .eq("id", claim_id);
      }
    }

    const nextServices = [created, ...serviceBookings];
    setServiceBookings(nextServices);
    const allLocalServices = loadLocalList(SERVICE_BOOKINGS_STORAGE_KEY, []);
    saveLocalList(SERVICE_BOOKINGS_STORAGE_KEY, SERVICE_BOOKINGS_EVENT, [
      created,
      ...allLocalServices.filter((s) => String(s.id) !== String(created.id)),
    ]);

    if (claim_id) {
      const markClaim = (list) =>
        list.map((c) =>
          String(c.id) === String(claim_id)
            ? {
                ...c,
                status: "Digunakan",
                used_in: `Booking Servis ${vehicle_type}`,
              }
            : c,
        );
      setVoucherClaims(markClaim);
      saveLocalList(
        VOUCHER_CLAIMS_STORAGE_KEY,
        VOUCHER_CLAIMS_EVENT,
        markClaim(loadLocalList(VOUCHER_CLAIMS_STORAGE_KEY, [])),
      );
    }
    setPreselectedServiceVoucher("");

    showToast(`Booking Servis ${vehicle_type} (${service_date}) berhasil dikirim!`);
    return true;
  };

  // Handler Claim Voucher (Opsi Kupon, Claim Voucher)
  const handleClaimVoucher = async (rawCode, voucherObj = null) => {
    const code = String(rawCode || "").trim().toUpperCase();
    const targetVoucher =
      voucherObj ||
      vouchers.find((v) => String(v.code).toUpperCase() === code);

    if (!targetVoucher || targetVoucher.is_active === false) {
      showToast(
        `Kode kupon "${code}" tidak ditemukan atau sudah tidak aktif.`,
        "error",
      );
      return false;
    }

    const alreadyClaimed = voucherClaims.some(
      (c) =>
        String(c.voucher_code).toUpperCase() ===
        String(targetVoucher.code).toUpperCase(),
    );
    if (alreadyClaimed) {
      showToast(`Voucher ${targetVoucher.code} sudah pernah Anda klaim.`, "error");
      return false;
    }

    const remaining =
      Number(targetVoucher.quota || 0) - Number(targetVoucher.claimed_count || 0);
    if (remaining <= 0) {
      showToast(`Kuota voucher ${targetVoucher.code} sudah habis.`, "error");
      return false;
    }

    const claimPayload = {
      voucher_id: typeof targetVoucher.id === "number" ? targetVoucher.id : null,
      voucher_code: targetVoucher.code,
      voucher_title: targetVoucher.title,
      discount_label: targetVoucher.discount_label || "",
      customer_name: currentUser?.name || "Customer Wuling",
      customer_email: currentUser?.email || "customer@gmail.com",
      phone: bookingForm.phone || "",
      claim_code: generateClaimCode(targetVoucher.code),
      status: "Tersedia",
      used_in: "",
      admin_read: false,
    };

    let createdClaim = {
      id: Date.now(),
      claimed_at: new Date().toISOString(),
      ...claimPayload,
    };

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from("voucher_claims")
        .insert([claimPayload])
        .select()
        .single();
      if (!error && data) {
        createdClaim = data;
      }

      if (typeof targetVoucher.id === "number") {
        await supabase
          .from("vouchers")
          .update({
            claimed_count: Number(targetVoucher.claimed_count || 0) + 1,
          })
          .eq("id", targetVoucher.id);
      }
    }

    setVoucherClaims((prev) => [createdClaim, ...prev]);
    const allLocalClaims = loadLocalList(VOUCHER_CLAIMS_STORAGE_KEY, []);
    saveLocalList(VOUCHER_CLAIMS_STORAGE_KEY, VOUCHER_CLAIMS_EVENT, [
      createdClaim,
      ...allLocalClaims.filter(
        (c) => String(c.id) !== String(createdClaim.id),
      ),
    ]);
    onVoucherClaimed?.(targetVoucher.id);

    showToast(
      `Voucher ${targetVoucher.code} berhasil diklaim! Kode: ${createdClaim.claim_code}`,
    );
    return true;
  };

  const handleMarkServiceRead = async (serviceId) => {
    if (isSupabaseConfigured && typeof serviceId === "number") {
      await supabase
        .from("service_bookings")
        .update({ customer_read: true })
        .eq("id", serviceId);
    }
    setServiceBookings((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, customer_read: true } : s)),
    );
    const localList = loadLocalList(SERVICE_BOOKINGS_STORAGE_KEY, []);
    saveLocalList(
      SERVICE_BOOKINGS_STORAGE_KEY,
      SERVICE_BOOKINGS_EVENT,
      localList.map((s) =>
        s.id === serviceId ? { ...s, customer_read: true } : s,
      ),
    );
  };

  // Customer menandai notifikasi balasan Admin sudah dibaca
  const handleMarkCustomerRead = async (reqId) => {
    if (isSupabaseConfigured) {
      await supabase
        .from("item_requests")
        .update({ customer_read: true })
        .eq("id", reqId);
    }
    setMyRequests(
      myRequests.map((r) =>
        r.id === reqId ? { ...r, customer_read: true } : r,
      ),
    );
  };

  const handleMarkBookingRead = (bookingId) => {
    if (readBookingIds.includes(bookingId)) return;
    const next = [...readBookingIds, bookingId];
    setReadBookingIds(next);
    try {
      localStorage.setItem(
        `wuling_read_bookings_${currentUser?.email || "guest"}`,
        JSON.stringify(next),
      );
    } catch {
      // ignore storage quota errors
    }
  };

  const userBookings = bookings.filter(
    (b) =>
      b.customer_email === currentUser?.email ||
      b.customer_name === currentUser?.name,
  );

  const repliedRequests = myRequests.filter((r) => r.status !== "Pending");
  const decidedBookings = userBookings.filter((b) => b.status !== "Pending");
  const decidedServiceBookings = serviceBookings.filter(
    (s) => s.status !== "Pending",
  );

  const unreadRequestReplies = repliedRequests.filter((r) => !r.customer_read);
  const unreadBookingUpdates = decidedBookings.filter(
    (b) => !readBookingIds.includes(b.id),
  );
  const unreadServiceUpdates = decidedServiceBookings.filter(
    (s) => !s.customer_read,
  );
  const unreadRepliesCount =
    unreadRequestReplies.length +
    unreadBookingUpdates.length +
    unreadServiceUpdates.length;

  const handleMarkAllUserRead = async () => {
    if (isSupabaseConfigured && unreadRequestReplies.length > 0) {
      await supabase
        .from("item_requests")
        .update({ customer_read: true })
        .eq("customer_email", currentUser?.email || "")
        .neq("status", "Pending")
        .eq("customer_read", false);
    }
    if (isSupabaseConfigured && unreadServiceUpdates.length > 0) {
      await supabase
        .from("service_bookings")
        .update({ customer_read: true })
        .eq("customer_email", currentUser?.email || "")
        .neq("status", "Pending")
        .eq("customer_read", false);
    }
    setMyRequests((prev) =>
      prev.map((r) =>
        r.status !== "Pending" ? { ...r, customer_read: true } : r,
      ),
    );
    setServiceBookings((prev) =>
      prev.map((s) =>
        s.status !== "Pending" ? { ...s, customer_read: true } : s,
      ),
    );
    const mergedBookingIds = Array.from(
      new Set([...readBookingIds, ...decidedBookings.map((b) => b.id)]),
    );
    setReadBookingIds(mergedBookingIds);
    try {
      localStorage.setItem(
        `wuling_read_bookings_${currentUser?.email || "guest"}`,
        JSON.stringify(mergedBookingIds),
      );
    } catch {
      // ignore storage quota errors
    }
    showToast("Semua notifikasi ditandai sudah dibaca.");
  };

  const handleRefreshUser = async () => {
    await fetchUserResources({ showSkeleton: true });
    if (onRefreshCatalog) await onRefreshCatalog();
    showToast("Katalog & notifikasi terbaru berhasil dimuat!");
  };

  const filteredCars = cars.filter((car) => {
    const matchCat =
      selectedCarCat === "Semua" || car.category === selectedCarCat;
    const matchSearch = car.name
      .toLowerCase()
      .includes(carSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  const partCategories = [
    "Semua",
    "Komponen EV & Baterai",
    "Mesin & Oli",
    "Rem & Kaki-Kaki",
    "Filter & Aksesoris",
  ];

  const filteredParts = spareparts.filter((part) => {
    const matchCat =
      selectedPartCat === "Semua" || part.category === selectedPartCat;
    const matchSearch =
      part.name.toLowerCase().includes(partSearch.toLowerCase()) ||
      part.code.toLowerCase().includes(partSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  const calculateMonthlyInstallment = (price) => {
    const dpAmount = (price * creditConfig.dpPercent) / 100;
    const principal = price - dpAmount;
    const annualRate = 0.045;
    const totalInterest =
      principal * annualRate * (creditConfig.tenorMonths / 12);
    return Math.round((principal + totalInterest) / creditConfig.tenorMonths);
  };

  const handleOpenCarModal = (car, mode = "detail") => {
    setSelectedCar(car);
    setModalMode(mode);
    setBookingForm((prev) => ({ ...prev, car_name: car.name }));
  };

  const handleFormSubmit = async (e, fromModal = false) => {
    e.preventDefault();
    const targetCarName = fromModal ? selectedCar?.name : bookingForm.car_name;

    if (
      !targetCarName ||
      !bookingForm.phone ||
      !bookingForm.booking_date ||
      !bookingForm.test_location
    ) {
      showToast(
        "Mohon lengkapi unit mobil, lokasi test drive, nomor WhatsApp, dan tanggal!",
        "error",
      );
      return;
    }

    await onCreateBooking({
      car_name: targetCarName,
      phone: bookingForm.phone,
      booking_date: bookingForm.booking_date,
      booking_time: bookingForm.booking_time,
      test_location: bookingForm.test_location,
    });

    setBookingForm((prev) => ({
      ...prev,
      phone: "",
      booking_date: "",
      booking_time: "10:00",
      test_location: selectableTestLocations[0]?.name || "",
    }));

    if (fromModal) {
      setSelectedCar(null);
    }
    switchTab("test-drive");
  };

  const getPageTitle = () => {
    if (activeTab === "beranda") return "Beranda Showroom";
    if (activeTab === "mobil") return "Katalog Produk Mobil";
    if (activeTab === "sparepart") return "Katalog Sparepart Resmi";
    if (activeTab === "cek-stok") return "Cek Stok Gudang";
    if (activeTab === "pengajuan") return "Pengajuan Permintaan Barang";
    if (activeTab === "booking-servis") return "Booking Servis Kendaraan";
    if (activeTab === "test-drive") return "Reservasi Test Drive";
    if (activeTab === "kupon-voucher") return "Opsi Kupon & Claim Voucher";
    if (activeTab === "brosur") return "Download E-Brosur Wuling";
    if (activeTab === "kontak") return "Kontak WhatsApp CS";
    if (activeTab === "notifikasi") return "Notifikasi Saya";
    return "Showroom Wuling";
  };

  return (
    <div className="min-h-screen flex bg-stone-50 text-slate-800 print:block print:bg-white print:min-h-0">
      <UserSidebar
        activeTab={activeTab}
        switchTab={switchTab}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        currentUser={currentUser}
        unreadRepliesCount={unreadRepliesCount}
        userBookingsCount={userBookings.length}
        userServiceBookingsCount={serviceBookings.length}
        activeVouchersCount={
          voucherClaims.filter((c) => c.status === "Tersedia").length
        }
        myRequestsCount={myRequests.length}
        handleLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* HEADER ATAS CUSTOMER */}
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
                  Showroom Resmi Wuling Jakarta Timur
                </span>
              </div>
            </div>

            {/* KANAN ATAS: REFRESH + NOTIFIKASI + PROFIL (DESKTOP) + LOGOUT */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleRefreshUser}
                disabled={isLoadingUserResources}
                className="p-2 sm:p-2.5 rounded-xl bg-stone-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition"
                title="Muat ulang data & notifikasi"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoadingUserResources ? "animate-spin" : ""}`}
                />
              </button>

              <button
                type="button"
                onClick={() => switchTab("notifikasi")}
                className={`relative p-2 sm:p-2.5 rounded-xl border transition ${
                  activeTab === "notifikasi"
                    ? "bg-red-50 border-red-200 text-red-600"
                    : "bg-stone-50 hover:bg-red-50 border-slate-200 text-slate-700 hover:text-red-600"
                }`}
                title="Notifikasi Balasan Admin"
              >
                <Bell className="w-4 h-4" />
                {unreadRepliesCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadRepliesCount}
                  </span>
                )}
              </button>

              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-50 border border-slate-200">
                <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0">
                  <UserCircle2 className="w-4 h-4" />
                </div>
                <div className="text-left leading-tight">
                  <span className="text-xs font-bold text-slate-900 block">
                    {currentUser?.name || "Customer"}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {currentUser?.email || "customer@gmail.com"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="px-2.5 sm:px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5 transition shrink-0"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* KONTEN UTAMA */}
        <main
          key={activeTab}
          className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8 animate-enter"
        >
        {isLoadingUserResources &&
        activeTab !== "beranda" &&
        activeTab !== "kontak" &&
        activeTab !== "brosur" ? (
          activeTab === "notifikasi" ? (
            <NotificationListSkeleton count={3} />
          ) : activeTab === "cek-stok" ? (
            <TablePanelSkeleton rows={6} />
          ) : activeTab === "mobil" || activeTab === "sparepart" ? (
            <CatalogGridSkeleton count={6} />
          ) : (
            <DashboardCardsSkeleton count={2} />
          )
        ) : (
          <>
        {/* TAB 1: BERANDA */}
        {activeTab === "beranda" && (
          <>
            {unreadRepliesCount > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-enter">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Ada {unreadRepliesCount} Notifikasi Terbaru dari Admin!
                    </h3>
                    <p className="text-xs text-slate-600">
                      Periksa status persetujuan pengajuan barang atau jadwal Test Drive Anda.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => switchTab("notifikasi")}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition shrink-0 self-start sm:self-center"
                >
                  <span>Buka Notifikasi</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-red-950 text-white p-5 sm:p-10 shadow-md">
              <div className="relative z-10 grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] sm:text-xs font-medium text-red-200">
                    <Sparkles className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    <span>Drive For A Better Life • Wuling Indonesia</span>
                  </div>

                  <div className="space-y-2">
                    <h1 className="text-xl sm:text-4xl font-bold tracking-tight leading-tight">
                      Selamat Datang,{" "}
                      <span className="text-red-400">
                        {currentUser?.name || "Pelanggan Wuling"}!
                      </span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                      Jelajahi unit mobil Wuling siap kirim di showroom kami,
                      ajukan permintaan pembelian mobil atau suku cadang asli
                      langsung ke Admin, atau jadwalkan sesi Test Drive pribadi
                      Anda hari ini.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                    <button
                      onClick={() => switchTab("mobil")}
                      className="px-4 sm:px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition shadow-sm"
                    >
                      <span>Jelajahi Produk Mobil</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => switchTab("pengajuan")}
                      className="px-4 sm:px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
                    >
                      <ShoppingBag className="w-4 h-4 text-red-300" />
                      <span>Ajukan Permintaan Barang</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 sm:gap-3.5">
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xs">
                    <span className="text-[10px] sm:text-[11px] text-slate-300 block">
                      Ketersediaan Unit
                    </span>
                    <span className="text-lg sm:text-2xl font-bold text-white mt-1 block">
                      Ready Stock
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-emerald-300 mt-1 block">
                      Siap Test Drive & Kirim
                    </span>
                  </div>
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xs">
                    <span className="text-[10px] sm:text-[11px] text-slate-300 block">
                      Varian Model
                    </span>
                    <span className="text-lg sm:text-2xl font-bold text-white mt-1 block">
                      {cars.length} Model
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-red-300 mt-1 block">
                      EV, Hybrid SUV & MPV
                    </span>
                  </div>
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xs">
                    <span className="text-[10px] sm:text-[11px] text-slate-300 block">
                      Garansi Baterai EV
                    </span>
                    <span className="text-base sm:text-lg font-bold text-white mt-1 block">
                      Lifetime EV
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-slate-300 mt-1 block">
                      Syarat & ketentuan berlaku
                    </span>
                  </div>
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xs">
                    <span className="text-[10px] sm:text-[11px] text-slate-300 block">
                      Layanan 3S
                    </span>
                    <span className="text-base sm:text-lg font-bold text-white mt-1 block">
                      Sales & Servis
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-slate-300 mt-1 block">
                      Sparepart Asli Wuling
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Inovasi Kendaraan Listrik
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Pelopor ekosistem EV di Indonesia dengan kemudahan Easy Home
                    Charging dan jaringan pengisian luas.
                  </p>
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Teknologi WIND & ADAS
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Perintah suara berbahasa Indonesia pertama serta sistem
                    bantuan keselamatan aktif berstandar global.
                  </p>
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Purna Jual & Sparepart Terjamin
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Ketersediaan suku cadang resmi dan teknisi bersertifikat di
                    bengkel 3S Wuling Jakarta Timur.
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-red-600">
                    Ready Stock Showroom
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                    Unit Mobil Tersedia di Showroom Kami
                  </h2>
                </div>
                <button
                  onClick={() => switchTab("mobil")}
                  className="text-xs font-semibold text-red-600 hover:underline flex items-center gap-1"
                >
                  <span>Lihat Semua & Filter Spesifikasi</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {isLoadingUserResources ? (
                <CatalogGridSkeleton count={3} />
              ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cars.map((car) => (
                  <div
                    key={car.id}
                    className="group bg-white rounded-2xl border border-slate-200 hover:border-red-300 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                        <img
                          src={car.image}
                          alt={car.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 text-slate-800 text-[11px] font-semibold shadow-xs">
                          {car.badge}
                        </span>
                        <span
                          className={`absolute bottom-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            Number(car.stock) > 0
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-800 text-slate-200"
                          }`}
                        >
                          {Number(car.stock) > 0 ? "Tersedia" : "Inden"}
                        </span>
                      </div>

                      <div className="p-5 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
                          <span>{car.category}</span>
                          <span>{car.seats}</span>
                        </div>
                        <h3 className="font-bold text-base text-slate-900">
                          {car.name}
                        </h3>
                        <p className="text-base font-bold text-red-600">
                          {formatRupiah(car.price)}
                        </p>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {car.description}
                        </p>

                        <div className="pt-2 flex items-center gap-3 text-[11px] text-slate-500 border-t border-slate-100">
                          <span className="flex items-center gap-1">
                            <Gauge className="w-3.5 h-3.5 text-red-500" />
                            {car.range_or_engine}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0 grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleOpenCarModal(car, "detail")}
                        className="py-2 px-2.5 rounded-xl bg-stone-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                      >
                        Detail
                      </button>
                      <button
                        onClick={() => handleOpenCarModal(car, "credit")}
                        className="py-2 px-2.5 rounded-xl border border-slate-300 hover:bg-stone-50 text-slate-700 text-xs font-semibold transition"
                      >
                        Kredit
                      </button>
                      <button
                        onClick={() => handleOpenCarModal(car, "booking")}
                        className="py-2 px-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition"
                      >
                        Test Drive
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </section>
          </>
        )}

        {/* TAB 2: PRODUK MOBIL */}
        {activeTab === "mobil" && (
          <section className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Katalog Lengkap Produk Mobil Wuling
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Pilih kategori kendaraan untuk melihat spesifikasi teknis,
                  harga OTR Jakarta, simulasi cicilan, dan ketersediaan unit di
                  showroom.
                </p>
              </div>

              <div className="flex flex-col md:flex-row gap-4 justify-between items-center pt-2">
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                  {["Semua", "Electric Vehicle", "SUV", "MPV"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCarCat(cat)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                        selectedCarCat === cat
                          ? "bg-red-600 text-white"
                          : "bg-stone-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari model Wuling..."
                    value={carSearch}
                    onChange={(e) => setCarSearch(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-stone-50 border border-slate-200 text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {filteredCars.map((car) => (
                <div
                  key={car.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/9] bg-stone-100 overflow-hidden">
                      <img
                        src={car.image}
                        alt={car.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-white/95 text-slate-900 text-xs font-bold">
                        {car.badge}
                      </span>
                      <span
                        className={`absolute bottom-3 right-3 px-3 py-1 rounded-lg text-xs font-semibold ${
                          Number(car.stock) > 0
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-900/85 text-white"
                        }`}
                      >
                        {Number(car.stock) > 0
                          ? "Tersedia di Showroom"
                          : "Unit Inden"}
                      </span>
                    </div>

                    <div className="p-4 sm:p-6 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-md">
                          {car.category}
                        </span>
                        <span className="text-base sm:text-lg font-bold text-slate-900">
                          {formatRupiah(car.price)}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-900">
                        {car.name}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {car.description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                        <div className="p-2.5 rounded-xl bg-stone-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 block">
                            Performa / Jarak
                          </span>
                          <span className="text-xs font-bold text-slate-800">
                            {car.range_or_engine}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-stone-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 block">
                            Transmisi
                          </span>
                          <span className="text-xs font-bold text-slate-800">
                            {car.transmission}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-stone-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 block">
                            Kapasitas
                          </span>
                          <span className="text-xs font-bold text-slate-800">
                            {car.seats}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 sm:p-6 pt-0 grid grid-cols-3 gap-2 sm:gap-2.5">
                    <button
                      onClick={() => handleOpenCarModal(car, "detail")}
                      className="py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl bg-stone-100 hover:bg-slate-200 text-slate-800 text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition"
                    >
                      <Eye className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span>Detail</span>
                    </button>
                    <button
                      onClick={() => handleOpenCarModal(car, "credit")}
                      className="py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl border border-slate-300 hover:bg-stone-50 text-slate-800 text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition"
                    >
                      <Calculator className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span>Kredit</span>
                    </button>
                    <button
                      onClick={() => handleOpenCarModal(car, "booking")}
                      className="py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition"
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Test Drive</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: SPAREPART */}
        {activeTab === "sparepart" && (
          <section className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Katalog Sparepart & Aksesoris Resmi Wuling
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Suku cadang asli bergaransi resmi pabrik. Klik Detail untuk
                  melihat spesifikasi atau mengajukan permintaan barang ke
                  Admin.
                </p>
              </div>

              <div className="flex flex-col md:flex-row gap-4 justify-between items-center pt-2">
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                  {partCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedPartCat(cat)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                        selectedPartCat === cat
                          ? "bg-red-600 text-white"
                          : "bg-stone-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari nama atau kode part..."
                    value={partSearch}
                    onChange={(e) => setPartSearch(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-stone-50 border border-slate-200 text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredParts.map((part) => (
                <div
                  key={part.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-4 hover:border-red-200 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-stone-100 text-slate-700">
                        {part.code}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          Number(part.stock) > 0
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {Number(part.stock) > 0
                          ? `Stok: ${part.stock} Pcs`
                          : "Stok Habis"}
                      </span>
                    </div>

                    <div className="text-[11px] font-medium text-slate-400">
                      {part.category}
                    </div>
                    <h3 className="font-bold text-sm text-slate-900">
                      {part.name}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Suku cadang original Wuling Genuine Parts untuk menjaga
                      performa optimal dan mempertahankan garansi resmi
                      kendaraan Anda.
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 block">
                        Harga HET
                      </span>
                      <span className="font-bold text-sm text-red-600">
                        {formatRupiah(part.price)}
                      </span>
                    </div>
                    <button
                      onClick={() => setSelectedPart(part)}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Detail</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: PENGAJUAN PERMINTAAN BARANG KE ADMIN */}
        {activeTab === "pengajuan" && (
          <section className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
              <div>
                <span className="text-xs font-bold text-red-600 uppercase tracking-wider">
                  Formulir Order / Permintaan
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  Ajukan Permintaan Barang ke Admin
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Pengajuan Anda akan langsung masuk ke Notifikasi Admin untuk
                  diverifikasi ketersediaannya.
                </p>
              </div>

              <form onSubmit={handleSubmitOrderRequest} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Kategori Permintaan
                  </label>
                  <select
                    value={orderForm.item_type}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setOrderForm({
                        ...orderForm,
                        item_type: nextType,
                        item_name: "",
                        payment_method:
                          nextType === "Sparepart"
                            ? "Cash"
                            : orderForm.payment_method,
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs font-semibold"
                  >
                    <option value="Sparepart">Sparepart / Suku Cadang</option>
                    <option value="Mobil">Unit Mobil Showroom</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Pilih {orderForm.item_type}
                  </label>
                  <select
                    required
                    value={orderForm.item_name}
                    onChange={(e) =>
                      setOrderForm({ ...orderForm, item_name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs"
                  >
                    <option value="">-- Pilih Item --</option>
                    {orderForm.item_type === "Sparepart"
                      ? spareparts.map((p) => (
                          <option
                            key={p.id}
                            value={p.name}
                            disabled={Number(p.stock) <= 0}
                          >
                            [{p.code}] {p.name} — {formatRupiah(p.price)} (
                            {Number(p.stock) > 0
                              ? `Stok: ${p.stock} Pcs`
                              : "Stok Habis"}
                            )
                          </option>
                        ))
                      : cars.map((c) => (
                          <option
                            key={c.id}
                            value={c.name}
                            disabled={Number(c.stock) <= 0}
                          >
                            {c.name} — {formatRupiah(c.price)} (
                            {Number(c.stock) > 0
                              ? "Tersedia"
                              : "Inden / Habis"}
                            )
                          </option>
                        ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Jumlah Unit / Pcs
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={
                        selectedOrderItem
                          ? Math.max(1, Number(selectedOrderItem.stock || 0))
                          : undefined
                      }
                      required
                      value={orderForm.quantity}
                      onChange={(e) =>
                        setOrderForm({
                          ...orderForm,
                          quantity: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Metode Pembayaran
                    </label>
                    <select
                      value={orderForm.payment_method}
                      onChange={(e) =>
                        setOrderForm({
                          ...orderForm,
                          payment_method: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs font-semibold"
                    >
                      <option value="Cash">Cash / Tunai</option>
                      {orderForm.item_type === "Mobil" && (
                        <option value="Kredit / Leasing">
                          Kredit / Leasing
                        </option>
                      )}
                    </select>
                  </div>
                </div>

                {selectedOrderItem && (
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-200 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-slate-500">
                      <span>Harga Satuan</span>
                      <span className="font-semibold text-slate-800">
                        {formatRupiah(selectedOrderItem.price)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-500">
                      <span>Ketersediaan Gudang</span>
                      <span className="font-bold text-emerald-700">
                        {orderForm.item_type === "Mobil"
                          ? Number(selectedOrderItem.stock) > 0
                            ? "Tersedia"
                            : "Inden"
                          : `${selectedOrderItem.stock} Pcs`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-slate-200">
                      <span className="font-bold text-slate-800">
                        Estimasi Total OTR
                      </span>
                      <span className="font-bold text-sm text-red-600">
                        {formatRupiah(
                          Number(selectedOrderItem.price || 0) *
                            Math.max(1, Number(orderForm.quantity || 1)),
                        )}
                      </span>
                    </div>
                  </div>
                )}

                {/* Simulasi Hitungan Kredit Mobil (Muncul otomatis saat pilih Mobil + Kredit / Leasing) */}
                {orderForm.item_type === "Mobil" &&
                  orderForm.payment_method === "Kredit / Leasing" &&
                  (!selectedOrderItem ? (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium">
                      Pilih unit mobil di atas terlebih dahulu untuk menampilkan
                      simulasi hitungan kredit.
                    </div>
                  ) : (
                    (() => {
                      const totalOtr =
                        Number(selectedOrderItem.price || 0) *
                        Math.max(1, Number(orderForm.quantity || 1));
                      const dpValue = (totalOtr * creditConfig.dpPercent) / 100;
                      const monthlyCicilan =
                        calculateMonthlyInstallment(totalOtr);

                      return (
                        <div className="p-4 rounded-xl bg-stone-50 border border-red-200 space-y-3.5">
                          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                              <Calculator className="w-3.5 h-3.5 text-red-600" />
                              <span>Simulasi Hitungan Kredit</span>
                            </span>
                            <span className="text-[10px] font-semibold text-slate-500">
                              Bunga Flat 4.5% / thn
                            </span>
                          </div>

                          <div className="p-3 rounded-xl bg-white border border-slate-200 flex justify-between items-center text-xs">
                            <span className="text-slate-500">Harga OTR</span>
                            <span className="font-bold text-slate-900">
                              {formatRupiah(totalOtr)}
                            </span>
                          </div>

                          <div>
                            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                              <span>
                                Uang Muka (DP): {creditConfig.dpPercent}%
                              </span>
                              <span>{formatRupiah(dpValue)}</span>
                            </div>
                            <input
                              type="range"
                              min="15"
                              max="50"
                              step="5"
                              value={creditConfig.dpPercent}
                              onChange={(e) =>
                                setCreditConfig({
                                  ...creditConfig,
                                  dpPercent: Number(e.target.value),
                                })
                              }
                              className="w-full accent-red-600"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                              Tenor Cicilan
                            </label>
                            <div className="grid grid-cols-4 gap-2">
                              {[12, 24, 36, 60].map((tenor) => (
                                <button
                                  key={tenor}
                                  type="button"
                                  onClick={() =>
                                    setCreditConfig({
                                      ...creditConfig,
                                      tenorMonths: tenor,
                                    })
                                  }
                                  className={`py-2 rounded-lg text-xs font-semibold border transition ${
                                    creditConfig.tenorMonths === tenor
                                      ? "bg-red-600 text-white border-red-600"
                                      : "bg-white border-slate-200 text-slate-600 hover:bg-stone-100"
                                  }`}
                                >
                                  {tenor} Bln
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="p-3.5 rounded-xl bg-red-50 border border-red-100 text-center">
                            <p className="text-xs text-red-700">
                              Estimasi Cicilan per Bulan
                            </p>
                            <p className="text-lg sm:text-xl font-bold text-red-600 mt-0.5">
                              {formatRupiah(monthlyCicilan)}{" "}
                              <span className="text-xs font-normal">
                                / bulan
                              </span>
                            </p>
                          </div>
                        </div>
                      );
                    })()
                  ))}

                {/* Opsi Kupon / Claim Voucher */}
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <Ticket className="w-3.5 h-3.5 text-red-600" />
                      <span>Pakai Kupon / Voucher (Opsional)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => switchTab("kupon-voucher")}
                      className="text-[11px] font-bold text-red-600 hover:underline"
                    >
                      Claim Voucher →
                    </button>
                  </div>
                  {voucherClaims.filter((c) => c.status === "Tersedia").length >
                  0 ? (
                    <select
                      value={orderForm.voucher_code || ""}
                      onChange={(e) =>
                        setOrderForm({
                          ...orderForm,
                          voucher_code: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white border border-amber-300 text-xs font-medium"
                    >
                      <option value="">-- Tidak menggunakan voucher --</option>
                      {voucherClaims
                        .filter((c) => c.status === "Tersedia")
                        .map((claim) => (
                          <option key={claim.id} value={claim.claim_code}>
                            [{claim.claim_code}] {claim.voucher_title} (
                            {claim.discount_label || claim.voucher_code})
                          </option>
                        ))}
                    </select>
                  ) : (
                    <p className="text-[11px] text-amber-800">
                      Belum ada voucher aktif. Klik <strong>Claim Voucher</strong>{" "}
                      untuk mengambil kupon potongan harga.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Catatan Tambahan (Opsional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Contoh: Untuk pengambilan besok pagi di konter cabang..."
                    value={orderForm.customer_note}
                    onChange={(e) =>
                      setOrderForm({
                        ...orderForm,
                        customer_note: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim Permintaan ke Admin</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Riwayat Pengajuan Barang Saya ({myRequests.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Pantau status persetujuan dan balasan catatan dari Admin
                </p>
              </div>

              {myRequests.length === 0 ? (
                <div className="p-8 rounded-2xl bg-stone-50 border border-dashed border-slate-200 text-center space-y-2">
                  <ShoppingBag className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-xs font-semibold text-slate-700">
                    Belum ada pengajuan barang
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 rounded-xl bg-stone-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-sm text-slate-900 block">
                            {req.item_name} ({req.quantity}{" "}
                            {req.item_type === "Mobil" ? "Unit" : "Pcs"})
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {req.item_code && req.item_code !== "-"
                              ? `${req.item_code} • `
                              : ""}
                            {req.payment_method || "Cash"}
                            {Number(req.total_price) > 0
                              ? ` • Total: ${formatRupiah(req.total_price)}`
                              : ""}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                              req.status === "Disetujui"
                                ? "bg-emerald-100 text-emerald-800"
                                : req.status === "Ditolak"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {req.status}
                          </span>
                          {req.status === "Disetujui" && (
                            <button
                              type="button"
                              onClick={() => window.print()}
                              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-red-600 text-white text-[11px] font-semibold inline-flex items-center gap-1 print:hidden"
                              title="Cetak Bukti Pengajuan"
                            >
                              <Printer className="w-3 h-3" />
                              <span>Cetak</span>
                            </button>
                          )}
                        </div>
                      </div>
                      {req.admin_reply && (
                        <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700">
                          <strong>Catatan Admin:</strong> {req.admin_reply}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 5: NOTIFIKASI SAYA (PERMINTAAN BARANG & TEST DRIVE) */}
        {activeTab === "notifikasi" && (
          <section className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Notifikasi Saya
                </h2>
                <p className="text-xs text-slate-500">
                  Informasi status persetujuan Admin atas permintaan pembelian
                  barang dan jadwal Test Drive Anda.
                </p>
              </div>

              {unreadRepliesCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllUserRead}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition self-start"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Tandai Semua Dibaca ({unreadRepliesCount})</span>
                </button>
              )}
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-red-600 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-600 block">
                  Notifikasi Belum Dibaca
                </span>
                <span className="text-3xl font-bold text-red-600 mt-1 block">
                  {unreadRepliesCount}
                </span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
            </div>

            {repliedRequests.length === 0 &&
            decidedBookings.length === 0 &&
            decidedServiceBookings.length === 0 ? (
              <div className="bg-white p-10 rounded-2xl border border-dashed border-slate-200 text-center space-y-2">
                <Bell className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs font-semibold text-slate-700">
                  Belum ada notifikasi balasan dari Admin
                </p>
              </div>
            ) : (
              (() => {
                const q = userNotifSearch.trim().toLowerCase();
                const filteredBookings =
                  userNotifTypeFilter === "Pengajuan" ||
                  userNotifTypeFilter === "Booking Servis"
                    ? []
                    : decidedBookings.filter((b) => {
                        if (
                          userNotifTypeFilter === "Belum Dibaca" &&
                          readBookingIds.includes(b.id)
                        ) {
                          return false;
                        }
                        if (!q) return true;
                        return [
                          b.car_name,
                          b.test_location,
                          b.status,
                          b.booking_date,
                          b.booking_time,
                          "test drive",
                        ]
                          .filter(Boolean)
                          .some((v) => String(v).toLowerCase().includes(q));
                      });

                const filteredServiceNotifs =
                  userNotifTypeFilter === "Pengajuan" ||
                  userNotifTypeFilter === "Test Drive"
                    ? []
                    : decidedServiceBookings.filter((sb) => {
                        if (
                          userNotifTypeFilter === "Belum Dibaca" &&
                          sb.customer_read
                        ) {
                          return false;
                        }
                        if (!q) return true;
                        return [
                          sb.vehicle_type,
                          sb.service_date,
                          sb.service_day,
                          sb.status,
                          sb.admin_reply,
                          "servis",
                          "booking servis",
                        ]
                          .filter(Boolean)
                          .some((v) => String(v).toLowerCase().includes(q));
                      });

                const filteredRequests =
                  userNotifTypeFilter === "Test Drive" ||
                  userNotifTypeFilter === "Booking Servis"
                    ? []
                    : repliedRequests.filter((req) => {
                        if (
                          userNotifTypeFilter === "Belum Dibaca" &&
                          req.customer_read
                        ) {
                          return false;
                        }
                        if (!q) return true;
                        return [
                          req.item_name,
                          req.item_code,
                          req.status,
                          req.admin_reply,
                          req.payment_method,
                          "pengajuan",
                        ]
                          .filter(Boolean)
                          .some((v) => String(v).toLowerCase().includes(q));
                      });

                const hasAnyMatched =
                  filteredBookings.length > 0 ||
                  filteredServiceNotifs.length > 0 ||
                  filteredRequests.length > 0;

                return (
                  <div className="space-y-4">
                    {/* Search & Filter Notifikasi User */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Cari notifikasi (nama mobil, barang, status, tanggal, atau catatan Admin)..."
                          value={userNotifSearch}
                          onChange={(e) => setUserNotifSearch(e.target.value)}
                          className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-stone-50 border border-slate-200 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
                        />
                        {userNotifSearch && (
                          <button
                            type="button"
                            onClick={() => setUserNotifSearch("")}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700"
                            title="Hapus pencarian"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            "Semua",
                            "Belum Dibaca",
                            "Pengajuan",
                            "Booking Servis",
                            "Test Drive",
                          ].map((f) => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => setUserNotifTypeFilter(f)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                                userNotifTypeFilter === f
                                  ? "bg-red-600 border-red-600 text-white"
                                  : "bg-white border-slate-200 text-slate-600 hover:bg-stone-100"
                              }`}
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                        <span className="text-[11px] text-slate-500">
                          Menampilkan{" "}
                          <strong>
                            {filteredBookings.length +
                              filteredServiceNotifs.length +
                              filteredRequests.length}
                          </strong>{" "}
                          notifikasi
                        </span>
                      </div>
                    </div>

                    {!hasAnyMatched ? (
                      <div className="bg-white p-10 rounded-2xl border border-dashed border-slate-200 text-center space-y-2">
                        <Search className="w-7 h-7 text-slate-400 mx-auto" />
                        <p className="text-xs font-semibold text-slate-700">
                          Tidak ada notifikasi yang sesuai dengan pencarian atau
                          filter saat ini.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredBookings.map((b) => {
                          const isRead = readBookingIds.includes(b.id);
                          const isApproved = b.status === "Confirmed";
                          return (
                            <div
                              key={`booking-${b.id}`}
                              className={`bg-white p-6 rounded-2xl border space-y-2 ${
                                !isRead
                                  ? "border-red-300 shadow-xs"
                                  : "border-slate-200"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                                  <Calendar className="w-4 h-4 text-red-600" />
                                  <span>
                                    Jadwal Test Drive{" "}
                                    {isApproved ? "Dikonfirmasi" : "Ditolak"}
                                  </span>
                                </h3>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                    isApproved
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-red-50 text-red-700"
                                  }`}
                                >
                                  {b.status}
                                </span>
                              </div>
                              <p className="text-xs text-slate-700">
                                Pengajuan Test Drive unit{" "}
                                <strong>{b.car_name}</strong> pada tanggal{" "}
                                <strong>{b.booking_date}</strong> (
                                {b.booking_time})
                                {b.test_location
                                  ? ` di ${b.test_location}`
                                  : ""}{" "}
                                telah{" "}
                                <strong>
                                  {isApproved ? "dikonfirmasi" : "ditolak"}
                                </strong>{" "}
                                oleh Admin.
                              </p>
                              <div className="pt-2">
                                {isRead ? (
                                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold inline-flex items-center gap-1">
                                    <CheckCheck className="w-3.5 h-3.5" />
                                    <span>Sudah Dibaca</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkBookingRead(b.id)}
                                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold transition"
                                  >
                                    Tandai Sudah Dibaca
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}

                        {filteredServiceNotifs.map((sb) => {
                          const isConfirmed =
                            sb.status === "Confirmed" ||
                            sb.status === "Completed";
                          return (
                            <div
                              key={`service-${sb.id}`}
                              className={`bg-white p-6 rounded-2xl border space-y-2 ${
                                !sb.customer_read
                                  ? "border-red-300 shadow-xs"
                                  : "border-slate-200"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                                  <Wrench className="w-4 h-4 text-red-600" />
                                  <span>
                                    Booking Servis{" "}
                                    {sb.status === "Completed"
                                      ? "Selesai"
                                      : isConfirmed
                                        ? "Dikonfirmasi"
                                        : "Ditolak"}
                                  </span>
                                </h3>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                    isConfirmed
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-red-50 text-red-700"
                                  }`}
                                >
                                  {sb.status}
                                </span>
                              </div>
                              <p className="text-xs text-slate-700">
                                Booking servis kendaraan{" "}
                                <strong>{sb.vehicle_type}</strong> pada{" "}
                                <strong>
                                  {sb.service_day ? `${sb.service_day}, ` : ""}
                                  {sb.service_date}
                                </strong>{" "}
                                ({sb.service_time} WIB) telah berstatus{" "}
                                <strong>{sb.status}</strong>.{" "}
                                {sb.admin_reply
                                  ? `Catatan Admin: ${sb.admin_reply}`
                                  : ""}
                              </p>
                              <div className="pt-2">
                                {sb.customer_read ? (
                                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold inline-flex items-center gap-1">
                                    <CheckCheck className="w-3.5 h-3.5" />
                                    <span>Sudah Dibaca</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkServiceRead(sb.id)}
                                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold transition"
                                  >
                                    Tandai Sudah Dibaca
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}

                        {filteredRequests.map((req) => (
                          <div
                            key={`req-${req.id}`}
                            className={`bg-white p-6 rounded-2xl border space-y-2 ${
                              !req.customer_read
                                ? "border-red-300 shadow-xs"
                                : "border-slate-200"
                            }`}
                          >
                            <h3 className="font-bold text-sm text-slate-900">
                              Permintaan Barang {req.status}
                            </h3>
                            <p className="text-xs text-slate-700">
                              Permintaan <strong>{req.item_name}</strong> sebanyak{" "}
                              <strong>{req.quantity} unit/pcs</strong> telah{" "}
                              <strong>{req.status.toLowerCase()}</strong> oleh
                              Admin. Catatan Admin: {req.admin_reply || "-"}
                            </p>
                            <div className="text-xs text-slate-500 space-y-0.5 pt-1">
                              <div>Barang: {req.item_name}</div>
                              <div>Jumlah: {req.quantity}</div>
                              <div>
                                Status Permintaan:{" "}
                                <strong
                                  className={
                                    req.status === "Disetujui"
                                      ? "text-emerald-700"
                                      : "text-red-600"
                                  }
                                >
                                  {req.status}
                                </strong>
                              </div>
                            </div>
                            <div className="text-[11px] text-slate-400 pt-1">
                              {req.created_at
                                ? new Date(req.created_at).toLocaleString("id-ID")
                                : "-"}
                            </div>

                            <div className="pt-2">
                              {req.customer_read ? (
                                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold inline-flex items-center gap-1">
                                  <CheckCheck className="w-3.5 h-3.5" />
                                  <span>Sudah Dibaca</span>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleMarkCustomerRead(req.id)}
                                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold transition"
                                >
                                  Tandai Sudah Dibaca
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()
            )}
          </section>
        )}

        {/* TAB 6: TEST DRIVE */}
        {activeTab === "test-drive" && (
          <section className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
              <div>
                <span className="text-xs font-bold text-red-600 uppercase tracking-wider">
                  Formulir Reservasi
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  Jadwalkan Sesi Test Drive
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Rasakan langsung pengalaman berkendara mobil Wuling impian
                  Anda bersama konsultan produk kami.
                </p>
              </div>

              <form
                onSubmit={(e) => handleFormSubmit(e, false)}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Pilih Model Mobil Wuling
                  </label>
                  <select
                    value={bookingForm.car_name}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        car_name: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white"
                  >
                    {cars.map((car) => (
                      <option key={car.id} value={car.name}>
                        {car.name} ({car.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Pilih Lokasi Test Drive
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      required
                      value={bookingForm.test_location}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          test_location: e.target.value,
                        })
                      }
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white"
                    >
                      {selectableTestLocations.map((loc) => (
                        <option key={loc.id} value={loc.name}>
                          {loc.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {(() => {
                    const chosenLoc = selectableTestLocations.find(
                      (l) => l.name === bookingForm.test_location,
                    );
                    if (!chosenLoc) return null;
                    return (
                      <p className="text-[11px] text-slate-500 mt-1.5 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-slate-200">
                        <strong>Alamat:</strong> {chosenLoc.address || "-"}{" "}
                        {chosenLoc.hours ? `• ${chosenLoc.hours}` : ""}
                      </p>
                    );
                  })()}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nomor WhatsApp Aktif
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="Contoh: 081234567890"
                      value={bookingForm.phone}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          phone: e.target.value,
                        })
                      }
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Tanggal Kunjungan
                    </label>
                    <input
                      type="date"
                      required
                      value={bookingForm.booking_date}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          booking_date: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Waktu Sesi
                    </label>
                    <select
                      value={bookingForm.booking_time}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          booking_time: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
                    >
                      <option value="10:00">10:00 WIB</option>
                      <option value="13:00">13:00 WIB</option>
                      <option value="15:30">15:30 WIB</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition shadow-xs"
                >
                  Ajukan Jadwal Test Drive
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Riwayat Pengajuan Test Drive Saya ({userBookings.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Status konfirmasi jadwal dari tim Admin Showroom
                </p>
              </div>

              {userBookings.length === 0 ? (
                <div className="p-8 rounded-2xl bg-stone-50 border border-dashed border-slate-200 text-center space-y-2">
                  <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-xs font-semibold text-slate-700">
                    Belum ada jadwal Test Drive
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {userBookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl bg-stone-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="font-bold text-sm text-slate-900">
                          {b.car_name}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-red-600" />
                            {b.booking_date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {b.booking_time} WIB
                          </span>
                          <span className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {b.phone}
                          </span>
                          {b.test_location && (
                            <span className="flex items-center gap-1 text-red-700 font-medium">
                              <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
                              {b.test_location}
                            </span>
                          )}
                        </div>
                      </div>

                      <span
                        className={`self-start sm:self-center px-3 py-1 rounded-full text-xs font-bold ${
                          b.status === "Confirmed"
                            ? "bg-emerald-100 text-emerald-800"
                            : b.status === "Rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {b.status === "Confirmed"
                          ? "Disetujui"
                          : b.status === "Rejected"
                            ? "Ditolak"
                            : "Menunggu Konfirmasi"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 7: CEK KETERSEDIAAN STOK GUDANG (MOBIL & SPAREPART) */}
        {activeTab === "cek-stok" && (() => {
          const allWarehouseItems = [
            ...cars.map((c) => ({
              id: c.id,
              code: `MBL-${c.id}`,
              itemType: "Mobil",
              name: c.name,
              category: c.category,
              price: Number(c.price || 0),
              stock: Number(c.stock || 0),
              unit: "Unit",
              location: "CABANG WULING KRAMATJATI",
            })),
            ...spareparts.map((p) => ({
              id: p.id,
              code: p.code,
              itemType: "Sparepart",
              name: p.name,
              category: p.category,
              price: Number(p.price || 0),
              stock: Number(p.stock || 0),
              unit: "Pcs",
              location: "CABANG WULING KRAMATJATI",
            })),
          ];

          const getStatusLabel = (stock) => {
            if (stock <= 0) return "Habis";
            if (stock <= 3) return "Menipis";
            return "Tersedia";
          };

          const filteredStock = allWarehouseItems.filter((item) => {
            const q = stockCheckQuery.trim().toLowerCase();
            const matchQuery =
              !q ||
              item.name.toLowerCase().includes(q) ||
              item.code.toLowerCase().includes(q) ||
              item.category.toLowerCase().includes(q);
            const matchType =
              stockCheckType === "Semua" || item.itemType === stockCheckType;
            const status = getStatusLabel(item.stock);
            const matchStatus =
              stockCheckStatus === "Semua" || status === stockCheckStatus;
            return matchQuery && matchType && matchStatus;
          });

          const readyCarsCount = cars.filter((c) => Number(c.stock) > 0).length;
          const readyPartsCount = spareparts.filter(
            (p) => Number(p.stock) > 0,
          ).length;
          const lowOrEmptyCount = allWarehouseItems.filter(
            (i) => i.stock <= 3,
          ).length;

          return (
            <section className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <Boxes className="w-5 h-5 text-red-600" />
                      <span>Cek Ketersediaan Stok Gudang</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Cek langsung ketersediaan unit mobil & suku cadang asli di
                      Gudang Cabang Wuling Kramat Jati secara real-time.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRefreshUser}
                    className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition self-start"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh Stok</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="p-4 rounded-xl bg-stone-50 border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">
                      Total Item Gudang
                    </span>
                    <strong className="text-xl font-bold text-slate-900">
                      {allWarehouseItems.length} Item
                    </strong>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <span className="text-[11px] text-emerald-700 block">
                      Model Mobil Ready
                    </span>
                    <strong className="text-xl font-bold text-emerald-800">
                      {readyCarsCount} / {cars.length}
                    </strong>
                  </div>
                  <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200">
                    <span className="text-[11px] text-sky-700 block">
                      Sparepart Ready
                    </span>
                    <strong className="text-xl font-bold text-sky-800">
                      {readyPartsCount} / {spareparts.length}
                    </strong>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
                    <span className="text-[11px] text-amber-800 block">
                      Stok Menipis / Habis
                    </span>
                    <strong className="text-xl font-bold text-amber-900">
                      {lowOrEmptyCount} Item
                    </strong>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3 pt-1">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Cari kode (WL-...) atau nama barang..."
                      value={stockCheckQuery}
                      onChange={(e) => setStockCheckQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-50 border border-slate-200 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
                    />
                  </div>
                  <select
                    value={stockCheckType}
                    onChange={(e) => setStockCheckType(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-200 text-xs font-semibold"
                  >
                    <option value="Semua">Semua Jenis (Mobil & Sparepart)</option>
                    <option value="Mobil">Unit Mobil</option>
                    <option value="Sparepart">Sparepart</option>
                  </select>
                  <select
                    value={stockCheckStatus}
                    onChange={(e) => setStockCheckStatus(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-200 text-xs font-semibold"
                  >
                    <option value="Semua">Semua Status Stok</option>
                    <option value="Tersedia">Tersedia (&gt; 3)</option>
                    <option value="Menipis">Menipis (&le; 3)</option>
                    <option value="Habis">Habis / Inden (0)</option>
                  </select>
                </div>
              </div>

              {/* Tampilan Card Mobile (< md) */}
              <div className="md:hidden space-y-3">
                {filteredStock.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400">
                    Tidak ada item gudang yang sesuai dengan pencarian Anda.
                  </div>
                ) : (
                  filteredStock.map((item) => {
                    const status = getStatusLabel(item.stock);
                    return (
                      <div
                        key={`mobile-${item.itemType}-${item.code}`}
                        className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[11px] font-semibold text-slate-500">
                                {item.code}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                  item.itemType === "Mobil"
                                    ? "bg-red-50 text-red-700"
                                    : "bg-sky-50 text-sky-700"
                                }`}
                              >
                                {item.itemType}
                              </span>
                            </div>
                            <h3 className="font-bold text-sm text-slate-900">
                              {item.name}
                            </h3>
                            <p className="text-[11px] text-slate-400">
                              {item.category} • {item.location}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                              status === "Tersedia"
                                ? "bg-emerald-50 text-emerald-700"
                                : status === "Menipis"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-red-100 text-red-700"
                            }`}
                          >
                            {status}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                          <span className="font-bold text-red-600">
                            {formatRupiah(item.price)}
                          </span>
                          <span className="font-bold text-slate-900">
                            {item.itemType === "Mobil"
                              ? `Status: ${status}`
                              : `Stok: ${item.stock} ${item.unit}`}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={item.stock === 0}
                          onClick={() => {
                            setOrderForm({
                              item_type: item.itemType,
                              item_name: item.name,
                              quantity: 1,
                              payment_method: "Cash",
                              customer_note: "",
                            });
                            switchTab("pengajuan");
                          }}
                          className="w-full min-h-[40px] py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white text-xs font-semibold transition"
                        >
                          {item.stock === 0
                            ? "Stok Habis"
                            : "Ajukan Barang Ini"}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Tampilan Tabel Desktop (>= md) */}
              <div className="hidden md:block bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-white">
                      <tr>
                        <th className="p-3.5">Kode</th>
                        <th className="p-3.5">Jenis</th>
                        <th className="p-3.5">Nama Barang</th>
                        <th className="p-3.5">Harga</th>
                        <th className="p-3.5">Stok Tersedia</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStock.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="p-8 text-center text-slate-400"
                          >
                            Tidak ada item gudang yang sesuai dengan pencarian Anda.
                          </td>
                        </tr>
                      ) : (
                        filteredStock.map((item) => {
                          const status = getStatusLabel(item.stock);
                          return (
                            <tr
                              key={`${item.itemType}-${item.code}`}
                              className="hover:bg-stone-50/70"
                            >
                              <td className="p-3.5 font-mono font-semibold text-slate-600">
                                {item.code}
                              </td>
                              <td className="p-3.5">
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                    item.itemType === "Mobil"
                                      ? "bg-red-50 text-red-700"
                                      : "bg-sky-50 text-sky-700"
                                  }`}
                                >
                                  {item.itemType}
                                </span>
                              </td>
                              <td className="p-3.5">
                                <div className="font-semibold text-slate-900">
                                  {item.name}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {item.category} • {item.location}
                                </div>
                              </td>
                              <td className="p-3.5 font-semibold text-slate-800">
                                {formatRupiah(item.price)}
                              </td>
                              <td className="p-3.5 font-bold text-slate-900">
                                {item.itemType === "Mobil"
                                  ? status
                                  : `${item.stock} ${item.unit}`}
                              </td>
                              <td className="p-3.5">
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
                              <td className="p-3.5 text-right">
                                <button
                                  type="button"
                                  disabled={item.stock === 0}
                                  onClick={() => {
                                    setOrderForm({
                                      item_type: item.itemType,
                                      item_name: item.name,
                                      quantity: 1,
                                      payment_method: "Cash",
                                      customer_note: "",
                                    });
                                    switchTab("pengajuan");
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white font-semibold transition"
                                >
                                  {item.stock === 0 ? "Habis" : "Ajukan"}
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          );
        })()}

        {/* TAB: BOOKING SERVIS (LAYANAN PELANGGAN 1-5) */}
        {activeTab === "booking-servis" && (
          <UserServiceBookingSection
            key={preselectedServiceVoucher || "service-booking"}
            cars={cars}
            serviceBookings={serviceBookings}
            availableClaims={voucherClaims}
            onCreateServiceBooking={handleCreateServiceBooking}
            onOpenVoucherTab={() => switchTab("kupon-voucher")}
            preselectedVoucherCode={preselectedServiceVoucher}
            showToast={showToast}
          />
        )}

        {/* TAB: OPSI KUPON & CLAIM VOUCHER (LAYANAN PELANGGAN 6) */}
        {activeTab === "kupon-voucher" && (
          <UserVoucherSection
            vouchers={vouchers}
            myClaims={voucherClaims}
            onClaimVoucher={handleClaimVoucher}
            onUseInService={(claim) => {
              setPreselectedServiceVoucher(claim.claim_code);
              switchTab("booking-servis");
            }}
            onUseInOrder={(claim) => {
              setOrderForm((prev) => ({
                ...prev,
                voucher_code: claim.claim_code,
              }));
              switchTab("pengajuan");
            }}
            showToast={showToast}
          />
        )}

        {/* TAB 9: DOWNLOAD E-BROSUR WULING */}
        {activeTab === "brosur" && (
          <UserBrochureSection
            key={brochureInitialCar || "brosur-default"}
            cars={cars}
            currentUser={currentUser}
            initialCarName={brochureInitialCar}
            showToast={showToast}
          />
        )}

        {/* TAB 8: KONTAK WHATSAPP SHOWROOM */}
        {activeTab === "kontak" && (
          <section className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Layanan Konsultasi WhatsApp Resmi</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                Hubungi Tim Wuling Showroom Kramat Jati
              </h2>
              <p className="text-xs text-slate-500 max-w-2xl">
                Pilih kontak PIC WhatsApp sesuai kebutuhan Anda (pembelian
                unit, jadwal Test Drive, ketersediaan sparepart gudang, maupun
                booking servis).
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {(contacts && contacts.length > 0
                ? contacts
                : INITIAL_CONTACTS
              ).map((rawContact) => {
                const c = normalizeContact(rawContact);
                return (
                  <div
                    key={c.id}
                    className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 hover:border-emerald-300 transition space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3.5">
                        {c.photo_url ? (
                          <img
                            src={c.photo_url}
                            alt={`Foto ${c.name}`}
                            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-slate-200 bg-stone-100 shadow-xs shrink-0"
                          />
                        ) : (
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
                            <UserCircle2 className="w-9 h-9" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="text-[11px] font-bold uppercase tracking-wide text-red-600 block leading-snug">
                            {c.role}
                          </span>
                          <h3 className="text-base font-bold text-slate-900 leading-tight">
                            {c.name}
                          </h3>
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-100 text-slate-700 font-mono text-xs font-semibold">
                            <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{c.phone_display}</span>
                          </div>
                        </div>
                      </div>

                      {c.note && (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {c.note}
                        </p>
                      )}
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{c.hours}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <a
                        href={`https://wa.me/${c.wa_number}?text=${encodeURIComponent(c.default_message)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Chat WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              c.phone_display,
                            );
                            setCopiedPhoneId(c.id);
                            setTimeout(() => setCopiedPhoneId(null), 2000);
                            showToast(`Nomor ${c.name} disalin ke clipboard!`);
                          } catch {
                            showToast("Gagal menyalin nomor.", "error");
                          }
                        }}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-stone-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition shrink-0"
                      >
                        {copiedPhoneId === c.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin No</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
          </>
        )}
        </main>
      </div>

      {/* MODAL INTERAKTIF MOBIL */}
      {selectedCar && (
        <ModalPortal onClose={() => setSelectedCar(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl animate-modal">
            <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-2 sticky top-0 bg-white z-10">
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-red-600 block">
                  {selectedCar.category}
                </span>
                <h4 className="font-bold text-base text-slate-900 truncate">
                  {selectedCar.name}
                </h4>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setBrochureInitialCar(selectedCar.name);
                    setSelectedCar(null);
                    switchTab("brosur");
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold inline-flex items-center gap-1 transition"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Download Brosur</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCar(null)}
                  className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 border-b border-slate-200 text-[10.5px] sm:text-xs font-semibold bg-stone-50">
              <button
                type="button"
                onClick={() => setModalMode("detail")}
                className={`min-h-[44px] py-3 px-1 flex items-center justify-center gap-1 ${
                  modalMode === "detail"
                    ? "bg-white border-b-2 border-red-600 text-red-600"
                    : "text-slate-500"
                }`}
              >
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>Spesifikasi</span>
              </button>
              <button
                type="button"
                onClick={() => setModalMode("credit")}
                className={`min-h-[44px] py-3 px-1 flex items-center justify-center gap-1 ${
                  modalMode === "credit"
                    ? "bg-white border-b-2 border-red-600 text-red-600"
                    : "text-slate-500"
                }`}
              >
                <Calculator className="w-3.5 h-3.5 shrink-0" />
                <span>Kredit</span>
              </button>
              <button
                type="button"
                onClick={() => setModalMode("booking")}
                className={`min-h-[44px] py-3 px-1 flex items-center justify-center gap-1 ${
                  modalMode === "booking"
                    ? "bg-white border-b-2 border-red-600 text-red-600"
                    : "text-slate-500"
                }`}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Test Drive</span>
              </button>
              <button
                type="button"
                onClick={() => setModalMode("brosur")}
                className={`min-h-[44px] py-3 px-1 flex items-center justify-center gap-1 ${
                  modalMode === "brosur"
                    ? "bg-white border-b-2 border-red-600 text-red-600"
                    : "text-slate-500"
                }`}
              >
                <FileDown className="w-3.5 h-3.5 shrink-0" />
                <span>Brosur</span>
              </button>
            </div>

            <div className="p-6">
              {modalMode === "detail" && (
                <div className="space-y-4">
                  <img
                    src={selectedCar.image}
                    alt={selectedCar.name}
                    className="w-full h-44 object-cover rounded-xl"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Harga OTR Jakarta
                    </span>
                    <span className="text-lg font-bold text-red-600">
                      {formatRupiah(selectedCar.price)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedCar.description}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Mesin / Jarak Tempuh
                      </span>
                      <span className="font-bold text-slate-800">
                        {selectedCar.range_or_engine}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Transmisi & Kapasitas
                      </span>
                      <span className="font-bold text-slate-800">
                        {selectedCar.transmission} • {selectedCar.seats}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={() => {
                        setOrderForm({
                          item_type: "Mobil",
                          item_name: selectedCar.name,
                          quantity: 1,
                          payment_method: "Cash",
                          customer_note: "",
                        });
                        setSelectedCar(null);
                        switchTab("pengajuan");
                      }}
                      className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs"
                    >
                      Ajukan Order Unit Ini
                    </button>
                    <button
                      onClick={() => setModalMode("booking")}
                      className="py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs"
                    >
                      Booking Test Drive
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBrochureInitialCar(selectedCar.name);
                      setSelectedCar(null);
                      switchTab("brosur");
                    }}
                    className="w-full py-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold text-xs inline-flex items-center justify-center gap-2 transition"
                  >
                    <FileDown className="w-4 h-4 text-red-600" />
                    <span>Download Brosur {selectedCar.name}</span>
                  </button>
                </div>
              )}

              {modalMode === "credit" && (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-200 flex justify-between items-center">
                    <span className="text-xs text-slate-500">Harga OTR</span>
                    <span className="font-bold text-sm text-slate-900">
                      {formatRupiah(selectedCar.price)}
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>Uang Muka (DP): {creditConfig.dpPercent}%</span>
                      <span>
                        {formatRupiah(
                          (selectedCar.price * creditConfig.dpPercent) / 100,
                        )}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="50"
                      step="5"
                      value={creditConfig.dpPercent}
                      onChange={(e) =>
                        setCreditConfig({
                          ...creditConfig,
                          dpPercent: Number(e.target.value),
                        })
                      }
                      className="w-full accent-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Tenor Cicilan
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[12, 24, 36, 60].map((tenor) => (
                        <button
                          key={tenor}
                          type="button"
                          onClick={() =>
                            setCreditConfig({
                              ...creditConfig,
                              tenorMonths: tenor,
                            })
                          }
                          className={`py-2 rounded-lg text-xs font-semibold border ${
                            creditConfig.tenorMonths === tenor
                              ? "bg-red-600 text-white border-red-600"
                              : "border-slate-200 text-slate-600 hover:bg-stone-50"
                          }`}
                        >
                          {tenor} Bln
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-center">
                    <p className="text-xs text-red-700">
                      Estimasi Cicilan per Bulan
                    </p>
                    <p className="text-xl font-bold text-red-600 mt-0.5">
                      {formatRupiah(
                        calculateMonthlyInstallment(selectedCar.price),
                      )}{" "}
                      <span className="text-xs font-normal">/ bulan</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setOrderForm({
                        item_type: "Mobil",
                        item_name: selectedCar.name,
                        quantity: 1,
                        payment_method: "Kredit / Leasing",
                        customer_note: "",
                      });
                      setSelectedCar(null);
                      switchTab("pengajuan");
                    }}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-red-600 text-white font-semibold text-xs transition"
                  >
                    Ajukan Order Kredit Unit Ini
                  </button>
                </div>
              )}

              {modalMode === "booking" && (
                <form
                  onSubmit={(e) => handleFormSubmit(e, true)}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Lokasi Test Drive
                    </label>
                    <select
                      required
                      value={bookingForm.test_location}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          test_location: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium bg-stone-50"
                    >
                      {selectableTestLocations.map((loc) => (
                        <option key={loc.id} value={loc.name}>
                          {loc.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nomor WhatsApp Aktif
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="0812xxxxxxxx"
                      value={bookingForm.phone}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          phone: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tanggal Test Drive
                      </label>
                      <input
                        type="date"
                        required
                        value={bookingForm.booking_date}
                        onChange={(e) =>
                          setBookingForm({
                            ...bookingForm,
                            booking_date: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Jam Sesi
                      </label>
                      <select
                        value={bookingForm.booking_time}
                        onChange={(e) =>
                          setBookingForm({
                            ...bookingForm,
                            booking_time: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
                      >
                        <option value="10:00">10:00 WIB</option>
                        <option value="13:00">13:00 WIB</option>
                        <option value="15:30">15:30 WIB</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs"
                  >
                    Konfirmasi Jadwal Test Drive
                  </button>
                </form>
              )}

              {modalMode === "brosur" && (() => {
                const officialBrochure = getOfficialBrochureAsset(
                  selectedCar.name,
                );
                return (
                  <div className="space-y-4">
                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-stone-50">
                      <div className="h-52 overflow-hidden bg-slate-100">
                        <img
                          src={
                            officialBrochure?.previewPages?.[0] ||
                            selectedCar.image
                          }
                          alt={`Cover Brosur ${selectedCar.name}`}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="p-3.5 space-y-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-[10px] font-bold">
                          E-Brochure Resmi Wuling
                        </span>
                        <h5 className="text-sm font-bold text-slate-900">
                          Katalog &amp; Spesifikasi Lengkap {selectedCar.name}
                        </h5>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Berisi foto unit {selectedCar.name}, tabel spesifikasi
                          lengkap tiap varian, fitur unggulan, dan pilihan warna
                          resmi Wuling.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setBrochureInitialCar(selectedCar.name);
                        setSelectedCar(null);
                        switchTab("brosur");
                      }}
                      className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs inline-flex items-center justify-center gap-2 transition shadow-xs"
                    >
                      <FileDown className="w-4 h-4" />
                      <span>Isi Form &amp; Download Brosur PDF</span>
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        </ModalPortal>
      )}

      {/* MODAL DETAIL SPAREPART */}
      {selectedPart && (
        <ModalPortal onClose={() => setSelectedPart(null)}>
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl animate-modal">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <span className="font-mono text-[11px] font-bold text-red-600 block">
                  {selectedPart.code}
                </span>
                <h4 className="font-bold text-base text-slate-900">
                  {selectedPart.name}
                </h4>
              </div>
              <button
                onClick={() => setSelectedPart(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-stone-50 border border-slate-200">
                <span className="text-slate-500">Harga Eceran Tertinggi</span>
                <span className="text-base font-bold text-red-600">
                  {formatRupiah(selectedPart.price)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">
                    Kategori Komponen
                  </span>
                  <span className="font-bold text-slate-800">
                    {selectedPart.category}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">
                    Ketersediaan Gudang
                  </span>
                  <span className="font-bold text-emerald-700">
                    {selectedPart.stock} Pcs Ready
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  setOrderForm({
                    item_type: "Sparepart",
                    item_name: selectedPart.name,
                    quantity: 1,
                    payment_method: "Cash",
                    customer_note: "",
                  });
                  setSelectedPart(null);
                  switchTab("pengajuan");
                }}
                className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <PackageCheck className="w-4 h-4" />
                <span>Ajukan Permintaan Barang Ini</span>
              </button>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
