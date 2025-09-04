import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../pages/AuthContext';
import { USER_ROLES } from '../constants/config';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const linkClasses = (path) => {
    return `text-gray-900 transition-colors duration-300 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-indigo-600 after:transform after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:text-indigo-600 hover:after:scale-x-100 ${
      isActive(path) ? 'text-indigo-600 after:scale-x-100' : ''
    }`;
  };

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white shadow-md z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-gray-900 hover:text-indigo-600 relative">
              <img 
                src="/images/logo3.png" 
                alt="logo" 
                className="h-12 sm:h-16 transition-all duration-300 opacity-100 hover:opacity-0" 
              />
              <img 
                src="/images/logo3.png" 
                alt="logo" 
                className="h-12 sm:h-16 transition-all duration-300 absolute top-0 left-0 opacity-0 hover:opacity-100 [filter:brightness(0)_saturate(200%)_invert(40%)_sepia(20%)_hue-rotate(220deg)]" 
              />
            </Link>
          </div>

          {/* Мобильная кнопка меню */}
          <button
            onClick={toggleMenu}
            className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Десктопное меню */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/pets" className={linkClasses('/pets')}>Все питомцы</Link>
            <Link to="/services" className={linkClasses('/services')}>Наши услуги</Link>
            <Link to="/about" className={linkClasses('/about')}>О приюте</Link>
            <Link to="/help" className={linkClasses('/help')}>Помощь</Link>
            <Link to="/volunteer" className={linkClasses('/volunteer')}>Волонтёрство</Link>
          </div>

          {/* Десктопное меню авторизации */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                {(user.volunteer === 1 || user.role === USER_ROLES.ADMIN) && (
                  <Link to="/volunteerappeals" className={linkClasses('/volunteerappeals')}>
                    Обращения волонтёрам
                  </Link>
                )}
                {user.role === USER_ROLES.USER && (
                  <Link to="/profile" className={linkClasses('/profile')}>
                    Профиль
                  </Link>
                )}
                {user.role === USER_ROLES.ADMIN && (
                  <Link to="/admin" className={linkClasses('/admin')}>
                    Админ
                  </Link>
                )}
                {user.role === USER_ROLES.STAFF && (
                  <Link to="/staff" className={linkClasses('/staff')}>
                    Сотрудник
                  </Link>
                )}
                <button 
                  onClick={handleLogout} 
                  className="text-gray-900 hover:text-indigo-600 transition-colors duration-300 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-indigo-600 after:transform after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100"
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={linkClasses('/login')}>
                  Войти
                </Link>
                <Link to="/register" className={linkClasses('/register')}>
                  Регистрация
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Мобильное меню */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4 space-y-2">
            <Link 
              to="/pets" 
              className={`block px-3 py-2 rounded-md transition-colors duration-300 ${
                isActive('/pets') ? 'text-indigo-600 bg-indigo-50' : 'text-gray-900 hover:text-indigo-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Все питомцы
            </Link>
            <Link 
              to="/services" 
              className={`block px-3 py-2 rounded-md transition-colors duration-300 ${
                isActive('/services') ? 'text-indigo-600 bg-indigo-50' : 'text-gray-900 hover:text-indigo-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Наши услуги
            </Link>
            <Link 
              to="/about" 
              className={`block px-3 py-2 rounded-md transition-colors duration-300 ${
                isActive('/about') ? 'text-indigo-600 bg-indigo-50' : 'text-gray-900 hover:text-indigo-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              О приюте
            </Link>
            <Link 
              to="/help" 
              className={`block px-3 py-2 rounded-md transition-colors duration-300 ${
                isActive('/help') ? 'text-indigo-600 bg-indigo-50' : 'text-gray-900 hover:text-indigo-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Помощь
            </Link>
            <Link 
              to="/volunteer" 
              className={`block px-3 py-2 rounded-md transition-colors duration-300 ${
                isActive('/volunteer') ? 'text-indigo-600 bg-indigo-50' : 'text-gray-900 hover:text-indigo-600 hover:bg-gray-50'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Волонтёрство
            </Link>
            {user ? (
              <>
                {(user.volunteer === 1 || user.role === USER_ROLES.ADMIN) && (
                  <Link 
                    to="/volunteerappeals" 
                    className={`block px-3 py-2 rounded-md transition-colors duration-300 ${
                      isActive('/volunteerappeals') ? 'text-indigo-600 bg-indigo-50' : 'text-gray-900 hover:text-indigo-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Обращения волонтёрам
                  </Link>
                )}
                {user.role === USER_ROLES.USER && (
                  <Link 
                    to="/profile" 
                    className={`block px-3 py-2 rounded-md transition-colors duration-300 ${
                      isActive('/profile') ? 'text-indigo-600 bg-indigo-50' : 'text-gray-900 hover:text-indigo-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Профиль
                  </Link>
                )}
                {user.role === USER_ROLES.ADMIN && (
                  <Link 
                    to="/admin" 
                    className={`block px-3 py-2 rounded-md transition-colors duration-300 ${
                      isActive('/admin') ? 'text-indigo-600 bg-indigo-50' : 'text-gray-900 hover:text-indigo-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Админ
                  </Link>
                )}
                {user.role === USER_ROLES.STAFF && (
                  <Link 
                    to="/staff" 
                    className={`block px-3 py-2 rounded-md transition-colors duration-300 ${
                      isActive('/staff') ? 'text-indigo-600 bg-indigo-50' : 'text-gray-900 hover:text-indigo-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Сотрудник
                  </Link>
                )}
                <button 
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }} 
                  className="w-full text-left px-3 py-2 text-gray-900 hover:text-indigo-600 hover:bg-gray-50 rounded-md transition-colors duration-300"
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className={`block px-3 py-2 rounded-md transition-colors duration-300 ${
                    isActive('/login') ? 'text-indigo-600 bg-indigo-50' : 'text-gray-900 hover:text-indigo-600 hover:bg-gray-50'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Войти
                </Link>
                <Link 
                  to="/register" 
                  className={`block px-3 py-2 rounded-md transition-colors duration-300 ${
                    isActive('/register') ? 'text-indigo-600 bg-indigo-50' : 'text-gray-900 hover:text-indigo-600 hover:bg-gray-50'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Регистрация
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;