import React, { useState } from 'react';

const Help = () => {
  const [showQRModal, setShowQRModal] = useState(false);
  const [showNeedsModal, setShowNeedsModal] = useState(false);

  const helpOptions = [
    {
      title: "Финансовая помощь",
      description: "Ваша поддержка поможет нам заботиться о животных и развивать приют",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      buttonText: "Пожертвовать",
      action: () => setShowQRModal(true)
    },
    {
      title: "Волонтерство",
      description: "Станьте волонтером и помогайте нам заботиться о животных",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      buttonText: "Стать волонтером",
      action: () => window.location.href = "/volunteer"
    },
    {
      title: "Материальная помощь",
      description: "Приютам всегда нужны корма, лекарства, игрушки и другие предметы ухода",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      buttonText: "Что нужно приюту",
      action: () => setShowNeedsModal(true)
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Как помочь приюту</h1>
          <p className="text-xl text-gray-600">Каждый может внести свой вклад в помощь животным</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {helpOptions.map((option, index) => (
            <div 
              key={index} 
              className="bg-white bg-opacity-90 backdrop-blur-lg rounded-xl p-8 shadow-xl border border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="text-indigo-600 mb-6">{option.icon}</div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">{option.title}</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">{option.description}</p>
              <button
                onClick={option.action}
                className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg"
              >
                {option.buttonText}
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white bg-opacity-90 backdrop-blur-lg rounded-xl p-8 shadow-xl border border-gray-200">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">Прозрачность использования средств</h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-center leading-relaxed">
            Мы регулярно публикуем отчеты о том, как используются пожертвования. Каждый рубль идет на помощь животным: корм, лечение, содержание приюта.
          </p>
        </div>

        {showQRModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white bg-opacity-95 backdrop-blur-lg p-8 rounded-2xl shadow-2xl text-center max-w-lg w-full relative border border-gray-200">
              <button 
                onClick={() => setShowQRModal(false)} 
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-2xl transition-colors duration-200"
              >
                ✕
              </button>
              <img 
                src="/images/qr.jpg" 
                alt="QR код для пожертвования" 
                className="mx-auto mb-6 w-64 h-64 rounded-lg shadow-lg" 
              />
              <p className="text-gray-700 mb-4 text-lg font-medium">
                Отсканируйте QR-код, чтобы пожертвовать удобным способом.
              </p>
              <p className="text-sm text-gray-600">
                Спасибо за вашу поддержку! Любая помощь — это шанс на лучшее будущее для наших подопечных. Мы ценим каждого, кто не остаётся равнодушным.
              </p>
            </div>
          </div>
        )}

        {showNeedsModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white bg-opacity-95 backdrop-blur-lg p-8 rounded-2xl shadow-2xl text-left max-w-xl w-full relative border border-gray-200">
              <button 
                onClick={() => setShowNeedsModal(false)} 
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-2xl transition-colors duration-200"
              >
                ✕
              </button>
              <h3 className="text-2xl font-bold mb-6 text-gray-900">Что нужно приюту</h3>
              <ul className="list-disc list-inside text-gray-700 space-y-3 text-base">
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full mr-2"></span>
                  Сухой и влажный корм для собак и кошек
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full mr-2"></span>
                  Одеяла, лежанки, переноски
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full mr-2"></span>
                  Игрушки, когтеточки
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full mr-2"></span>
                  Средства от паразитов, шампуни, пелёнки
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full mr-2"></span>
                  Лекарства и витамины
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full mr-2"></span>
                  Чистящие и моющие средства
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full mr-2"></span>
                  Миски, контейнеры для хранения еды
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full mr-2"></span>
                  Финансовая помощь на ветеринарные услуги
                </li>
              </ul>
              <p className="mt-6 text-sm text-gray-600">
                Все переданные вещи можно приносить по адресу, указанному на главной странице. Спасибо за вашу заботу!
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Help;
