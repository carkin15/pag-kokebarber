import { useEffect, useRef, useState } from "react";
import { BookingItem } from "../../types/project";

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
            <div
              key={b.id}
              className="p-5 rounded-2xl bg-[#141414] border border-white/10 grid gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#d4af37] text-xs font-bold">
                    {b.id}
                  </span>
                  <span className="text-xs text-[#a3a3a3]">• {b.createdAt}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      b.paymentStatus === "pagado"
                        ? "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                        : b.paymentStatus === "reembolsado"
                        ? "bg-purple-950 text-purple-200 border border-purple-400/40"
                        : "bg-amber-950 text-amber-300 border border-amber-500/40"
                    }`}
                  >
                    {b.paymentStatus === "pagado"
                      ? "✓ Pagado"
                      : b.paymentStatus === "reembolsado"
                      ? "↩ Reembolsado"
                      : "⏳ Pago pendiente"}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                      b.status === "confirmada"
                        ? "bg-sky-950 text-sky-300 border border-sky-500/40"
                        : b.status === "cancelada"
                        ? "bg-red-950 text-red-300 border border-red-500/40"
                        : "bg-white/10 text-[#a3a3a3]"
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-[#a3a3a3] block">Cliente</span>
                  <strong className="text-sm text-[#f5f5f5]">{b.clientName}</strong>
                  <p className="text-[#c9b38c] mt-0.5">
                    {b.phone} • {b.email}
                  </p>
                </div>
                <div>
                  <span className="text-[#a3a3a3] block">Fecha y Bloque</span>
                  <strong className="text-sm text-[#f5f5f5]">{b.date}</strong>
                  <p className="text-[#d4af37] font-bold mt-0.5">{b.time}</p>
                </div>
                <div>
                  <span className="text-[#a3a3a3] block">Servicios y Pago</span>
                  <strong className="text-sm text-[#f5f5f5]">
                    ${(b.totalPrice ?? 0).toLocaleString("es-CL")} CLP ({b.paymentMethod})
                  </strong>
                  {b.selectedServices && b.selectedServices.length > 0 && (
                    <p className="text-[#a3a3a3] mt-0.5">
                      {b.selectedServices.map((s) => s.title).join(" + ")}
                    </p>
                  )}
                  {b.message && (
                    <p className="mt-1 p-2 rounded-lg bg-[#0a0a0a] text-[#c9b38c]">
                      Nota: {b.message}
                    </p>
                  )}
                  {b.paymentStatus === "reembolsado" && (
                    <p className="mt-1 p-2 rounded-lg bg-purple-950/50 border border-purple-400/30 text-purple-200">
                      Devolución ({b.refundedAt || "registrada"}):{" "}
                      {b.refundNote || "Sin detalle adicional."}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                {b.paymentStatus === "pendiente" && b.status !== "cancelada" && (
                  <button
                    type="button"
                    onClick={() => {
                      updateBooking(b.id, { paymentStatus: "pagado" });
                      showToast(`Pago confirmado para ${b.id}.`);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Marcar como Pagado
                  </button>
                )}
                {b.status !== "confirmada" && b.status !== "cancelada" && (
                  <button
                    type="button"
                    onClick={() => {
                      updateBooking(b.id, { status: "confirmada" });
                      showToast(`Hora ${b.id} confirmada.`);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#d4af37] text-[#0a0a0a] text-xs font-bold cursor-pointer"
                  >
                    Confirmar Hora
                  </button>
                )}
                {b.paymentStatus === "pagado" && (
                  <button
                    type="button"
                    onClick={() => {
                      setPendingRefundBooking(b);
                      setRefundNote("");
                    }}
                    className="px-3 py-1.5 rounded-xl bg-purple-800 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Registrar Devolución
                  </button>
                )}
                {b.status !== "cancelada" && b.paymentStatus !== "pagado" && (
                  <button
                    type="button"
                    onClick={() => {
                      updateBooking(b.id, { status: "cancelada" });
                      showToast(`Reserva ${b.id} cancelada.`);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 text-xs font-bold cursor-pointer"
                  >
                    Cancelar Hora
                  </button>
                )}
                {b.receiptImage && (
                  <button
                    type="button"
                    onClick={() => setReceiptModal(b.receiptImage || null)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 text-white text-xs font-bold cursor-pointer"
                  >
                    Ver Comprobante
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPendingDeleteBooking(b)}
                  className="ml-auto px-3 py-1.5 rounded-xl text-xs font-bold text-red-400 hover:bg-[#b91c1c]/20 cursor-pointer"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pendingRefundBooking && (
        <div
          onClick={() => setPendingRefundBooking(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#141414] border border-purple-400/50 shadow-2xl p-6 grid gap-4 text-[#f5f5f5]"
          >
            <h3 className="text-xl font-bold">
              Registrar devolución {pendingRefundBooking.id}
            </h3>
            <p className="text-xs text-[#a3a3a3]">
              Se marcará la reserva de <strong>{pendingRefundBooking.clientName}</strong>{" "}
              (${(pendingRefundBooking.totalPrice ?? 0).toLocaleString("es-CL")} CLP) como{" "}
              <strong>reembolsada</strong> y el bloque quedará libre.
            </p>
            <label className="grid gap-1 text-xs font-bold text-[#c9b38c]">
              Detalle o comprobante de devolución (opcional)
              <textarea
                rows={3}
                value={refundNote}
                onChange={(e) => setRefundNote(e.target.value)}
                placeholder="Ej. Transferencia devuelta al titular / Operación MP #12345"
                className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#f5f5f5] font-normal"
              />
            </label>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPendingRefundBooking(null)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmRefund}
                className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold cursor-pointer"
              >
                Confirmar Devolución
              </button>
            </div>
          </div>
        </div>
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
        <div
          onClick={() => setReceiptModal(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="bg-[#141414] border border-[#d4af37]/40 p-4 rounded-2xl max-w-lg w-full grid gap-3">
            <div className="flex justify-between items-center">
              <strong className="text-sm text-[#d4af37]">Comprobante adjunto</strong>
              <button
                type="button"
                onClick={() => setReceiptModal(null)}
                className="text-xs font-bold text-red-400 cursor-pointer"
              >
                Cerrar ✕
              </button>
            </div>
            <img
              src={receiptModal}
              alt="Comprobante"
              className="max-h-[70vh] object-contain mx-auto rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}