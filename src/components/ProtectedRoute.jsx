import React from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../pages/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = React.useContext(AuthContext);
  if (!user || (allowedRoles && !allowedRoles.includes(user.role))) {
    return <Navigate to="/login" />;
  }
  return children;
};

export default ProtectedRoute;