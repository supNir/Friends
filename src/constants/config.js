export const API_BASE_URL = "http://192.168.31.234";
export const FRONTEND_URL = "http://192.168.31.234:5173";

export const API_ENDPOINTS = {
  LOGIN: "/login.php",
  REGISTER: "/register.php",
  LOGOUT: "/logout.php",
  GET_USER: "/get_user.php",
  GET_USERS: "/get_users.php",
  GET_PETS: "/get_pets.php",
  GET_PET_BY_ID: "/get_pet_by_id.php",
  ADD_PET: "/add_pet.php",
  UPDATE_PET: "/update_pet.php",
  DELETE_PET: "/delete_pet.php",
  GET_SERVICES: "/get_services.php",
  GET_BOOKED_TIMES: "/get_booked_times.php",
  SAVE_SERVICE_REQUEST: "/save_service_request.php",
  GET_SERVICES_REQUESTS: "/get_services_requests.php",
  UPDATE_REQUEST_STATUS: "/update_request_status.php",
  GET_ALL_APPLICATIONS: "/get_all_applications.php",
  UPDATE_APPLICATION_STATUS: "/update_application_status.php",
  SUBMIT_APPLICATION: "/submit_application.php",
  GET_VOLUNTEER: "/get_volunteer.php",
  UPDATE_VOLUNTEER_REQUEST_STATUS: "/update_volunteer_request_status.php",
  UPDATE_USER_VOLUNTEER_STATUS: "/update_user_volunteer_status.php",
  UPDATE_USER_ROLE: "/update_user_role.php",
  UPDATE_USER: "/update_user.php",
};

export const PET_STATUS = {
  AVAILABLE: "available",
  RESERVED: "reserved",
  ADOPTED: "adopted",
};

export const PET_STATUS_LABELS = {
  [PET_STATUS.AVAILABLE]: "Доступен",
  [PET_STATUS.RESERVED]: "Зарезервирован",
  [PET_STATUS.ADOPTED]: "Пристроен",
};

export const PET_STATUS_COLORS = {
  [PET_STATUS.AVAILABLE]: "bg-green-100 text-green-800",
  [PET_STATUS.RESERVED]: "bg-yellow-100 text-yellow-800",
  [PET_STATUS.ADOPTED]: "bg-blue-100 text-blue-800",
};

export const USER_ROLES = {
  USER: "user",
  ADMIN: "admin",
};

export const USER_ROLE_LABELS = {
  [USER_ROLES.USER]: "Пользователь",
  [USER_ROLES.ADMIN]: "Админ",
};

export const REQUEST_STATUS = {
  PENDING: "ожидает",
  IN_PROGRESS: "в работе",
  COMPLETED: "завершено",
};

export const REQUEST_STATUS_LABELS = {
  [REQUEST_STATUS.PENDING]: "Ожидает",
  [REQUEST_STATUS.IN_PROGRESS]: "В работе",
  [REQUEST_STATUS.COMPLETED]: "Завершено",
};

export const APPLICATION_STATUS = {
  PENDING: "в обработке",
  APPROVED: "одобрено",
  REJECTED: "отклонено",
};

export const APPLICATION_STATUS_LABELS = {
  [APPLICATION_STATUS.PENDING]: "Ожидает",
  [APPLICATION_STATUS.APPROVED]: "Одобрено",
  [APPLICATION_STATUS.REJECTED]: "Отклонено",
};

export const VOLUNTEER_STATUS = {
  PENDING: "ожидает",
  APPROVED: "принято",
  REJECTED: "отклонено",
};

export const VOLUNTEER_STATUS_LABELS = {
  [VOLUNTEER_STATUS.PENDING]: "Ожидает",
  [VOLUNTEER_STATUS.APPROVED]: "Принято",
  [VOLUNTEER_STATUS.REJECTED]: "Отклонено",
};
