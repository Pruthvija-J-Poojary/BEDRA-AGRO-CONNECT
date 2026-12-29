import React from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {

  const token = localStorage.getItem("userToken");
  const loggedIn = localStorage.getItem("user_logged_in");
  const savedUser = localStorage.getItem("user");

  // ==========================================
  // NO LOGIN
  // ==========================================
  if (
    loggedIn !== "true" ||
    !token ||
    !savedUser
  ) {
    return (
      <Navigate
        to="/user-login"
        replace
      />
    );
  }

  // ==========================================
  // CHECK USER DATA
  // ==========================================
  try {

    const user = JSON.parse(savedUser);

    if (
      !user ||
      !user.email
    ) {
      throw new Error("Invalid user");
    }

  } catch (error) {

    // Delete broken/old login
    localStorage.removeItem("user");
    localStorage.removeItem("userToken");
    localStorage.removeItem("user_logged_in");

    return (
      <Navigate
        to="/user-login"
        replace
      />
    );
  }

  // ==========================================
  // USER IS LOGGED IN
  // ==========================================
  return children;
}

export default ProtectedRoute;