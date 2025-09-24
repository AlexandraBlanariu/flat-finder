// Calea: src/components/Header.jsx

import React, { useContext } from "react";
import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/auth-context.js";
import { auth } from "../firebase";

const Header = () => {
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigate("/login");
    } catch (error) {
      console.error("Eroare la delogare:", error);
    }
  };

  return (
    <AppBar position="sticky">
      <Toolbar>
        <Typography
          variant="h6"
          component="div"
          sx={{ cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          FlatFinder
        </Typography>

        {/* --- MENIUL PRINCIPAL PENTRU UTILIZATORI LOGAȚI --- */}
        {currentUser && (
          <Box sx={{ ml: { xs: 1, sm: 3 } }}>
            <Button color="inherit" onClick={() => navigate("/")}>
              Search Flats
            </Button>
            <Button color="inherit" onClick={() => navigate("/my-flats")}>
              My Flats
            </Button>
            <Button color="inherit" onClick={() => navigate("/favorites")}>
              Favorites
            </Button>
            {/* --- LINK NOU ADĂUGAT AICI --- */}
            <Button color="inherit" onClick={() => navigate("/profile")}>
              My Profile
            </Button>
          </Box>
        )}

        <Box sx={{ flexGrow: 1 }} />

        {currentUser ? (
          // --- SECȚIUNEA DIN DREAPTA (UTILIZATOR LOGAT) ---
          <>
            <Typography sx={{ display: { xs: "none", sm: "block" }, mr: 2 }}>
              Welcome, {currentUser.email}!
            </Typography>

            <Button
              variant="outlined"
              color="inherit"
              onClick={() => navigate("/add-flat")}
              sx={{ mr: 2 }}
            >
              Adaugă Apartament
            </Button>

            <Button color="inherit" onClick={handleLogout}>
              Logout
            </Button>
          </>
        ) : (
          // --- SECȚIUNEA DIN DREAPTA (UTILIZATOR NELOGAT) ---
          <>
            <Button color="inherit" onClick={() => navigate("/login")}>
              Login
            </Button>
            <Button color="inherit" onClick={() => navigate("/register")}>
              Register
            </Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;