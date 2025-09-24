import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/auth-context.js";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import {
  Container,
  Box,
  Typography,
  CircularProgress,
  Card,
  CardContent,
  Button,
  Divider,
} from "@mui/material";

const Profile = () => {
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (currentUser) {
        try {
          const userDocRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(userDocRef);

          if (docSnap.exists()) {
            setUserData(docSnap.data());
          } else {
            console.log(
              "Nu s-au găsit date suplimentare pentru acest utilizator."
            );
          }
        } catch (error) {
          console.error("Eroare la preluarea datelor utilizatorului:", error);
        }
      }
      setLoading(false);
    };

    fetchUserData();
  }, [currentUser]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress color="inherit" />
      </Box>
    );
  }

  if (!currentUser || !userData) {
    return (
      <Typography sx={{ textAlign: "center", mt: 4, color: "white" }}>
        Nu s-au putut încărca datele profilului.
      </Typography>
    );
  }

  return (
    <Container component="main" maxWidth="sm" sx={{ mt: 4, mb: 4 }}>
      <Card
        sx={{
          backgroundColor: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(5px)",
        }}
      >
        <CardContent>
          <Typography variant="h4" component="h1" gutterBottom>
            Profilul Meu
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6">
              Nume: {userData.firstName} {userData.lastName}
            </Typography>
            <Typography color="text.secondary">
              Email: {currentUser.email}
            </Typography>
            <Typography color="text.secondary">
              Data nașterii:{" "}
              {new Date(userData.birthDate).toLocaleDateString("ro-RO")}
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={() => navigate("/profile-update")}
            sx={{ mt: 3 }}
          >
            Editează Profilul
          </Button>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Profile;
