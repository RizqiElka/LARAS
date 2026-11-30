import { Printer } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { formatTanggalID } from "@/lib/status";
import pemkotLogo from "@/assets/logo_pemkot.png";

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

  const pegawaiList = item?.pegawai || [];

  return (
    <Modal open={Boolean(item)} onClose={onClose} size="xl" printMode>
      {item && (
        <div className="mx-auto w-full max-w-[210mm] font-['Segoe_UI',Tahoma,Geneva,Verdana,sans-serif] text-[10.5pt] leading-[1.4] text-black print:max-w-none">
          <div className="mb-4 flex items-center justify-between print:hidden">
            <span className="text-xs font-medium text-slate-500">
              Pratinjau Dokumen Surat Tugas (A4)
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

          {/* Kop Surat Resmi */}
          <div className="flex items-center gap-4 border-b-[3px] border-black pb-2">
            <img
              src={pemkotLogo}
              alt="Logo Pemkot Pekalongan"
              className="h-[31mm] w-[38mm] shrink-0 object-contain"
            />
            <div className="flex-1 text-center leading-tight">
              <p className="text-[13pt] font-normal uppercase tracking-wide">
                PEMERINTAH KOTA PEKALONGAN
              </p>
              <h3 className="text-[15pt] font-bold uppercase leading-[1.15] tracking-wide">
                BADAN PERENCANAAN PEMBANGUNAN
                <br />
                RISET DAN INOVASI DAERAH
              </h3>
              <p className="mt-1 text-[8.5pt] leading-[1.3]">
                Jalan Sriwijaya Nomor 44 Kota Pekalongan, Provinsi Jawa Tengah
              </p>
              <p className="text-[8.5pt] leading-[1.3]">
                Kode Pos 51111 Telepon (0285) 423223 Faksimile (0285) 423223
              </p>
              <p className="text-[8.5pt] leading-[1.3]">
                Sur-el: bapperida@pekalongankota.go.id Laman: https://bapperida.pekalongankota.go.id/
              </p>
            </div>
          </div>
          {/* Garis ganda pembatas (garis tipis kedua) */}
          <div className="mt-[1.5px] mb-4 border-b border-black" />

          {/* Judul & Nomor Naskah */}
          <div className="mt-2 text-center">
            <h4 className="text-[13pt] font-bold uppercase tracking-wider">SURAT TUGAS</h4>
            <p className="mt-0.5 text-[10pt] font-semibold">
              Nomor : {item.nomor_surat || "${nomor_naskah}"}
            </p>
          </div>

          {/* Isi Surat */}
          <table className="mt-4 w-full border-collapse text-[10.5pt] leading-[1.4]">
            <tbody>
              {/* Dasar */}
              <tr>
                <td className="w-[70px] py-1 align-top">Dasar</td>
                <td className="w-[16px] py-1 align-top">:</td>
                <td className="py-1 align-top">
                  <ol className="list-decimal space-y-1 pl-4 text-justify">
                    {dasarList.map((d, idx) => (
                      <li key={idx} className="break-inside-avoid">
                        {d}
                      </li>
                    ))}
                  </ol>
                </td>
              </tr>

              {/* MEMERINTAHKAN */}
              <tr>
                <td colSpan={3} className="py-3 text-center font-bold uppercase tracking-wider text-[10pt]">
                  MEMERINTAHKAN
                </td>
              </tr>

              {/* Kepada */}
              <tr>
                <td className="w-[70px] py-1 align-top">Kepada</td>
                <td className="w-[16px] py-1 align-top">:</td>
                <td className="py-1 align-top">
                  <div className="space-y-2.5">
                    {pegawaiList.map((p, idx) => (
                      <div key={p.id} className="break-inside-avoid">
                        <div className="flex gap-2">
                          {pegawaiList.length > 1 && (
                            <span className="w-4 shrink-0">{idx + 1}.</span>
                          )}
                          <table className="w-full border-collapse text-[10.5pt] leading-[1.35]">
                            <tbody>
                              <tr>
                                <td className="w-[135px] py-0.5 align-top">Nama</td>
                                <td className="w-[14px] py-0.5 align-top">:</td>
                                <td className="py-0.5 align-top font-medium">{p.nama}</td>
                              </tr>
                              <tr>
                                <td className="py-0.5 align-top">NIP</td>
                                <td className="py-0.5 align-top">:</td>
                                <td className="py-0.5 align-top">{p.nip || "-"}</td>
                              </tr>
                              <tr>
                                <td className="py-0.5 align-top">Pangkat / Golongan</td>
                                <td className="py-0.5 align-top">:</td>
                                <td className="py-0.5 align-top">{p.golongan || "-"}</td>
                              </tr>
                              <tr>
                                <td className="py-0.5 align-top">Jabatan</td>
                                <td className="py-0.5 align-top">:</td>
                                <td className="py-0.5 align-top">
                                  {p.jabatan || "-"}
                                  {p.is_eksternal && p.instansi ? ` / ${p.instansi}` : ""}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </td>
              </tr>

              {/* Untuk */}
              <tr>
                <td className="w-[70px] pt-3 align-top">Untuk</td>
                <td className="w-[16px] pt-3 align-top">:</td>
                <td className="pt-3 align-top">
                  <ol className="list-decimal space-y-1 pl-4 text-justify">
                    <li className="break-inside-avoid">
                      {item.maksud_tujuan} yang dilaksanakan di {item.tempat_tujuan} pada tanggal{" "}
                      {tanggalPelaksanaan}
                    </li>
                    <li className="break-inside-avoid">
                      Melaporkan kepada pejabat setempat guna pelaksaaan tugas tersebut.
                    </li>
                    <li className="break-inside-avoid">
                      Melaporkan hasil pelaksanaan tugas kepada pejabat pemberi tugas.
                    </li>
                    <li className="break-inside-avoid">
                      Perintah ini dilaksanakan dengan penuh tanggung jawab.
                    </li>
                    <li className="break-inside-avoid">
                      Apabila terdapat kekeliruan dalam surat perintah tugas ini akan diadakan
                      perbaikan kembali sebagaimana mestinya.
                    </li>
                  </ol>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Tanda Tangan (anti terpotong antar halaman) */}
          <div className="mt-8 flex break-inside-avoid justify-end text-[10.5pt]">
            <div className="w-[260px] text-center leading-snug break-inside-avoid">
              <p>Pekalongan, {formatTanggalID(item.tanggal_spt || item.created_at)}</p>
              <p className="mt-1">Kepala Bapperida Kota Pekalongan</p>
              <p className="my-8 italic text-slate-700">${"{ttd_pengirim}"}</p>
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
