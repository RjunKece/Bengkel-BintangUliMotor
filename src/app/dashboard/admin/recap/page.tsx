"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Loader2,
  CheckCircle2,
  Lock,
  Calendar,
  Wrench,
  Plus,
  Minus,
  ShieldCheck,
  Printer,
  UserPlus,
  Clock,
  Save,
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
  getAttendanceOption,
} from "@/lib/performanceLedger";

const QUICK_FEE_CHIPS = [15000, 25000, 45000, 75000, 120000, 180000];

export default function AdminRecapPage() {
  const [todayKey, setTodayKey] = useState<string>(() => toWibDateKey(new Date()));
  const [currentWeek, setCurrentWeek] = useState<any>(() => getWeekBounds(new Date()));
  const [employees, setEmployees] = useState<any[]>([]);
  const [ledgers, setLedgers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "paid">("all");
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Day dropdown expansion state
  const [openDays, setOpenDays] = useState<Record<string, boolean>>({});

  // Add employee
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newEmpName, setNewEmpName] = useState("");
  const [newEmpSpec, setNewEmpSpec] = useState("Mekanik Bengkel");
  const [addingEmp, setAddingEmp] = useState(false);

  // Per-job fee determination by Admin
  const [jobFeeInputs, setJobFeeInputs] = useState<Record<string, string>>({});
  const [jobNoteInputs, setJobNoteInputs] = useState<Record<string, string>>({});

  // Weekly adjustments by Admin
  const [weekBaseInputs, setWeekBaseInputs] = useState<Record<string, string>>({});
  const [weekAdjInputs, setWeekAdjInputs] = useState<Record<string, string>>({});
  const [weekNoteInputs, setWeekNoteInputs] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchData = () => {
    setLoading(true);
    fetch("/api/admin/performance")
      .then((r) => r.json())
      .then((data) => {
        const emps = data.employees || [];
        const list = data.ledgers || [];
        const tKey = data.todayKey || toWibDateKey(new Date());
        const cWeek = data.currentWeek || getWeekBounds(tKey);

        setTodayKey(tKey);
        setCurrentWeek(cWeek);
        setEmployees(emps);
        setLedgers(list);

        const jFee: Record<string, string> = {};
        const jNote: Record<string, string> = {};
        const wBase: Record<string, string> = {};
        const wAdj: Record<string, string> = {};
        const wNote: Record<string, string> = {};
        const initialOpen: Record<string, boolean> = {};

        list.forEach((lg: any) => {
          wBase[lg.id] = String(lg.baseWeeklySalary || 0);
          wAdj[lg.id] = String(lg.adminAdjustment || 0);
          wNote[lg.id] = lg.adjustmentNote || "";
          (lg.entries || []).forEach((e: any) => {
            jFee[e.id] =
              e.feeStatus === "priced"
                ? String(e.adminServiceFee ?? 0)
                : String(e.adminServiceFee || 25000);
            jNote[e.id] = e.adminNote || "";
            const dk = toWibDateKey(e.periodDate);
            // Auto-expand days that actually have work entries!
            initialOpen[`${lg.id}_${dk}`] = true;
          });
        });

        setJobFeeInputs(jFee);
        setJobNoteInputs(jNote);
        setWeekBaseInputs(wBase);
        setWeekAdjInputs(wAdj);
        setWeekNoteInputs(wNote);
        setOpenDays((prev) => ({ ...initialOpen, ...prev }));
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
      fetchData();
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setAddingEmp(false);
    }
  };

  const handleSaveJobFee = async (job: any) => {
    setBusyId(job.id);
    setBanner(null);
    try {
      const feeVal = parseFloat(jobFeeInputs[job.id] || "0") || 0;
      const res = await fetch("/api/admin/performance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "set_job_fee",
          reportId: job.id,
          adminServiceFee: feeVal,
          adminNote: jobNoteInputs[job.id] || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menetapkan harga jasa");
      setBanner({
        type: "success",
        text: `Harga jasa "${job.workTitle || job.summary}" (${job.workerName}) ditetapkan ${formatRupiah(feeVal)} & langsung ter-update di halaman Kasir!`,
      });
      fetchData();
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleAdjustWeek = async (ledgerId: string) => {
    setBusyId(ledgerId);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/performance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "adjust_week",
          ledgerId,
          baseWeeklySalary: parseFloat(weekBaseInputs[ledgerId] || "0") || 0,
          adminAdjustment: parseFloat(weekAdjInputs[ledgerId] || "0") || 0,
          adjustmentNote: weekNoteInputs[ledgerId] || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan penyesuaian mingguan");
      setBanner({ type: "success", text: "Penyesuaian gaji/bonus/potongan mingguan disimpan!" });
      fetchData();
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleAccPay = async (ledger: any) => {
    setBusyId(`acc-${ledger.id}`);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/performance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "acc_pay",
          ledgerId: ledger.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal ACC gaji mingguan");
      setBanner({
        type: "success",
        text: `Buku minggu ${ledger.workerName} (${formatWeekRangeLabel(
          ledger.weekStart,
          ledger.weekEnd
        )}) resmi DI-ACC & DIBAYAR! Hanya minggu tersebut yang terkunci permanen.`,
      });
      fetchData();
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const filteredLedgers = ledgers.filter((lg) => {
    if (selectedEmployee !== "all" && lg.workerName !== selectedEmployee) return false;
    if (statusFilter !== "all" && lg.status !== statusFilter) return false;
    return true;
  });

  const openCount = ledgers.filter((l) => l.status === "open").length;
  const paidCount = ledgers.filter((l) => l.status === "paid").length;
  const pendingFeesCount = ledgers.reduce(
    (sum, lg) =>
      sum +
      (lg.status === "open"
        ? (lg.entries || []).filter((e: any) => e.feeStatus !== "priced").length
        : 0),
    0
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Pemilik
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
            <BookOpen className="w-7 h-7 text-primary" />
            Buku Pekerjaan Mingguan (Senin–Minggu)
          </h1>
          <p className="text-sm text-muted mt-1">
            Klik dropdown tiap hari (Senin–Minggu) untuk melihat pekerjaan & menentukan harga jasanya. Hanya minggu yang sudah di-<strong>ACC Bayar Gaji</strong> yang terkunci permanen.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setShowAddEmployee(!showAddEmployee)}
            className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Tambah Karyawan</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-primary" />
            <span>Cetak Buku</span>
          </button>
        </div>
      </div>

      {/* Add Employee Panel */}
      {showAddEmployee && (
        <form
          onSubmit={handleAddEmployee}
          className="classic-card p-5 rounded-2xl border-2 border-primary/40 space-y-3 shadow-sm print:hidden"
        >
          <h3 className="font-display font-bold text-base text-foreground">
            Tambah Karyawan Bengkel Baru
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Nama Karyawan *</label>
              <input
                type="text"
                placeholder="Contoh: Uda Marko"
                value={newEmpName}
                onChange={(e) => setNewEmpName(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs font-bold text-foreground"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Keahlian / Posisi</label>
              <input
                type="text"
                placeholder="Contoh: Mekanik Mesin"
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
              className="btn-primary text-xs py-2 px-5 font-bold cursor-pointer"
            >
              {addingEmp ? "Menyimpan..." : "Simpan Karyawan"}
            </button>
          </div>
        </form>
      )}

      {/* Banner */}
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

      {/* Dropdown & Filter Bar */}
      <div className="classic-card p-4 md:p-5 rounded-2xl border-2 border-border space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="text-[11px] font-bold text-muted block mb-1">
                Pilih Halaman Karyawan (Dropdown):
              </label>
              <select
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                className="bg-surface border-2 border-primary/40 rounded-xl px-3.5 py-2 text-xs font-bold text-foreground min-w-[230px] cursor-pointer"
              >
                <option value="all">Semua Karyawan ({employees.length})</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.name}>
                    {emp.name} — {emp.specialty}
                  </option>
                ))}
              </select>
            </div>

            {pendingFeesCount > 0 && (
              <span className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                {pendingFeesCount} pekerjaan menunggu harga jasa Anda
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: `Semua Buku (${ledgers.length})` },
              { id: "open", label: `📝 Belum ACC (${openCount})` },
              { id: "paid", label: `🔒 Sudah ACC & Terkunci (${paidCount})` },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  statusFilter === st.id
                    ? "bg-primary text-white"
                    : "bg-surface border border-border text-muted hover:bg-surface-hover"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/70">
          <button
            type="button"
            onClick={() => setSelectedEmployee("all")}
            className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer ${
              selectedEmployee === "all"
                ? "bg-primary text-white"
                : "bg-surface-hover text-muted border border-border"
            }`}
          >
            Semua
          </button>
          {employees.map((emp) => (
            <button
              key={emp.id}
              type="button"
              onClick={() => setSelectedEmployee(emp.name)}
              className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer ${
                selectedEmployee === emp.name
                  ? "bg-primary text-white"
                  : "bg-surface-hover text-foreground border border-border"
              }`}
            >
              {emp.name}
            </button>
          ))}
        </div>
      </div>

      {/* VERTICAL BOOK-STYLE WEEKLY LEDGERS */}
      {loading ? (
        <div className="classic-card p-12 flex flex-col items-center justify-center gap-2 text-muted text-sm">
          <Loader2 className="animate-spin text-primary w-7 h-7" />
          <span>Membuka buku pekerjaan mingguan...</span>
        </div>
      ) : filteredLedgers.length === 0 ? (
        <div className="classic-card p-12 text-center border-2 border-dashed border-border rounded-2xl text-sm text-muted">
          Belum ada buku pekerjaan mingguan untuk pilihan filter ini.
        </div>
      ) : (
        <div className="space-y-8">
          {filteredLedgers.map((lg) => {
            const isLocked = lg.status === "paid";
            const isCurrentCalWeek = lg.weekKey === currentWeek.weekKey;
            const sevenDays = getSevenDaysOfWeek(lg.weekKey);
            const entries = lg.entries || [];

            const totalPartsWeek = entries.reduce((s: number, e: any) => s + (e.partsTotal || 0), 0);
            const totalServicesPay = entries.reduce(
              (s: number, e: any) => s + (e.adminServiceFee || e.dailyPayTotal || 0) + (e.adminDailyAdj || 0),
              0
            );
            const grandWeeklyPay = Math.max(
              0,
              (lg.baseWeeklySalary || 0) + totalServicesPay + (lg.adminAdjustment || 0)
            );

            return (
              <article
                key={lg.id}
                className={`rounded-2xl border-2 overflow-hidden shadow-md bg-surface ${
                  isLocked ? "border-emerald-600/40" : "border-amber-600/40"
                }`}
              >
                {/* Book Header */}
                <div
                  className={`p-5 md:p-6 border-b-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isLocked ? "bg-emerald-50/70 border-emerald-200" : "bg-amber-50/70 border-amber-200"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-base text-white shrink-0 shadow-sm ${
                        isLocked ? "bg-emerald-700" : "bg-primary"
                      }`}
                    >
                      {lg.workerName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted">
                          {isCurrentCalWeek ? "BUKU MINGGU INI" : "BUKU MINGGU LALU"}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-primary">
                          #{lg.weekKey}
                        </span>
                      </div>
                      <h2 className="font-display font-black text-xl text-foreground">
                        {lg.workerName}
                      </h2>
                      <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-primary" />
                        Periode:{" "}
                        <strong className="text-foreground">
                          {formatWeekRangeLabel(lg.weekStart, lg.weekEnd)}
                        </strong>{" "}
                        • {entries.length} pekerjaan tercatat
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    {isLocked ? (
                      <div className="inline-flex flex-col sm:items-end px-4 py-2 rounded-xl border-2 border-emerald-600 bg-white text-emerald-800 shadow-xs">
                        <span className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          SUDAH ACC & BAYAR GAJI
                        </span>
                        <span className="text-[10px] text-emerald-700 mt-0.5">
                          Minggu ini terkunci ({lg.approvedByName || "Admin"} •{" "}
                          {lg.approvedAt
                            ? new Date(lg.approvedAt).toLocaleDateString("id-ID", {
                                dateStyle: "medium",
                              })
                            : "-"}
                          )
                        </span>
                      </div>
                    ) : (
                      <div className="inline-flex flex-col sm:items-end px-4 py-2 rounded-xl border-2 border-amber-500 bg-white text-amber-800">
                        <span className="text-xs font-black uppercase tracking-wider">
                          📝 MINGGU TERBUKA (BELUM ACC)
                        </span>
                        <span className="text-[10px] text-muted mt-0.5">
                          Admin bebas menetapkan harga jasa & bonus sebelum ACC
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* 7-Day Vertical Accordion (Senin -> Minggu) */}
                <div className="divide-y divide-border">
                  {sevenDays.map((day) => {
                    const slotState = getDaySlotState(day.dateKey, todayKey, lg.status);
                    const dayJobs = entries.filter(
                      (e: any) => toWibDateKey(e.periodDate) === day.dateKey
                    );
                    const dayPartsTotal = dayJobs.reduce(
                      (s: number, j: any) => s + (j.partsTotal || 0),
                      0
                    );
                    const daySubtotal = dayJobs.reduce(
                      (s: number, j: any) =>
                        s + (j.adminServiceFee || j.dailyPayTotal || 0) + (j.adminDailyAdj || 0),
                      0
                    );
                    const dayGrandTotal = dayPartsTotal + daySubtotal;
                    const dayAttendanceOpt =
                      dayJobs.length > 0 ? getAttendanceOption(dayJobs[0].attendanceStatus) : null;
                    const accKey = `${lg.id}_${day.dateKey}`;
                    const isExpanded = Boolean(openDays[accKey]);

                    return (
                      <div
                        key={day.dateKey}
                        className={slotState === "future_not_yet" ? "bg-surface-hover/40 opacity-75" : ""}
                      >
                        {/* Day Row Dropdown Trigger */}
                        <button
                          type="button"
                          onClick={() =>
                            slotState !== "future_not_yet" && toggleDay(accKey)
                          }
                          disabled={slotState === "future_not_yet"}
                          className={`w-full p-4 md:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left transition-colors ${
                            slotState === "future_not_yet"
                              ? "cursor-not-allowed"
                              : "hover:bg-surface-hover/60 cursor-pointer"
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

                            {slotState === "future_not_yet" && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-surface-hover text-muted border border-border">
                                ⏳ Belum Harinya
                              </span>
                            )}
                            {day.dateKey === todayKey && (
                              <span className="badge badge-green text-[10px] px-2 py-0.5">
                                Hari Ini
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2.5 flex-wrap text-xs pl-6 sm:pl-0">
                            <span className="text-muted">
                              <strong>{dayJobs.length}</strong> item
                            </span>
                            {dayPartsTotal > 0 && (
                              <span className="text-foreground font-semibold">
                                Barang: {formatRupiah(dayPartsTotal)}
                              </span>
                            )}
                            <span className="text-emerald-700 font-semibold">
                              Jasa: {formatRupiah(daySubtotal)}
                            </span>
                            <span className="font-bold text-primary font-display">
                              Total: {formatRupiah(dayGrandTotal)}
                            </span>
                          </div>
                        </button>

                        {/* Expanded Jobs inside this Day */}
                        {isExpanded && slotState !== "future_not_yet" && (
                          <div className="px-4 md:px-6 pb-5 pt-2 border-t border-border/60 space-y-3">
                            {/* Kehadiran Pekerja di Bagian Awal Hari */}
                            {dayAttendanceOpt && (
                              <div className="flex items-center gap-2">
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
                            )}

                            {dayJobs.length === 0 ? (
                              <p className="text-xs text-muted italic py-2">
                                Tidak ada pekerjaan tercatat pada hari ini.
                              </p>
                            ) : (
                              dayJobs.map((job: any, jIdx: number) => {
                                const isPriced = job.feeStatus === "priced";
                                const currentFeeVal = job.adminServiceFee || job.dailyPayTotal || 0;
                                const partMeta = parseJobPartMeta(job);

                                return (
                                  <div
                                    key={job.id}
                                    className={`p-4 rounded-xl border space-y-3 ${
                                      isLocked
                                        ? "bg-surface border-border"
                                        : isPriced
                                        ? "bg-emerald-500/5 border-emerald-500/30"
                                        : "bg-amber-500/5 border-amber-500/40"
                                    }`}
                                  >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                      <div className="space-y-0.5">
                                        <p className="font-bold text-sm text-foreground flex items-center gap-1.5">
                                          <span className="text-xs text-muted mr-1">#{jIdx + 1}</span>
                                          <Wrench className="w-3.5 h-3.5 text-primary shrink-0" />
                                          <span>{job.workTitle || job.summary}</span>
                                        </p>
                                        <p className="text-xs text-muted">
                                          {job.vehicleNote ? `Motor: ${job.vehicleNote} • ` : ""}
                                          Dicatat oleh {job.cashier?.name || "Kasir"}
                                          {job.adminNote ? ` • Catatan: "${job.adminNote}"` : ""}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Baris Barang Terpasang (Harga Otomatis dari Katalog) */}
                                    {partMeta && (
                                      <div className="p-2.5 rounded-lg bg-surface border border-border/80 flex items-center justify-between gap-2 text-xs">
                                        <span className="text-foreground flex items-center gap-1.5">
                                          <Package className="w-3.5 h-3.5 text-primary shrink-0" />
                                          <span>
                                            Barang Terpasang: <strong>{partMeta.partName}</strong> ×{" "}
                                            {partMeta.qty} (@ {formatRupiah(partMeta.unitPrice)})
                                          </span>
                                        </span>
                                        <span className="font-bold text-foreground font-display shrink-0">
                                          {formatRupiah(partMeta.partTotal)}
                                        </span>
                                      </div>
                                    )}

                                    {/* Baris Khusus Harga Jasa */}
                                    <div className="flex items-center justify-between gap-2 text-xs px-1">
                                      <span className="font-bold text-muted">
                                        🛠️ Baris Khusus Harga Jasa:
                                      </span>
                                      {isLocked || isPriced ? (
                                        <span className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                                          Jasa: {formatRupiah(currentFeeVal)}
                                        </span>
                                      ) : (
                                        <span className="px-3 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold">
                                          ⏳ Belum Ditentukan Harga
                                        </span>
                                      )}
                                    </div>

                                    {/* Admin Fee Setter (ONLY when THIS week is OPEN, hidden when PAID/ACC) */}
                                    {!isLocked && (
                                      <div className="pt-3 border-t border-border/70 space-y-2.5 print:hidden">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <span className="text-[11px] font-bold text-muted mr-1">
                                            Pilih Cepat Harga Jasa:
                                          </span>
                                          {QUICK_FEE_CHIPS.map((amt) => (
                                            <button
                                              key={amt}
                                              type="button"
                                              onClick={() =>
                                                setJobFeeInputs({
                                                  ...jobFeeInputs,
                                                  [job.id]: String(amt),
                                                })
                                              }
                                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                                Number(jobFeeInputs[job.id]) === amt
                                                  ? "bg-primary text-white border-primary"
                                                  : "bg-surface hover:bg-surface-hover text-foreground border-border"
                                              }`}
                                            >
                                              {formatRupiah(amt)}
                                            </button>
                                          ))}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                          <div className="flex items-center gap-1">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setJobFeeInputs({
                                                  ...jobFeeInputs,
                                                  [job.id]: String(
                                                    Math.max(
                                                      0,
                                                      (parseFloat(jobFeeInputs[job.id] || "0") || 0) - 5000
                                                    )
                                                  ),
                                                })
                                              }
                                              className="px-2 py-1.5 rounded-lg bg-surface border border-border text-[11px] font-bold text-red-700 cursor-pointer"
                                            >
                                              -5rb
                                            </button>
                                            <input
                                              type="number"
                                              min="0"
                                              value={jobFeeInputs[job.id] ?? "0"}
                                              onChange={(e) =>
                                                setJobFeeInputs({
                                                  ...jobFeeInputs,
                                                  [job.id]: e.target.value,
                                                })
                                              }
                                              className="w-28 bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs font-bold text-right"
                                            />
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setJobFeeInputs({
                                                  ...jobFeeInputs,
                                                  [job.id]: String(
                                                    (parseFloat(jobFeeInputs[job.id] || "0") || 0) + 5000
                                                  ),
                                                })
                                              }
                                              className="px-2 py-1.5 rounded-lg bg-surface border border-border text-[11px] font-bold text-emerald-700 cursor-pointer"
                                            >
                                              +5rb
                                            </button>
                                          </div>

                                          <input
                                            type="text"
                                            placeholder="Catatan untuk kasir/karyawan (opsional)..."
                                            value={jobNoteInputs[job.id] || ""}
                                            onChange={(e) =>
                                              setJobNoteInputs({
                                                ...jobNoteInputs,
                                                [job.id]: e.target.value,
                                              })
                                            }
                                            className="flex-1 min-w-[160px] bg-surface border border-border rounded-lg px-3 py-1.5 text-xs"
                                          />

                                          <button
                                            type="button"
                                            disabled={busyId === job.id}
                                            onClick={() => handleSaveJobFee(job)}
                                            className="btn-primary text-xs py-2 px-4 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                          >
                                            {busyId === job.id ? (
                                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            ) : (
                                              <Save className="w-3.5 h-3.5" />
                                            )}
                                            <span>{isPriced ? "Update Harga Jasa" : "Tetapkan Jasa"}</span>
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                            )}

                            {/* Bagian Bawah Barang & Jasa Per Harinya */}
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
                                  {formatRupiah(daySubtotal)}
                                </span>
                              </div>
                              <div className="p-2.5 rounded-lg bg-primary-light/40 border border-primary/40">
                                <span className="text-[10px] font-extrabold uppercase text-primary block">
                                  Total Biaya Harian ({day.dayName})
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

                {/* Book Closing Footer */}
                <div className="p-5 md:p-6 bg-surface-hover/70 border-t-2 border-border space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-surface border border-border">
                      <span className="text-[10px] font-bold uppercase text-muted block">
                        Total Barang Terpasang
                      </span>
                      <span className="font-black text-base text-foreground font-display">
                        {formatRupiah(totalPartsWeek)}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-surface border border-border">
                      <span className="text-[10px] font-bold uppercase text-muted block">
                        Akumulasi Harga Jasa
                      </span>
                      <span className="font-black text-base text-emerald-700 font-display">
                        {formatRupiah(totalServicesPay)}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-surface border border-border">
                      <span className="text-[10px] font-bold uppercase text-muted block">
                        Gaji Pokok + Bonus / Potongan
                      </span>
                      <span className="font-black text-base text-foreground font-display">
                        {formatRupiah((lg.baseWeeklySalary || 0) + (lg.adminAdjustment || 0))}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-primary-light/50 border-2 border-primary/40">
                      <span className="text-[10px] font-extrabold uppercase text-primary block">
                        TOTAL GAJI MINGGUAN
                      </span>
                      <span className="font-black text-xl text-primary font-display">
                        {formatRupiah(grandWeeklyPay)}
                      </span>
                      <span className="text-[10px] text-muted block mt-0.5">
                        Nilai Barang + Jasa: {formatRupiah(totalPartsWeek + totalServicesPay)}
                      </span>
                    </div>
                  </div>

                  {!isLocked ? (
                    <div className="p-4 rounded-xl bg-surface border border-border space-y-3 print:hidden">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-3">
                          <label className="text-[11px] font-bold text-muted block mb-1">
                            Gaji Pokok (Opsional)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={weekBaseInputs[lg.id] ?? "0"}
                            onChange={(e) =>
                              setWeekBaseInputs({ ...weekBaseInputs, [lg.id]: e.target.value })
                            }
                            className="w-full bg-surface-hover border border-border rounded-xl px-3 py-2 text-xs font-bold"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <label className="text-[11px] font-bold text-muted block mb-1">
                            Tambah / Kurangi (+/- Bonus / Kasbon)
                          </label>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setWeekAdjInputs({
                                  ...weekAdjInputs,
                                  [lg.id]: String(
                                    (parseFloat(weekAdjInputs[lg.id] || "0") || 0) - 25000
                                  ),
                                })
                              }
                              className="px-2.5 py-2 rounded-lg bg-surface-hover border border-border text-[11px] font-bold text-red-700 inline-flex items-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" /> 25rb
                            </button>
                            <input
                              type="number"
                              value={weekAdjInputs[lg.id] ?? "0"}
                              onChange={(e) =>
                                setWeekAdjInputs({ ...weekAdjInputs, [lg.id]: e.target.value })
                              }
                              className="flex-1 bg-surface-hover border border-border rounded-xl px-3 py-2 text-xs font-bold text-right"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setWeekAdjInputs({
                                  ...weekAdjInputs,
                                  [lg.id]: String(
                                    (parseFloat(weekAdjInputs[lg.id] || "0") || 0) + 25000
                                  ),
                                })
                              }
                              className="px-2.5 py-2 rounded-lg bg-surface-hover border border-border text-[11px] font-bold text-emerald-700 inline-flex items-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" /> 25rb
                            </button>
                          </div>
                        </div>

                        <div className="sm:col-span-3">
                          <label className="text-[11px] font-bold text-muted block mb-1">
                            Keterangan +/- Mingguan
                          </label>
                          <input
                            type="text"
                            placeholder="Cth: Bonus rajin / Kasbon..."
                            value={weekNoteInputs[lg.id] || ""}
                            onChange={(e) =>
                              setWeekNoteInputs({ ...weekNoteInputs, [lg.id]: e.target.value })
                            }
                            className="w-full bg-surface-hover border border-border rounded-xl px-3 py-2 text-xs"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <button
                            type="button"
                            disabled={busyId === lg.id}
                            onClick={() => handleAdjustWeek(lg.id)}
                            className="btn-secondary w-full py-2 text-xs font-bold cursor-pointer"
                          >
                            Simpan +/-
                          </button>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-xs text-muted">
                          Setelah <strong>ACC & Bayar Gaji Mingguan</strong>, hanya minggu ini yang akan{" "}
                          <strong>terkunci permanen</strong> (hanya lihat detail & total harga).
                        </p>
                        <button
                          type="button"
                          disabled={busyId === `acc-${lg.id}`}
                          onClick={() => handleAccPay(lg)}
                          className="px-5 py-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer shrink-0"
                        >
                          {busyId === `acc-${lg.id}` ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <ShieldCheck className="w-4 h-4" />
                          )}
                          <span>✓ ACC & Bayar Gaji Mingguan (Kunci)</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <strong>Minggu Ini Terkunci (Sudah ACC Bayar Gaji):</strong>{" "}
                        {lg.adjustmentNote ? `Catatan Pemilik: "${lg.adjustmentNote}". ` : ""}
                        Hanya dapat melihat detail pekerjaan dan total harga kerjaannya.
                      </div>
                      <span className="font-bold inline-flex items-center gap-1 text-emerald-700 shrink-0">
                        <Lock className="w-3.5 h-3.5" /> Read-Only
                      </span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
