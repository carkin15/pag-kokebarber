import { BookingItem } from "../../../types/project";

interface BookingCardProps {
  booking: BookingItem;
  onMarkPaid: (id: string) => void;
  onConfirm: (id: string) => void;
  onOpenRefund: (booking: BookingItem) => void;
  onCancel: (id: string) => void;
  onOpenReceipt: (imageUrl: string) => void;
  onRequestDelete: (booking: BookingItem) => void;
}

const PAYMENT_LABELS: Record<BookingItem["paymentMethod"], string> = {
  local: "Efectivo",
  transferencia: "Transferencia",
  mercadopago: "Mercado Pago",
  transbank: "Tarjeta",
};

export function BookingCard({
  booking: b,
  onMarkPaid,
  onConfirm,
  onOpenRefund,
  onCancel,
  onOpenReceipt,
  onRequestDelete,
}: BookingCardProps) {
  const paymentLabel = PAYMENT_LABELS[b.paymentMethod] || b.paymentMethod;

  return (
    <div className="p-5 rounded-2xl bg-[#141414] border border-white/10 grid gap-3">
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
            ${(b.totalPrice ?? 0).toLocaleString("es-CL")} CLP • {paymentLabel}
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
            onClick={() => onMarkPaid(b.id)}
            className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
          >
            Marcar como Pagado
          </button>
        )}
        {b.status !== "confirmada" && b.status !== "cancelada" && (
          <button
            type="button"
            onClick={() => onConfirm(b.id)}
            className="px-3 py-1.5 rounded-xl bg-[#d4af37] text-[#0a0a0a] text-xs font-bold cursor-pointer"
          >
            Confirmar Hora
          </button>
        )}
        {b.paymentStatus === "pagado" && (
          <button
            type="button"
            onClick={() => onOpenRefund(b)}
            className="px-3 py-1.5 rounded-xl bg-purple-800 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer"
          >
            Registrar Devolución
          </button>
        )}
        {b.status !== "cancelada" && b.paymentStatus !== "pagado" && (
          <button
            type="button"
            onClick={() => onCancel(b.id)}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 text-xs font-bold cursor-pointer"
          >
            Cancelar Hora
          </button>
        )}
        {b.receiptImage && (
          <button
            type="button"
            onClick={() => onOpenReceipt(b.receiptImage!)}
            className="px-3 py-1.5 rounded-xl bg-white/10 text-white text-xs font-bold cursor-pointer"
          >
            Ver Comprobante
          </button>
        )}
        <button
          type="button"
          onClick={() => onRequestDelete(b)}
          className="ml-auto px-3 py-1.5 rounded-xl text-xs font-bold text-red-400 hover:bg-[#b91c1c]/20 cursor-pointer"
        >
          Eliminar
        </button>
      </div>
    </div>
  );
}