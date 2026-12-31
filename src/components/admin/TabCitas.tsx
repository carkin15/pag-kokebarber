import { useEffect, useMemo, useRef, useState } from "react";
import { BookingItem } from "../../types/project";
import { BookingCard } from "./citas/BookingCard";
import { ReceiptModal } from "./citas/ReceiptModal";
import { RefundModal } from "./citas/RefundModal";

type BookingFilter = "todas" | "pendiente" | "confirmada" | "cancelada" | "reembolsado";
type PaymentFilter = "todos" | "local" | "transferencia" | "mercadopago";

interface PaymentSummary {
  key: Exclude<PaymentFilter, "todos">;
  label: string;
  count: number;
  paidTotal: number;
  pendingTotal: number;
}

export function TabCitas({
  bookings,
  onUpdateBookings,
}: {
  bookings: BookingItem[];
  onUpdateBookings: (updated: BookingItem[]) => void;
}) {
  const [filter, setFilter] = useState<BookingFilter>("todas");
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("todos");
  const [receiptModal, setReceiptModal] = useState<string | null>(null);
  const [pendingDeleteBooking, setPendingDeleteBooking] = useState<BookingItem | null>(
    null
  );
  const [pendingRefundBooking, setPendingRefundBooking] = useState<BookingItem | null>(
    null
  );
  const [refundNote, setRefundNote] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  function showToast(msg: string) {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 3200);
  }

  const paymentSummaries = useMemo<PaymentSummary[]>(() => {
    const groups: PaymentSummary[] = [
      { key: "local", label: "Efectivo", count: 0, paidTotal: 0, pendingTotal: 0 },
      {
        key: "transferencia",
        label: "Transferencia",
        count: 0,
        paidTotal: 0,
        pendingTotal: 0,
      },
      {
        key: "mercadopago",
        label: "Mercado Pago",
        count: 0,
        paidTotal: 0,
        pendingTotal: 0,
      },
    ];

    for (const b of bookings) {
      const targetKey = b.paymentMethod === "transbank" ? "mercadopago" : b.paymentMethod;
      const g = groups.find((item) => item.key === targetKey);
      if (!g) continue;
      g.count += 1;
      if (b.status === "cancelada" || b.paymentStatus === "reembolsado") continue;
      const amount = b.totalPrice ?? 0;
      if (b.paymentStatus === "pagado") {
        g.paidTotal += amount;
      } else {
        g.pendingTotal += amount;
      }
    }

    return groups;
  }, [bookings]);

  const filtered = bookings.filter((b) => {
    const matchesStatus =
      filter === "todas"
        ? true
        : filter === "reembolsado"
        ? b.paymentStatus === "reembolsado"
        : b.status === filter;

    const normalizedMethod =
      b.paymentMethod === "transbank" ? "mercadopago" : b.paymentMethod;
    const matchesPayment =
      paymentFilter === "todos" ? true : normalizedMethod === paymentFilter;

    return matchesStatus && matchesPayment;
  });

  function updateBooking(id: string, patch: Partial<BookingItem>) {
    const updated = bookings.map((b) => (b.id === id ? { ...b, ...patch } : b));
    onUpdateBookings(updated);
  }

  function handleConfirmDelete() {
    if (!pendingDeleteBooking) return;
    const targetId = pendingDeleteBooking.id;
    setPendingDeleteBooking(null);
    onUpdateBookings(bookings.filter((b) => b.id !== targetId));
    showToast(`Reserva ${targetId} eliminada.`);
  }

  function handleConfirmRefund() {
    if (!pendingRefundBooking) return;
    const targetId = pendingRefundBooking.id;
    updateBooking(targetId, {
      paymentStatus: "reembolsado",
      status: "cancelada",
      refundedAt: new Date().toLocaleString("es-CL"),
      refundNote:
        refundNote.trim() || "Devolución registrada manualmente desde el panel.",
    });
    setPendingRefundBooking(null);
    setRefundNote("");
    showToast(`Devolución registrada para ${targetId}.`);
  }

  return (
    <div className="grid gap-5 relative">
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-[#191919] text-white text-xs font-bold shadow-2xl border border-[#d4af37]"
        >
          <span className="text-[#d4af37]">✓</span>
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#f5f5f5]">Gestión de Reservas</h2>
          <p className="text-xs text-[#a3a3a3]">
            Confirma horas agendadas, gestiona cancelaciones y revisa pagos por medio.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["todas", "pendiente", "confirmada", "cancelada", "reembolsado"] as const).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer border ${
                  filter === tab
                    ? "bg-[#b91c1c] text-white border-[#d4af37]/50"
                    : "bg-[#141414] border-white/10 text-[#a3a3a3]"
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>
      </div>

      {/* RESUMEN Y FILTRO SEPARADO POR MEDIO DE PAGO */}
      <div className="grid sm:grid-cols-3 gap-3">
        {paymentSummaries.map((g) => {
          const active = paymentFilter === g.key;
          return (
            <button
              key={g.key}
              type="button"
              onClick={() => setPaymentFilter(active ? "todos" : g.key)}
              className={`p-4 rounded-2xl border text-left transition cursor-pointer grid gap-1.5 ${
                active
                  ? "bg-[#191919] border-[#d4af37] ring-1 ring-[#d4af37]/40"
                  : "bg-[#141414] border-white/10 hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="text-sm text-[#f5f5f5]">{g.label}</strong>
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-[11px] font-bold text-[#d4af37]">
                  {g.count}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-emerald-300">
                  Pagado: ${g.paidTotal.toLocaleString("es-CL")}
                </span>
                <span className="text-amber-300">
                  Pendiente: ${g.pendingTotal.toLocaleString("es-CL")}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {paymentFilter !== "todos" && (
        <div className="flex items-center justify-between text-xs text-[#a3a3a3] px-1">
          <span>
            Mostrando solo pagos por{" "}
            <strong className="text-[#d4af37]">
              {paymentSummaries.find((s) => s.key === paymentFilter)?.label}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setPaymentFilter("todos")}
            className="text-white underline cursor-pointer"
          >
            Ver todos los medios
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#141414] border border-white/10 text-sm text-[#a3a3a3] text-center">
          No hay reservas en esta categoría.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              onMarkPaid={(id) => {
                updateBooking(id, { paymentStatus: "pagado" });
                showToast(`Pago confirmado para ${id}.`);
              }}
              onConfirm={(id) => {
                updateBooking(id, { status: "confirmada" });
                showToast(`Hora ${id} confirmada.`);
              }}
              onOpenRefund={(booking) => {
                setPendingRefundBooking(booking);
                setRefundNote("");
              }}
              onCancel={(id) => {
                updateBooking(id, { status: "cancelada" });
                showToast(`Reserva ${id} cancelada.`);
              }}
              onOpenReceipt={setReceiptModal}
              onRequestDelete={setPendingDeleteBooking}
            />
          ))}
        </div>
      )}

      {pendingRefundBooking && (
        <RefundModal
          booking={pendingRefundBooking}
          note={refundNote}
          onNoteChange={setRefundNote}
          onCancel={() => setPendingRefundBooking(null)}
          onConfirm={handleConfirmRefund}
        />
      )}

      {pendingDeleteBooking && (
        <div
          onClick={() => setPendingDeleteBooking(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#141414] border border-[#d4af37]/40 shadow-2xl p-6 grid gap-4 text-[#f5f5f5]"
          >
            <h3 className="text-xl font-bold">
              ¿Eliminar reserva {pendingDeleteBooking.id}?
            </h3>
            <p className="text-xs text-[#a3a3a3]">
              Se eliminará la reserva de <strong>{pendingDeleteBooking.clientName}</strong>{" "}
              y quedará libre el horario.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPendingDeleteBooking(null)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-[#b91c1c] text-white text-xs font-bold cursor-pointer"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {receiptModal && (
        <ReceiptModal imageUrl={receiptModal} onClose={() => setReceiptModal(null)} />
      )}
    </div>
  );
}