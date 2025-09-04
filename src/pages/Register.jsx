import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { API_BASE_URL, API_ENDPOINTS } from '../constants/config';

// Password validation rules
const PASSWORD_RULES = {
  minLength: 8,
  hasLetter: /[a-zA-Zа-яА-ЯёЁ]/,
  hasNumber: /[0-9]/,
};

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    middle_name: '',
    last_name: '',
    email: '',
    password: '',
    phone: '',
    birthdate: {
      day: '',
      month: '',
      year: ''
    }
  });

  const [passwordValidation, setPasswordValidation] = useState({
    minLength: false,
    hasLetter: false,
    hasNumber: false,
  });

  const [showPasswordTooltip, setShowPasswordTooltip] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Генерируем списки для выбора даты
  const generateDays = () => {
    const days = [];
    for (let i = 1; i <= 31; i++) {
      days.push(i.toString().padStart(2, '0'));
    }
    return days;
  };

  const months = [
    { value: '01', label: 'Январь' },
    { value: '02', label: 'Февраль' },
    { value: '03', label: 'Март' },
    { value: '04', label: 'Апрель' },
    { value: '05', label: 'Май' },
    { value: '06', label: 'Июнь' },
    { value: '07', label: 'Июль' },
    { value: '08', label: 'Август' },
    { value: '09', label: 'Сентябрь' },
    { value: '10', label: 'Октябрь' },
    { value: '11', label: 'Ноябрь' },
    { value: '12', label: 'Декабрь' }
  ];

  const generateYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear - 18; i >= currentYear - 100; i--) {
      years.push(i.toString());
    }
    return years;
  };

  const validatePassword = (password) => {
    setPasswordValidation({
      minLength: password.length >= PASSWORD_RULES.minLength,
      hasLetter: PASSWORD_RULES.hasLetter.test(password),
      hasNumber: PASSWORD_RULES.hasNumber.test(password),
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    if (name === 'password') {
      validatePassword(value);
    }
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      birthdate: {
        ...prev.birthdate,
        [name]: value
      }
    }));
  };

  const isPasswordValid = () => {
    return Object.values(passwordValidation).every(rule => rule === true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isPasswordValid()) {
      setError('Пароль не соответствует требованиям безопасности');
      return;
    }

    try {
      const { day, month, year } = formData.birthdate;
      if (!day || !month || !year) {
        setError('Пожалуйста, заполните дату рождения');
        return;
      }

      const dataToSend = {
        ...formData,
        birthdate: `${year}-${month}-${day}`
      };

      const response = await axios.post(`${API_BASE_URL}${API_ENDPOINTS.REGISTER}`, dataToSend, {
        withCredentials: true,
      });
      if (response.data.success) {
        toast.success('Регистрация прошла успешно!', {
          position: 'top-center',
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(response.data.error || 'Ошибка регистрации');
      }
    } catch (err) {
      console.error('Ошибка при регистрации:', err);
      setError(err.response?.data?.error || 'Произошла ошибка при регистрации');
    }
  };

  const PasswordTooltip = () => (
    <div className="absolute z-10 w-64 p-3 bg-white rounded-lg shadow-lg border border-gray-200 mt-1">
      <h4 className="font-semibold text-gray-800 mb-2">Требования к паролю:</h4>
      <ul className="space-y-1 text-sm">
        <li className={`flex items-center ${passwordValidation.minLength ? 'text-green-600' : 'text-gray-600'}`}>
          <span className="mr-2">{passwordValidation.minLength ? '✓' : '○'}</span>
          Минимум 8 символов
        </li>
        <li className={`flex items-center ${passwordValidation.hasLetter ? 'text-green-600' : 'text-gray-600'}`}>
          <span className="mr-2">{passwordValidation.hasLetter ? '✓' : '○'}</span>
          Минимум 1 буква (русская или латинская)
        </li>
        <li className={`flex items-center ${passwordValidation.hasNumber ? 'text-green-600' : 'text-gray-600'}`}>
          <span className="mr-2">{passwordValidation.hasNumber ? '✓' : '○'}</span>
          Минимум 1 цифра
        </li>
      </ul>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-64px)] py-8 flex items-center justify-center bg-gradient-to-br from-indigo-100 via-white to-purple-100 px-4">
      <div className="w-full max-w-lg bg-white bg-opacity-80 backdrop-blur-lg shadow-2xl rounded-2xl px-8 py-10 mb-8">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Создать аккаунт</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <InputField label="Имя *" name="name" type="text" value={formData.name} onChange={handleChange} required />
          <InputField label="Фамилия *" name="middle_name" type="text" value={formData.middle_name} onChange={handleChange} required/>
          <InputField label="Отчество *" name="last_name" type="text" value={formData.last_name} onChange={handleChange} required/>
          <InputField label="Email *" name="email" type="email" value={formData.email} onChange={handleChange} required />
          
          <div className="relative">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Пароль <span className="text-red-500">*</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              onFocus={() => setShowPasswordTooltip(true)}
              onBlur={() => setShowPasswordTooltip(false)}
              required
              className={`w-full px-4 py-2 rounded-lg border ${
                formData.password && !isPasswordValid() 
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-200' 
                  : 'border-gray-300 border-opacity-50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
              } bg-white shadow-sm transition duration-200 outline-none`}
            />
            {showPasswordTooltip && <PasswordTooltip />}
          </div>

          <InputField label="Телефон" name="phone" type="text" value={formData.phone} onChange={handleChange} placeholder="+7 (___) ___-__-__" />
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Дата рождения <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              <select
                name="day"
                value={formData.birthdate.day}
                onChange={handleDateChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 border-opacity-50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 bg-white shadow-sm transition duration-200 outline-none"
                required
              >
                <option value="">День</option>
                {generateDays().map(day => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>

              <select
                name="month"
                value={formData.birthdate.month}
                onChange={handleDateChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 border-opacity-50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 bg-white shadow-sm transition duration-200 outline-none"
                required
              >
                <option value="">Месяц</option>
                {months.map(month => (
                  <option key={month.value} value={month.value}>{month.label}</option>
                ))}
              </select>

              <select
                name="year"
                value={formData.birthdate.year}
                onChange={handleDateChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 border-opacity-50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 bg-white shadow-sm transition duration-200 outline-none"
                required
              >
                <option value="">Год</option>
                {generateYears().map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition duration-300 shadow-md"
          >
            Зарегистрироваться
          </button>
        </form>
        <ToastContainer />
      </div>
    </div>
  );
};

const InputField = ({ label, name, type, value, onChange, required, placeholder }) => (
  <div>
    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
      {label.split(' *').map((part, index, array) => (
        index === array.length - 1 && array.length > 1 ? (
          <span key={index}>
            {part}<span className="text-red-500">*</span>
          </span>
        ) : part
      ))}
    </label>
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      required={required}
      placeholder={placeholder}
      className="w-full px-4 py-2 rounded-lg border border-gray-300 border-opacity-50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 bg-white shadow-sm transition duration-200 outline-none"
    />
  </div>
);

export default Register;
