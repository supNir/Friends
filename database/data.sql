INSERT INTO users (email, password, name, role) VALUES
('john@example.com', 'hashedpassword1', 'John Doe', 'user'),
('admin@shelter.com', 'hashedpassword2', 'Admin User', 'admin'),
('staff@clinic.com', 'hashedpassword3', 'Sarah Vet', 'staff');

INSERT INTO pets (name, type, breed, age, gender, description, image_url, status) VALUES
('Bella', 'dog', 'Labrador', 3, 'female', 'Добрая и ласковая собака.', '/images/pets/bella.jpg', 'available'),
('Tom', 'cat', 'British Shorthair', 2, 'male', 'Спокойный, любит спать.', '/images/pets/tom.jpg', 'adopted'),
('Rex', 'dog', 'German Shepherd', 5, 'male', 'Активный и умный пёс.', '/images/pets/rex.jpg', 'reserved');

INSERT INTO adoption_applications (user_id, pet_id, status, questionnaire_data) VALUES
(1, 1, 'pending', '{"has_kids": true, "has_other_pets": false}'),
(1, 3, 'approved', '{"has_kids": false, "has_other_pets": true}'),
(2, 2, 'rejected', '{"has_kids": true, "has_other_pets": true}');

INSERT INTO services (title, description, price, image_url) VALUES
('Стрижка животных', 'Профессиональная гигиеническая стрижка.', 1500.00, '/images/services/grooming.jpg'),
('Вакцинация', 'Комплекс прививок для собак и кошек.', 2000.00, '/images/services/vaccine.jpg'),
('Обработка от блох', 'Обработка животного от паразитов.', 1000.00, '/images/services/flea.jpg');

INSERT INTO service_appointments (user_id, service_id, appointment_date, status, notes) VALUES
(1, 1, '2025-05-10 11:00:00', 'scheduled', 'Первая стрижка'),
(1, 2, '2025-05-15 09:30:00', 'completed', 'Питомец хорошо перенёс процедуру'),
(3, 3, '2025-05-20 14:00:00', 'cancelled', 'Пользователь отменил');


INSERT INTO reviews (user_id, pet_id, rating, comment) VALUES
(1, 1, 5, 'Очень добрая собака, рекомендую!'),
(2, 2, 4, 'Кот ласковый, но немного пуглив.'),
(1, 3, 3, 'Слишком активный для квартиры.');

INSERT INTO news (title, content, image_url, author_id) VALUES
('У нас новый питомец!', 'Познакомьтесь с Беллой — милой лабрадоршей, ищущей дом.', '/images/news/bella_announcement.jpg', 2),
('День открытых дверей!', 'Приглашаем всех на экскурсию в приют!', '/images/news/open_day.jpg', 2);

INSERT INTO medical_records (pet_id, diagnosis, treatment, vet_name, visit_date, next_visit_date) VALUES
(1, 'Аллергия', 'Назначен антигистаминный курс', 'Dr. Vetov', '2025-05-01 10:00:00', '2025-06-01 10:00:00'),
(2, 'Профилактический осмотр', 'Прививки сделаны', 'Dr. Vetov', '2025-04-15 12:00:00', NULL),
(3, 'Ранение лапы', 'Обработка и перевязка', 'Dr. Sarah Vet', '2025-05-03 13:00:00', '2025-05-10 13:00:00');
`   