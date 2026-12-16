import React from 'react';
import { FileText, Printer, ShieldCheck, Truck, X } from 'lucide-react';
import { Order } from '../types';
import { formatPKR } from '../api/client';

interface ParcelReceiptModalProps {
  order: Order | null;
  onClose: () => void;
}

export const ParcelReceiptModal: React.FC<ParcelReceiptModalProps> = ({ order, onClose }) => {
  if (!order) return null;

  const formattedDate = new Date(order.created_at || Date.now()).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/75 p-4 backdrop-blur-xs print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#D6C3A1] bg-[#F8F5EF] p-6 text-[#171717] shadow-2xl sm:p-10 dark:border-[#3A352D] dark:bg-[#181716] dark:text-[#F4F1EA] print:max-h-none print:border-2 print:border-[#171717] print:bg-white print:text-[#171717] print:shadow-none"
      >
        {/* Top Action Controls (Hidden in Print) */}
        <div className="mb-6 flex items-center justify-between border-b border-[#E7E1D6] pb-4 dark:border-[#2B2926] print:hidden">
          <span className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-[#A88B59] uppercase">
            <FileText className="h-3.5 w-3.5" /> Official Parcel Dispatch Receipt
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="gem-glow-solid inline-flex cursor-pointer items-center gap-1.5 bg-[#171717] px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#F8F5EF] uppercase transition-colors hover:bg-[#A88B59] dark:bg-[#D6C3A1] dark:text-[#141413]"
            >
              <Printer className="h-3.5 w-3.5" /> Print / Save Receipt
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Receipt"
              className="cursor-pointer p-1.5 text-[#858078] hover:text-[#171717] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Inner Frame */}
        <div className="border border-[#D6CEC0] bg-white p-6 sm:p-8 dark:border-[#2B2926] dark:bg-[#1E1D1B] print:border-[#A88B59] print:bg-white">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E7E1D6] pb-5 sm:flex-row sm:items-center dark:border-[#2B2926]">
            <div>
              <p className="font-brand text-2xl tracking-[0.28em] text-[#171717] dark:text-[#F4F1EA] print:text-[#171717]">
                GEMORA
              </p>
              <p className="mt-0.5 text-[10px] font-medium tracking-[0.2em] text-[#A88B59] uppercase">
                Namak Mandi Gem Quarter • Peshawar
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[10px] tracking-[0.18em] text-[#858078] uppercase">Parcel Reference</p>
              <p className="font-mono text-sm font-semibold text-[#171717] dark:text-[#D6C3A1] print:text-[#171717]">
                {order.order_number}
              </p>
              <p className="mt-0.5 text-[10px] text-[#858078]">
                Issued: {formattedDate} • Status: <span className="uppercase">{order.status}</span>
              </p>
            </div>
          </div>

          {/* Recipient & Dispatch Details */}
          <div className="mt-5 grid grid-cols-1 gap-4 border-b border-[#E7E1D6] pb-5 text-xs sm:grid-cols-2 dark:border-[#2B2926]">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#A88B59] uppercase">
                Consignee / Collector
              </p>
              <p className="mt-1.5 font-semibold text-[#171717] dark:text-[#F4F1EA] print:text-[#171717]">
                {order.customer_name}
              </p>
              <p className="mt-0.5 text-[#858078]">{order.customer_phone}</p>
              <p className="text-[#858078]">{order.customer_email}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#A88B59] uppercase">
                Insured Delivery Destination
              </p>
              <p className="mt-1.5 text-[#171717] dark:text-[#F4F1EA] print:text-[#171717]">
                {order.shipping_address}
              </p>
              <p className="mt-0.5 font-medium text-[#858078]">{order.city}, Pakistan</p>
            </div>
          </div>

          {/* Itemized Vault Specimens */}
          <div className="mt-5">
            <p className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-[#A88B59] uppercase">
              Sealed Vault Contents
            </p>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E7E1D6] text-[10px] tracking-[0.16em] text-[#858078] uppercase dark:border-[#2B2926]">
                  <th className="py-2">Specimen</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Unit Price</th>
                  <th className="py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE1] dark:divide-[#2B2926]">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 font-medium">{item.product_name}</td>
                    <td className="py-3 text-center text-[#858078]">{item.quantity}</td>
                    <td className="py-3 text-right text-[#858078]">{formatPKR(item.unit_price_pkr)}</td>
                    <td className="py-3 text-right font-semibold">{formatPKR(item.subtotal_pkr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {order.notes && (
            <div className="mt-4 border border-[#E7E1D6] bg-[#F8F5EF] p-3.5 text-xs dark:border-[#2B2926] dark:bg-[#141413]">
              <span className="text-[10px] font-semibold tracking-[0.18em] text-[#A88B59] uppercase">
                Workshop &amp; Delivery Instructions:{' '}
              </span>
              <span className="text-[#5C574F] dark:text-[#CFCAC0]">{order.notes}</span>
            </div>
          )}

          {/* Settlement Totals */}
          <div className="mt-5 space-y-2 border-t border-[#E7E1D6] pt-4 text-xs dark:border-[#2B2926]">
            <div className="flex justify-between text-[#858078]">
              <span>Tamper-Sealed Insured Courier</span>
              <span className="font-semibold text-[#171717] dark:text-[#F4F1EA]">COMPLIMENTARY</span>
            </div>
            <div className="flex justify-between text-[#858078]">
              <span>Settlement Method</span>
              <span className="font-semibold text-[#171717] dark:text-[#F4F1EA]">Cash on Delivery (PKR)</span>
            </div>
            <div className="flex justify-between border-t border-[#E7E1D6] pt-3 text-base font-semibold dark:border-[#2B2926]">
              <span>Total COD Payable Upon Arrival</span>
              <span className="text-[#A88B59]">{formatPKR(order.total_amount_pkr)}</span>
            </div>
          </div>

          {/* Footer Attestation */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E1D6] pt-4 text-[11px] text-[#858078] dark:border-[#2B2926]">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-[#A88B59]" /> Inspect tamper seal before courier settlement
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#171717] dark:text-[#D6C3A1]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#A88B59]" /> Gemora Peshawar Vault
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
