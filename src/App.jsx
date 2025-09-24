import React, { useContext } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import { AuthProvider } from "./contexts/AuthProvider.jsx";
import { AuthContext } from "./contexts/auth-context.js";
import Header from "./components/Header.jsx";
import WelcomeBanner from "./components/WelcomeBanner.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import NewFlat from "./pages/NewFlat.jsx";
import FlatView from "./pages/FlatView.jsx";
import EditFlat from "./pages/EditFlat.jsx";
import Profile from "./pages/Profile.jsx";
import ProfileUpdate from "./pages/ProfileUpdate.jsx";
import MyFlats from "./pages/MyFlats.jsx";
import Favorites from "./pages/Favorites.jsx";

function App() {
  return (
    <AuthProvider>
      <Router>
        <PageLayout />
      </Router>
    </AuthProvider>
  );
}

const PageLayout = () => {
  const location = useLocation();

  const { activeChat, setActiveChat } = useContext(AuthContext);

  return (
    <>
      <Header />
      {location.pathname === "/" && <WelcomeBanner />}

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-flat"
          element={
            <ProtectedRoute>
              <NewFlat />
            </ProtectedRoute>
          }
        />
        <Route
          path="/edit-flat/:flatId"
          element={
            <ProtectedRoute>
              <EditFlat />
            </ProtectedRoute>
          }
        />
        <Route
          path="/flat/:flatId"
          element={
            <ProtectedRoute>
              <FlatView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile-update"
          element={
            <ProtectedRoute>
              <ProfileUpdate />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-flats"
          element={
            <ProtectedRoute>
              <MyFlats />
            </ProtectedRoute>
          }
        />
        <Route
          path="/favorites"
          element={
            <ProtectedRoute>
              <Favorites />
            </ProtectedRoute>
          }
        />
      </Routes>

      {activeChat && (
        <ChatWindow chatInfo={activeChat} onClose={() => setActiveChat(null)} />
      )}
    </>
  );
};

export default App;
