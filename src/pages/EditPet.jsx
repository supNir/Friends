import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL, API_ENDPOINTS, PET_STATUS } from "../constants/config";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const EditPet = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState({
    id: "",
    name: "",
    breed: "",
    age: "",
    gender: "male",
    status: PET_STATUS.AVAILABLE,
    description: "",
    vaccinated: false,
    sterilized: false,
    healthy: false,
  });
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [deletedImages, setDeletedImages] = useState([]);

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
        setExistingImages(result.data.images || []);
      } catch (err) {
        toast.error("Ошибка при загрузке данных: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPet();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPet((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages((prev) => [...prev, ...files]);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index) => {
    const imageToDelete = existingImages[index];
    setDeletedImages((prev) => [...prev, imageToDelete]);
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!pet.name.trim()) {
      newErrors.name = "Имя обязательно";
    }
    if (!pet.breed.trim()) {
      newErrors.breed = "Порода обязательна";
    }
    if (!pet.age) {
      newErrors.age = "Возраст обязателен";
    } else if (pet.age < 0 || pet.age > 30) {
      newErrors.age = "Возраст должен быть от 0 до 30 лет";
    }
    if (!pet.description.trim()) {
      newErrors.description = "Описание обязательно";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Пожалуйста, исправьте ошибки в форме");
      return;
    }

    try {
      const formData = new FormData();

      // Добавляем основные данные
      formData.append("id", pet.id);
      formData.append("name", pet.name);
      formData.append("breed", pet.breed);
      formData.append("age", pet.age);
      formData.append("gender", pet.gender);
      formData.append("status", pet.status);
      formData.append("description", pet.description);
      formData.append("vaccinated", pet.vaccinated.toString());
      formData.append("sterilized", pet.sterilized.toString());
      formData.append("healthy", pet.healthy.toString());

      // Добавляем информацию об удаленных изображениях
      if (deletedImages.length > 0) {
        formData.append("deletedImages", JSON.stringify(deletedImages));
      }

      // Добавляем новые изображения
      images.forEach((image, index) => {
        formData.append(`images[${index}]`, image);
      });

      const response = await fetch(
        `${API_BASE_URL}${API_ENDPOINTS.UPDATE_PET}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (result.success) {
        toast.success("Данные успешно обновлены!");
        setTimeout(() => navigate(`/pets/${pet.id}`), 2000);
      } else {
        throw new Error(result.error || "Ошибка при обновлении данных");
      }
    } catch (error) {
      toast.error("Ошибка: " + error.message);
    }
  };

  if (loading) {
    return <div className="text-center py-10">Загрузка...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white bg-opacity-90 backdrop-blur-lg rounded-lg shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Редактировать {pet.name}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Имя питомца
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={pet.name}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border ${
                    errors.name ? "border-red-500" : "border-gray-300"
                  } rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500`}
                  placeholder="Введите имя питомца"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="breed"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Порода
                </label>
                <input
                  type="text"
                  id="breed"
                  name="breed"
                  value={pet.breed}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border ${
                    errors.breed ? "border-red-500" : "border-gray-300"
                  } rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500`}
                  placeholder="Введите породу"
                />
                {errors.breed && (
                  <p className="mt-1 text-sm text-red-600">{errors.breed}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="age"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Возраст (лет)
                </label>
                <input
                  type="number"
                  id="age"
                  name="age"
                  value={pet.age}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border ${
                    errors.age ? "border-red-500" : "border-gray-300"
                  } rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500`}
                  placeholder="Введите возраст"
                  min="0"
                  max="30"
                  step="0.1"
                />
                {errors.age && (
                  <p className="mt-1 text-sm text-red-600">{errors.age}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gender"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Пол
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={pet.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="male">Самец</option>
                  <option value="female">Самка</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Описание
              </label>
              <textarea
                id="description"
                name="description"
                value={pet.description}
                onChange={handleChange}
                rows="6"
                className={`w-full px-4 py-2 border ${
                  errors.description ? "border-red-500" : "border-gray-300"
                } rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500`}
                placeholder="Опишите питомца"
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="vaccinated"
                  name="vaccinated"
                  checked={pet.vaccinated}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="vaccinated"
                  className="ml-2 block text-sm text-gray-700"
                >
                  Привит
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="sterilized"
                  name="sterilized"
                  checked={pet.sterilized}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="sterilized"
                  className="ml-2 block text-sm text-gray-700"
                >
                  Стерилизован
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="healthy"
                  name="healthy"
                  checked={pet.healthy}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="healthy"
                  className="ml-2 block text-sm text-gray-700"
                >
                  Здоров
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Фотографии
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="flex text-sm text-gray-600">
                    <label
                      htmlFor="images"
                      className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                    >
                      <span>Загрузить фото</span>
                      <input
                        id="images"
                        name="images"
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageChange}
                        className="sr-only"
                      />
                    </label>
                    <p className="pl-1">или перетащите</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG, GIF до 10MB</p>
                </div>
              </div>
            </div>

            {/* Существующие изображения */}
            {existingImages.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {existingImages.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={`http://192.168.31.234/${image.replace(/\\/g, "/")}`}
                      alt={`Фото ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg
                        className="w-4 h-4"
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
                ))}
              </div>
            )}

            {/* Новые изображения */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Новое фото ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg
                        className="w-4 h-4"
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
                ))}
              </div>
            )}

            <div>
              <label
                htmlFor="status"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Статус
              </label>
              <select
                id="status"
                name="status"
                value={pet.status}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value={PET_STATUS.AVAILABLE}>Доступен</option>
                <option value={PET_STATUS.RESERVED}>Зарезервирован</option>
                <option value={PET_STATUS.ADOPTED}>Пристроен</option>
              </select>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate(`/pets/${pet.id}`)}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="px-6 py-2 border border-transparent rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Сохранить изменения
              </button>
            </div>
          </form>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default EditPet;
