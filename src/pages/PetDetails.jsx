import { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { AuthContext } from "../pages/AuthContext";
import {
  API_BASE_URL,
  API_ENDPOINTS,
  PET_STATUS,
  PET_STATUS_LABELS,
  PET_STATUS_COLORS,
} from "../constants/config";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PetDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);

  const [pet, setPet] = useState(null);
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [reason, setReason] = useState("");
  const [conditions, setConditions] = useState("");

  useEffect(() => {
    const fetchPet = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}${API_ENDPOINTS.GET_PET_BY_ID}?id=${id}`
        );
        const result = await response.json();

        if (!result.success) {
          throw new Error(result.error || "Ошибка при загрузке данных");
        }

        setPet(result.data);
        setMainImageIndex(0);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPet();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        `${API_BASE_URL}/submit_application.php`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: user.id,
            pet_id: pet.id,
            reason,
            conditions,
          }),
        }
      );

      const result = await response.json();
      if (result.success) {
        toast.success("Заявка успешно отправлена!", {
          position: "top-center",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        setShowForm(false);
        setReason("");
        setConditions("");
      } else {
        toast.error(result.error || "Ошибка при отправке", {
          position: "top-center",
          autoClose: 3000,
        });
      }
    } catch (err) {
      toast.error("Ошибка сервера", {
        position: "top-center",
        autoClose: 3000,
      });
      console.error(err);
    }
  };

  const images = pet?.images || [];

  const handlePrevImage = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    const nextIndex =
      mainImageIndex === 0 ? images.length - 1 : mainImageIndex - 1;

    setTimeout(() => {
      setMainImageIndex(nextIndex);
      setIsAnimating(false);
    }, 500);
  };

  const handleNextImage = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    const nextIndex =
      mainImageIndex === images.length - 1 ? 0 : mainImageIndex + 1;

    setTimeout(() => {
      setMainImageIndex(nextIndex);
      setIsAnimating(false);
    }, 500);
  };

  if (loading) return <div className="text-center py-10">Загрузка...</div>;
  if (error)
    return <div className="text-center py-10 text-red-600">{error}</div>;
  if (!pet) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
        <div className="flex flex-col md:flex-row gap-6 mb-6">
          <div className="relative w-full md:w-1/2">
            <div className="relative w-full h-[45rem] overflow-hidden rounded-xl shadow-lg border border-gray-100">
              <div className="relative w-full h-full">
                {images.map((img, idx) => (
                  <img
                    key={idx}
                    src={`${API_BASE_URL}/${img.replace(/\\/g, "/")}`}
                    alt={pet.name}
                    className={`absolute top-0 left-0 w-full h-full object-cover transition-transform duration-200 ease-in ${
                      idx === mainImageIndex
                        ? "translate-x-0"
                        : idx < mainImageIndex
                        ? "translate-x-[-100%]"
                        : "translate-x-[100%]"
                    }`}
                  />
                ))}
              </div>
              {images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    disabled={isAnimating}
                    className={`absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/70 hover:bg-white text-gray-700 w-12 h-12 flex items-center justify-center rounded-full shadow-md border border-gray-100 transition-all duration-200 backdrop-blur-md group ${
                      isAnimating
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:scale-110 hover:shadow-lg hover:border-indigo-200"
                    }`}
                  >
                    <span className="text-2xl font-light group-hover:text-indigo-500 transition-colors duration-300  -translate-y-[1px]">
                      ‹
                    </span>
                  </button>
                  <button
                    onClick={handleNextImage}
                    disabled={isAnimating}
                    className={`absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/70 hover:bg-white text-gray-700 w-12 h-12 flex items-center justify-center rounded-full shadow-md border border-gray-100 transition-all duration-300 backdrop-blur-md group ${
                      isAnimating
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:scale-110 hover:shadow-lg hover:border-indigo-200"
                    }`}
                  >
                    <span className="text-2xl font-light group-hover:text-indigo-600 transition-colors duration-300 -translate-y-[1px]">
                      ›
                    </span>
                  </button>
                </>
              )}
            </div>
            <div className="mt-4 max-w-full">
              <div
                className="overflow-hidden hover:overflow-x-auto whitespace-nowrap scrollbar-hide"
                style={{ maxWidth: "100%" }}
              >
                <div className="inline-flex gap-2">
                  {images.map((img, idx) => (
                    <img
                      key={idx}
                      onClick={() => {
                        if (isAnimating) return;
                        setIsAnimating(true);
                        setTimeout(() => {
                          setMainImageIndex(idx);
                          setIsAnimating(false);
                        }, 500);
                      }}
                      src={`${API_BASE_URL}/${img.replace(/\\/g, "/")}`}
                      alt={`Фото ${idx + 1}`}
                      className={`w-16 h-16 object-cover rounded-lg cursor-pointer border-2 transition-all duration-300 hover:scale-105 ${
                        mainImageIndex === idx
                          ? "border-indigo-400 shadow-md"
                          : "border-transparent hover:border-indigo-200"
                      } ${isAnimating ? "pointer-events-none" : ""}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 bg-white bg-opacity-90 backdrop-blur-lg rounded-xl p-8 shadow-lg border border-gray-100">
            <div className="flex justify-between items-start">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                {pet.name}
              </h2>
            </div>
            <p className="text-lg text-gray-700 mb-4 italic font-medium">
              {pet.breed}
            </p>

            <div className="flex items-center text-sm text-gray-600 space-x-3 mb-6">
              <span className="bg-gray-100 px-3 py-1 rounded-full font-medium">
                {pet.age} лет
              </span>
              <span>•</span>
              <span className="bg-gray-100 px-3 py-1 rounded-full font-medium">
                {pet.gender === "male" ? "Самец" : "Самка"}
              </span>
              <span>•</span>
              <span
                className={`px-3 py-1 rounded-full font-medium ${
                  pet.status === "available"
                    ? "bg-green-100 text-green-800"
                    : pet.status === "reserved"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {pet.status === "available"
                  ? "Доступен"
                  : pet.status === "reserved"
                  ? "Зарезервирован"
                  : "Пристроен"}
              </span>
            </div>

            <p className="mb-6 text-gray-700 leading-relaxed font-medium">
              {pet.description}
            </p>

            <div className="bg-gray-50 rounded-lg p-6 mb-6 shadow-sm">
              <ul className="text-gray-700 space-y-3">
                <li className="flex items-center">
                  <span className="font-semibold mr-2">Привит:</span>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      pet.vaccinated
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {pet.vaccinated ? "Да" : "Нет"}
                  </span>
                </li>
                <li className="flex items-center">
                  <span className="font-semibold mr-2">Стерилизован:</span>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      pet.sterilized
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {pet.sterilized ? "Да" : "Нет"}
                  </span>
                </li>
                <li className="flex items-center">
                  <span className="font-semibold mr-2">Здоров:</span>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      pet.healthy
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {pet.healthy ? "Да" : "Нет"}
                  </span>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-4">
              {user ? (
                <>
                  <button
                    onClick={() => setShowForm(true)}
                    className="px-6 py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                  >
                    Подать заявку
                  </button>

                  {(user?.role === "admin" || user?.role === "staff") && (
                    <Link
                      to={`/edit_pet/${pet.id}`}
                      className="px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg border border-indigo-100 transition-all duration-300 shadow-[0_0_10px_rgba(79,70,229,0.1)] hover:shadow-[0_0_20px_rgba(79,70,229,0.15)] hover:scale-[1.02]"
                    >
                      ✏️ Редактировать
                    </Link>
                  )}
                </>
              ) : (
                <Link
                  to="/login"
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                >
                  Войдите, чтобы подать заявку
                </Link>
              )}

              <Link
                to="/pets"
                className="px-6 py-3 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                Назад ко всем
              </Link>
            </div>
          </div>
        </div>

        {showForm && (
          <>
            <div
              className="fixed inset-0 bg-black bg-opacity-40 z-40"
              onClick={() => setShowForm(false)}
            />
            <div className="fixed inset-0 flex items-center justify-center z-50">
              <div className="bg-white bg-opacity-95 backdrop-blur-lg p-8 rounded-xl shadow-xl max-w-md w-full relative border border-gray-100">
                <button
                  className="absolute top-3 right-4 text-gray-400 hover:text-red-400 text-xl"
                  onClick={() => setShowForm(false)}
                >
                  ×
                </button>
                <h3 className="text-2xl font-semibold mb-6 text-center text-gray-700">
                  Форма заявки
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">
                      Почему вы хотите взять это животное?
                    </label>
                    <textarea
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      required
                      rows={4}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">
                      Какие у вас условия для содержания?
                    </label>
                    <textarea
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200"
                      value={conditions}
                      onChange={(e) => setConditions(e.target.value)}
                      required
                      rows={4}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full px-6 py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                  >
                    Отправить заявку
                  </button>
                </form>
              </div>
            </div>
          </>
        )}
      </div>
      <ToastContainer />
    </div>
  );
};

export default PetDetails;
