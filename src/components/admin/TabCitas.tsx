import { useEffect, useRef, useState } from "react";
import { BookingItem } from "../../types/project";
import { BookingCard } from "./citas/BookingCard";
import { ReceiptModal } from "./citas/ReceiptModal";
import { RefundModal } from "./citas/RefundModal";

type BookingFilter = "todas" | "pendiente" | "confirmada" | "cancelada" | "reembolsado";

export function TabCitas({
  bookings,
  onUpdateBookings,
}: {
  bookings: BookingItem[];
  onUpdateBookings: (updated: BookingItem[]) => void;
}) {
  const [filter, setFilter] = useState<BookingFilter>("todas");
  const [receiptModal, setReceiptModal] = useState<string | null>(null);
  const [pendingDeleteBooking, setPendingDeleteBooking] = useState<BookingItem | null>(null);
  const [pendingRefundBooking, setPendingRefundBooking] = useState<BookingItem | null>(null);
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

  const filtered = bookings.filter((b) => {
    if (filter === "todas") return true;
    if (filter === "reembolsado") return b.paymentStatus === "reembolsado";
    return b.status === filter;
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
      refundNote: refundNote.trim() || "Devolución registrada manualmente desde el panel.",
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
            Confirma horas agendadas, gestiona cancelaciones y registra pagos o devoluciones.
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
              Se eliminará la reserva de <strong>{pendingDeleteBooking.clientName}</strong> y
              quedará libre el horario.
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