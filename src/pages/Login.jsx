import React, { useState, useContext } from 'react';
import { AuthContext } from '../pages/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { API_BASE_URL, API_ENDPOINTS } from '../constants/config';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(formData.email, formData.password);
    if (success) {
      toast.success('Успешный вход!', {
        position: 'top-center',
        autoClose: 2000,
        hideProgressBar: false,
        pauseOnHover: true,
        draggable: true,
      });
      setTimeout(() => navigate('/'), 2000);
    } else {
      setError('Неверный email или пароль');
      toast.error('Ошибка входа: неверный email или пароль', {
        position: 'top-center',
        autoClose: 3000,
      });
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] pt-8 flex items-center justify-center bg-gradient-to-br from-indigo-100 via-white to-purple-100 px-4">
      <div className="w-full max-w-lg bg-white bg-opacity-80 backdrop-blur-lg shadow-2xl rounded-2xl px-8 py-10">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Вход</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <InputField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <InputField
            label="Пароль"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition duration-300 shadow-md"
          >
            Авторизоваться
          </button>
        </form>
        <ToastContainer />
      </div>
    </div>
  );
};

const InputField = ({ label, name, type, value, onChange, required }) => (
  <div>
    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      required={required}
      className="w-full px-4 py-2 rounded-lg border border-gray-300 border-opacity-50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 bg-white shadow-sm transition duration-200 outline-none"
    />
  </div>
);

export default Login;
