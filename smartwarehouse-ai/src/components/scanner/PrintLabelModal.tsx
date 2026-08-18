import React from 'react';
import { X, Printer, Barcode as BarcodeIcon, Check, Copy } from 'lucide-react';
import { Product } from '../../types';
import { BarcodeVisualizer } from './BarcodeVisualizer';

interface PrintLabelModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PrintLabelModal: React.FC<PrintLabelModalProps> = ({ product, isOpen, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen || !product) return null;

  const barcodeVal = product.barcode || `8901030894${product.id.replace(/\D/g, '').padStart(3, '0')}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(barcodeVal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <Printer className="h-4 w-4 text-blue-400" />
            <h3 className="text-sm font-bold">Thermal Barcode Label Spec</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Printable Label View */}
        <div className="p-6 space-y-4">
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-5 bg-slate-50 flex flex-col items-center text-center space-y-3">
            <div className="w-full flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-500">
                SMART-WMS • {product.zone}
              </span>
              <span className="text-xs font-bold text-slate-900">{product.location}</span>
            </div>

            <div className="w-full text-left">
              <p className="text-xs font-black text-slate-900 line-clamp-1">{product.name}</p>
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono mt-0.5">
                <span>SKU: {product.sku}</span>
                <span className="font-bold text-slate-900">${product.price.toFixed(2)}</span>
              </div>
            </div>

            {/* Vector Barcode */}
            <div className="w-full py-2 flex justify-center">
              <BarcodeVisualizer
                value={barcodeVal}
                sku={product.sku}
                className="w-full max-w-[280px]"
                height={50}
              />
            </div>

            <div className="w-full flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-200 pt-2 font-mono">
              <span>FACILITY: WH-EAST-01</span>
              <span>LOT: {new Date().toISOString().slice(0, 10)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>Thermal Format: 4x2 in (101x51mm)</span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied Barcode' : 'Copy Number'}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Thermal Label</span>
          </button>
        </div>
      </div>
    </div>
  );
};
