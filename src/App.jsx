import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './pages/AuthContext';
import ProtectedRoute from './components/ProtectedRoute'; 
import Navbar from './components/Navbar';
import Home from './pages/Home';
import PetsList from './pages/PetsList';
import PetDetails from './pages/PetDetails';
import About from './pages/About';
import Services from './pages/Services';
import Help from './pages/Help';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminPanel from './pages/AdminPanel';
import Profile from './pages/UserProfile';
import EditPet from './pages/EditPet';
import AddPet from './pages/Addpet';
import Volunteer from './pages/Volunteer';
import VolunteerAppeals from './pages/VolunteerAppeals';
import AddService from './pages/AddService';
import EditService from './pages/EditService';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 pt-20">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/pets" element={<PetsList />} />
            <Route path="/pets/cat" element={<PetsList type="cat" />} />
            <Route path="/pets/dog" element={<PetsList type="dog" />} />
            <Route path="/pets/:id" element={<PetDetails />} />
            <Route path="/about" element={<About />} />
            <Route path="/volunteer" element={<Volunteer />} />
            <Route path="/volunteerappeals" element={<VolunteerAppeals />} />
            <Route path="/edit_pet/:id" element={<EditPet />} />
            <Route path="/services" element={<Services />} />
            <Route path="/add_service" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AddService />
              </ProtectedRoute>
            } />
            <Route path="/edit_service/:id" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <EditService />
              </ProtectedRoute>
            } />
            <Route path="/help" element={<Help />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/add_pet" element={<AddPet />} />
            <Route path="/admin/edit/:id" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <EditPet />
              </ProtectedRoute>
            } />
            <Route
              path="/profile"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminPanel />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<div className="text-center py-10">Страница не найдена</div>} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;