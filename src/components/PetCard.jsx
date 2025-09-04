import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../pages/AuthContext';
import { API_BASE_URL, PET_STATUS, PET_STATUS_LABELS, PET_STATUS_COLORS } from '../constants/config';

const PetCard = ({ pet, onDelete }) => {
  const { user } = useContext(AuthContext);

  const getStatusColor = (status) => {
    return PET_STATUS_COLORS[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status) => {
    return PET_STATUS_LABELS[status] || status;
  };

  const imageUrl = pet.image_url
    ? `${API_BASE_URL}/${pet.image_url.replace(/\\/g, '/')}`
    : `${API_BASE_URL}/uploads/pets/pet_30_aaaaa_682090cf31c72_2.gif`;

  return (
    <div className="overflow-hidden bg-white rounded-lg shadow-[0_4px_12px_rgba(0,0,0,0.4)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-all duration-300 hover:-translate-y-1">
      <div className="relative group">
        <img
          className="object-cover w-full h-[20rem] transition-transform duration-500 group-hover:scale-105"
          src={imageUrl}
          alt={pet.name}
        />
        <span className={`absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${getStatusColor(pet.status)} group-hover:scale-110 shadow-[0_2px_8px_rgba(0,0,0,0.4)]`}>
          {getStatusText(pet.status)}
        </span>
      </div>
      <div className="p-4">
        <h3 className="text-xl font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors duration-300">{pet.name}</h3>
        <p className="mt-1 text-gray-500 group-hover:text-gray-700 transition-colors duration-300">{pet.breed}</p>
        <div className="flex items-center mt-2 space-x-2">
          <span className="text-sm text-gray-500 group-hover:text-gray-700 transition-colors duration-300">
            {pet.age} лет
          </span>
          <span className="text-gray-300">•</span>
          <span className="text-sm text-gray-500 group-hover:text-gray-700 transition-colors duration-300">
            {pet.gender === 'male' ? 'Самец' : 'Самка'}
          </span>
        </div>
        <div className="mt-4 flex space-x-2">
          <Link 
            to={`/pets/${pet.id}`}
            className="flex-1 px-4 py-2 text-center bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
          >
            Подробнее
          </Link>
          {(user?.role === 'admin' || user?.role === 'staff') && (
            <button
              onClick={() => onDelete(pet.id)}
              className="px-4 py-2 bg-white text-red-600 font-semibold rounded-md border border-red-300 transition-all duration-300 shadow-[0_0_10px_rgba(239,68,68,0.1)] hover:shadow-[0_0_20px_rgba(239,68,68,0.15)] hover:scale-[1.02]"
            >
              Удалить
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PetCard;