interface ReceiptModalProps {
  imageUrl: string;
  onClose: () => void;
}

export function ReceiptModal({ imageUrl, onClose }: ReceiptModalProps) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#141414] border border-[#d4af37]/40 p-4 rounded-2xl max-w-lg w-full grid gap-3"
      >
        <div className="flex justify-between items-center">
          <strong className="text-sm text-[#d4af37]">Comprobante adjunto</strong>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold text-red-400 cursor-pointer"
          >
            Cerrar ✕
          </button>
        </div>
        <img
          src={imageUrl}
          alt="Comprobante"
          className="max-h-[70vh] object-contain mx-auto rounded-xl"
        />
      </div>
    </div>
  );
}