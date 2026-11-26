import { Printer } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { formatRupiah, formatTanggalID } from "@/lib/status";

export default function SppdPrintModal({ item, onClose }) {
  return (
    <Modal open={Boolean(item)} onClose={onClose} size="lg" printMode>
      {item && (
        <div>
          <div className="mb-4 flex items-center justify-between print:hidden">
            <span className="text-xs font-medium text-slate-500">Lampiran Rincian Biaya SPPD</span>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => window.print()} className="gap-1.5 bg-[#7a1329] text-white hover:bg-[#631021]">
                <Printer className="h-4 w-4" /> Cetak / PDF
              </Button>
              <Button size="sm" variant="outline" onClick={onClose}>
                Tutup
              </Button>
            </div>
          </div>

          <div className="border-b-2 border-slate-900 pb-3 text-center">
            <h3 className="text-sm font-bold uppercase">Rincian Biaya Perjalanan Dinas (SPPD)</h3>
            <p className="text-xs">
              No. SPPD: {item.sppd?.nomor_sppd} | No. ST: {item.surat_tugas?.nomor_surat}
            </p>
          </div>

          <div className="mt-4 space-y-1.5 text-xs">
            <p><strong>Instansi Tujuan:</strong> {item.surat_tugas?.tempat_tujuan}</p>
            <p>
              <strong>Tanggal:</strong> {formatTanggalID(item.surat_tugas?.tanggal_berangkat)} s.d.{" "}
              {formatTanggalID(item.surat_tugas?.tanggal_kembali)}
            </p>
            <p><strong>Acuan Tarif:</strong> {item.sppd?.catatan_perwal || "-"}</p>
          </div>

          <table className="mt-4 w-full border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 px-3 py-2 text-left">Komponen Biaya</th>
                <th className="border border-slate-300 px-3 py-2 text-right">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-slate-300 px-3 py-2">Uang Harian</td>
                <td className="border border-slate-300 px-3 py-2 text-right tabular-nums">{formatRupiah(item.sppd?.uang_harian)}</td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-3 py-2">Transportasi</td>
                <td className="border border-slate-300 px-3 py-2 text-right tabular-nums">{formatRupiah(item.sppd?.biaya_transportasi)}</td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-3 py-2">Penginapan</td>
                <td className="border border-slate-300 px-3 py-2 text-right tabular-nums">{formatRupiah(item.sppd?.biaya_penginapan)}</td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-3 py-2">Biaya Lainnya</td>
                <td className="border border-slate-300 px-3 py-2 text-right tabular-nums">{formatRupiah(item.sppd?.biaya_lainnya)}</td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td className="border border-slate-300 px-3 py-2">TOTAL</td>
                <td className="border border-slate-300 px-3 py-2 text-right tabular-nums">{formatRupiah(item.sppd?.total_biaya)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}
