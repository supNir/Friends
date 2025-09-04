import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../constants/config";

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [requests, setRequests] = useState([]);
  const [volunteerApps, setVolunteerApps] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedVolunteerApp, setSelectedVolunteerApp] = useState(null);
  const [isLoadingVolunteerApps, setIsLoadingVolunteerApps] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [editedUser, setEditedUser] = useState(null);

  // Добавляем состояния для поиска и фильтров
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    users: {
      role: "",
      volunteer: "",
    },
    applications: {
      status: "",
    },
    requests: {
      status: "",
    },
    volunteer: {
      status: "",
    },
  });
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });

  // Функция для сортировки данных
  const sortData = (data, key) => {
    if (!key) return data;
    
    return [...data].sort((a, b) => {
      if (a[key] < b[key]) return sortConfig.direction === "asc" ? -1 : 1;
      if (a[key] > b[key]) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  };

  // Функция для фильтрации данных
  const filterData = (data, type) => {
    return data.filter((item) => {
      // Поиск по всем полям
      const searchFields = Object.values(item).join(" ").toLowerCase();
      if (searchQuery && !searchFields.includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Фильтры в зависимости от типа данных
      switch (type) {
        case "users":
          return (
            (!filters.users.role || item.role === filters.users.role) &&
            (filters.users.volunteer === "" || 
              (filters.users.volunteer === "1" ? item.volunteer : !item.volunteer))
          );
        case "applications":
          return !filters.applications.status || item.status === filters.applications.status;
        case "requests":
          return !filters.requests.status || item.status === filters.requests.status;
        case "volunteer":
          return !filters.volunteer.status || item.status === filters.volunteer.status;
        default:
          return true;
      }
    });
  };

  // Обработчик изменения сортировки
  const handleSort = (key) => {
    setSortConfig((prevConfig) => ({
      key,
      direction:
        prevConfig.key === key && prevConfig.direction === "asc" ? "desc" : "asc",
    }));
  };

  // Получаем отфильтрованные и отсортированные данные
  const getFilteredData = (type) => {
    let data;
    switch (type) {
      case "users":
        data = users;
        break;
      case "applications":
        data = applications;
        break;
      case "requests":
        data = requests;
        break;
      case "volunteer":
        data = volunteerApps;
        break;
      default:
        data = [];
    }
    
    const filtered = filterData(data, type);
    return sortData(filtered, sortConfig.key);
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/get_users.php`,
          { withCredentials: true }
        );
        setUsers(response.data.users || []);
      } catch (error) {
        console.error("Ошибка при загрузке пользователей:", error);
      }
    };

    const fetchApplications = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/get_all_applications.php`,
          { withCredentials: true }
        );
        setApplications(response.data.applications || []);
      } catch (error) {
        console.error("Ошибка при загрузке заявок на животных:", error);
      }
    };

    const fetchRequests = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/get_services_requests.php`,
          { withCredentials: true }
        );
        setRequests(response.data.requests || []);
      } catch (error) {
        console.error("Ошибка при загрузке заявок на услуги:", error);
      }
    };

    const fetchVolunteerApps = async () => {
      setIsLoadingVolunteerApps(true);
      try {
        const response = await axios.get(
          `${API_BASE_URL}/get_volunteer.php`,
          { withCredentials: true }
        );
        setVolunteerApps(response.data.volunteerRequests || []);
      } catch (error) {
        console.error("Ошибка при загрузке заявок на волонтёрство:", error);
      } finally {
        setIsLoadingVolunteerApps(false);
      }
    };

    fetchUsers();
    fetchApplications();
    fetchRequests();
    fetchVolunteerApps();
  }, []);

  const handleVolunteerAppStatusChange = async (id, status) => {
    const previousApps = [...volunteerApps];
    const updatedApps = volunteerApps.map((app) =>
      app.id === id ? { ...app, status } : app
    );
    setVolunteerApps(updatedApps);

    try {
      await axios.put(
        `${API_BASE_URL}/update_volunteer_request_status.php`,
        { id, status },
        { withCredentials: true }
      );
      const volunteerStatus = status === "принято" ? 1 : 0;
      await axios.put(
        `${API_BASE_URL}/update_user_volunteer_status.php`,
        {
          userId: volunteerApps.find((app) => app.id === id).user_id,
          volunteerStatus,
        },
        { withCredentials: true }
      );
      const response = await axios.get(
        `${API_BASE_URL}/get_volunteer.php`,
        { withCredentials: true }
      );
      setVolunteerApps(response.data.volunteerRequests || []);
      const usersResponse = await axios.get(
        `${API_BASE_URL}/get_users.php`,
        { withCredentials: true }
      );
      setUsers(usersResponse.data.users || []);
    } catch (error) {
      setVolunteerApps(previousApps);
      console.error(
        "Ошибка при обновлении статуса заявки на волонтёрство:",
        error
      );
      alert(
        "Не удалось обновить статус: " +
          (error.response?.data?.error || "Неизвестная ошибка")
      );
    }
  };

  const handleStatusChange = async (appId, status) => {
    const previousApps = [...applications];
    const updatedApps = applications.map((app) =>
      app.id === appId ? { ...app, status } : app
    );
    setApplications(updatedApps);

    try {
      await axios.put(
        `${API_BASE_URL}/update_application_status.php`,
        { id: appId, status },
        { withCredentials: true }
      );
      const response = await axios.get(
        `${API_BASE_URL}/get_all_applications.php`,
        { withCredentials: true }
      );
      setApplications(response.data.applications || []);
    } catch (error) {
      setApplications(previousApps);
      console.error("Ошибка при обновлении статуса заявки на животное:", error);
      alert(
        "Не удалось обновить статус: " +
          (error.response?.data?.error || "Неизвестная ошибка")
      );
    }
  };

  const handleRequestStatusChange = async (requestId, status) => {
    const previousRequests = [...requests];
    const updatedRequests = requests.map((req) =>
      req.id === requestId ? { ...req, status } : req
    );
    setRequests(updatedRequests);

    try {
      await axios.put(
        `${API_BASE_URL}/update_request_status.php`,
        { id: requestId, status },
        { withCredentials: true }
      );
      const response = await axios.get(
        `${API_BASE_URL}/get_services_requests.php`,
        { withCredentials: true }
      );
      setRequests(response.data.requests || []);
    } catch (error) {
      setRequests(previousRequests);
      console.error("Ошибка при обновлении статуса заявки на услугу:", error);
      alert(
        "Не удалось обновить статус: " +
          (error.response?.data?.error || "Неизвестная ошибка")
      );
    }
  };

  const handleViewApplication = (app) => {
    setSelectedApplication(app);
  };

  const handleViewRequest = (request) => {
    setSelectedRequest(request);
  };

  const handleViewVolunteerApp = (app) => {
    setSelectedVolunteerApp(app);
  };

  const handleCloseView = () => {
    setSelectedApplication(null);
    setSelectedRequest(null);
    setSelectedVolunteerApp(null);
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

  const statusLabels = {
    "в обработке": "Ожидает",
    одобрено: "Одобрено",
    отклонено: "Отклонено",
  };

  const requestStatusLabels = {
    ожидает: "Ожидает",
    "в работе": "В работе",
    завершено: "Завершено",
  };

  const volunteerStatusLabels = {
    ожидает: "Ожидает",
    принято: "Принято",
    отклонено: "Отклонено",
  };

  const getFullName = (user) => {
    const parts = [user.last_name, user.name, user.middle_name].filter(
      (part) => part
    );
    return parts.length > 0 ? parts.join(" ") : "Не указано";
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setEditedUser({ ...user });
    setIsEditingUser(true);
  };

  const handleUpdateUser = async () => {
    try {
      await axios.put(
        `${API_BASE_URL}/update_user.php`,
        editedUser,
        { withCredentials: true }
      );
      const response = await axios.get(`${API_BASE_URL}/get_users.php`, {
        withCredentials: true,
      });
      setUsers(response.data.users || []);
      setIsEditingUser(false);
      setSelectedUser(null);
      setEditedUser(null);
    } catch (error) {
      console.error("Ошибка при обновлении данных пользователя:", error);
      alert(
        "Не удалось обновить данные: " +
          (error.response?.data?.error || "Неизвестная ошибка")
      );
    }
  };

  const handleCloseEditUser = () => {
    setIsEditingUser(false);
    setSelectedUser(null);
    setEditedUser(null);
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col items-center bg-gradient-to-br from-indigo-100 via-white to-purple-100 px-4 pt-8">
      <style>
        {`
          .truncate-ellipsis {
            max-width: 0;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          @media (max-width: 1536px) {
            .table-fixed th, .table-fixed td {
              font-size: 0.875rem;
            }
          }
        `}
      </style>

      <div className="w-full max-w-8xl flex flex-col h-full">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Админ-панель
        </h1>

        {/* Добавляем поиск */}
        <div className="mb-6 w-full max-w-2xl mx-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="Поиск..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <svg
              className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6 justify-center">
          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 rounded-lg font-semibold transition duration-300 shadow-md ${
              activeTab === "users"
                ? "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105"
                : "bg-gray-300 text-gray-700 hover:bg-gray-400 hover:scale-105"
            }`}
          >
            Список пользователей
          </button>
          <button
            onClick={() => setActiveTab("applications")}
            className={`px-4 py-2 rounded-lg font-semibold transition duration-300 shadow-md ${
              activeTab === "applications"
                ? "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105"
                : "bg-gray-300 text-gray-700 hover:bg-gray-400 hover:scale-105"
            }`}
          >
            Заявки на животных
          </button>
          <button
            onClick={() => setActiveTab("requests")}
            className={`px-4 py-2 rounded-lg font-semibold transition duration-300 shadow-md ${
              activeTab === "requests"
                ? "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105"
                : "bg-gray-300 text-gray-700 hover:bg-gray-400 hover:scale-105"
            }`}
          >
            Заявки на услуги
          </button>
          <button
            onClick={() => setActiveTab("volunteer")}
            className={`px-4 py-2 rounded-lg font-semibold transition duration-300 shadow-md ${
              activeTab === "volunteer"
                ? "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105"
                : "bg-gray-300 text-gray-700 hover:bg-gray-400 hover:scale-105"
            }`}
          >
            Заявки волонтёров
          </button>
        </div>

        <div className="flex-1 overflow-hidden">
          {activeTab === "users" && (
            <div className="bg-white bg-opacity-90 backdrop-blur-lg border border-gray-500 rounded-2xl p-4 sm:p-6 shadow-lg">
              <div className="mb-4 flex flex-wrap gap-4">
                <select
                  value={filters.users.role}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      users: { ...prev.users, role: e.target.value },
                    }))
                  }
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Все роли</option>
                  <option value="user">Пользователь</option>
                  <option value="admin">Админ</option>
                </select>
                <select
                  value={filters.users.volunteer}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      users: { ...prev.users, volunteer: e.target.value },
                    }))
                  }
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Статус волонтёрства</option>
                  <option value="1">Волонтёры</option>
                  <option value="0">Не волонтёры</option>
                </select>
              </div>
              <div className="overflow-x-auto max-h-[calc(100vh-300px)]">
                <table className="w-full bg-white border border-gray-200 table-fixed min-w-[800px]">
                  <thead>
                    <tr>
                      <th 
                        className="px-2 py-1 border text-center w-16 cursor-pointer hover:bg-gray-50"
                        onClick={() => handleSort("id")}
                      >
                        ID {sortConfig.key === "id" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                      </th>
                      <th 
                        className="px-2 py-1 border text-center w-80 cursor-pointer hover:bg-gray-50"
                        onClick={() => handleSort("name")}
                      >
                        ФИО {sortConfig.key === "name" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                      </th>
                      <th className="px-2 py-1 border text-center w-32">
                        Дата рождения
                      </th>
                      <th className="px-2 py-1 border text-center w-40">
                        Номер телефона
                      </th>
                      <th className="px-2 py-1 border text-center w-24">
                        Волонтёр
                      </th>
                      <th className="px-2 py-1 border text-center w-64">
                        Email
                      </th>
                      <th className="px-2 py-1 border text-center w-32">
                        Роль
                      </th>
                      <th className="px-2 py-1 border text-center w-16">
                        ✎
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredData("users").map((user) => (
                      <tr key={user.id}>
                        <td className="px-2 py-1 border text-center">
                          {user.id}
                        </td>
                        <td
                          className="px-2 py-1 border text-center truncate-ellipsis"
                          title={getFullName(user)}
                        >
                          {getFullName(user)}
                        </td>
                        <td className="px-2 py-1 border text-center whitespace-nowrap">
                          {user.birthdate || "Не указана"}
                        </td>
                        <td className="px-2 py-1 border text-center whitespace-nowrap">
                          {user.phone || "Не указан"}
                        </td>
                        <td className="px-2 py-1 border text-center">
                          {user.volunteer ? "Да" : "Нет"}
                        </td>
                        <td
                          className="px-2 py-1 border text-center truncate-ellipsis"
                          title={user.email}
                        >
                          {user.email}
                        </td>
                        <td className="px-2 py-1 border text-center whitespace-nowrap">
                          {user.role === "user" ? "Пользователь" : "Админ"}
                        </td>
                        <td className="px-2 py-1 border text-center">
                          <button
                            onClick={() => handleEditUser(user)}
                            className="text-indigo-600 hover:text-indigo-800 transition-colors duration-300 p-1 rounded-full hover:bg-indigo-50"
                            title="Редактировать"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                              className="w-5 h-5"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                              />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "applications" && (
            <div className="bg-white bg-opacity-90 backdrop-blur-lg rounded-xl p-4 sm:p-6 border border-gray-500 shadow-lg">
              <div className="mb-4">
                <select
                  value={filters.applications.status}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      applications: { ...prev.applications, status: e.target.value },
                    }))
                  }
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Все статусы</option>
                  <option value="в обработке">Ожидает</option>
                  <option value="одобрено">Одобрено</option>
                  <option value="отклонено">Отклонено</option>
                </select>
              </div>
              <div className="overflow-x-auto max-h-[calc(100vh-300px)]">
                <table className="w-full bg-white border border-gray-200 table-fixed min-w-[800px]">
                  <thead>
                    <tr>
                      <th className="px-2 py-1 border text-center w-20">ID</th>
                      <th className="px-2 py-1 border text-center w-80">
                        Пользователь
                      </th>
                      <th className="px-2 py-1 border text-center w-64">
                        Животное
                      </th>
                      <th className="px-2 py-1 border text-center w-50">
                        Причина
                      </th>
                      <th className="px-2 py-1 border text-center w-50">
                        Условия
                      </th>
                      <th className="px-2 py-1 border text-center w-52">
                        Статус
                      </th>
                      <th className="px-2 py-1 border text-center w-40">
                        Информация
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredData("applications").map((app) => (
                      <tr key={app.id}>
                        <td className="px-2 py-1 border text-center">
                          {app.id}
                        </td>
                        <td
                          className="px-2 py-1 border text-center truncate-ellipsis"
                          title={`${app.user_name} (${app.user_email})`}
                        >
                          {app.user_name} ({app.user_email})
                        </td>
                        <td className="px-2 py-1 border text-center truncate-ellipsis">
                          <a
                            href={`/pets/${app.pet_id}`}
                            className="text-indigo-600 underline"
                          >
                            {app.pet_name}
                          </a>
                        </td>
                        <td
                          className="px-2 py-1 border text-left truncate-ellipsis"
                          title={app.reason}
                        >
                          {app.reason}
                        </td>
                        <td
                          className="px-2 py-1 border text-left truncate-ellipsis"
                          title={app.conditions}
                        >
                          {app.conditions}
                        </td>
                        <td className="px-2 py-1 border text-center">
                          <select
                            value={app.status}
                            onChange={(e) =>
                              handleStatusChange(app.id, e.target.value)
                            }
                            className="border-gray-300 rounded-md bg-purple-100 px-2 py-1 w-full text-center"
                          >
                            <option value="в обработке">Ожидает</option>
                            <option value="одобрено">Одобрено</option>
                            <option value="отклонено">Отклонено</option>
                          </select>
                        </td>
                        <td className="px-2 py-1 border text-center">
                          <button
                            onClick={() => handleViewApplication(app)}
                            className="bg-indigo-600 text-white py-1 px-3 rounded-md hover:bg-indigo-700 transition duration-300"
                          >
                            Подробнее
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "requests" && (
            <div className="bg-white bg-opacity-90 backdrop-blur-lg rounded-2xl border border-gray-500 p-4 sm:p-6 shadow-lg">
              <div className="mb-4">
                <select
                  value={filters.requests.status}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      requests: { ...prev.requests, status: e.target.value },
                    }))
                  }
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Все статусы</option>
                  <option value="ожидает">Ожидает</option>
                  <option value="в работе">В работе</option>
                  <option value="завершено">Завершено</option>
                </select>
              </div>
              <div className="overflow-x-auto max-h-[calc(100vh-300px)]">
                <table className="w-full bg-white border border-gray-200 table-fixed min-w-[800px]">
                  <thead>
                    <tr>
                      <th className="px-2 py-1 border text-center w-20">ID</th>
                      <th className="px-2 py-1 border text-center w-80">
                        Пользователь
                      </th>
                      <th className="px-2 py-1 border text-center w-64">
                        Услуга
                      </th>
                      <th className="px-2 py-1 border text-center w-64">
                        Дата и время
                      </th>
                      <th className="px-2 py-1 border text-center w-52">
                        Статус
                      </th>
                      <th className="px-2 py-1 border text-center w-40">
                        Информация
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredData("requests").map((request) => (
                      <tr key={request.id}>
                        <td className="px-2 py-1 border text-center">
                          {request.id}
                        </td>
                        <td
                          className="px-2 py-1 border text-center truncate-ellipsis"
                          title={`${request.user_name} (${request.user_email})`}
                        >
                          {request.user_name} ({request.user_email})
                        </td>
                        <td
                          className="px-2 py-1 border text-center truncate-ellipsis"
                          title={request.service_title}
                        >
                          {request.service_title}
                        </td>
                        <td className="px-2 py-1 border text-center">
                          {formatDateTime(request.appointment_date)}
                        </td>
                        <td className="px-2 py-1 border text-center">
                          <select
                            value={request.status}
                            onChange={(e) =>
                              handleRequestStatusChange(
                                request.id,
                                e.target.value
                              )
                            }
                            className="border-gray-300 rounded-md bg-purple-100 px-2 py-1 w-full text-center"
                          >
                            <option value="ожидает">Ожидает</option>
                            <option value="в работе">В работе</option>
                            <option value="завершено">Завершено</option>
                          </select>
                        </td>
                        <td className="px-2 py-1 border text-center">
                          <button
                            onClick={() => handleViewRequest(request)}
                            className="bg-indigo-600 text-white py-1 px-3 rounded-md hover:bg-indigo-700 transition duration-300"
                          >
                            Подробнее
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "volunteer" && (
            <div className="bg-white bg-opacity-90 backdrop-blur-lg border border-gray-500 rounded-2xl p-4 sm:p-6 shadow-lg">
              <div className="mb-4">
                <select
                  value={filters.volunteer.status}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      volunteer: { ...prev.volunteer, status: e.target.value },
                    }))
                  }
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Все статусы</option>
                  <option value="ожидает">Ожидает</option>
                  <option value="принято">Принято</option>
                  <option value="отклонено">Отклонено</option>
                </select>
              </div>
              {isLoadingVolunteerApps ? (
                <p className="text-center text-gray-600">Загрузка...</p>
              ) : getFilteredData("volunteer").length === 0 ? (
                <p className="text-center text-gray-600">Заявки отсутствуют</p>
              ) : (
                <div className="overflow-x-auto max-h-[calc(100vh-300px)]">
                  <table className="w-full bg-white border border-gray-200 table-fixed min-w-[800px]">
                    <thead>
                      <tr>
                        <th className="px-2 py-1 border text-center w-20">
                          ID
                        </th>
                        <th className="px-2 py-1 border text-center w-80">
                          Пользователь
                        </th>
                        <th className="px-2 py-1 border text-center w-[420px]">
                          Комментарий
                        </th>
                        <th className="px-2 py-1 border text-center w-64">
                          Дата подачи
                        </th>
                        <th className="px-2 py-1 border text-center w-52">
                          Статус
                        </th>
                        <th className="px-2 py-1 border text-center w-40">
                          Информация
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {getFilteredData("volunteer").map((app) => (
                        <tr key={app.id}>
                          <td className="px-2 py-1 border text-center">
                            {app.id}
                          </td>
                          <td
                            className="px-2 py-1 border text-center truncate-ellipsis"
                            title={`${app.name} (${app.email})`}
                          >
                            {app.name} ({app.email})
                          </td>
                          <td
                            className="px-2 py-1 border text-left truncate-ellipsis"
                            title={app.comment}
                          >
                            {app.comment}
                          </td>
                          <td className="px-2 py-1 border text-center">
                            {formatDateTime(app.created_at)}
                          </td>
                          <td className="px-2 py-1 border text-center">
                            <select
                              value={app.status}
                              onChange={(e) =>
                                handleVolunteerAppStatusChange(
                                  app.id,
                                  e.target.value
                                )
                              }
                              className="border-gray-300 rounded-md bg-purple-100 px-2 py-1 w-full text-center"
                            >
                              <option value="ожидает">Ожидает</option>
                              <option value="принято">Принято</option>
                              <option value="отклонено">Отклонено</option>
                            </select>
                          </td>
                          <td className="px-2 py-1 border text-center">
                            <button
                              onClick={() => handleViewVolunteerApp(app)}
                              className="bg-indigo-600 text-white py-1 px-3 rounded-md hover:bg-indigo-700 transition duration-300"
                            >
                              Подробнее
                            </button>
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

      {selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl p-4 sm:p-8 max-w-2xl w-full mx-4 max-h-[85vh] overflow-y-auto">
            <h2 className="text-2xl font-bold border-b border-gray-200 pb-4 mb-6">
              Детали заявки на животное
            </h2>
            <div className="space-y-4">
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Пользователь:
                </strong>{" "}
                {getFullName(selectedApplication)} (
                {selectedApplication.user_email})
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Животное:
                </strong>{" "}
                {selectedApplication.pet_name}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Причина:
                </strong>
                <span className="block mt-2 p-2 bg-white rounded-lg border border-gray-200 whitespace-pre-wrap break-words">
                  {selectedApplication.reason}
                </span>
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Условия:
                </strong>
                <span className="block mt-2 p-2 bg-white rounded-lg border border-gray-200 whitespace-pre-wrap break-words">
                  {selectedApplication.conditions}
                </span>
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Статус:
                </strong>{" "}
                {statusLabels[selectedApplication.status] ||
                  selectedApplication.status}
              </p>
            </div>
            <button
              onClick={handleCloseView}
              className="w-full mt-6 bg-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-indigo-700 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}

      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl p-4 sm:p-8 max-w-2xl w-full mx-4 max-h-[85vh] overflow-y-auto">
            <h2 className="text-2xl font-bold  border-b border-gray-200 pb-4 mb-6">
              Детали заявки на услугу
            </h2>
            <div className="space-y-4">
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Пользователь:
                </strong>{" "}
                {getFullName(selectedRequest)} ({selectedRequest.user_email})
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Услуга:
                </strong>{" "}
                {selectedRequest.service_title}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Дата и время:
                </strong>{" "}
                {formatDateTime(selectedRequest.appointment_date)}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Дата подачи:
                </strong>{" "}
                {formatDateTime(selectedRequest.request_date)}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Статус:
                </strong>{" "}
                {requestStatusLabels[selectedRequest.status] ||
                  selectedRequest.status}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Дата обновления:
                </strong>{" "}
                {formatDateTime(selectedRequest.status_updated_at)}
              </p>
            </div>
            <button
              onClick={handleCloseView}
              className="w-full mt-6 bg-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-indigo-700 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}

      {selectedVolunteerApp && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl p-4 sm:p-8 max-w-2xl w-full mx-4 max-h-[85vh] overflow-y-auto">
            <h2 className="text-2xl font-bold  border-b border-gray-200 pb-4 mb-6">
              Детали заявки на волонтёрство
            </h2>
            <div className="space-y-4">
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Пользователь:
                </strong>{" "}
                {getFullName(selectedVolunteerApp)} (
                {selectedVolunteerApp.email})
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Возраст:
                </strong>{" "}
                {selectedVolunteerApp.age}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Комментарий:
                </strong>
                <span className="block mt-2 p-2 bg-white rounded-lg border border-gray-200 whitespace-pre-wrap break-words">
                  {selectedVolunteerApp.comment}
                </span>
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Дата подачи:
                </strong>{" "}
                {formatDateTime(selectedVolunteerApp.created_at)}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Статус:
                </strong>{" "}
                {volunteerStatusLabels[selectedVolunteerApp.status] ||
                  selectedVolunteerApp.status}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Помощь с приютом:
                </strong>{" "}
                {selectedVolunteerApp.help_shelter ? "Да" : "Нет"}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Помощь с кормом:
                </strong>{" "}
                {selectedVolunteerApp.help_food ? "Да" : "Нет"}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Помощь с транспортом:
                </strong>{" "}
                {selectedVolunteerApp.help_transport ? "Да" : "Нет"}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Помощь с уходом:
                </strong>{" "}
                {selectedVolunteerApp.help_care ? "Да" : "Нет"}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Помощь в соцсетях:
                </strong>{" "}
                {selectedVolunteerApp.help_social ? "Да" : "Нет"}
              </p>
              <p className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <strong className="text-indigo-600 inline-block min-w-[200px]">
                  Помощь с мероприятиями:
                </strong>{" "}
                {selectedVolunteerApp.help_events ? "Да" : "Нет"}
              </p>
            </div>
            <button
              onClick={handleCloseView}
              className="w-full mt-6 bg-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-indigo-700 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}

      {isEditingUser && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-4 sm:p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl sm:text-2xl font-bold mb-4">Редактирование пользователя</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={editedUser.email}
                  onChange={(e) =>
                    setEditedUser({ ...editedUser, email: e.target.value })
                  }
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Имя
                </label>
                <input
                  type="text"
                  value={editedUser.name}
                  onChange={(e) =>
                    setEditedUser({ ...editedUser, name: e.target.value })
                  }
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Фамилия
                </label>
                <input
                  type="text"
                  value={editedUser.last_name}
                  onChange={(e) =>
                    setEditedUser({ ...editedUser, last_name: e.target.value })
                  }
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Отчество
                </label>
                <input
                  type="text"
                  value={editedUser.middle_name}
                  onChange={(e) =>
                    setEditedUser({ ...editedUser, middle_name: e.target.value })
                  }
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Телефон
                </label>
                <input
                  type="tel"
                  value={editedUser.phone}
                  onChange={(e) =>
                    setEditedUser({ ...editedUser, phone: e.target.value })
                  }
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Дата рождения
                </label>
                <input
                  type="date"
                  value={editedUser.birthdate}
                  onChange={(e) =>
                    setEditedUser({ ...editedUser, birthdate: e.target.value })
                  }
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Роль
                </label>
                <select
                  value={editedUser.role}
                  onChange={(e) =>
                    setEditedUser({ ...editedUser, role: e.target.value })
                  }
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="user">Пользователь</option>
                  <option value="admin">Админ</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Волонтёрство
                </label>
                <select
                  value={editedUser.volunteer}
                  onChange={(e) =>
                    setEditedUser({
                      ...editedUser,
                      volunteer: e.target.value === "1" ? 1 : 0,
                    })
                  }
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="0">Нет</option>
                  <option value="1">Да</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex justify-end space-x-3">
              <button
                onClick={handleCloseEditUser}
                className="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors duration-300"
              >
                Отмена
              </button>
              <button
                onClick={handleUpdateUser}
                className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors duration-300"
              >
                Сохранить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
