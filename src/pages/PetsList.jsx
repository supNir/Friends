import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../pages/AuthContext";
import PetCard from "../components/PetCard";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  API_BASE_URL,
  API_ENDPOINTS,
  PET_STATUS,
  PET_STATUS_LABELS,
  PET_STATUS_COLORS,
} from "../constants/config";


const PetsList = ({ type }) => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    type: "",
    status: "",
    gender: "",
    age: ""
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [petToDelete, setPetToDelete] = useState(null);

  const loadPets = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (type === "cats") params.append("type", "cat");
      if (type === "dogs") params.append("type", "dog");
      if (type === "adopted") params.append("status", "adopted");
      if (filters.type) params.append("type", filters.type);
      if (filters.status) params.append("status", filters.status);
      if (filters.gender) params.append("gender", filters.gender);
      if (filters.age) params.append("age", filters.age);

      const response = await fetch(
        `${API_BASE_URL}${API_ENDPOINTS.GET_PETS}?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Ошибка при загрузке данных");
      }

      if (!Array.isArray(result.data)) {
        console.error("Неожиданный формат данных:", result);
        throw new Error("Неверный формат данных от сервера");
      }

      setPets(result.data);

      if (result.debug) {
        console.log("Debug info:", result.debug);
      }
    } catch (error) {
      console.error("Ошибка при загрузке питомцев:", error);
      toast.error(
        error.message ||
          "Не удалось загрузить данные. Пожалуйста, попробуйте позже.",
        {
          position: "top-center",
          autoClose: 3000,
        }
      );
      setError(
        error.message ||
          "Не удалось загрузить данные. Пожалуйста, попробуйте позже."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPets();
  }, [type, filters]);

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const filteredPets = pets.filter((pet) => {
    // Поиск только по имени и породе
    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim();
      const nameMatch = (pet.name || '').toLowerCase().includes(query);
      const breedMatch = (pet.breed || '').toLowerCase().includes(query);
      
      if (!nameMatch && !breedMatch) {
        return false;
      }
    }

    // Фильтры
    return (
      (!filters.type || pet.type === filters.type) &&
      (!filters.status || pet.status === filters.status) &&
      (!filters.gender || pet.gender === filters.gender) &&
      (!filters.age || pet.age <= parseInt(filters.age))
    );
  });

  const handleDeletePet = async (petId) => {
    setPetToDelete(petId);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/delete_pet.php?id=${petToDelete}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Ошибка при удалении питомца");
      }

      setPets(pets.filter((pet) => pet.id !== petToDelete));
      toast.success("Питомец успешно удалён", {
        position: "top-center",
        autoClose: 2000,
      });
    } catch (error) {
      console.error("Ошибка при удалении питомца:", error);
      toast.error("Не удалось удалить питомца: " + error.message, {
        position: "top-center",
        autoClose: 3000,
      });
    } finally {
      setShowDeleteConfirm(false);
      setPetToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setPetToDelete(null);
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-64px)] flex items-center justify-center bg-gradient-to-br from-indigo-100 via-white to-purple-100">
        <div className="text-2xl text-gray-600 animate-pulse">Загрузка...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-gradient-to-br from-indigo-100 via-white to-purple-100">
        <div className="text-red-600 mb-4 text-xl">{error}</div>
        <button
          onClick={() => window.location.reload()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-lg transition duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100">
      <div className="pt-8 flex flex-col items-center px-4">
        <div className="w-full max-w-7xl">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
            {type === "cats"
              ? "Кошки"
              : type === "dogs"
              ? "Собаки"
              : type === "adopted"
              ? "Нашедшие хозяев"
              : "Все питомцы"}
          </h2>

          <div className="mb-8 bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-100">
            <h2 className="text-xl font-semibold mb-6 text-gray-700 flex items-center">
              <svg className="w-5 h-5 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Фильтры
            </h2>
            <div className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Поиск по имени, породе..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full p-3 pl-4 pr-10 text-gray-600 bg-white border border-gray-200 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200"
                />
                <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="relative flex-1 min-w-[200px]">
                <select
                  name="type"
                  value={filters.type}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                  className="w-full p-3 pl-4 pr-10 text-gray-600 bg-white border border-gray-200 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200 cursor-pointer hover:border-indigo-300"
                >
                  <option value="">Все типы</option>
                  <option value="cat">Кошка</option>
                  <option value="dog">Собака</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              <div className="relative flex-1 min-w-[200px]">
                <select
                  name="status"
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full p-3 pl-4 pr-10 text-gray-600 bg-white border border-gray-200 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200 cursor-pointer hover:border-indigo-300"
                >
                  <option value="">Все статусы</option>
                  <option value={PET_STATUS.AVAILABLE}>Доступен</option>
                  <option value={PET_STATUS.RESERVED}>Зарезервирован</option>
                  <option value={PET_STATUS.ADOPTED}>Пристроен</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              <div className="relative flex-1 min-w-[200px]">
                <select
                  name="gender"
                  value={filters.gender}
                  onChange={(e) => handleFilterChange('gender', e.target.value)}
                  className="w-full p-3 pl-4 pr-10 text-gray-600 bg-white border border-gray-200 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200 cursor-pointer hover:border-indigo-300"
                >
                  <option value="">Все полы</option>
                  <option value="male">Самец</option>
                  <option value="female">Самка</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              <div className="relative flex-1 min-w-[200px]">
                <select
                  name="age"
                  value={filters.age}
                  onChange={(e) => handleFilterChange('age', e.target.value)}
                  className="w-full p-3 pl-4 pr-10 text-gray-600 bg-white border border-gray-200 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200 cursor-pointer hover:border-indigo-300"
                >
                  <option value="">Любой возраст</option>
                  <option value="1">До 1 года</option>
                  <option value="3">До 3 лет</option>
                  <option value="5">До 5 лет</option>
                  <option value="10">До 10 лет</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {filteredPets.length === 0 ? (
            user?.role === "admin" || user?.role === "staff" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                <Link to="/add_pet">
                  <div className="w-full h-96 flex items-center justify-center border-4 border-dashed border-gray-400 rounded-xl cursor-pointer hover:border-indigo-600 transition duration-300 hover:shadow-lg hover:-translate-y-1">
                    <span className="text-5xl text-gray-600">+</span>
                  </div>
                </Link>
              </div>
            ) : (
              <div className="text-center text-gray-600 text-xl mb-12">
                Питомцы не найдены
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {(user?.role === "admin" || user?.role === "staff") && (
                <Link to="/add_pet">
                  <div className="w-full h-[31rem] flex items-center justify-center border-4 border-dashed border-gray-400 rounded-xl cursor-pointer hover:border-indigo-600 transition duration-300 hover:shadow-lg hover:-translate-y-1">
                    <span className="text-7xl text-gray-600">+</span>
                  </div>
                </Link>
              )}
              {filteredPets.map((pet) => (
                <PetCard key={pet.id} pet={pet} onDelete={handleDeletePet} />
              ))}
            </div>
          )}
        </div>
        <ToastContainer />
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
                  Вы уверены, что хотите удалить этого питомца? Это действие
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
      </div>
    </div>
  );
};

export default PetsList;
