import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PetManagement = () => {
    const [pets, setPets] = useState([]);
    const [selectedPet, setSelectedPet] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        type: 'cat',
        breed: '',
        age: '',
        gender: 'male',
        description: '',
        image: null
    });

    useEffect(() => {
        fetchPets();
    }, []);

    const fetchPets = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/pets');
            setPets(response.data);
        } catch (error) {
            console.error('Ошибка при загрузке животных:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e) => {
        setFormData(prev => ({
            ...prev,
            image: e.target.files[0]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formDataToSend = new FormData();
        Object.keys(formData).forEach(key => {
            formDataToSend.append(key, formData[key]);
        });

        try {
            if (selectedPet) {
                await axios.put(`http://localhost:3000/api/pets/${selectedPet.id}`, formDataToSend);
            } else {
                await axios.post('http://localhost:3000/api/pets', formDataToSend);
            }
            fetchPets();
            resetForm();
        } catch (error) {
            console.error('Ошибка при сохранении животного:', error);
        }
    };

    const handleEdit = (pet) => {
        setSelectedPet(pet);
        setFormData({
            name: pet.name,
            type: pet.type,
            breed: pet.breed,
            age: pet.age,
            gender: pet.gender,
            description: pet.description,
            image: null
        });
    };

    const handleDelete = async (id) => {
        if (window.confirm('Вы уверены, что хотите удалить это животное?')) {
            try {
                await axios.delete(`http://localhost:3000/api/pets/${id}`);
                fetchPets();
            } catch (error) {
                console.error('Ошибка при удалении животного:', error);
            }
        }
    };

    const resetForm = () => {
        setSelectedPet(null);
        setFormData({
            name: '',
            type: 'cat',
            breed: '',
            age: '',
            gender: 'male',
            description: '',
            image: null
        });
    };

    return (
        <div className="container mx-auto p-4">
            <h2 className="text-2xl font-bold mb-4">
                {selectedPet ? 'Редактировать животное' : 'Добавить новое животное'}
            </h2>
            
            <form onSubmit={handleSubmit} className="mb-8">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block mb-2">Имя:</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            className="w-full p-2 border rounded"
                            required
                        />
                    </div>
                    
                    <div>
                        <label className="block mb-2">Тип:</label>
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleInputChange}
                            className="w-full p-2 border rounded"
                        >
                            <option value="cat">Кошка</option>
                            <option value="dog">Собака</option>
                        </select>
                    </div>

                    <div>
                        <label className="block mb-2">Порода:</label>
                        <input
                            type="text"
                            name="breed"
                            value={formData.breed}
                            onChange={handleInputChange}
                            className="w-full p-2 border rounded"
                        />
                    </div>

                    <div>
                        <label className="block mb-2">Возраст:</label>
                        <input
                            type="number"
                            name="age"
                            value={formData.age}
                            onChange={handleInputChange}
                            className="w-full p-2 border rounded"
                        />
                    </div>

                    <div>
                        <label className="block mb-2">Пол:</label>
                        <select
                            name="gender"
                            value={formData.gender}
                            onChange={handleInputChange}
                            className="w-full p-2 border rounded"
                        >
                            <option value="male">Самец</option>
                            <option value="female">Самка</option>
                        </select>
                    </div>

                    <div>
                        <label className="block mb-2">Фото:</label>
                        <input
                            type="file"
                            name="image"
                            onChange={handleImageChange}
                            className="w-full p-2 border rounded"
                            accept="image/*"
                        />
                    </div>
                </div>

                <div className="mt-4">
                    <label className="block mb-2">Описание:</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                        rows="4"
                    />
                </div>

                <div className="mt-4">
                    <button
                        type="submit"
                        className="bg-blue-500 text-white px-4 py-2 rounded mr-2"
                    >
                        {selectedPet ? 'Сохранить изменения' : 'Добавить животное'}
                    </button>
                    {selectedPet && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="bg-gray-500 text-white px-4 py-2 rounded"
                        >
                            Отмена
                        </button>
                    )}
                </div>
            </form>

            <h3 className="text-xl font-bold mb-4">Список животных</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pets.map(pet => (
                    <div key={pet.id} className="border rounded p-4">
                        {pet.image_url && (
                            <img
                                src={`http://localhost:3000${pet.image_url}`}
                                alt={pet.name}
                                className="w-full h-48 object-cover mb-4"
                            />
                        )}
                        <h4 className="font-bold">{pet.name}</h4>
                        <p>Тип: {pet.type === 'cat' ? 'Кошка' : 'Собака'}</p>
                        <p>Порода: {pet.breed}</p>
                        <p>Возраст: {pet.age}</p>
                        <p>Пол: {pet.gender === 'male' ? 'Самец' : 'Самка'}</p>
                        <div className="mt-4">
                            <button
                                onClick={() => handleEdit(pet)}
                                className="bg-yellow-500 text-white px-3 py-1 rounded mr-2"
                            >
                                Редактировать
                            </button>
                            <button
                                onClick={() => handleDelete(pet.id)}
                                className="bg-red-500 text-white px-3 py-1 rounded"
                            >
                                Удалить
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PetManagement; 