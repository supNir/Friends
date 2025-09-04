import { useState } from 'react';
import { toast } from 'react-toastify';

const MeetingForm = ({ petId, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    date: '',
    time: '',
    comments: '',
    petId: petId
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Имя обязательно';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Телефон обязателен';
    } else if (!/^\+?[0-9]{10,12}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Введите корректный номер телефона';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email обязателен';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Введите корректный email';
    }

    if (!formData.date) {
      newErrors.date = 'Выберите дату';
    }

    if (!formData.time) {
      newErrors.time = 'Выберите время';
    }

    if (!formData.petId) {
      newErrors.petId = 'Ошибка: не указан питомец';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Пожалуйста, исправьте ошибки в форме');
      return;
    }

    onSubmit({
      ...formData,
      petId: formData.petId
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white bg-opacity-90 backdrop-blur-lg p-6 rounded-xl shadow-lg">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Ваше имя
        </label>
        <input
          type="text"
          name="name"
          required
          className={`block w-full px-4 py-2 rounded-lg border ${
            errors.name ? 'border-red-500' : 'border-gray-300'
          } focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200`}
          value={formData.name}
          onChange={handleChange}
          placeholder="Введите ваше имя"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Телефон
        </label>
        <input
          type="tel"
          name="phone"
          required
          className={`block w-full px-4 py-2 rounded-lg border ${
            errors.phone ? 'border-red-500' : 'border-gray-300'
          } focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200`}
          value={formData.phone}
          onChange={handleChange}
          placeholder="+7 (___) ___-__-__"
        />
        {errors.phone && (
          <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email
        </label>
        <input
          type="email"
          name="email"
          required
          className={`block w-full px-4 py-2 rounded-lg border ${
            errors.email ? 'border-red-500' : 'border-gray-300'
          } focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200`}
          value={formData.email}
          onChange={handleChange}
          placeholder="example@mail.com"
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red-600">{errors.email}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Дата встречи
          </label>
          <input
            type="date"
            name="date"
            required
            min={new Date().toISOString().split('T')[0]}
            className={`block w-full px-4 py-2 rounded-lg border ${
              errors.date ? 'border-red-500' : 'border-gray-300'
            } focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200`}
            value={formData.date}
            onChange={handleChange}
          />
          {errors.date && (
            <p className="mt-1 text-sm text-red-600">{errors.date}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Время встречи
          </label>
          <input
            type="time"
            name="time"
            required
            className={`block w-full px-4 py-2 rounded-lg border ${
              errors.time ? 'border-red-500' : 'border-gray-300'
            } focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200`}
            value={formData.time}
            onChange={handleChange}
          />
          {errors.time && (
            <p className="mt-1 text-sm text-red-600">{errors.time}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Комментарий (необязательно)
        </label>
        <textarea
          name="comments"
          rows="3"
          className="block w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
          value={formData.comments}
          onChange={handleChange}
          placeholder="Дополнительная информация о встрече"
        />
      </div>

      <button
        type="submit"
        className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
      >
        Записаться на встречу
      </button>
    </form>
  );
};

export default MeetingForm; 