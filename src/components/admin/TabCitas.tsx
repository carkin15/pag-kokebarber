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
  const [dontAskAgain, setDontAskAgain] = useState(false);
  const [skipConfirmNextTime, setSkipConfirmNextTime] = useState(false);
  const [deletedToast, setDeletedToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  function showDeletedNotice(code: string) {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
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

  function executeDelete(id: string) {
    onUpdateBookings(bookings.filter((b) => b.id !== id));
    showDeletedNotice(id);
  }

  function handleDeleteClick(booking: BookingItem) {
    if (skipConfirmNextTime) {
      executeDelete(booking.id);
      return;
    }
    setDontAskAgain(false);
    setPendingDeleteBooking(booking);
  }

  function handleConfirmDelete() {
    if (!pendingDeleteBooking) return;
    const targetId = pendingDeleteBooking.id;
    if (dontAskAgain) {
      setSkipConfirmNextTime(true);
    }
    setPendingDeleteBooking(null);
    executeDelete(targetId);
  }

  return (
    <div className="grid gap-5 relative">
      {deletedToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-[#2d3748] text-white text-xs font-bold shadow-2xl border border-[#98d8aa]/40"
        >
          <span className="w-6 h-6 rounded-full bg-[#98d8aa] text-[#2d3748] font-extrabold grid place-items-center shrink-0">
            ✓
          </span>
          <span>{deletedToast}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#2d3748]">Gestión de Citas y Pagos</h2>
          <p className="text-xs text-slate-500">
            Revisa el código de reserva, el titular que transfiere y confirma los abonos.
          </p>
        </div>
        <div className="flex gap-2">
          {(["todas", "pendiente", "confirmada"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                filter === tab
                  ? "bg-[#2d3748] text-white"
                  : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-slate-200 text-sm text-slate-500 text-center">
          No hay reservas en esta categoría.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm grid gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#bee3f8] text-[#2d3748] text-xs font-extrabold">
                    {b.id}
                  </span>
                  <span className="text-xs font-bold uppercase text-slate-500">
                    {b.type === "family" ? "Familia" : "Institución"}
                  </span>
                  <span className="text-xs text-slate-400">• {b.createdAt}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                      b.paymentStatus === "pagado"
                        ? "bg-[#98d8aa] text-[#2d3748]"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {b.paymentStatus === "pagado" ? "✓ Abono Pagado" : "⏳ Pago Pendiente"}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold capitalize ${
                      b.status === "confirmada"
                        ? "bg-[#bee3f8] text-[#2d3748]"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block">Contacto / Apoderado</span>
                  <strong className="text-sm text-[#2d3748]">{b.guardian}</strong>
                  <p className="text-slate-600">
                    Niño/Institución: {b.childOrInstitution} ({b.ageOrLevel}) — {b.count} cupos
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 block">Fecha y Horario</span>
                  <strong className="text-sm text-[#2d3748]">{b.date}</strong>
                  <p className="text-slate-600">{b.time}</p>
                  <p className="text-slate-500 mt-0.5">
                    {b.phone} | {b.email}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 block">Pago y Referencia</span>
                  <strong className="text-sm capitalize text-[#2d3748]">{b.paymentMethod}</strong>
                  {b.message && (
                    <p className="mt-1 p-2 rounded-lg bg-slate-50 text-slate-700 font-medium">
                      {b.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
                {b.paymentStatus === "pendiente" && (
                  <button
                    type="button"
                    onClick={() => updateBooking(b.id, { paymentStatus: "pagado" })}
                    className="px-3 py-1.5 rounded-xl bg-[#98d8aa] text-[#2d3748] text-xs font-bold cursor-pointer"
                  >
                    Marcar Abono como Pagado
                  </button>
                )}
                {b.status !== "confirmada" && (
                  <button
                    type="button"
                    onClick={() => updateBooking(b.id, { status: "confirmada" })}
                    className="px-3 py-1.5 rounded-xl bg-[#bee3f8] text-[#2d3748] text-xs font-bold cursor-pointer"
                  >
                    Confirmar Cita
                  </button>
                )}
                {b.receiptImage && (
                  <button
                    type="button"
                    onClick={() => setReceiptModal(b.receiptImage || null)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-bold cursor-pointer"
                  >
                    Ver Comprobante Adjunto
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteClick(b)}
                  className="ml-auto px-3 py-1.5 rounded-xl text-xs font-bold text-[#ff7a6e] hover:bg-[#ff7a6e]/10 cursor-pointer"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL BONITO DE CONFIRMACIÓN (UNA VEZ + NO VOLVER A PREGUNTAR) */}
      {pendingDeleteBooking && (
        <div
          onClick={() => setPendingDeleteBooking(null)}
          className="fixed inset-0 z-50 bg-[#2d3748]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 grid gap-4 text-[#2d3748]"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-[#ff7a6e]/15 text-[#ff7a6e] font-extrabold text-base grid place-items-center shrink-0">
                !
              </span>
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block">
                  Reserva {pendingDeleteBooking.id}
                </span>
                <h3 className="text-xl font-extrabold text-[#2d3748]">
                  ¿Estás seguro de eliminar?
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Se eliminará el registro de{" "}
              <strong className="text-[#2d3748]">{pendingDeleteBooking.guardian}</strong> (
              {pendingDeleteBooking.childOrInstitution}). Esta acción no se puede deshacer.
            </p>

            <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={dontAskAgain}
                onChange={(e) => setDontAskAgain(e.target.checked)}
                className="w-4 h-4 rounded accent-[#2d3748] cursor-pointer"
              />
              <span>No volver a preguntar</span>
            </label>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPendingDeleteBooking(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-[#ff7a6e] hover:bg-[#f06449] text-white text-xs font-extrabold transition cursor-pointer shadow-sm"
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
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <div className="bg-white p-4 rounded-2xl max-w-lg w-full grid gap-3">
            <div className="flex justify-between items-center">
              <strong className="text-sm">Comprobante de transferencia</strong>
              <button
                type="button"
                onClick={() => setReceiptModal(null)}
                className="text-xs font-bold text-[#ff7a6e]"
              >
                Cerrar ✕
              </button>
            </div>
            <img src={receiptModal} alt="Comprobante" className="max-h-[70vh] object-contain mx-auto" />
          </div>
        </div>
      )}
    </div>
  );
}
