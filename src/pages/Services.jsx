import React, { useState, useEffect, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../pages/AuthContext";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";
import { registerLocale } from "react-datepicker";
import ru from "date-fns/locale/ru";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { API_BASE_URL } from "../constants/config";

registerLocale("ru", ru);

const Services = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [serviceToDelete, setServiceToDelete] = useState(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(
        `${API_BASE_URL}/get_services.php`
      );

      if (!response.data.success) {
        throw new Error(response.data.error || "Ошибка при загрузке данных");
      }

      setServices(response.data.data);
    } catch (err) {
      console.error("Ошибка:", err);
      setError(err.message || "Ошибка при загрузке услуг");
    } finally {
      setLoading(false);
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    const startHour = 9;
    const endHour = 18;

    for (let hour = startHour; hour < endHour; hour++) {
      slots.push(`${hour.toString().padStart(2, "0")}:00`);
      slots.push(`${hour.toString().padStart(2, "0")}:30`);
    }
    return slots;
  };

  const fetchBookedTimes = async (serviceId, date) => {
    try {
      const formattedDate = format(date, "yyyy-MM-dd");
      const response = await axios.post(
        `${API_BASE_URL}/get_booked_times.php`,
        {
          service_id: serviceId,
          date: formattedDate,
        }
      );

      if (!response.data.success) {
        throw new Error(
          response.data.error || "Ошибка при загрузке занятых времен"
        );
      }

      // Генерируем доступные временные слоты
      const allTimeSlots = generateTimeSlots();
      const bookedTimesSet = new Set(response.data.booked_times);
      const availableSlots = allTimeSlots.filter(
        (slot) => !bookedTimesSet.has(slot)
      );
      setAvailableTimeSlots(availableSlots);
    } catch (err) {
      console.error("Ошибка при загрузке занятых времен:", err);
      setAvailableTimeSlots([]);
    }
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    if (showDatePicker) {
      fetchBookedTimes(showDatePicker, date);
    }
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
  };

  const handleServiceRequest = async (serviceId) => {
    if (!selectedDate || !selectedTime) {
      toast.error("Пожалуйста, выберите дату и время записи", {
        position: "top-center",
        autoClose: 2000,
      });
      return;
    }

    try {
      const [hours, minutes] = selectedTime.split(":");
      const appointmentDate = new Date(selectedDate);
      appointmentDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const formattedDateTime = format(appointmentDate, "yyyy-MM-dd HH:mm:ss");

      const response = await axios.post(
        `${API_BASE_URL}/save_service_request.php`,
        {
          user_id: user.id,
          service_id: serviceId,
          appointment_datetime: formattedDateTime,
        }
      );

      if (!response.data.success) {
        throw new Error(response.data.error || "Ошибка при создании заявки");
      }

      setShowDatePicker(null);
      setSelectedDate(null);
      setSelectedTime(null);
      setAvailableTimeSlots([]);

      toast.success("Заявка успешно отправлена!", {
        position: "top-center",
        autoClose: 1500,
      });
    } catch (err) {
      console.error("Ошибка при создании заявки:", err);
      toast.error("Ошибка при отправке заявки: " + err.message, {
        position: "top-center",
        autoClose: 2000,
      });
    }
  };

  const openDatePicker = (serviceId) => {
    if (!user || !user.id) {
      console.error("Пользователь не авторизован или user.id отсутствует");
      navigate("/login");
      return;
    }
    setShowDatePicker(serviceId);
    setSelectedDate(null);
    setSelectedTime(null);
    setAvailableTimeSlots([]);
  };

  const handleDeleteService = async (serviceId) => {
    setServiceToDelete(serviceId);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      const response = await axios.delete(
        `${API_BASE_URL}/delete_service.php?id=${serviceToDelete}`
      );
      if (response.data.success) {
        setServices(
          services.filter((service) => service.id !== serviceToDelete)
        );
        toast.success("Услуга успешно удалена");
      } else {
        throw new Error(response.data.error || "Ошибка при удалении услуги");
      }
    } catch (error) {
      console.error("Ошибка при удалении услуги:", error);
      toast.error("Не удалось удалить услугу: " + error.message);
    } finally {
      setShowDeleteConfirm(false);
      setServiceToDelete(null);
    }
  };

  if (loading) {
    return <div className="text-center py-10">Загрузка...</div>;
  }

  if (error) {
    return (
      <div className="text-center py-10">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={fetchServices}
          className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700"
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900">Наши услуги</h1>
          <p className="mt-4 text-xl text-gray-600">
            Профессиональная забота о ваших питомцах
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {(user?.role === "admin" || user?.role === "staff") && (
            <Link to="/add_service">
              <div className="bg-white bg-opacity-90 backdrop-blur-lg rounded-lg shadow-xl p-6 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border border-gray-200 h-full flex items-center justify-center">
                <span className="text-7xl text-gray-600">+</span>
              </div>
            </Link>
          )}
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-white bg-opacity-90 backdrop-blur-lg rounded-xl p-6 shadow-xl border border-gray-200 relative"
            >
              <div className="flex flex-col h-full">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {service.title}
                </h3>
                <p className="text-gray-600 mb-4 flex-grow">
                  {service.description}
                </p>
                <div className="mt-auto">
                  <p className="text-2xl font-bold text-indigo-600 mb-4">
                    {service.price} ₽
                  </p>
                  {user ? (
                    <div className="space-y-4">
                      {(user.role === "admin" || user.role === "staff") && (
                        <div className="flex space-x-2">
                          <Link
                            to={`/edit_service/${service.id}`}
                            className="flex-1 bg-white text-indigo-700 font-semibold py-2 px-4 rounded-md border border-indigo-200 transition-all duration-300 shadow-[0_0_10px_rgba(79,70,229,0.1)] hover:shadow-[0_0_20px_rgba(79,70,229,0.15)] hover:scale-[1.02] text-center"
                          >
                            Редактировать
                          </Link>
                          <button
                            onClick={() => handleDeleteService(service.id)}
                            className="px-4 py-2 bg-white text-red-600 font-semibold rounded-md border border-red-300 transition-all duration-300 shadow-[0_0_10px_rgba(239,68,68,0.1)] hover:shadow-[0_0_20px_rgba(239,68,68,0.15)] hover:scale-[1.02]"
                          >
                            Удалить
                          </button>
                        </div>
                      )}
                      <button
                        onClick={() => openDatePicker(service.id)}
                        className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                      >
                        Записаться
                      </button>
                    </div>
                  ) : (
                    <Link
                      to="/login"
                      className="block w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 text-center"
                    >
                      Войти для записи
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-white bg-opacity-90 backdrop-blur-lg rounded-lg p-8 shadow-xl border border-gray-200">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
            Почему выбирают нас
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-indigo-600 mb-4">
                <svg
                  className="w-12 h-12 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Опытные специалисты
              </h3>
              <p className="text-gray-600">
                Команда профессионалов с многолетним опытом работы
              </p>
            </div>
            <div className="text-center">
              <div className="text-indigo-600 mb-4">
                <svg
                  className="w-12 h-12 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Гибкий график
              </h3>
              <p className="text-gray-600">
                Работаем без выходных, удобное время для записи
              </p>
            </div>
            <div className="text-center">
              <div className="text-indigo-600 mb-4">
                <svg
                  className="w-12 h-12 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Доступные цены
              </h3>
              <p className="text-gray-600">
                Разумные цены и система скидок для постоянных клиентов
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Модальное окно подтверждения удаления */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white/95 rounded-2xl p-8 max-w-md w-full mx-4 transform transition-all duration-300 ease-in-out scale-100 opacity-100 border border-gray-200 shadow-[0_0_40px_rgba(0,0,0,0.08)]">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-50 mb-4 border border-red-200 shadow-[0_0_20px_rgba(239,68,68,0.1)]">
                <svg
                  className="h-8 w-8 text-red-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-3 border-b border-gray-200 pb-3">
                Подтверждение удаления
              </h3>
              <p className="text-base text-gray-600 mb-6 p-5 bg-gray-50/50 rounded-xl border border-gray-200 shadow-[0_0_20px_rgba(0,0,0,0.03)]">
                Вы уверены, что хотите удалить эту услугу? Это действие нельзя
                будет отменить.
              </p>
              <div className="flex justify-center space-x-4 border-t border-gray-200 pt-4">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setServiceToDelete(null);
                  }}
                  className="px-5 py-2.5 bg-gray-50 text-gray-600 rounded-lg transition-all duration-300 border border-gray-200 shadow-[0_0_15px_rgba(0,0,0,0.05)] hover:shadow-[0_0_20px_rgba(0,0,0,0.08)] hover:scale-[1.02] font-medium"
                >
                  Отмена
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-5 py-2.5 bg-red-500 text-white rounded-lg transition-all duration-300 border border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.15)] hover:shadow-[0_0_25px_rgba(239,68,68,0.2)] hover:scale-[1.02] font-medium"
                >
                  Удалить
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно выбора времени */}
      {showDatePicker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto relative">
            <div className="sticky top-0 bg-white pb-4 z-10">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-lg font-semibold">Выберите дату и время</h4>
                <button
                  onClick={() => setShowDatePicker(null)}
                  className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <div className="space-y-4">
              <DatePicker
                selected={selectedDate}
                onChange={handleDateSelect}
                inline
                minDate={new Date()}
                maxDate={
                  new Date(new Date().setFullYear(new Date().getFullYear() + 1))
                }
                popperClassName="custom-datepicker-popper"
                popperPlacement="bottom-start"
                popperModifiers={[
                  {
                    name: "offset",
                    options: {
                      offset: [0, 8],
                    },
                  },
                  {
                    name: "preventOverflow",
                    options: {
                      boundary: "viewport",
                    },
                  },
                  {
                    name: "flip",
                    options: {
                      fallbackPlacements: ["top-start"],
                    },
                  },
                ]}
                renderCustomHeader={({
                  date,
                  decreaseMonth,
                  increaseMonth,
                  prevMonthButtonDisabled,
                  nextMonthButtonDisabled,
                }) => (
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center justify-between px-4 py-2 bg-indigo-600 text-white rounded-t-lg">
                      <button
                        onClick={decreaseMonth}
                        disabled={prevMonthButtonDisabled}
                        className="p-1 hover:bg-indigo-700 rounded-md transition-colors disabled:opacity-50"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M15 19l-7-7 7-7"
                          />
                        </svg>
                      </button>
                      <span className="text-lg font-semibold">
                        {date.toLocaleString("ru", {
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                      <button
                        onClick={increaseMonth}
                        disabled={nextMonthButtonDisabled}
                        className="p-1 hover:bg-indigo-700 rounded-md transition-colors disabled:opacity-50"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              />
              {selectedDate && (
                <div className="mt-4">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">
                    Выберите время:
                  </h5>
                  <div className="grid grid-cols-3 gap-2">
                    {availableTimeSlots.length > 0 ? (
                      availableTimeSlots.map((time) => (
                        <button
                          key={time}
                          onClick={() => handleTimeSelect(time)}
                          className={`p-2 text-sm rounded-md transition-colors ${
                            selectedTime === time
                              ? "bg-indigo-600 text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {time}
                        </button>
                      ))
                    ) : (
                      <div className="col-span-3 text-center text-gray-500 py-2">
                        Нет доступного времени на выбранную дату
                      </div>
                    )}
                  </div>
                </div>
              )}
              {selectedDate && selectedTime && (
                <button
                  onClick={() => handleServiceRequest(showDatePicker)}
                  className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition duration-300 mt-4"
                >
                  Подтвердить запись
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
};

export default Services;
