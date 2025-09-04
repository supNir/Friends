import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../pages/AuthContext";
import axios from "axios";
import { API_BASE_URL } from "../constants/config";

const Profile = () => {
  const { user, setUser } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("profile");
  const [email, setEmail] = useState(user?.email || "");
  const [name, setName] = useState(user?.name || "");
  const [lastName, setLastName] = useState(user?.last_name || "");
  const [middleName, setMiddleName] = useState(user?.middle_name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [birthdate, setBirthdate] = useState(
    user?.birthdate ? user.birthdate.slice(0, 10) : ""
  );
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [requests, setRequests] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [loadingApplications, setLoadingApplications] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchRequests();
      fetchApplications();
    }
  }, [user]);

  const fetchRequests = async () => {
    setLoadingRequests(true);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/get_user_requests.php?user_id=${user.id}`
      );
      if (response.data.success) {
        setRequests(response.data.data);
        setError(null);
      } else {
        setError(response.data.error || "Ошибка загрузки записей");
      }
    } catch (err) {
      console.error("Ошибка загрузки записей:", err);
      setError(err.response?.data?.error || "Ошибка загрузки записей");
    } finally {
      setLoadingRequests(false);
    }
  };

  const fetchApplications = async () => {
    setLoadingApplications(true);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/get_user_applications.php?user_id=${user.id}`
      );
      if (response.data.success) {
        setApplications(response.data.data);
        setError(null);
      } else {
        setError(response.data.error || "Ошибка загрузки заявок");
      }
    } catch (err) {
      console.error("Ошибка загрузки заявок:", err);
      setError(err.response?.data?.error || "Ошибка загрузки заявок");
    } finally {
      setLoadingApplications(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updateData = {
        id: user.id,
        email,
        name,
        last_name: lastName || null,
        middle_name: middleName || null,
        phone: phone || null,
        birthdate: birthdate || null,
      };
      if (password) {
        updateData.password = password;
      }
      const response = await axios.put(
        `${API_BASE_URL}/update_profile.php`,
        updateData,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.data.success) {
        // Обновляем user в AuthContext
        setUser(response.data.user);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        setMessage("Профиль успешно обновлён!");
        setError(null);
        setPassword("");
      } else {
        throw new Error(response.data.error || "Ошибка обновления профиля");
      }
    } catch (err) {
      setError(
        err.response?.data?.error || err.message || "Ошибка обновления профиля"
      );
      setMessage(null);
    }
  };

  const formatDateTime = (dateTime) => {
    const date = new Date(dateTime);
    return date.toLocaleString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const requestStatusLabels = {
    ожидает: "Ожидает",
    "в работе": "В работе",
    завершено: "Завершено",
  };

  const applicationStatusLabels = {
    "в обработке": "Ожидает",
    одобрено: "Одобрено",
    отклонено: "Отклонено",
  };

  if (!user) return <div className="text-center py-10">Загрузка...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white bg-opacity-90 backdrop-blur-lg rounded-lg shadow-xl p-6 mb-8 border border-gray-200">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Личный кабинет
          </h1>

          <div className="flex space-x-4 mb-6">
            <button
              onClick={() => setActiveTab("profile")}
              className={`px-4 py-2 rounded-md font-semibold ${
                activeTab === "profile"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300"
              }`}
            >
              Профиль
            </button>
            <button
              onClick={() => setActiveTab("requests")}
              className={`px-4 py-2 rounded-md font-semibold ${
                activeTab === "requests"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300"
              }`}
            >
              Мои услуги
            </button>
            <button
              onClick={() => setActiveTab("applications")}
              className={`px-4 py-2 rounded-md font-semibold ${
                activeTab === "applications"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300"
              }`}
            >
              Мои заявки на встречи
            </button>
          </div>

          {activeTab === "profile" && (
            <div className="bg-white bg-opacity-90 backdrop-blur-lg rounded-lg shadow-xl p-6 border border-gray-200">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                Редактировать профиль
              </h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg bg-gray-50 shadow-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 hover:border-gray-500 transition duration-200 outline-none"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="lastName"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Фамилия
                    </label>
                    <input
                      id="lastName"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg bg-gray-50 shadow-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 hover:border-gray-500 transition duration-200 outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Имя
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg bg-gray-50 shadow-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 hover:border-gray-500 transition duration-200 outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="middleName"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Отчество
                    </label>
                    <input
                      id="middleName"
                      type="text"
                      value={middleName}
                      onChange={(e) => setMiddleName(e.target.value)}
                      className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg bg-gray-50 shadow-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 hover:border-gray-500 transition duration-200 outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Телефон
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+7XXXXXXXXXX"
                      className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg bg-gray-50 shadow-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 hover:border-gray-500 transition duration-200 outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="birthdate"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Дата рождения
                    </label>
                    <input
                      id="birthdate"
                      type="date"
                      value={birthdate}
                      onChange={(e) => setBirthdate(e.target.value)}
                      className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg bg-gray-50 shadow-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 hover:border-gray-500 transition duration-200 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Новый пароль (оставьте пустым, чтобы не менять)
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Введите новый пароль"
                    className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg bg-gray-50 shadow-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 hover:border-gray-500 transition duration-200 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white font-semibold py-2 rounded-lg hover:bg-indigo-700 transition duration-300 shadow-md"
                >
                  Сохранить
                </button>
                {message && (
                  <p className="text-green-600 text-sm mt-2">{message}</p>
                )}
                {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
              </form>
            </div>
          )}

          {activeTab === "requests" && (
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Мои услуги
              </h2>
              {loadingRequests ? (
                <div className="text-center py-10">Загрузка...</div>
              ) : requests.length === 0 ? (
                <p className="text-gray-600">Вы ещё не заказывали услуги.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-white border border-gray-200 rounded shadow-sm">
                    <thead className="bg-gray-100 text-gray-700">
                      <tr>
                        <th className="py-2 px-4 border text-center">Услуга</th>
                        <th className="py-2 px-4 border text-center">
                          Дата и время записи
                        </th>
                        <th className="py-2 px-4 border text-center">Статус</th>
                        <th className="py-2 px-4 border text-center">
                          Дата подачи
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((request) => (
                        <tr key={request.id} className="text-center">
                          <td className="py-2 px-4 border">
                            {request.service_title}
                          </td>
                          <td className="py-2 px-4 border">
                            {formatDateTime(request.appointment_date)}
                          </td>
                          <td
                            className={`py-2 px-4 border font-medium ${
                              request.status === "завершено"
                                ? "text-green-600"
                                : request.status === "в работе"
                                ? "text-blue-600"
                                : "text-yellow-600"
                            }`}
                          >
                            {requestStatusLabels[request.status] ||
                              request.status}
                          </td>
                          <td className="py-2 px-4 border">
                            {formatDateTime(request.request_date)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === "applications" && (
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Мои заявки
              </h2>
              {loadingApplications ? (
                <div className="text-center py-10">Загрузка...</div>
              ) : applications.length === 0 ? (
                <p className="text-gray-600">Вы ещё не подавали заявок.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-white border border-gray-200 rounded shadow-sm">
                    <thead className="bg-gray-100 text-gray-700">
                      <tr>
                        <th className="py-2 px-4 border text-center">
                          Животное
                        </th>
                        <th className="py-2 px-4 border text-center">
                          Дата подачи заявки
                        </th>
                        <th className="py-2 px-4 border text-center">Статус</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map((app) => (
                        <tr key={app.id} className="text-center">
                          <td className="py-2 px-4 border">{app.pet_name}</td>
                          <td className="py-2 px-4 border">
                            {formatDateTime(app.created_at)}
                          </td>
                          <td
                            className={`py-2 px-4 border font-medium ${
                              app.status === "одобрено"
                                ? "text-green-600"
                                : app.status === "отклонено"
                                ? "text-red-600"
                                : "text-yellow-600"
                            }`}
                          >
                            {applicationStatusLabels[app.status] || app.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
