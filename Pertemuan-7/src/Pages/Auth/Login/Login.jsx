import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "@/Utils/Apis/AuthApi";


import Input from "@/Pages/Auth/Components/Input";
import Label from "@/Pages/Auth/Components/Label";
import Button from "@/Pages/Auth/Components/Button";
import Link from "@/Pages/Auth/Components/Link";
import Card from "@/Pages/Auth/Components/Card";
import Heading from "@/Pages/Auth/Components/Heading";
import Form from "@/Pages/Auth/Components/Form";

import { dummyUser } from "@/Data/Dummy";

import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStateContext();

  // 1. Tambahkan state 'form' untuk menyimpan input email dan password
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  // 2. Fungsi untuk memperbarui state saat user mengetik
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

if (user) return <Navigate to="/admin" />;

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const user = await login(form.email, form.password); // login = axios.get('/users?email=')
    setUser(user); // ini akan simpan ke context + localStorage
    toastSuccess("Login berhasil");

    setTimeout(() => {
      navigate("/admin/dashboard");
    }, 10); // beri waktu React update context
  } catch (err) {
    toastError(err.message);
  }
};

  return (
    <Card className="max-w-md">
      <Heading as="h2">Login</Heading>
      <Form onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="email">Email</Label>
          {/* 3. Hubungkan value dan onChange ke Input */}
          <Input
            type="email"
            name="email"
            placeholder="Masukkan email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            type="password"
            name="password"
            placeholder="Masukkan password"
            value={form.password}
            onChange={handleChange}
            required
          />
        </div>
        <div className="flex justify-between items-center">
          <label className="flex items-center">
            <input type="checkbox" className="mr-2" />
            <span className="text-sm text-gray-600">Ingat saya</span>
          </label>
          <Link href="#" className="text-sm">Lupa password?</Link>
        </div>
        <Button type="submit" className="w-full">Login</Button>
      </Form>
      <p className="text-sm text-center text-gray-600 mt-4">
        Belum punya akun? <Link href="#">Daftar</Link>
      </p>
    </Card>
  );
};

export default Login;
