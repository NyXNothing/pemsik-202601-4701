import { useState } from "react";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import TableRencanaStudi from "./TableRencanaStudi";
import ModalRencanaStudi from "./ModalRencanaStudi";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import {
  useKelas,
  useStoreKelas,
  useUpdateKelas,
  useDeleteKelas,
} from "@/Utils/Hooks/useKelas";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { confirmDelete } from "@/Utils/Helpers/SwalHelpers";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

const RencanaStudi = () => {
  const { user } = useAuthStateContext();

  // Fetch data menggunakan React Query Hooks
  const { data: kelas = [] } = useKelas();
  const { data: dosenResult = { data: [] } } = useDosen();
  const dosen = dosenResult.data || [];
  const { data: mhsResult = { data: [] } } = useMahasiswa();
  const mahasiswa = mhsResult.data || [];
  const { data: mkResult = { data: [] } } = useMataKuliah();
  const mataKuliah = mkResult.data || [];


  // Mutasi Kelas
  const { mutate: storeKelas } = useStoreKelas();
  const { mutate: updateKelas } = useUpdateKelas();
  const { mutate: deleteKelas } = useDeleteKelas();

  const [selectedMhs, setSelectedMhs] = useState({});
  const [selectedDsn, setSelectedDsn] = useState({});
  const [form, setForm] = useState({ mata_kuliah_id: "", dosen_id: "" });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const mataKuliahSudahDipakai = kelas.map((k) => k.mata_kuliah_id);
  const mataKuliahBelumAdaKelas = mataKuliah.filter(
    (m) => !mataKuliahSudahDipakai.includes(m.id)
  );

  const getMaxSks = (id) => mahasiswa.find((m) => m.id === id)?.max_sks || 0;
  const getDosenMaxSks = (id) => dosen.find((d) => d.id === id)?.max_sks || 0;

  const handleAddMahasiswa = (kelasItem, mhsId) => {
    if (!mhsId) {
      toastError("Pilih mahasiswa terlebih dahulu");
      return;
    }

    const matkul = mataKuliah.find((m) => m.id === kelasItem.mata_kuliah_id);
    const sks = Number(matkul?.sks || 0);

    const totalSksMahasiswa = kelas
      .filter((k) => k.mahasiswa_ids?.includes(mhsId))
      .map((k) =>
        Number(mataKuliah.find((mk) => mk.id === k.mata_kuliah_id)?.sks || 0)
      )
      .reduce((acc, curr) => acc + curr, 0);

    const maxSks = getMaxSks(mhsId);

    if (maxSks > 0 && totalSksMahasiswa + sks > maxSks) {
      toastError(`SKS melebihi batas maksimal (${maxSks})`);
      return;
    }

    if (kelasItem.mahasiswa_ids?.includes(mhsId)) {
      toastError("Mahasiswa sudah terdaftar");
      return;
    }

    const updated = {
      ...kelasItem,
      mahasiswa_ids: [...(kelasItem.mahasiswa_ids || []), mhsId],
    };

    updateKelas(
      { id: kelasItem.id, data: updated },
      {
        onSuccess: () => {
          toastSuccess("Mahasiswa ditambahkan");
          setSelectedMhs((prev) => ({ ...prev, [kelasItem.id]: "" }));
        },
      }
    );
  };

  const handleDeleteMahasiswa = (kelasItem, mhsId) => {
    const updated = {
      ...kelasItem,
      mahasiswa_ids: (kelasItem.mahasiswa_ids || []).filter((id) => id !== mhsId),
    };

    updateKelas(
      { id: kelasItem.id, data: updated },
      {
        onSuccess: () => toastSuccess("Mahasiswa dihapus"),
      }
    );
  };

  const handleChangeDosen = (kelasItem) => {
    const dsnId = selectedDsn[kelasItem.id];
    if (!dsnId) {
      toastError("Pilih dosen terlebih dahulu");
      return;
    }

    const matkul = mataKuliah.find((m) => m.id === kelasItem.mata_kuliah_id);
    const sks = Number(matkul?.sks || 0);

    const totalSksDosen = kelas
      .filter((k) => k.dosen_id === dsnId && k.id !== kelasItem.id)
      .map((k) =>
        Number(mataKuliah.find((mk) => mk.id === k.mata_kuliah_id)?.sks || 0)
      )
      .reduce((acc, curr) => acc + curr, 0);

    const maxSksDosen = getDosenMaxSks(dsnId);

    if (maxSksDosen > 0 && totalSksDosen + sks > maxSksDosen) {
      toastError(`SKS dosen melebihi batas maksimal (${maxSksDosen})`);
      return;
    }

    const updated = {
      ...kelasItem,
      dosen_id: dsnId,
    };

    updateKelas(
      { id: kelasItem.id, data: updated },
      {
        onSuccess: () => {
          toastSuccess("Dosen pengampu diperbarui");
          setSelectedDsn((prev) => ({ ...prev, [kelasItem.id]: "" }));
        },
      }
    );
  };

  const handleDeleteKelas = (kelasId) => {
    confirmDelete(() => {
      deleteKelas(kelasId);
    });
  };

  const openAddModal = () => {
    setForm({ mata_kuliah_id: "", dosen_id: "" });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.mata_kuliah_id || !form.dosen_id) {
      toastError("Form tidak lengkap");
      return;
    }

    // Cek total SKS yang sudah diampu dosen terpilih
    const matkul = mataKuliah.find((m) => m.id === form.mata_kuliah_id);
    const sks = Number(matkul?.sks || 0);

    const totalSksDosen = kelas
      .filter((k) => k.dosen_id === form.dosen_id)
      .map((k) =>
        Number(mataKuliah.find((mk) => mk.id === k.mata_kuliah_id)?.sks || 0)
      )
      .reduce((acc, curr) => acc + curr, 0);

    const maxSksDosen = getDosenMaxSks(form.dosen_id);

    if (maxSksDosen > 0 && totalSksDosen + sks > maxSksDosen) {
      toastError(`SKS dosen melebihi batas maksimal (${maxSksDosen})`);
      return;
    }

    storeKelas({ ...form, mahasiswa_ids: [] });
    setIsModalOpen(false);
  };


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <Heading as="h2" className="mb-0 text-left">
            Rencana Studi
          </Heading>
          {user?.permission?.includes("rencana-studi.create") && (
            <Button onClick={openAddModal}>+ Tambah Kelas</Button>
          )}
        </div>

        {user?.permission?.includes("rencana-studi.read") && (
          <TableRencanaStudi
            kelas={kelas}
            mahasiswa={mahasiswa}
            dosen={dosen}
            mataKuliah={mataKuliah}
            selectedMhs={selectedMhs}
            setSelectedMhs={setSelectedMhs}
            selectedDsn={selectedDsn}
            setSelectedDsn={setSelectedDsn}
            handleAddMahasiswa={handleAddMahasiswa}
            handleDeleteMahasiswa={handleDeleteMahasiswa}
            handleChangeDosen={handleChangeDosen}
            handleDeleteKelas={handleDeleteKelas}
          />
        )}
      </Card>

      <ModalRencanaStudi
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onChange={handleChange}
        onSubmit={handleSubmit}
        form={form}
        dosen={dosen}
        mataKuliah={mataKuliahBelumAdaKelas}
      />
    </>
  );
};

export default RencanaStudi;
