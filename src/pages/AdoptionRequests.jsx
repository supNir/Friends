import { useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';
import { API_BASE_URL, API_ENDPOINTS, REQUEST_STATUS, REQUEST_STATUS_LABELS, REQUEST_STATUS_COLORS } from '../constants/config';

const AdoptionRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.GET_ADOPTION_REQUESTS}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await response.json();
        if (data.success) {
          setRequests(data.data);
        }
      } catch (error) {
        console.error('Error fetching requests:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const handleStatusChange = async (requestId, newStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.UPDATE_ADOPTION_REQUEST}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          request_id: requestId,
          status: newStatus
        })
      });

      const data = await response.json();
      if (data.success) {
        setRequests(requests.map(request => 
          request.id === requestId ? { ...request, status: newStatus } : request
        ));
      }
    } catch (error) {
      console.error('Error updating request:', error);
    }
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div className="max-w-7xl mx-auto mt-10 px-4">
      <h2 className="text-2xl font-bold mb-6">Заявки на усыновление</h2>
      <div className="grid gap-6">
        {requests.map(request => (
          <div key={request.id} className="bg-white p-6 rounded shadow">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold">{request.pet_name}</h3>
                <p className="text-gray-600">Заявитель: {request.user_name}</p>
                <p className="text-gray-600">Дата: {new Date(request.created_at).toLocaleDateString()}</p>
                <p className="text-gray-600">Причина: {request.reason}</p>
              </div>
              <div className="flex items-center space-x-4">
                <span style={{ color: REQUEST_STATUS_COLORS[request.status] }}>
                  {REQUEST_STATUS_LABELS[request.status]}
                </span>
                {user?.role === 'admin' && request.status === REQUEST_STATUS.PENDING && (
                  <div className="space-x-2">
                    <button
                      onClick={() => handleStatusChange(request.id, REQUEST_STATUS.APPROVED)}
                      className="px-4 py-2 bg-green-600 text-white rounded"
                    >
                      Одобрить
                    </button>
                    <button
                      onClick={() => handleStatusChange(request.id, REQUEST_STATUS.REJECTED)}
                      className="px-4 py-2 bg-red-600 text-white rounded"
                    >
                      Отклонить
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdoptionRequests; 