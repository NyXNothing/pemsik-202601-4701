import Button from "@/Pages/Admin/Components/Button";
import Select from "@/Pages/Admin/Components/Select";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

export default function TableRencanaStudi({
  kelas,
  mahasiswa,
  dosen,
  mataKuliah,
  selectedMhs,
  setSelectedMhs,
  selectedDsn,
  setSelectedDsn,
  handleAddMahasiswa,
  handleDeleteMahasiswa,
  handleChangeDosen,
  handleDeleteKelas,
}) {
  const { user } = useAuthStateContext();
  const canUpdate = user?.permission?.includes("rencana-studi.update");
  const canDelete = user?.permission?.includes("rencana-studi.delete");

  return (
    <div className="space-y-6">
      {kelas.map((kls) => {
        const matkul = mataKuliah.find((m) => m.id === kls.mata_kuliah_id);
        const dosenPengampu = dosen.find((d) => d.id === kls.dosen_id);
        const mhsInClass = (kls.mahasiswa_ids || [])
          .map((id) => mahasiswa.find((m) => m.id === id))
          .filter(Boolean);

        return (
          <div key={kls.id} className="border rounded shadow bg-white">
            <div className="flex justify-between items-center px-4 py-3 border-b bg-gray-50">
              <div>
                <h3 className="text-lg font-semibold">
                  {matkul?.name || matkul?.nama || "-"}
                </h3>
                <p className="text-sm text-gray-600">
                  Dosen:{" "}
                  <strong>
                    {dosenPengampu?.name || dosenPengampu?.nama || "-"}
                  </strong>
                </p>
              </div>

              {/* ✅ 3. Dropdown Ganti Dosen & Hapus Kelas hanya muncul jika punya izin */}
              <div className="flex items-center gap-2">
                {canUpdate && (
                  <>
                    <Select
                      value={selectedDsn[kls.id] || ""}
                      onChange={(e) =>
                        setSelectedDsn({ ...selectedDsn, [kls.id]: e.target.value })
                      }
                      size="sm"
                      className="w-48"
                    >
                      <option value="">-- Ganti Dosen --</option>
                      {dosen.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name || d.nama}
                        </option>
                      ))}
                    </Select>
                    <Button size="sm" onClick={() => handleChangeDosen(kls)}>
                      Simpan
                    </Button>
                  </>
                )}

                {canDelete && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDeleteKelas(kls.id)}
                  >
                    Hapus Kelas
                  </Button>
                )}
              </div>
            </div>

            <table className="w-full text-sm">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="py-2 px-4 text-left">No</th>
                  <th className="py-2 px-4 text-left">Nama</th>
                  <th className="py-2 px-4 text-left">NIM</th>
                  <th className="py-2 px-4 text-center">Total SKS</th>
                  {/* ✅ 4. Kolom Aksi hanya muncul jika canUpdate */}
                  {canUpdate && <th className="py-2 px-4 text-center">Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {mhsInClass.length > 0 ? (
                  mhsInClass.map((m, i) => {
                    const totalSks = kelas
                      .filter((k) => (k.mahasiswa_ids || []).includes(m.id))
                      .map((k) =>
                        Number(
                          mataKuliah.find((mk) => mk.id === k.mata_kuliah_id)
                            ?.sks || 0
                        )
                      )
                      .reduce((a, b) => a + b, 0);

                    return (
                      <tr
                        key={m.id}
                        className={i % 2 === 0 ? "bg-white" : "bg-gray-100"}
                      >
                        <td className="py-2 px-4">{i + 1}</td>
                        <td className="py-2 px-4">{m.name || m.nama}</td>
                        <td className="py-2 px-4">{m.nim}</td>
                        <td className="py-2 px-4 text-center">{totalSks}</td>
                        {canUpdate && (
                          <td className="py-2 px-4 text-center">
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDeleteMahasiswa(kls, m.id)}
                            >
                              Hapus
                            </Button>
                          </td>
                        )}
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={canUpdate ? "5" : "4"}
                      className="py-3 px-4 text-center italic text-gray-500"
                    >
                      Belum ada mahasiswa.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* ✅ 5. Bar Tambah Mahasiswa di bawah tabel hanya muncul jika canUpdate */}
            {canUpdate && (
              <div className="flex items-center gap-2 px-4 py-3 border-t bg-gray-50">
                <Select
                  value={selectedMhs[kls.id] || ""}
                  onChange={(e) =>
                    setSelectedMhs({ ...selectedMhs, [kls.id]: e.target.value })
                  }
                  size="sm"
                  className="w-56"
                >
                  <option value="">-- Pilih Mahasiswa --</option>
                  {mahasiswa.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name || m.nama} ({m.nim})
                    </option>
                  ))}
                </Select>
                <Button
                  size="sm"
                  className="whitespace-nowrap"
                  onClick={() => handleAddMahasiswa(kls, selectedMhs[kls.id])}
                >
                  Tambah Mahasiswa
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
