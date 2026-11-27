import { Printer } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { hitungHari } from "@/lib/status";
import pemkotLogo from "@/assets/logo_pemkot.png";

function terbilangAngka(n) {
  const map = [
    "nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan",
    "sepuluh", "sebelas", "dua belas", "tiga belas", "empat belas", "lima belas",
    "enam belas", "tujuh belas", "delapan belas", "sembilan belas", "dua puluh"
  ];
  return map[n] || String(n);
}

function formatTanggalLengkap(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function SppdPrintModal({ item, onClose }) {
  const st = item?.surat_tugas || item?.suratTugas;
  const sppd = item?.sppd;
  const pegawaiList = st?.pegawai || [];
  const pegawaiUtama = pegawaiList[0] || null;
  const pengikutList = pegawaiList.slice(1);

  const lamaHari = st ? hitungHari(st.tanggal_berangkat, st.tanggal_kembali) : 1;
  const terbilangHari = terbilangAngka(lamaHari);
  const tahunAnggaran = st?.tanggal_berangkat ? new Date(st.tanggal_berangkat).getFullYear() : 2026;
  const tanggalDikeluarkan = formatTanggalLengkap(st?.tanggal_spt || st?.created_at || st?.tanggal_berangkat);

  return (
    <Modal open={Boolean(item)} onClose={onClose} size="xl" printMode>
      {item && (
        <div className="mx-auto w-full max-w-[210mm] font-['Segoe_UI',Tahoma,Geneva,Verdana,sans-serif] text-[10pt] leading-[1.35] text-black print:max-w-none">
          {/* Header Kontrol Layar (Sembunyi saat cetak) */}
          <div className="mb-4 flex items-center justify-between print:hidden">
            <span className="text-xs font-medium text-slate-500">
              Pratinjau Dokumen Surat Perjalanan Dinas (SPD) — 2 Halaman A4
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

          {/* ========================================================================= */}
          {/* HALAMAN 1 : SURAT PERJALANAN DINAS (SPD) DEPAN                            */}
          {/* ========================================================================= */}
          <div className="page-front break-inside-avoid">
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
                  Pos-el: bapperida@pekalongankota.go.id Laman: https://bapperida.pekalongankota.go.id/
                </p>
              </div>
            </div>
            {/* Garis ganda pembatas kedua */}
            <div className="mt-[1.5px] mb-3 border-b border-black" />

            {/* Nomor & Lembar Meta (Rata Kanan) */}
            <div className="flex justify-end text-[10pt]">
              <table className="w-[230px] border-collapse text-left">
                <tbody>
                  <tr>
                    <td className="w-[85px] py-0.5">Lembar Ke</td>
                    <td className="w-[12px] py-0.5">:</td>
                    <td className="py-0.5">1 (satu)</td>
                  </tr>
                  <tr>
                    <td className="py-0.5">Kode No</td>
                    <td className="py-0.5">:</td>
                    <td className="py-0.5">000.1.2.3</td>
                  </tr>
                  <tr>
                    <td className="py-0.5">Nomor</td>
                    <td className="py-0.5">:</td>
                    <td className="py-0.5">
                      {sppd?.nomor_sppd || `        /${tahunAnggaran}`}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Judul Dokumen */}
            <div className="mt-3 mb-4 text-center">
              <h4 className="text-[13pt] font-bold uppercase tracking-wider">
                SURAT PERJALANAN DINAS (SPD)
              </h4>
            </div>

            {/* Tabel Utama SPD (10 Butir) */}
            <table className="w-full border-collapse border border-black text-[9.5pt]">
              <tbody>
                {/* 1. Pengguna Anggaran */}
                <tr className="border-b border-black">
                  <td className="w-[32px] border-r border-black p-2 text-center align-top font-medium">1.</td>
                  <td className="w-[38%] border-r border-black p-2 align-top">Pengguna Anggaran</td>
                  <td className="p-2 align-top font-medium">ANDRIANTO, ST, MT</td>
                </tr>

                {/* 2. Nama Pegawai Yang Melaksanakan Perjalanan Dinas / NIP */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-2 text-center align-top font-medium">2.</td>
                  <td className="border-r border-black p-2 align-top">
                    Nama Pegawai Yang Melaksanakan
                    <br />
                    Perjalanan Dinas /
                    <div className="mt-1">NIP</div>
                  </td>
                  <td className="p-2 align-top">
                    <span className="font-semibold">{pegawaiUtama?.nama || "-"} /</span>
                    <div className="mt-1 font-mono">{pegawaiUtama?.nip || "-"}</div>
                  </td>
                </tr>

                {/* 3. Pangkat, Jabatan, Tingkat Biaya */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-2 text-center align-top font-medium">3.</td>
                  <td className="border-r border-black p-2 align-top">
                    <p>a. Pangkat / Golongan</p>
                    <p className="mt-1">b. Jabatan/ Instansi</p>
                    <p className="mt-1">c. Tingkat Biaya Perjalanan</p>
                  </td>
                  <td className="p-2 align-top">
                    <p>{pegawaiUtama?.golongan || "-"}</p>
                    <p className="mt-1">{pegawaiUtama?.jabatan || "-"} / Bapperida Kota Pekalongan</p>
                    <p className="mt-1">-</p>
                  </td>
                </tr>

                {/* 4. Maksud Perjalanan Dinas */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-2 text-center align-top font-medium">4.</td>
                  <td className="border-r border-black p-2 align-top">Maksud Perjalanan Dinas</td>
                  <td className="p-2 align-top text-justify leading-snug">
                    {st?.maksud_tujuan || "-"}
                  </td>
                </tr>

                {/* 5. Alat Angkut */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-2 text-center align-top font-medium">5.</td>
                  <td className="border-r border-black p-2 align-top">Alat Angkut yang Digunakan</td>
                  <td className="p-2 align-top">{st?.alat_angkut || "Kendaraan Umum"}</td>
                </tr>

                {/* 6. Tempat Berangkat & Tujuan */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-2 text-center align-top font-medium">6.</td>
                  <td className="border-r border-black p-2 align-top">
                    <p>a. Tempat Berangkat</p>
                    <p className="mt-1">b. Tempat Tujuan</p>
                  </td>
                  <td className="p-2 align-top">
                    <p>Kota Pekalongan</p>
                    <p className="mt-1 font-medium">{st?.tempat_tujuan || "-"}</p>
                  </td>
                </tr>

                {/* 7. Lamanya, Tanggal Berangkat & Kembali */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-2 text-center align-top font-medium">7.</td>
                  <td className="border-r border-black p-2 align-top">
                    <p>a. Lamanya Perjalanan Dinas</p>
                    <p className="mt-1">b. Tanggal Berangkat</p>
                    <p className="mt-1">c. Tanggal Harus Kembali/ Tiba</p>
                    <p className="pl-4">ditempat baru **</p>
                  </td>
                  <td className="p-2 align-top">
                    <p>{lamaHari} ({terbilangHari}) hari</p>
                    <p className="mt-1">{formatTanggalLengkap(st?.tanggal_berangkat)}</p>
                    <p className="mt-1">{formatTanggalLengkap(st?.tanggal_kembali)}</p>
                  </td>
                </tr>

                {/* 8. Pengikut */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-2 text-center align-top font-medium">8.</td>
                  <td colSpan={2} className="p-0">
                    <table className="w-full border-collapse text-[9.5pt]">
                      <thead>
                        <tr className="border-b border-black bg-slate-50/50">
                          <th className="w-[38%] border-r border-black p-1.5 text-left font-normal">
                            Pengikut : Nama
                          </th>
                          <th className="w-[32%] border-r border-black p-1.5 text-left font-normal">
                            Tanggal Lahir
                          </th>
                          <th className="p-1.5 text-left font-normal">Keterangan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pengikutList.length > 0 ? (
                          pengikutList.map((p, idx) => (
                            <tr key={idx} className="border-b border-black last:border-0">
                              <td className="border-r border-black p-1.5">{p.nama}</td>
                              <td className="border-r border-black p-1.5">-</td>
                              <td className="p-1.5">{p.jabatan || "-"}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td className="border-r border-black p-1.5">-</td>
                            <td className="border-r border-black p-1.5">-</td>
                            <td className="p-1.5">-</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </td>
                </tr>

                {/* 9. Pembebanan Anggaran */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-2 text-center align-top font-medium">9.</td>
                  <td className="border-r border-black p-2 align-top">
                    <p>Pembebanan Anggaran</p>
                    <p className="mt-1">a. Instansi</p>
                    <p className="mt-1">b. Akun</p>
                  </td>
                  <td className="p-2 align-top">
                    <p>&nbsp;</p>
                    <p className="mt-1">5.01.01.2.06.09</p>
                    <p className="mt-1 font-medium">APBD Kota Pekalongan Tahun Anggaran {tahunAnggaran}</p>
                  </td>
                </tr>

                {/* 10. Keterangan Lain-lain */}
                <tr>
                  <td className="border-r border-black p-2 text-center align-top font-medium">10.</td>
                  <td className="border-r border-black p-2 align-top">Keterangan Lain-lain</td>
                  <td className="p-2 align-top">-</td>
                </tr>
              </tbody>
            </table>

            {/* Tanda Tangan Halaman 1 */}
            <div className="mt-5 flex justify-end text-[10pt]">
              <div className="w-[280px] text-left leading-snug">
                <p>Dikeluarkan di Pekalongan,</p>
                <p>Tanggal {tanggalDikeluarkan}</p>
                <p className="mt-2 font-medium">Kepala Bapperida Kota Pekalongan</p>
                <p>Selaku Pengguna Anggaran</p>
                <div className="h-[22mm]" />
                <p className="font-bold">ANDRIANTO, ST, MT</p>
                <p>Pembina Utama Muda</p>
                <p>NIP. 19730111 199803 1 006</p>
              </div>
            </div>

            {/* Catatan Bawah */}
            <div className="mt-3 text-[8pt] italic text-slate-700">
              ** coret yang tidak perlu
            </div>
          </div>

          {/* ========================================================================= */}
          {/* HALAMAN 2 : LEMBAR BELAKANG SPD (PETUNJUK BERANGKAT / TIBA)               */}
          {/* ========================================================================= */}
          <div className="page-break my-6 print:my-0">
            <table className="w-full border-collapse border border-black text-[9.5pt]">
              <tbody>
                {/* Baris I */}
                <tr className="border-b border-black">
                  <td className="w-1/2 border-r border-black p-3 align-top">
                    {/* Kotak kiri kosong */}
                  </td>
                  <td className="w-1/2 p-3 align-top leading-relaxed">
                    <table className="w-full border-collapse">
                      <tbody>
                        <tr>
                          <td className="w-[125px] align-top">I. Berangkat Dari</td>
                          <td className="w-[12px] align-top">:</td>
                          <td className="align-top">Pekalongan</td>
                        </tr>
                        <tr>
                          <td className="align-top">Ke</td>
                          <td className="align-top">:</td>
                          <td className="align-top font-medium">{st?.tempat_tujuan || "-"}</td>
                        </tr>
                        <tr>
                          <td className="align-top">Pada Tanggal</td>
                          <td className="align-top">:</td>
                          <td className="align-top">{formatTanggalLengkap(st?.tanggal_berangkat)}</td>
                        </tr>
                        <tr>
                          <td className="align-top">Jabatan</td>
                          <td className="align-top">:</td>
                          <td className="align-top">Kasubag Umum dan Kepegawaian</td>
                        </tr>
                      </tbody>
                    </table>

                    <div className="mt-4 text-center">
                      <p>Selaku Pejabat Pelaksana Teknis Kegiatan</p>
                      <div className="h-[18mm]" />
                      <p className="font-bold">RENY EKA RAHMAWATI S.I.Kom</p>
                    </div>
                  </td>
                </tr>

                {/* Baris II */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-3 align-top">
                    <table className="w-full border-collapse">
                      <tbody>
                        <tr>
                          <td className="w-[105px] align-top">II. Tiba Di</td>
                          <td className="w-[12px] align-top">:</td>
                          <td className="align-top font-medium">{st?.tempat_tujuan || "-"}</td>
                        </tr>
                        <tr>
                          <td className="align-top">Pada Tanggal</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Jabatan</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="h-[16mm]" />
                  </td>
                  <td className="p-3 align-top">
                    <table className="w-full border-collapse">
                      <tbody>
                        <tr>
                          <td className="w-[115px] align-top">Berangkat Dari</td>
                          <td className="w-[12px] align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Ke</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Pada Tanggal</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Jabatan</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="h-[16mm]" />
                  </td>
                </tr>

                {/* Baris III */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-3 align-top">
                    <table className="w-full border-collapse">
                      <tbody>
                        <tr>
                          <td className="w-[105px] align-top">III. Tiba Di</td>
                          <td className="w-[12px] align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Pada Tanggal</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Jabatan</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="h-[16mm]" />
                  </td>
                  <td className="p-3 align-top">
                    <table className="w-full border-collapse">
                      <tbody>
                        <tr>
                          <td className="w-[115px] align-top">Berangkat Dari</td>
                          <td className="w-[12px] align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Ke</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Pada Tanggal</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Jabatan</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="h-[16mm]" />
                  </td>
                </tr>

                {/* Baris IV */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-3 align-top">
                    <table className="w-full border-collapse">
                      <tbody>
                        <tr>
                          <td className="w-[105px] align-top">IV. Tiba Di</td>
                          <td className="w-[12px] align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Pada Tanggal</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Jabatan</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="h-[16mm]" />
                  </td>
                  <td className="p-3 align-top">
                    <table className="w-full border-collapse">
                      <tbody>
                        <tr>
                          <td className="w-[115px] align-top">Berangkat Dari</td>
                          <td className="w-[12px] align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Ke</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Pada Tanggal</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                        <tr>
                          <td className="align-top">Jabatan</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="h-[16mm]" />
                  </td>
                </tr>

                {/* Baris V */}
                <tr className="border-b border-black">
                  <td className="border-r border-black p-3 align-top">
                    <table className="w-full border-collapse">
                      <tbody>
                        <tr>
                          <td className="w-[105px] align-top">V. Tiba Di</td>
                          <td className="w-[12px] align-top">:</td>
                          <td className="align-top">Pekalongan</td>
                        </tr>
                        <tr>
                          <td className="align-top">Pada Tanggal</td>
                          <td className="align-top">:</td>
                          <td className="align-top">{formatTanggalLengkap(st?.tanggal_kembali)}</td>
                        </tr>
                        <tr>
                          <td className="align-top">Jabatan</td>
                          <td className="align-top">:</td>
                          <td className="align-top">&nbsp;</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="h-[14mm]" />
                  </td>
                  <td className="p-3 align-top">
                    <p className="text-justify leading-relaxed">
                      Telah diperiksa, dengan keterangan bahwa perjalanan tersebut di atas benar
                      dilakukan atas perintahnya dan semata-mata untuk kepentingan jabatan dalam
                      waktu yang sesingkat-singkatnya
                    </p>
                  </td>
                </tr>

                {/* Baris VI (Catatan Lain-lain) */}
                <tr className="border-b border-black">
                  <td colSpan={2} className="p-2.5 font-medium">
                    VI. Catatan Lain-Lain
                  </td>
                </tr>

                {/* Baris VII (Perhatian) */}
                <tr>
                  <td colSpan={2} className="p-3 text-[8.5pt] leading-normal">
                    <p className="font-bold">VII. PERHATIAN:</p>
                    <p className="mt-1 text-justify">
                      Pengguna Anggaran/ Kuasa Pengguna Anggaran yang menerbitkan SPD,
                      pejabat/pegawai/pihak lain yang melakukan perjalanan dinas, para pejabat
                      yang mengesahkan tanggal berangkat/tiba, serta bendahara pengeluaran
                      bertanggung jawab berdasarkan peraturan-peraturan Keuangan Daerah apabila
                      negara menderita rugi akibat kesalahan , kelalaian dan kealpaannya
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Modal>
  );
}
