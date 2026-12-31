import { BookingItem } from "../../../types/project";

interface RefundModalProps {
  booking: BookingItem;
  note: string;
  onNoteChange: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}

export function RefundModal({
  booking,
  note,
  onNoteChange,
  onCancel,
  onConfirm,
}: RefundModalProps) {
  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#141414] border border-purple-400/50 shadow-2xl p-6 grid gap-4 text-[#f5f5f5]"
      >
        <h3 className="text-xl font-bold">Registrar devolución {booking.id}</h3>
        <p className="text-xs text-[#a3a3a3]">
          Se marcará la reserva de <strong>{booking.clientName}</strong> ($
          {(booking.totalPrice ?? 0).toLocaleString("es-CL")} CLP) como{" "}
          <strong>reembolsada</strong> y el bloque quedará libre.
        </p>
        <label className="grid gap-1 text-xs font-bold text-[#c9b38c]">
          Detalle o comprobante de devolución (opcional)
          <textarea
            rows={3}
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="Ej. Transferencia devuelta al titular / Operación MP #12345"
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#f5f5f5] font-normal"
          />
        </label>
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold cursor-pointer"
          >
            Confirmar Devolución
          </button>
        </div>
      </div>
    </div>
  );
}