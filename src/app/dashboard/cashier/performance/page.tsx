"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  Plus,
  Loader2,
  CheckCircle2,
  Lock,
  BookOpen,
  Wrench,
  Calendar,
  UserPlus,
  Clock,
  Trash2,
  Info,
  X,
  ChevronDown,
  ChevronRight,
  Package,
  UserCheck,
} from "lucide-react";
import { formatRupiah } from "@/data/motorcycles";
import {
  toWibDateKey,
  getWeekBounds,
  getSevenDaysOfWeek,
  getDaySlotState,
  formatWeekRangeLabel,
  parseJobPartMeta,
  ATTENDANCE_OPTIONS,
  getAttendanceOption,
} from "@/lib/performanceLedger";

const QUICK_JOB_PRESETS = [
  "Ganti Oli Mesin",
  "Ganti Busi / Filter",
  "Ganti Kampas Rem",
  "Servis CVT Lengkap",
  "Tune Up Injeksi",
  "Tambal / Ganti Ban",
  "Stel Rantai & Rem",
  "Bongkar Mesin",
];

export default function CashierPerformancePage() {
  const [todayKey, setTodayKey] = useState<string>(() => toWibDateKey(new Date()));
  const [currentWeek, setCurrentWeek] = useState<any>(() => getWeekBounds(new Date()));
  const [employees, setEmployees] = useState<any[]>([]);
  const [ledgers, setLedgers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Expanded day accordions (`${weekKey}_${dateKey}` -> boolean)
  const [openDays, setOpenDays] = useState<Record<string, boolean>>({});

  // Add new employee
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newEmpName, setNewEmpName] = useState("");
  const [newEmpSpec, setNewEmpSpec] = useState("Mekanik Bengkel");
  const [addingEmp, setAddingEmp] = useState(false);

  // Today's attendance (at top of day) + job/spare-part input
  const [attendanceStatus, setAttendanceStatus] = useState("hadir");
  const [workTitle, setWorkTitle] = useState("");
  const [autoFilledTitle, setAutoFilledTitle] = useState("");
  const [vehicleNote, setVehicleNote] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [partQty, setPartQty] = useState(1);
  const [partSearch, setPartSearch] = useState("");

  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchData = (preferredWorker?: string) => {
    setLoading(true);
    fetch("/api/cashier/performance")
      .then((r) => r.json())
      .then((data) => {
        const emps = data.employees || [];
        const lgs = data.ledgers || [];
        const prods = data.products || [];
        const tKey = data.todayKey || toWibDateKey(new Date());
        const cWeek = data.currentWeek || getWeekBounds(tKey);

        setTodayKey(tKey);
        setCurrentWeek(cWeek);
        setEmployees(emps);
        setLedgers(lgs);
        setProducts(prods);

        // Auto-open Today's dropdown
        setOpenDays((prev) => ({
          ...prev,
          [`${cWeek.weekKey}_${tKey}`]: true,
        }));

        const targetEmp = preferredWorker || selectedEmployee || (emps[0]?.name ?? "");
        if (preferredWorker) {
          setSelectedEmployee(preferredWorker);
        } else if (!selectedEmployee && emps.length > 0) {
          setSelectedEmployee(emps[0].name);
        }

        // Sync today's attendance pill with latest entry of today if available
        const activeLedger = lgs.find((l: any) => l.workerName === targetEmp && l.weekKey === cWeek.weekKey);
        const todayEntry = (activeLedger?.entries || []).find(
          (e: any) => toWibDateKey(e.periodDate) === tKey
        );
        if (todayEntry?.attendanceStatus) {
          setAttendanceStatus(todayEntry.attendanceStatus);
        } else {
          setAttendanceStatus("hadir");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleDay = (key: string) => {
    setOpenDays((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName.trim()) return;
    setAddingEmp(true);
    setBanner(null);
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newEmpName.trim(), specialty: newEmpSpec.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menambah karyawan");

      setBanner({
        type: "success",
        text: `Karyawan "${data.employee.name}" berhasil ditambahkan!`,
      });
      setNewEmpName("");
      setShowAddEmployee(false);
      fetchData(data.employee.name);
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setAddingEmp(false);
    }
  };

  const selectedProduct = products.find((p) => p.id === selectedProductId) || null;
  const filteredProducts = partSearch.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(partSearch.trim().toLowerCase()) ||
          (p.category?.name || "").toLowerCase().includes(partSearch.trim().toLowerCase())
      )
    : products;

  const handleSelectEmployee = (name: string) => {
    setSelectedEmployee(name);
    const activeLedger = ledgers.find((l) => l.workerName === name && l.weekKey === currentWeek.weekKey);
    const todayEntry = (activeLedger?.entries || []).find(
      (e: any) => toWibDateKey(e.periodDate) === todayKey
    );
    setAttendanceStatus(todayEntry?.attendanceStatus || "hadir");
  };

  const handleProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = products.find((p) => p.id === prodId);
    if (prod) {
      setPartQty(1);
      if (!workTitle.trim() || workTitle === autoFilledTitle) {
        const suggested = `Pasang ${prod.name}`;
        setWorkTitle(suggested);
        setAutoFilledTitle(suggested);
      }
    } else if (workTitle === autoFilledTitle) {
      setWorkTitle("");
      setAutoFilledTitle("");
    }
  };

  const handleAttendanceChange = async (newStatus: string, hasTodayEntries: boolean) => {
    setAttendanceStatus(newStatus);
    if (!selectedEmployee || !hasTodayEntries) return;
    setSavingAttendance(true);
    try {
      const res = await fetch("/api/cashier/performance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workerName: selectedEmployee,
          attendanceStatus: newStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui kehadiran");
      fetchData(selectedEmployee);
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setSavingAttendance(false);
    }
  };

  const handleSaveAttendanceOnly = async () => {
    if (!selectedEmployee) return;
    setSavingAttendance(true);
    setBanner(null);
    try {
      const res = await fetch("/api/cashier/performance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workerName: selectedEmployee,
          periodDate: todayKey,
          attendanceStatus,
          attendanceOnly: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mencatat kehadiran hari ini");
      setBanner({
        type: "success",
        text: `Kehadiran ${selectedEmployee} (${getAttendanceOption(attendanceStatus).label}) berhasil dicatat untuk hari ini.`,
      });
      fetchData(selectedEmployee);
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setSavingAttendance(false);
    }
  };

  const handleAddJobToday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) {
      setBanner({ type: "error", text: "Pilih karyawan terlebih dahulu." });
      return;
    }
    if (!workTitle.trim() && !selectedProduct) {
      setBanner({ type: "error", text: "Isi pekerjaan atau pilih barang yang dipasang hari ini." });
      return;
    }

    setSubmitting(true);
    setBanner(null);
    try {
      const finalTitle = workTitle.trim() || `Pasang ${selectedProduct.name}`;
      const res = await fetch("/api/cashier/performance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workerName: selectedEmployee,
          periodDate: todayKey,
          workTitle: finalTitle,
          vehicleNote: vehicleNote.trim(),
          attendanceStatus,
          productId: selectedProduct?.id || null,
          partQty: selectedProduct ? partQty : 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mencatat pekerjaan");

      setBanner({
        type: "success",
        text: selectedProduct
          ? `Pekerjaan "${finalTitle}" + Barang "${selectedProduct.name}" (${formatRupiah(selectedProduct.price * partQty)}) tercatat untuk ${selectedEmployee}!`
          : `Pekerjaan "${finalTitle}" tercatat untuk ${selectedEmployee} hari ini!`,
      });
      setWorkTitle("");
      setAutoFilledTitle("");
      setVehicleNote("");
      setSelectedProductId("");
      setPartQty(1);
      setPartSearch("");
      fetchData(selectedEmployee);
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteJob = async (entryId: string) => {
    setDeletingId(entryId);
    setBanner(null);
    try {
      const res = await fetch(`/api/cashier/performance?id=${entryId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus pekerjaan");
      fetchData(selectedEmployee);
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setDeletingId(null);
    }
  };

  // Build full week list for selectedEmployee, guaranteeing current week is ALWAYS visible at top!
  const rawEmployeeLedgers = ledgers.filter((l) => l.workerName === selectedEmployee);
  const hasCurrentWeek = rawEmployeeLedgers.some((l) => l.weekKey === currentWeek.weekKey);
  const displayLedgers = selectedEmployee
    ? hasCurrentWeek
      ? rawEmployeeLedgers
      : [
          {
            id: `virtual-${currentWeek.weekKey}`,
            workerName: selectedEmployee,
            weekKey: currentWeek.weekKey,
            weekStart: currentWeek.weekStart,
            weekEnd: currentWeek.weekEnd,
            baseWeeklySalary: 0,
            adminAdjustment: 0,
            status: "open",
            entries: [],
          },
          ...rawEmployeeLedgers,
        ]
    : [];

  const currentEmpObj = employees.find((e) => e.name === selectedEmployee);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard/cashier"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Kasir
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
            <Briefcase className="w-7 h-7 text-primary" />
            Buku Pekerjaan Harian & Mingguan Karyawan
          </h1>
          <p className="text-sm text-muted mt-1">
            Pilih karyawan lalu catat pekerjaannya hari ini tanpa batas. Jika berganti hari, hari kemarin otomatis tertutup dan minggu baru terbuka otomatis tiap Senin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddEmployee(!showAddEmployee)}
          className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>{showAddEmployee ? "Tutup Form" : "+ Tambah Karyawan"}</span>
        </button>
      </div>

      {/* Info Rules Banner */}
      <div className="p-4 rounded-2xl bg-primary-light/60 border border-primary/25 text-xs flex items-start gap-2.5">
        <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <p className="text-foreground leading-relaxed">
          <strong>Aturan Pencatatan Harian:</strong> Kasir cukup mencatat pekerjaan untuk <strong>Hari Ini</strong> saja (tanpa perlu isi tingkat kesulitan atau harga jasa). Hari yang sudah lewat otomatis tertutup (<em>hanya bisa lihat history</em>), hari mendatang bertanda <strong>Belum harinya</strong>, dan minggu yang sudah di-<strong>ACC Admin</strong> terkunci permanen.
        </p>
      </div>

      {banner && (
        <div
          className={`p-4 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 ${
            banner.type === "success"
              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{banner.text}</span>
          </div>
          <button onClick={() => setBanner(null)} className="cursor-pointer p-1">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Add Employee Form */}
      {showAddEmployee && (
        <form
          onSubmit={handleAddEmployee}
          className="classic-card p-5 rounded-2xl border-2 border-primary/40 space-y-3 shadow-sm"
        >
          <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-primary" />
            Tambah Karyawan Bengkel Baru
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Nama Karyawan *</label>
              <input
                type="text"
                placeholder="Contoh: Uda Marko / Bang Dani"
                value={newEmpName}
                onChange={(e) => setNewEmpName(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs font-bold text-foreground"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Keahlian / Posisi</label>
              <input
                type="text"
                placeholder="Contoh: Mekanik Mesin & CVT"
                value={newEmpSpec}
                onChange={(e) => setNewEmpSpec(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddEmployee(false)}
              className="btn-secondary text-xs py-2 px-4 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={addingEmp}
              className="btn-primary text-xs py-2 px-5 font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {addingEmp && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Simpan Karyawan</span>
            </button>
          </div>
        </form>
      )}

      {/* DROPDOWN & TABS PER KARYAWAN */}
      <div className="classic-card p-5 rounded-2xl border-2 border-primary/30 bg-primary-light/25 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-base shadow-sm shrink-0">
              {(selectedEmployee || "KR").slice(0, 2).toUpperCase()}
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-primary block">
                Halaman Karyawan
              </span>
              <h2 className="font-display font-black text-xl text-foreground">
                {selectedEmployee || "Pilih Karyawan"}
              </h2>
              <p className="text-xs text-muted">
                {currentEmpObj?.specialty || "Mekanik Bengkel"}
              </p>
            </div>
          </div>

          <div className="min-w-[240px]">
            <label className="text-[11px] font-bold text-muted block mb-1">
              Pilih Karyawan (Dropdown):
            </label>
            <select
              value={selectedEmployee}
              onChange={(e) => handleSelectEmployee(e.target.value)}
              className="w-full bg-surface border-2 border-primary/40 rounded-xl px-3.5 py-2.5 text-sm font-bold text-foreground cursor-pointer focus:outline-none focus:border-primary"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.name}>
                  {emp.name} — {emp.specialty}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/60">
          {employees.map((emp) => (
            <button
              key={emp.id}
              type="button"
              onClick={() => handleSelectEmployee(emp.name)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedEmployee === emp.name
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface hover:bg-surface-hover text-foreground border border-border"
              }`}
            >
              {emp.name}
            </button>
          ))}
        </div>
      </div>

      {/* BUKU MINGGUAN SENIN-MINGGU DENGAN DROPDOWN HARIAN */}
      {loading ? (
        <div className="classic-card p-12 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-6">
          {displayLedgers.map((lg) => {
            const isWeekLocked = lg.status === "paid";
            const isCurrentCalWeek = lg.weekKey === currentWeek.weekKey;
            const sevenDays = getSevenDaysOfWeek(lg.weekKey);
            const entries = lg.entries || [];

            const totalPartsWeek = entries.reduce((s: number, e: any) => s + (e.partsTotal || 0), 0);
            const totalAdminFee = entries.reduce(
              (s: number, e: any) => s + (e.adminServiceFee || e.dailyPayTotal || 0) + (e.adminDailyAdj || 0),
              0
            );
            const grandTotal = Math.max(
              0,
              (lg.baseWeeklySalary || 0) + totalAdminFee + (lg.adminAdjustment || 0)
            );

            return (
              <section
                key={lg.id}
                className={`rounded-2xl border-2 overflow-hidden shadow-md bg-surface ${
                  isWeekLocked ? "border-emerald-600/40" : "border-amber-600/40"
                }`}
              >
                {/* Header Buku Minggu */}
                <div
                  className={`p-4 md:p-5 border-b-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isWeekLocked
                      ? "bg-emerald-50/70 border-emerald-200"
                      : "bg-amber-50/70 border-amber-200"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <BookOpen className="w-4 h-4 text-primary" />
                      <h3 className="font-display font-black text-lg text-foreground">
                        {isCurrentCalWeek ? "Minggu Ini: " : "Arsip Minggu: "}
                        {formatWeekRangeLabel(lg.weekStart, lg.weekEnd)}
                      </h3>
                    </div>
                    <p className="text-xs text-muted mt-0.5">
                      {entries.length} catatan • Barang Terpasang:{" "}
                      <strong className="text-foreground">{formatRupiah(totalPartsWeek)}</strong> • Jasa Admin:{" "}
                      <strong className="text-primary font-display">{formatRupiah(grandTotal)}</strong>
                    </p>
                  </div>

                  {isWeekLocked ? (
                    <span className="badge badge-green text-xs px-3 py-1 inline-flex items-center gap-1.5 self-start sm:self-center">
                      <Lock className="w-3.5 h-3.5" /> Sudah ACC & Bayar Gaji (Terkunci)
                    </span>
                  ) : (
                    <span className="badge badge-orange text-xs px-3 py-1 self-start sm:self-center">
                      {isCurrentCalWeek ? "Minggu Berjalan" : "Menunggu ACC Admin"}
                    </span>
                  )}
                </div>

                {/* 7-Day List (Senin s.d. Minggu) with Dropdown per Hari */}
                <div className="divide-y divide-border">
                  {sevenDays.map((day) => {
                    const slotState = getDaySlotState(day.dateKey, todayKey, lg.status);
                    const dayEntries = entries.filter(
                      (e: any) => toWibDateKey(e.periodDate) === day.dateKey
                    );
                    const dayPartsTotal = dayEntries.reduce(
                      (s: number, e: any) => s + (e.partsTotal || 0),
                      0
                    );
                    const dayServiceTotal = dayEntries.reduce(
                      (s: number, e: any) => s + (e.adminServiceFee || e.dailyPayTotal || 0),
                      0
                    );
                    const dayGrandTotal = dayPartsTotal + dayServiceTotal;
                    const dayAttendanceOpt =
                      dayEntries.length > 0
                        ? getAttendanceOption(dayEntries[0].attendanceStatus)
                        : null;
                    const accordionKey = `${lg.weekKey}_${day.dateKey}`;
                    const isExpanded = Boolean(openDays[accordionKey]);

                    return (
                      <div
                        key={day.dateKey}
                        className={
                          slotState === "today_open"
                            ? "bg-primary-light/15"
                            : slotState === "future_not_yet"
                            ? "bg-surface-hover/40 opacity-75"
                            : "bg-surface"
                        }
                      >
                        {/* Day Dropdown Trigger Bar */}
                        <button
                          type="button"
                          onClick={() =>
                            slotState !== "future_not_yet" && toggleDay(accordionKey)
                          }
                          disabled={slotState === "future_not_yet"}
                          className={`w-full p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left transition-colors ${
                            slotState === "future_not_yet"
                              ? "cursor-not-allowed"
                              : "hover:bg-surface-hover/70 cursor-pointer"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 flex-wrap">
                            {slotState === "future_not_yet" ? (
                              <Clock className="w-4 h-4 text-muted shrink-0" />
                            ) : isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-primary shrink-0" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-muted shrink-0" />
                            )}

                            <span className="font-bold text-sm text-foreground">{day.label}</span>

                            {slotState === "today_open" && (
                              <span className="badge badge-green text-[10px] px-2.5 py-0.5">
                                ✏️ Hari Ini — Aktif Mengisi
                              </span>
                            )}
                            {slotState === "past_closed" && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-surface-hover text-muted border border-border inline-flex items-center gap-1">
                                <Lock className="w-3 h-3" /> Hari Ditutup (History)
                              </span>
                            )}
                            {slotState === "future_not_yet" && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-surface-hover text-muted border border-border">
                                ⏳ Belum Harinya (Tidak bisa diisi)
                              </span>
                            )}
                            {slotState === "week_acc_locked" && (
                              <span className="badge badge-blue text-[10px] px-2.5 py-0.5 inline-flex items-center gap-1">
                                <Lock className="w-3 h-3" /> Terkunci (Sudah ACC)
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2.5 flex-wrap text-xs pl-6 sm:pl-0">
                            <span className="text-muted">
                              <strong>{dayEntries.length}</strong> item
                            </span>
                            {dayPartsTotal > 0 && (
                              <span className="text-foreground font-semibold">
                                Barang: {formatRupiah(dayPartsTotal)}
                              </span>
                            )}
                            {dayServiceTotal > 0 && (
                              <span className="text-emerald-700 font-semibold">
                                Jasa: {formatRupiah(dayServiceTotal)}
                              </span>
                            )}
                            {dayGrandTotal > 0 && (
                              <span className="font-bold text-primary font-display">
                                Total: {formatRupiah(dayGrandTotal)}
                              </span>
                            )}
                          </div>
                        </button>

                        {/* Expanded Dropdown Content */}
                        {isExpanded && slotState !== "future_not_yet" && (
                          <div className="px-4 pb-5 pt-2 border-t border-border/60 space-y-4">
                            {/* BAGIAN AWAL HARI: KEHADIRAN PEKERJA */}
                            {slotState === "today_open" ? (
                              <div className="p-3.5 rounded-xl bg-surface border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                <div className="flex items-center gap-2">
                                  <UserCheck className="w-4 h-4 text-primary shrink-0" />
                                  <div>
                                    <span className="text-xs font-bold text-foreground block">
                                      Kehadiran Hari Ini — {selectedEmployee}
                                    </span>
                                    <span className="text-[11px] text-muted">
                                      Atur kehadiran di bagian awal hari (Hadir / Terlambat / Izin).
                                    </span>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  {ATTENDANCE_OPTIONS.map((opt) => (
                                    <button
                                      key={opt.value}
                                      type="button"
                                      disabled={savingAttendance}
                                      onClick={() =>
                                        handleAttendanceChange(opt.value, dayEntries.length > 0)
                                      }
                                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                        attendanceStatus === opt.value
                                          ? "bg-primary text-white border-primary shadow-xs"
                                          : "bg-surface-hover hover:bg-primary-light/40 text-foreground border-border"
                                      }`}
                                    >
                                      {opt.emoji} {opt.label}
                                    </button>
                                  ))}

                                  {attendanceStatus === "izin" && dayEntries.length === 0 && (
                                    <button
                                      type="button"
                                      disabled={savingAttendance}
                                      onClick={handleSaveAttendanceOnly}
                                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white cursor-pointer"
                                    >
                                      {savingAttendance ? "Menyimpan..." : "Catat Izin Hari Ini"}
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              dayAttendanceOpt && (
                                <div className="flex items-center gap-2 px-1">
                                  <UserCheck className="w-3.5 h-3.5 text-muted" />
                                  <span className="text-xs text-muted font-semibold">
                                    Kehadiran Hari Ini:
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${dayAttendanceOpt.badgeClass}`}
                                  >
                                    {dayAttendanceOpt.emoji} {dayAttendanceOpt.label}
                                  </span>
                                </div>
                              )
                            )}

                            {/* Form Input Per Hari — ONLY shown when slotState === 'today_open' */}
                            {slotState === "today_open" && (
                              <form
                                onSubmit={handleAddJobToday}
                                className="p-4 rounded-xl bg-surface border-2 border-primary/30 space-y-3 shadow-xs"
                              >
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                  <h4 className="font-bold text-xs uppercase tracking-wider text-primary">
                                    + Catat Pekerjaan & Barang Terpasang ({selectedEmployee})
                                  </h4>
                                  <span className="text-[11px] text-muted">
                                    Pilih barang agar harga otomatis terisi • Harga jasa ditentukan Admin
                                  </span>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                  {QUICK_JOB_PRESETS.map((preset) => (
                                    <button
                                      key={preset}
                                      type="button"
                                      onClick={() => setWorkTitle(preset)}
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                                        workTitle === preset
                                          ? "bg-primary text-white border-primary"
                                          : "bg-surface-hover hover:bg-primary-light/50 text-foreground border-border"
                                      }`}
                                    >
                                      {preset}
                                    </button>
                                  ))}
                                </div>

                                {/* Pilih Barang / Spare Part (Harga Otomatis Terisi) */}
                                <div className="p-3 rounded-xl bg-surface-hover/60 border border-border space-y-2.5">
                                  <div className="flex items-center justify-between flex-wrap gap-2">
                                    <label className="text-[11px] font-bold text-foreground flex items-center gap-1.5">
                                      <Package className="w-3.5 h-3.5 text-primary" />
                                      Pasang Barang / Spare Part (Opsional — Harga Otomatis):
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="Cari nama barang/oli..."
                                      value={partSearch}
                                      onChange={(e) => setPartSearch(e.target.value)}
                                      className="bg-surface border border-border rounded-lg px-2.5 py-1 text-[11px] text-foreground w-48"
                                    />
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                                    <select
                                      value={selectedProductId}
                                      onChange={(e) => handleProductChange(e.target.value)}
                                      className="sm:col-span-9 bg-surface border border-border rounded-xl px-3 py-2 text-xs font-semibold text-foreground cursor-pointer"
                                    >
                                      <option value="">-- Tanpa Barang (Jasa Servis Saja) --</option>
                                      {filteredProducts.map((p) => (
                                        <option key={p.id} value={p.id}>
                                          {p.name} — {formatRupiah(p.price)} (Stok: {p.stock})
                                        </option>
                                      ))}
                                    </select>

                                    <div className="sm:col-span-3 flex items-center gap-1.5">
                                      <label className="text-[11px] font-bold text-muted shrink-0">
                                        Qty:
                                      </label>
                                      <input
                                        type="number"
                                        min="1"
                                        disabled={!selectedProduct}
                                        value={partQty}
                                        onChange={(e) =>
                                          setPartQty(Math.max(1, parseInt(e.target.value || "1", 10) || 1))
                                        }
                                        className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs font-bold text-center disabled:opacity-50"
                                      />
                                    </div>
                                  </div>

                                  {selectedProduct && (
                                    <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs space-y-1">
                                      <div className="flex items-center justify-between">
                                        <span className="text-emerald-900 font-semibold">
                                          📦 Barang: {selectedProduct.name} × {partQty} (@{" "}
                                          {formatRupiah(selectedProduct.price)})
                                        </span>
                                        <strong className="text-emerald-800 font-display">
                                          Harga Barang: {formatRupiah(selectedProduct.price * partQty)}
                                        </strong>
                                      </div>
                                      <div className="flex items-center justify-between text-[11px] text-amber-800 pt-1 border-t border-emerald-200/70">
                                        <span>🛠️ Baris Khusus Harga Jasa:</span>
                                        <span className="font-bold">Ditentukan Admin (Pending)</span>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                                  <input
                                    type="text"
                                    placeholder="Pekerjaan yang dilakukan (misal: Ganti Oli Mesin)..."
                                    value={workTitle}
                                    onChange={(e) => setWorkTitle(e.target.value)}
                                    className="sm:col-span-6 bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs font-bold text-foreground focus:outline-none focus:border-primary"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Motor / ket. (opsional)"
                                    value={vehicleNote}
                                    onChange={(e) => setVehicleNote(e.target.value)}
                                    className="sm:col-span-3 bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground"
                                  />
                                  <button
                                    type="submit"
                                    disabled={submitting}
                                    className="sm:col-span-3 btn-primary py-2.5 px-4 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    {submitting ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <Plus className="w-3.5 h-3.5" />
                                    )}
                                    <span>Tambah</span>
                                  </button>
                                </div>
                              </form>
                            )}

                            {/* Daftar Pekerjaan & Barang Terpasang */}
                            {dayEntries.length === 0 ? (
                              <p className="text-xs text-muted italic py-2 px-1">
                                Tidak ada pekerjaan atau barang tercatat pada hari ini.
                              </p>
                            ) : (
                              <div className="space-y-2.5">
                                {dayEntries.map((job: any, idx: number) => {
                                  const isPriced = job.feeStatus === "priced";
                                  const displayFee = job.adminServiceFee || job.dailyPayTotal || 0;
                                  const partMeta = parseJobPartMeta(job);
                                  const lineSubtotal = (partMeta?.partTotal || 0) + displayFee;

                                  return (
                                    <div
                                      key={job.id}
                                      className="p-3.5 rounded-xl bg-surface border border-border space-y-2"
                                    >
                                      {/* Baris 1: Nama Pekerjaan & Aksi Hapus */}
                                      <div className="flex items-start justify-between gap-2.5">
                                        <div className="flex items-start gap-2.5 min-w-0">
                                          <span className="w-6 h-6 rounded-lg bg-primary-light text-primary text-xs font-black flex items-center justify-center shrink-0">
                                            {idx + 1}
                                          </span>
                                          <div className="min-w-0">
                                            <p className="font-bold text-sm text-foreground flex items-center gap-1.5">
                                              <Wrench className="w-3.5 h-3.5 text-primary shrink-0" />
                                              <span>{job.workTitle || job.summary}</span>
                                            </p>
                                            {(job.vehicleNote || job.adminNote) && (
                                              <p className="text-xs text-muted mt-0.5">
                                                {job.vehicleNote ? `Motor: ${job.vehicleNote}` : ""}
                                                {job.vehicleNote && job.adminNote ? " • " : ""}
                                                {job.adminNote ? `Catatan Admin: "${job.adminNote}"` : ""}
                                              </p>
                                            )}
                                          </div>
                                        </div>

                                        {slotState === "today_open" && (
                                          <button
                                            type="button"
                                            disabled={deletingId === job.id}
                                            onClick={() => handleDeleteJob(job.id)}
                                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                                            title="Hapus item ini"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        )}
                                      </div>

                                      {/* Baris 2 (Opsional): Harga Barang Terpasang Otomatis */}
                                      {partMeta && (
                                        <div className="pl-8 pt-1.5 border-t border-border/50 flex items-center justify-between gap-2 text-xs">
                                          <span className="text-foreground flex items-center gap-1.5">
                                            <Package className="w-3.5 h-3.5 text-primary shrink-0" />
                                            <span>
                                              Barang: <strong>{partMeta.partName}</strong> × {partMeta.qty} (@{" "}
                                              {formatRupiah(partMeta.unitPrice)})
                                            </span>
                                          </span>
                                          <span className="font-bold text-foreground font-display shrink-0">
                                            {formatRupiah(partMeta.partTotal)}
                                          </span>
                                        </div>
                                      )}

                                      {/* Baris 3 (Khusus): Harga Jasa (Terpisah Jelas) */}
                                      <div className="pl-8 pt-1.5 border-t border-border/50 flex items-center justify-between gap-2 text-xs">
                                        <span className="text-muted font-semibold">
                                          🛠️ Baris Khusus Harga Jasa:
                                        </span>
                                        {isPriced ? (
                                          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold font-display">
                                            {formatRupiah(displayFee)}
                                          </span>
                                        ) : (
                                          <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-semibold inline-flex items-center gap-1">
                                            <Clock className="w-3 h-3" /> Menunggu Harga Admin
                                          </span>
                                        )}
                                      </div>

                                      {partMeta && displayFee > 0 && (
                                        <div className="pl-8 pt-1 border-t border-dashed border-border flex items-center justify-between text-[11px] font-bold text-primary">
                                          <span>Subtotal (Barang + Jasa):</span>
                                          <span>{formatRupiah(lineSubtotal)}</span>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* BAGIAN BAWAH PER HARI: TOTAL BARANG & JASA HARIAN */}
                            <div className="p-3.5 rounded-xl bg-surface-hover border border-border grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                              <div className="p-2.5 rounded-lg bg-surface border border-border">
                                <span className="text-[10px] font-bold uppercase text-muted block">
                                  Total Harga Barang ({day.dayName})
                                </span>
                                <span className="font-bold text-sm text-foreground font-display">
                                  {formatRupiah(dayPartsTotal)}
                                </span>
                              </div>
                              <div className="p-2.5 rounded-lg bg-surface border border-border">
                                <span className="text-[10px] font-bold uppercase text-muted block">
                                  Total Harga Jasa ({day.dayName})
                                </span>
                                <span className="font-bold text-sm text-emerald-700 font-display">
                                  {formatRupiah(dayServiceTotal)}
                                </span>
                              </div>
                              <div className="p-2.5 rounded-lg bg-primary-light/40 border border-primary/40">
                                <span className="text-[10px] font-extrabold uppercase text-primary block">
                                  Total Biaya Hari Ini ({day.dayName})
                                </span>
                                <span className="font-black text-base text-primary font-display">
                                  {formatRupiah(dayGrandTotal)}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
