import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL, API_ENDPOINTS } from '../constants/config';

const Pets = () => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    status: '',
    gender: '',
    age: '',
    search: ''
  });

  const fetchPets = async () => {
    try {
      setLoading(true);
      setError(null);

      // Создаем URL с параметрами фильтрации
      const params = new URLSearchParams();
      if (filters.type) params.append('type', filters.type);
      if (filters.status) params.append('status', filters.status);
      if (filters.gender) params.append('gender', filters.gender);
      if (filters.age) params.append('age', filters.age);
      if (filters.search) params.append('search', filters.search);

      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.GET_PETS}?${params.toString()}`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Ошибка при загрузке данных');
      }

      setPets(result.data);
    } catch (err) {
      console.error('Error fetching pets:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPets();
  }, [filters]);

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const filteredPets = pets.filter(pet => {
    const typeMatch = filters.type === '' || pet.type === filters.type;
    const genderMatch = filters.gender === '' || pet.gender === filters.gender;
    const ageMatch = filters.age === '' || (pet.age <= parseInt(filters.age.split(' ')[0]));
    const searchMatch = filters.search === '' || pet.name.toLowerCase().includes(filters.search.toLowerCase());
    return typeMatch && genderMatch && ageMatch && searchMatch;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-64px)]">
        <div className="text-red-600 text-center">
          <p className="text-xl font-semibold mb-2">{error}</p>
          <p>Пожалуйста, попробуйте позже</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Наши питомцы</h1>
          
          <div className="mb-4">
            <input
              type="text"
              placeholder="Поиск по имени, породе или описанию..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <select
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200"
            >
              <option value="">Все животные</option>
              <option value="cat">Кошка</option>
              <option value="dog">Собака</option>
            </select>

            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200"
            >
              <option value="">Все статусы</option>
              <option value="available">Доступен</option>
              <option value="reserved">Зарезервирован</option>
              <option value="adopted">Пристроен</option>
            </select>

            <select
              value={filters.gender}
              onChange={(e) => handleFilterChange('gender', e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200"
            >
              <option value="">Любой пол</option>
              <option value="male">Самец</option>
              <option value="female">Самка</option>
            </select>

            <select
              value={filters.age}
              onChange={(e) => handleFilterChange('age', e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition duration-200"
            >
              <option value="">Любой возраст</option>
              <option value="1">До 1 года</option>
              <option value="3">До 3 лет</option>
              <option value="5">До 5 лет</option>
              <option value="10">До 10 лет</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredPets.map((pet) => (
            <Link
              to={`/pets/${pet.id}`}
              key={pet.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300 hover:-translate-y-1"
            >
              <div className="relative h-48 sm:h-56">
                <img
                  src={pet.image}
                  alt={pet.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <h2 className="text-xl font-semibold text-gray-800 mb-2">{pet.name}</h2>
                <p className="text-gray-600 mb-2">
                  {pet.type === 'cat' ? 'Кот' : 'Собака'} • {pet.gender === 'male' ? 'Мальчик' : 'Девочка'}
                </p>
                <p className="text-gray-600 text-sm">{pet.age} лет</p>
              </div>
            </Link>
          ))}
        </div>

        {filteredPets.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-600 text-lg">Питомцы не найдены</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Pets; 