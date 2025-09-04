import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  const backgroundImages = [
    '/images/back_2.jpg',
    '/images/back_3.jpeg', 
    '/images/back_4.jpg', 
    '/images/back_5.jpg', 
    '/images/back_6.jpg', 
    '/images/back_7.jpg', 
  ];

  const [currentImage, setCurrentImage] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentImage((prev) => (prev + 1) % backgroundImages.length);
        setIsTransitioning(false);
      }, 1000);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-[calc(100vh-80px)] flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-in-out"
        style={{
          backgroundImage: `url(${backgroundImages[currentImage]})`,
          filter: isTransitioning 
            ? 'blur(15px) brightness(0.7)' 
            : 'blur(5px) brightness(1)',
          WebkitFilter: isTransitioning 
            ? 'blur(15px) brightness(0.7)' 
            : 'blur(5px) brightness(1)',
          transform: isTransitioning 
            ? 'scale(1.05)' 
            : 'scale(1)',
        }}
      ></div>
      <div className="absolute inset-0 bg-black/20"></div>

      <div className="relative w-full max-w-xl mx-4 sm:mx-auto bg-white bg-opacity-80 backdrop-blur-lg shadow-2xl rounded-2xl px-4 sm:px-8 py-6 sm:py-10 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 sm:mb-6">
          Добро пожаловать в приют для животных
        </h1>
        <p className="text-sm sm:text-base text-gray-700 mb-6 sm:mb-8">
          Дайте шанс на счастливую жизнь бездомным животным
        </p>
        <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4">
          <Link
            to="/pets"
            className="bg-indigo-600 text-white font-semibold px-4 sm:px-6 py-2 rounded-lg hover:bg-indigo-700 transition duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
          >
            Посмотреть питомцев
          </Link>
          <Link
            to="/help"
            className="bg-indigo-600 text-white font-semibold px-4 sm:px-6 py-2 rounded-lg hover:bg-indigo-700 transition duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
          >
            Помочь приюту
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;