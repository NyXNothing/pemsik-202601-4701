import React from "react";
import {
  BarChart, Bar,
  PieChart, Pie, Cell,
  LineChart, Line,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

import { useChartData } from "@/Utils/Hooks/useChart";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { useKelas } from "@/Utils/Hooks/useKelas";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#8dd1e1"];

const Dashboard = () => {
  const { data = {}, isLoading } = useChartData();
  const { data: mhsRes = { total: 0 } } = useMahasiswa({ _limit: 1 });
  const { data: dsnRes = { total: 0 } } = useDosen({ _limit: 1 });
  const { data: mkRes = { total: 0 } } = useMataKuliah({ _limit: 1 });
  const { data: kelasList = [] } = useKelas();

  const {
    students = [],
    genderRatio = [],
    registrations = [],
    gradeDistribution = [],
    lecturerRanks = [],
  } = data;

  if (isLoading) return <div className="p-6 text-center">Loading chart data...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Dashboard Statistik</h2>

      {/* Pengembangan: 4 Kartu Ringkasan Total Data */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
          <p className="text-sm text-gray-500">Total Mahasiswa</p>
          <p className="text-2xl font-bold text-gray-800">{mhsRes.total}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-emerald-500">
          <p className="text-sm text-gray-500">Total Dosen</p>
          <p className="text-2xl font-bold text-gray-800">{dsnRes.total}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-amber-500">
          <p className="text-sm text-gray-500">Total Mata Kuliah</p>
          <p className="text-2xl font-bold text-gray-800">{mkRes.total}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-purple-500">
          <p className="text-sm text-gray-500">Total Kelas Aktif</p>
          <p className="text-2xl font-bold text-gray-800">{kelasList.length}</p>
        </div>
      </div>

      {/* 5 Chart Visualisasi Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. BarChart */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Jumlah Mahasiswa per Fakultas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={students}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="faculty" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" name="Mahasiswa" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 2. PieChart */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Rasio Gender Mahasiswa</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={genderRatio}
                dataKey="count"
                nameKey="gender"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {genderRatio.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* 3. LineChart */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Tren Pendaftaran per Tahun</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={registrations}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="total" name="Total Pendaftar" stroke="#82ca9d" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 4. AreaChart */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Distribusi Nilai Mata Kuliah</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={gradeDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="subject" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="A" stackId="1" stroke="#8884d8" fill="#8884d8" />
              <Area type="monotone" dataKey="B" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
              <Area type="monotone" dataKey="C" stackId="1" stroke="#ffc658" fill="#ffc658" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* 5. RadarChart */}
        <div className="bg-white p-4 rounded-lg shadow lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Jabatan Fungsional Dosen</h3>
          <ResponsiveContainer width="100%" height={320}>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={lecturerRanks}>
              <PolarGrid />
              <PolarAngleAxis dataKey="rank" />
              <PolarRadiusAxis />
              <Radar name="Jumlah Dosen" dataKey="count" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
              <Tooltip />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
