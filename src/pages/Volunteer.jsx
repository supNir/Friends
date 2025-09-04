import React, { useState, useContext, useEffect } from "react";
import { AuthContext } from "../pages/AuthContext";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../constants/config";

const Volunteer = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    age: "",
    helpTypes: [],
    comment: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [hasPendingRequest, setHasPendingRequest] = useState(false);
  const [loading, setLoading] = useState(true);

  const helpOptions = [
    "Передержка",
    "Покупка корма",
    "Транспортировка",
    "Уход за животными",
    "Помощь в соцсетях",
    "Организация мероприятий",
  ];

  // Проверка наличия активных заявок
  useEffect(() => {
    if (!user || user.volunteer) {
      setLoading(false);
      return;
    }

    const checkVolunteerStatus = async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/check_volunteer_status.php`,
          {
            method: "GET",
            credentials: "include",
          }
        );
        const data = await res.json();
        if (data.success) {
          setHasPendingRequest(data.hasPendingRequest);
        } else {
          console.error("Ошибка при проверке статуса заявки:", data.error);
        }
      } catch (error) {
        console.error("Ошибка при запросе:", error);
      } finally {
        setLoading(false);
      }
    };

    checkVolunteerStatus();
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setFormData((prev) => ({
        ...prev,
        helpTypes: checked
          ? [...prev.helpTypes, value]
          : prev.helpTypes.filter((h) => h !== value),
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/submit_volunteer.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSubmitted(true);
        setHasPendingRequest(true); // После отправки заявки обновляем состояние
        setFormData({
          age: "",
          helpTypes: [],
          comment: "",
        });
      } else {
        alert("Ошибка при отправке заявки.");
      }
    } catch (error) {
      console.error("Ошибка:", error);
      alert("Не удалось подключиться к серверу.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-900">
          Стать волонтёром
        </h1>
        <p className="text-base text-center text-gray-600 mb-10 max-w-2xl mx-auto">
          Волонтёры помогают приюту выживать. Выберите подходящий способ помощи
          — и мы поддержим вас на каждом шаге.
        </p>

        <div className="grid gap-6 md:grid-cols-2 mb-10">
          {helpOptions.map((option, index) => (
            <div
              key={index}
              className="bg-white bg-opacity-90 backdrop-blur-lg rounded-xl p-8 shadow-xl border border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
            >
              <h3 className="text-xl font-semibold mb-2 text-gray-900">
                {option}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {
                  {
                    Передержка:
                      "Временно приютите животное у себя, если в приюте не хватает места.",
                    "Покупка корма": "Закупите корм и передайте его в приют.",
                    Транспортировка:
                      "Помогите с перевозкой животных в ветклиники или новые дома.",
                    "Уход за животными":
                      "Помогайте с кормлением, уборкой, выгулом животных.",
                    "Помощь в соцсетях":
                      "Фотографируйте, публикуйте посты, ведите группы.",
                    "Организация мероприятий":
                      "Помогите провести выставку, акцию или сбор средств.",
                  }[option]
                }
              </p>
            </div>
          ))}
        </div>

        <div className="text-center mt-8">
          {loading ? (
            <p className="text-gray-600">Загрузка...</p>
          ) : user ? (
            user.volunteer ? (
              <p className="text-green-600 text-lg font-semibold">
                Вы уже являетесь волонтёром
              </p>
            ) : hasPendingRequest ? (
              <p className="text-orange-600 text-lg font-semibold">
                У вас уже есть активная заявка
              </p>
            ) : (
              <button
                onClick={() => setShowForm(true)}
                className="bg-indigo-600 text-white px-8 py-4 text-base rounded-xl hover:bg-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                Подать заявку
              </button>
            )
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="bg-gray-600 text-white px-8 py-4 text-base rounded-xl hover:bg-gray-700 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              Войдите, чтобы подать заявку
            </button>
          )}
        </div>

        {/* Модальное окно */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white bg-opacity-95 backdrop-blur-lg rounded-xl p-8 max-w-xl w-full relative shadow-2xl border border-gray-200">
              <button
                onClick={() => {
                  setShowForm(false);
                  setSubmitted(false);
                }}
                className="absolute top-3 right-4 text-gray-500 hover:text-gray-800 text-xl transition-colors duration-200"
              >
                ×
              </button>

              <h2 className="text-2xl font-bold mb-6 text-center text-gray-900">
                Форма волонтёра
              </h2>

              {submitted ? (
                <div className="bg-green-100 text-green-800 px-4 py-3 rounded-lg text-base text-center">
                  Заявка отправлена! Мы скоро свяжемся с вами.
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5 text-base">
                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Как вы хотите помогать?
                    </label>
                    {helpOptions.map((option) => (
                      <label key={option} className="block mb-2">
                        <input
                          type="checkbox"
                          name="helpTypes"
                          value={option}
                          checked={formData.helpTypes.includes(option)}
                          onChange={handleChange}
                          className="mr-2 h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-gray-700">{option}</span>
                      </label>
                    ))}
                  </div>
                  <textarea
                    name="comment"
                    value={formData.comment}
                    onChange={handleChange}
                    placeholder="Комментарий (необязательно)"
                    className="w-full border-2 border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 transition duration-200"
                    rows={4}
                  />
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 text-white px-6 py-3 text-base rounded-xl hover:bg-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                  >
                    Отправить
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Volunteer;
