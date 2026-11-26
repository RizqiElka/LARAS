import { Printer } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { formatTanggalID } from "@/lib/status";

export default function SuratTugasPrintModal({ item, onClose }) {
  const dasarList = item
    ? Array.isArray(item.dasar_surat_list) && item.dasar_surat_list.length
      ? item.dasar_surat_list
      : [item.dasar_penugasan, item.dasar_surat_2, item.dasar_surat_3].filter(Boolean)
    : [];

  const tanggalPelaksanaan = item
    ? item.tanggal_berangkat === item.tanggal_kembali
      ? formatTanggalID(item.tanggal_berangkat)
      : `${formatTanggalID(item.tanggal_berangkat)} s.d. ${formatTanggalID(item.tanggal_kembali)}`
    : "";

  return (
    <Modal open={Boolean(item)} onClose={onClose} size="lg" printMode>
      {item && (
        <div className="text-slate-900">
          <div className="mb-4 flex items-center justify-between print:hidden">
            <span className="text-xs font-medium text-slate-500">
              Pratinjau Dokumen Surat Tugas
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => window.print()}
                className="gap-1.5 bg-[#7a1329] text-white hover:bg-[#631021]"
              >
                <Printer className="h-4 w-4" /> Cetak / PDF
              </Button>
              <Button size="sm" variant="outline" onClick={onClose}>
                Tutup
              </Button>
            </div>
          </div>

          {/* Kop Surat */}
          <div className="flex items-center gap-4 border-b-[3px] border-black pb-3">
            <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded border border-slate-300 bg-slate-50 text-center text-[9px] font-bold leading-tight text-slate-500">
              LOGO
              <br />
              KOTA
            </div>
            <div className="flex-1 text-center leading-tight">
              <p className="text-sm font-medium uppercase tracking-wide">
                Pemerintah Kota Pekalongan
              </p>
              <h3 className="text-base font-bold uppercase tracking-wide">
                Badan Perencanaan Pembangunan
                <br />
                Riset dan Inovasi Daerah
              </h3>
              <p className="mt-1 text-[11px]">
                Jalan Sriwijaya Nomor 44 Kota Pekalongan, Provinsi Jawa Tengah
              </p>
              <p className="text-[11px]">
                Kode Pos 51111 Telepon (0285) 423223 Faksimile (0285) 423223
              </p>
              <p className="text-[11px]">
                Sur-el: bapperida@pekalongankota.go.id Laman: https://bapperida.pekalongankota.go.id/
              </p>
            </div>
          </div>

          {/* Judul */}
          <div className="mt-4 text-center">
            <h4 className="text-sm font-bold uppercase tracking-wider">SURAT TUGAS</h4>
            <p className="text-xs">
              Nomor : {item.nomor_surat || "${nomor_naskah}"}
            </p>
          </div>

          {/* Isi Surat */}
          <div className="mt-5 space-y-4 text-xs leading-relaxed">
            {/* Dasar */}
            <div className="grid grid-cols-12 gap-2">
              <span className="col-span-2 font-medium">Dasar</span>
              <span className="col-span-1 text-center">:</span>
              <ol className="col-span-9 list-decimal space-y-1 pl-4">
                {dasarList.map((d, idx) => (
                  <li key={idx}>{d}</li>
                ))}
              </ol>
            </div>

            <div className="py-1 text-center font-semibold uppercase tracking-wide">
              MEMERINTAHKAN
            </div>

            {/* Kepada */}
            <div className="grid grid-cols-12 gap-2">
              <span className="col-span-2 font-medium">Kepada</span>
              <span className="col-span-1 text-center">:</span>
              <div className="col-span-9 space-y-3">
                {(item.pegawai || []).map((p, idx) => (
                  <div key={p.id} className="space-y-0.5">
                    {(item.pegawai || []).length > 1 && (
                      <p className="font-semibold">{idx + 1}.</p>
                    )}
                    <table className="w-full text-xs">
                      <tbody>
                        <tr>
                          <td className="w-36 py-0.5 align-top">Nama</td>
                          <td className="w-4 py-0.5 align-top">:</td>
                          <td className="py-0.5 font-medium">{p.nama}</td>
                        </tr>
                        <tr>
                          <td className="py-0.5 align-top">NIP</td>
                          <td className="py-0.5 align-top">:</td>
                          <td className="py-0.5">{p.nip || "-"}</td>
                        </tr>
                        <tr>
                          <td className="py-0.5 align-top">Pangkat / Golongan</td>
                          <td className="py-0.5 align-top">:</td>
                          <td className="py-0.5">{p.golongan || "-"}</td>
                        </tr>
                        <tr>
                          <td className="py-0.5 align-top">Jabatan</td>
                          <td className="py-0.5 align-top">:</td>
                          <td className="py-0.5">{p.jabatan || "-"}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>

            {/* Untuk */}
            <div className="grid grid-cols-12 gap-2">
              <span className="col-span-2 font-medium">Untuk</span>
              <span className="col-span-1 text-center">:</span>
              <ol className="col-span-9 list-decimal space-y-1 pl-4">
                <li>
                  {item.maksud_tujuan} yang dilaksanakan di {item.tempat_tujuan} pada tanggal{" "}
                  {tanggalPelaksanaan}.
                </li>
                <li>Melaporkan kepada pejabat setempat guna pelaksanaan tugas tersebut.</li>
                <li>Melaporkan hasil pelaksanaan tugas kepada pejabat pemberi tugas.</li>
                <li>Perintah ini dilaksanakan dengan penuh tanggung jawab.</li>
                <li>
                  Apabila terdapat kekeliruan dalam surat perintah tugas ini akan diadakan perbaikan
                  kembali sebagaimana mestinya.
                </li>
              </ol>
            </div>
          </div>

          {/* Tanda Tangan */}
          <div className="mt-10 flex justify-end text-xs">
            <div className="w-64 text-center">
              <p>Pekalongan, {formatTanggalID(item.tanggal_spt || item.created_at)}</p>
              <p className="mt-0.5">Kepala Bapperida Kota Pekalongan</p>
              <p className="my-10 italic text-slate-500">${"{ttd_pengirim}"}</p>
              <p className="font-bold">ANDRIANTO, ST, MT</p>
              <p>Pembina Utama Muda</p>
              <p>NIP. 19730111 199803 1 006</p>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
