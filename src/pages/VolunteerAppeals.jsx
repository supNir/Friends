import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../pages/AuthContext";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { API_BASE_URL } from "../constants/config";

const customScrollbarStyles = `
  .custom-scrollbar::-webkit-scrollbar {
    width: 8px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #c7d2fe;
    border-radius: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #a5b4fc;
  }
`;

const CustomScrollbarStyles = () => <style>{customScrollbarStyles}</style>;

const VolunteerAppeals = () => {
  const { user } = useContext(AuthContext);

  // Состояния для обращений
  const [appeals, setAppeals] = useState([]);
  const [filters, setFilters] = useState({
    Передержка: false,
    "Покупка корма": false,
    Транспортировка: false,
    "Уход за животными": false,
    "Помощь в соцсетях": false,
    "Организация мероприятий": false,
  });

  // Состояния для формы создания обращения (для админа)
  const [showAppealForm, setShowAppealForm] = useState(false);
  const [newAppeal, setNewAppeal] = useState({
    title: "",
    message: "",
    categories: [],
    created_at: new Date().toISOString(),
  });

  // Состояния для модального окна откликов
  const [showResponses, setShowResponses] = useState(false);
  const [responses, setResponses] = useState([]);
  const [selectedAppeal, setSelectedAppeal] = useState(null);

  // Состояния для модального окна "Подробнее"
  const [showDetails, setShowDetails] = useState(false);
  const [selectedAppealDetails, setSelectedAppealDetails] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // Состояния для модального окна подтверждения удаления
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [appealToDelete, setAppealToDelete] = useState(null);

  // Маппинг русских названий категорий на английские имена полей
  const categoryMapping = {
    Передержка: "overexposure",
    "Покупка корма": "food_purchase",
    Транспортировка: "transportation",
    "Уход за животными": "animal_care",
    "Помощь в соцсетях": "social_media",
    "Организация мероприятий": "event_organization",
  };

  const helpOptions = [
    "Передержка",
    "Покупка корма",
    "Транспортировка",
    "Уход за животными",
    "Помощь в соцсетях",
    "Организация мероприятий",
  ];

  // Загрузка списка обращений при монтировании компонента
  useEffect(() => {
    fetchAppeals();
  }, []);

  // Функция для получения списка обращений
  const fetchAppeals = async (query = "") => {
    try {
      const url = `${API_BASE_URL}/get_appeals.php${query}`;
      console.log("Запрос на сервер:", url);
      const res = await fetch(url, {
        credentials: "include",
      });
      const data = await res.json();
      console.log("Ответ от сервера:", data);
      if (data.success) {
        console.log(
          "Категории в данных:",
          data.appeals.map((appeal) => ({
            id: appeal.id,
            categories: appeal.categories,
            rawCategories: appeal.categories,
          }))
        );
        setAppeals(data.appeals);
      } else {
        toast.error(`Ошибка при получении обращений: ${data.error}`, {
          position: "top-center",
          autoClose: 2000,
        });
      }
    } catch (error) {
      toast.error("Не удалось подключиться к серверу", {
        position: "top-center",
        autoClose: 2000,
      });
    }
  };

  // Функция для получения списка откликов
  const fetchResponses = async (appealId) => {
    try {
      const url = `${API_BASE_URL}/get_appeal_responses.php?appeal_id=${appealId}`;
      console.log("Запрос откликов:", url);
      const res = await fetch(url, {
        credentials: "include",
      });
      const data = await res.json();
      console.log("Ответ откликов:", data);
      if (data.success) {
        setResponses(data.responses);
      } else {
        toast.error(`Ошибка при получении откликов: ${data.error}`, {
          position: "top-center",
          autoClose: 3000,
        });
      }
    } catch (error) {
      toast.error("Не удалось подключиться к серверу для откликов.", {
        position: "top-center",
        autoClose: 3000,
      });
    }
  };

  // Обработка фильтров для обращений
  const handleFilterChange = (category) => {
    setFilters((prev) => {
      const updatedFilters = { ...prev, [category]: !prev[category] };
      const activeFilters = Object.keys(updatedFilters)
        .filter((key) => updatedFilters[key])
        .map((key) => categoryMapping[key]);
      const queryParams =
        activeFilters.length > 0
          ? `?${activeFilters.map((filter) => `${filter}=1`).join("&")}`
          : "";
      fetchAppeals(queryParams);
      return updatedFilters;
    });
  };

  // Обработка отклика на обращение
  const handleRespond = async (appealId) => {
    if (!user || user.role === "admin") {
      return;
    }
    try {
      console.log("Отправляем appeal_id:", appealId);
      const res = await fetch(`${API_BASE_URL}/respond_to_appeal.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ appeal_id: appealId }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Вы откликнулись на обращение!", {
          position: "top-center",
          autoClose: 1500,
        });
        fetchAppeals();
      } else {
        toast.error(`Ошибка при отклике: ${data.error}`, {
          position: "top-center",
          autoClose: 2000,
        });
      }
    } catch (error) {
      toast.error("Не удалось подключиться к серверу.", {
        position: "top-center",
        autoClose: 3000,
      });
    }
  };

  // Обработка формы создания обращения (для админа)
  const handleAppealChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setNewAppeal((prev) => ({
        ...prev,
        categories: checked
          ? [...prev.categories, value]
          : prev.categories.filter((cat) => cat !== value),
      }));
    } else {
      setNewAppeal((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAppealSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/create_appeal.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...newAppeal,
          created_at: new Date().toISOString(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Обращение успешно создано!", {
          position: "top-center",
          autoClose: 1500,
        });
        setShowAppealForm(false);
        setNewAppeal({
          title: "",
          message: "",
          categories: [],
          created_at: new Date().toISOString(),
        });
        fetchAppeals();
      } else {
        toast.error(`Ошибка при создании обращения: ${data.error}`, {
          position: "top-center",
          autoClose: 2000,
        });
      }
    } catch (error) {
      toast.error("Не удалось подключиться к серверу.", {
        position: "top-center",
        autoClose: 3000,
      });
    }
  };

  const handleDeleteAppeal = async (appealId) => {
    setAppealToDelete(appealId);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/delete_appeal.php?id=${appealToDelete}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await res.json();
      if (res.ok) {
        toast.success("Обращение успешно удалено!", {
          position: "top-center",
          autoClose: 1500,
        });
        fetchAppeals();
      } else {
        toast.error(`Ошибка при удалении обращения: ${data.error}`, {
          position: "top-center",
          autoClose: 2000,
        });
      }
    } catch (error) {
      toast.error("Не удалось подключиться к серверу.", {
        position: "top-center",
        autoClose: 3000,
      });
    } finally {
      setShowDeleteConfirm(false);
      setAppealToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setAppealToDelete(null);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Обработка открытия модального окна откликов
  const handleViewResponses = async (appeal) => {
    if (user && user.role === "admin") {
      setSelectedAppeal(appeal);
      await fetchResponses(appeal.id);
      setShowResponses(true);
    }
  };

  // Обработка открытия модального окна "Подробнее"
  const handleViewDetails = (appeal) => {
    setSelectedAppealDetails(appeal);
    setShowDetails(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-semibold text-gray-900 mb-3">
            Обращения для волонтёров
          </h1>
          <p className="text-lg text-gray-600">
            Выберите категорию помощи, которая вам подходит
          </p>
        </div>

        <div className="bg-white bg-opacity-95 backdrop-blur-lg rounded-lg p-6 border border-gray-300 transition-all duration-300 hover:shadow-[0_0_40px_rgba(0,0,0,0.08)] hover:border-gray-400 hover:scale-[1.005] relative group mb-8">
          <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-50/0 via-indigo-50/10 to-indigo-50/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md"></div>
          <div className="relative z-10">
            <div className="relative">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-medium py-2 px-4 rounded-md border border-indigo-100 transition-all duration-300 hover:shadow-[0_0_20px_rgba(79,70,229,0.15)] hover:scale-[1.02] sm:hidden"
              >
                <span>Фильтры</span>
                <svg
                  className={`w-4 h-4 transition-transform duration-300 ${
                    showFilters ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* Мобильная версия фильтров */}
              {showFilters && (
                <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 sm:hidden">
                  <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6 transform transition-all duration-300 ease-in-out">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Фильтры
                      </h3>
                      <button
                        onClick={() => setShowFilters(false)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <svg
                          className="w-6 h-6"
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
                    <div className="grid grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pb-4">
                      {helpOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() => handleFilterChange(option)}
                          className={`px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 border ${
                            filters[option]
                              ? "bg-indigo-500 text-white border-indigo-400 hover:bg-indigo-600 hover:shadow-[0_0_20px_rgba(79,70,229,0.2)] hover:scale-[1.02]"
                              : "bg-white text-indigo-600 border-indigo-100 hover:bg-indigo-50 hover:shadow-[0_0_15px_rgba(79,70,229,0.1)] hover:scale-[1.02]"
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Десктопная версия фильтров */}
              <div className="hidden sm:block">
                <h3 className="text-xl font-medium text-gray-700 mb-4 group-hover:text-gray-800 transition-colors duration-300">
                  Фильтры
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {helpOptions.map((option) => (
                    <button
                      key={option}
                      onClick={() => handleFilterChange(option)}
                      className={`px-4 py-2.5 rounded-md text-base font-medium transition-all duration-300 border ${
                        filters[option]
                          ? "bg-indigo-500 text-white border-indigo-400 hover:bg-indigo-600 hover:shadow-[0_0_25px_rgba(79,70,229,0.2)] hover:scale-[1.02]"
                          : "bg-white text-indigo-600 border-indigo-100 hover:bg-indigo-50 hover:shadow-[0_0_20px_rgba(79,70,229,0.15)] hover:scale-[1.02]"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {user && user.role === "admin" && (
              <div className="text-center mt-6">
                <button
                  onClick={() => setShowAppealForm(true)}
                  className="bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-2.5 px-6 rounded-md border border-indigo-400 transition-all duration-300 shadow-[0_0_15px_rgba(79,70,229,0.2)] hover:shadow-[0_0_25px_rgba(79,70,229,0.25)] hover:scale-[1.02]"
                >
                  Добавить обращение
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-4">
          {appeals.length > 0 ? (
            appeals.map((appeal) => (
              <div
                key={appeal.id}
                className="bg-white bg-opacity-95 backdrop-blur-lg rounded-lg p-6 border border-gray-300 transition-all duration-300 hover:shadow-[0_0_40px_rgba(0,0,0,0.08)] hover:border-gray-400 hover:scale-[1.005] relative group"
              >
                <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-50/0 via-indigo-50/10 to-indigo-50/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md"></div>
                <div className="relative z-10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                    <div className="flex-1 mb-4 sm:mb-0 sm:mr-6">
                      <h3 className="text-xl font-semibold text-gray-700 mb-3 group-hover:text-gray-800 transition-colors duration-300">
                        {appeal.title}
                      </h3>
                      <div className="max-h-20 overflow-hidden relative">
                        <p className="text-gray-600 mb-4 leading-relaxed font-medium group-hover:text-gray-700 transition-colors duration-300">
                          {appeal.message}
                        </p>
                        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white to-transparent"></div>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {Array.isArray(appeal.categories) ? (
                          appeal.categories.map((category) => (
                            <span
                              key={category}
                              className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md text-sm font-semibold border border-indigo-200 shadow-[0_0_12px_rgba(79,70,229,0.1)] group-hover:shadow-[0_0_20px_rgba(79,70,229,0.15)] transition-all duration-300"
                            >
                              {category}
                            </span>
                          ))
                        ) : (
                          <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md text-sm font-semibold border border-indigo-200 shadow-[0_0_12px_rgba(79,70,229,0.1)] group-hover:shadow-[0_0_20px_rgba(79,70,229,0.15)] transition-all duration-300">
                            {appeal.categories}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 font-medium group-hover:text-gray-700 transition-colors duration-300">
                        Опубликовано: {formatDate(appeal.created_at)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {user && user.role !== "admin" && (
                        appeal.user_responded === 1 ? (
                          <button
                            disabled
                            className="flex-1 sm:flex-none bg-gray-100 text-gray-500 font-semibold py-2 px-4 rounded-md border border-gray-200 cursor-not-allowed"
                          >
                            Вы откликнулись
                          </button>
                        ) : (
                          <button
                            onClick={() => handleRespond(appeal.id)}
                            className="flex-1 sm:flex-none bg-indigo-600 text-white font-semibold py-2 px-4 rounded-md border border-indigo-500 transition-all duration-300 shadow-[0_0_15px_rgba(79,70,229,0.2)] hover:shadow-[0_0_25px_rgba(79,70,229,0.25)] hover:scale-[1.02]"
                          >
                            Откликнуться
                          </button>
                        )
                      )}
                      <button
                        onClick={() => handleViewDetails(appeal)}
                        className="flex-1 sm:flex-none bg-white text-indigo-700 font-semibold py-2 px-4 rounded-md border border-indigo-200 transition-all duration-300 shadow-[0_0_10px_rgba(79,70,229,0.1)] hover:shadow-[0_0_20px_rgba(79,70,229,0.15)] hover:scale-[1.02]"
                      >
                        Подробнее
                      </button>
                      {user && user.role === "admin" && (
                        <>
                          <button
                            onClick={() => handleViewResponses(appeal)}
                            className="flex-1 sm:flex-none bg-white text-indigo-700 font-semibold py-2 px-4 rounded-md border border-indigo-200 transition-all duration-300 shadow-[0_0_10px_rgba(79,70,229,0.1)] hover:shadow-[0_0_20px_rgba(79,70,229,0.15)] hover:scale-[1.02]"
                          >
                            Отклики
                          </button>
                          <button
                            onClick={() => handleDeleteAppeal(appeal.id)}
                            className="flex-1 sm:flex-none bg-white text-red-600 font-semibold py-2 px-4 rounded-md border border-red-300 transition-all duration-300 shadow-[0_0_10px_rgba(239,68,68,0.1)] hover:shadow-[0_0_20px_rgba(239,68,68,0.15)] hover:scale-[1.02]"
                          >
                            Удалить
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-600">
              Нет доступных обращений.
            </p>
          )}
        </div>

        {showAppealForm && user && user.role === "admin" && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white bg-opacity-95 backdrop-blur-lg p-6 rounded-lg border border-gray-200 max-w-2xl w-full relative">
              <button
                onClick={() => setShowAppealForm(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl transition-colors duration-200"
              >
                ×
              </button>

              <h2 className="text-xl font-medium text-gray-900 mb-6 text-center">
                Добавить обращение
              </h2>
              <form onSubmit={handleAppealSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="title"
                    className="block text-sm font-medium text-gray-900 mb-1"
                  >
                    Заголовок
                  </label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    value={newAppeal.title}
                    onChange={handleAppealChange}
                    className="w-full px-3 py-2 rounded-md border border-gray-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200 text-base"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-1">
                    Категории
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {helpOptions.map((option) => (
                      <label
                        key={option}
                        className="inline-flex items-center px-3 py-1.5 rounded-md bg-white hover:bg-indigo-50 cursor-pointer transition-all duration-200 border border-indigo-200"
                      >
                        <input
                          type="checkbox"
                          name="categories"
                          value={option}
                          checked={newAppeal.categories.includes(option)}
                          onChange={handleAppealChange}
                          className="h-4 w-4 text-indigo-600 rounded border-indigo-300 focus:ring-1 focus:ring-indigo-500"
                        />
                        <span className="ml-2 text-sm text-indigo-700">
                          {option}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-gray-900 mb-1"
                  >
                    Текст обращения
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={newAppeal.message}
                    onChange={handleAppealChange}
                    placeholder="Введите текст обращения"
                    className="w-full px-3 py-2 rounded-md border border-gray-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200 text-base"
                    rows={6}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-md border border-indigo-600 transition-all duration-200 shadow-md hover:shadow-lg"
                >
                  Добавить
                </button>
              </form>
            </div>
          </div>
        )}

        {showResponses && user && user.role === "admin" && selectedAppeal && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white/95 rounded-2xl p-8 max-w-5xl w-full mx-4 transform transition-all duration-300 ease-in-out scale-100 opacity-100 border border-gray-200 shadow-[0_0_40px_rgba(0,0,0,0.08)]">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-900">
                  Отклики на обращение: {selectedAppeal.title}
                </h2>
                <button
                  onClick={() => {
                    setShowResponses(false);
                    setResponses([]);
                    setSelectedAppeal(null);
                  }}
                  className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                >
                  <svg
                    className="w-6 h-6"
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
              {responses.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-6 py-4 text-left text-base font-semibold text-gray-900">
                          ID пользователя
                        </th>
                        <th className="px-6 py-4 text-left text-base font-semibold text-gray-900">
                          ФИО
                        </th>
                        <th className="px-6 py-4 text-left text-base font-semibold text-gray-900">
                          Телефон
                        </th>
                        <th className="px-6 py-4 text-left text-base font-semibold text-gray-900">
                          Email
                        </th>
                        <th className="px-6 py-4 text-left text-base font-semibold text-gray-900">
                          Дата отклика
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {responses.map((response) => (
                        <tr
                          key={response.id}
                          className="hover:bg-gray-50/50 transition-colors duration-200"
                        >
                          <td className="px-6 py-4 text-base text-gray-700">
                            {response.user_id}
                          </td>
                          <td className="px-6 py-4 text-base text-gray-700">
                            {response.full_name || "Не указано"}
                          </td>
                          <td className="px-6 py-4 text-base text-gray-700">
                            {response.phone}
                          </td>
                          <td className="px-6 py-4 text-base text-gray-700">
                            {response.email}
                          </td>
                          <td className="px-6 py-4 text-base text-gray-700">
                            {response.responded_at}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600 text-xl">
                    Нет откликов на это обращение.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {showDetails && selectedAppealDetails && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white bg-opacity-95 backdrop-blur-lg p-6 rounded-lg border border-gray-200 max-w-4xl w-full relative">
              <button
                onClick={() => {
                  setShowDetails(false);
                  setSelectedAppealDetails(null);
                }}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl transition-colors duration-200"
              >
                ×
              </button>

              <h2 className="text-xl font-medium text-gray-900 mb-6 text-center">
                Подробности обращения: {selectedAppealDetails.title}
              </h2>
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedAppealDetails.categories.map((category) => (
                    <span
                      key={category}
                      className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md text-sm font-medium border border-indigo-200"
                    >
                      {category}
                    </span>
                  ))}
                </div>
                <div className="max-h-[60vh] overflow-y-auto pr-4 custom-scrollbar">
                  <p className="text-base text-gray-600 whitespace-pre-wrap leading-relaxed">
                    {selectedAppealDetails.message}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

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
                  Вы уверены, что хотите удалить это обращение? Это действие
                  нельзя будет отменить.
                </p>
                <div className="flex justify-center space-x-4 border-t border-gray-200 pt-4">
                  <button
                    onClick={cancelDelete}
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
        <CustomScrollbarStyles />
        <ToastContainer />
      </div>
    </div>
  );
};

export default VolunteerAppeals;
