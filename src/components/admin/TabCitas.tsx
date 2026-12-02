import { useEffect, useRef, useState } from "react";
import { BookingItem } from "../../types/project";

export function TabCitas({
  bookings,
  onUpdateBookings,
}: {
  bookings: BookingItem[];
  onUpdateBookings: (updated: BookingItem[]) => void;
}) {
  const [filter, setFilter] = useState<"todas" | "pendiente" | "confirmada">("todas");
  const [receiptModal, setReceiptModal] = useState<string | null>(null);
  const [pendingDeleteBooking, setPendingDeleteBooking] = useState<BookingItem | null>(null);
  const [deletedToast, setDeletedToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  function showDeletedNotice(code: string) {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setDeletedToast(`Reserva ${code} eliminada.`);
    toastTimerRef.current = window.setTimeout(() => {
      setDeletedToast(null);
      toastTimerRef.current = null;
    }, 3000);
  }

  const filtered = bookings.filter((b) => (filter === "todas" ? true : b.status === filter));

  function updateBooking(id: string, patch: Partial<BookingItem>) {
    const updated = bookings.map((b) => (b.id === id ? { ...b, ...patch } : b));
    onUpdateBookings(updated);
  }

  function handleConfirmDelete() {
    if (!pendingDeleteBooking) return;
    const targetId = pendingDeleteBooking.id;
    setPendingDeleteBooking(null);
    onUpdateBookings(bookings.filter((b) => b.id !== targetId));
    showDeletedNotice(targetId);
  }

  return (
    <div className="grid gap-5 relative">
      {deletedToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-[#191919] text-white text-xs font-bold shadow-2xl border border-[#d4af37]"
        >
          <span className="text-[#d4af37]">✓</span>
          <span>{deletedToast}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#f5f5f5]">Gestión de Reservas</h2>
          <p className="text-xs text-[#a3a3a3]">
            Confirma horas agendadas, revisa servicios solicitados y marca pagos realizados.
          </p>
        </div>
        <div className="flex gap-2">
          {(["todas", "pendiente", "confirmada"] as const).map((tab) => (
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
          ))}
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

                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      b.paymentStatus === "pagado"
                        ? "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                        : "bg-amber-950 text-amber-300 border border-amber-500/40"
                    }`}
                  >
                    {b.paymentStatus === "pagado" ? "✓ Pagado" : "⏳ Pago pendiente"}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                      b.status === "confirmada"
                        ? "bg-sky-950 text-sky-300 border border-sky-500/40"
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
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                {b.paymentStatus === "pendiente" && (
                  <button
                    type="button"
                    onClick={() => updateBooking(b.id, { paymentStatus: "pagado" })}
                    className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Marcar como Pagado
                  </button>
                )}
                {b.status !== "confirmada" && (
                  <button
                    type="button"
                    onClick={() => updateBooking(b.id, { status: "confirmada" })}
                    className="px-3 py-1.5 rounded-xl bg-[#d4af37] text-[#0a0a0a] text-xs font-bold cursor-pointer"
                  >
                    Confirmar Hora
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