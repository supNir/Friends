import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_BASE_URL, API_ENDPOINTS } from '../constants/config';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const CreateAdoptionRequest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState(null);
  const [formData, setFormData] = useState({
    reason: '',
    conditions: ''
  });

  useEffect(() => {
    const fetchPet = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.GET_PET_BY_ID}?id=${id}`);
        const result = await response.json();
        if (result.success) {
          setPet(result.data);
        } else {
          toast.error('Ошибка при загрузке данных питомца', {
            position: 'top-center',
            autoClose: 2000
          });
        }
      } catch (error) {
        toast.error('Ошибка сервера', {
          position: 'top-center',
          autoClose: 2000
        });
      }
    };

    fetchPet();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.SUBMIT_APPLICATION}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pet_id: id,
          ...formData
        })
      });

      const result = await response.json();
      if (result.success) {
        toast.success('Заявка успешно отправлена!', {
          position: 'top-center',
          autoClose: 1500
        });
        setTimeout(() => navigate('/profile'), 2000);
      } else {
        toast.error('Ошибка при отправке заявки', {
          position: 'top-center',
          autoClose: 2000
        });
      }
    } catch (error) {
      toast.error('Ошибка сервера', {
        position: 'top-center',
        autoClose: 3000
      });
    }
  };

  if (!pet) return <div>Загрузка...</div>;

  return (
    <div className="max-w-xl mx-auto mt-10 bg-white p-6 shadow rounded">
      <h2 className="text-2xl font-bold mb-4">Заявка на усыновление {pet.name}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Почему вы хотите взять это животное?
          </label>
          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
            rows={4}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Какие у вас условия для содержания?
          </label>
          <textarea
            name="conditions"
            value={formData.conditions}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
            rows={4}
          />
        </div>
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
          Отправить заявку
        </button>
      </form>
      <ToastContainer />
    </div>
  );
};

export default CreateAdoptionRequest; 