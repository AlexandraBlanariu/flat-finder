import React, { useState, useEffect, useContext, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/auth-context.js";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  arrayRemove,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";

const Favorites = () => {
  const [favoriteFlats, setFavoriteFlats] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [notify, setNotify] = useState({
    isOpen: false,
    message: "",
    type: "info",
  });

  const fetchFavorites = useCallback(async () => {
    if (!currentUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const q = query(
        collection(db, "flats"),
        where("favoritedBy", "array-contains", currentUser.uid)
      );
      const querySnapshot = await getDocs(q);
      const flatsData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setFavoriteFlats(flatsData);
    } catch (error) {
      console.error("Eroare la preluarea favoritelor:", error);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const removeFromFavorites = async (flatId) => {
    const flatRef = doc(db, "flats", flatId);
    try {
      await updateDoc(flatRef, {
        favoritedBy: arrayRemove(currentUser.uid),
      });
      setNotify({
        isOpen: true,
        message: "Apartament șters de la favorite!",
        type: "success",
      });
      fetchFavorites();
    } catch (error) {
      console.error("Eroare la ștergerea favoritului:", error);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress color="inherit" />
      </Box>
    );
  }

  return (
    <>
      <Container sx={{ mt: 4, mb: 4 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{ color: "white", textShadow: "2px 2px 4px #000000", mb: 4 }}
        >
          Apartamente Favorite
        </Typography>
        <Grid container spacing={3}>
          {favoriteFlats.length > 0 ? (
            favoriteFlats.map((flat) => (
              <Grid item key={flat.id} xs={12} sm={6} md={4}>
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    backgroundColor: "rgba(255, 255, 255, 0.7)",
                    backdropFilter: "blur(5px)",
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box
                      onClick={() => navigate(`/flat/${flat.id}`)}
                      sx={{
                        cursor: "pointer",
                        "&:hover": { color: "primary.main" },
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{ wordBreak: "break-word", lineHeight: 1.2 }}
                      >
                        {flat.streetName}, Nr. {flat.streetNumber}
                      </Typography>
                      <Typography
                        variant="subtitle1"
                        color="text.secondary"
                        sx={{ wordBreak: "break-word" }}
                      >
                        {flat.city}
                      </Typography>
                    </Box>
                    <Typography
                      color="text.secondary"
                      sx={{ mt: 1, fontSize: "0.8rem" }}
                    >
                      {flat.rooms && <span>{flat.rooms} camere | </span>}
                      Suprafață: {flat.areaSize} mp
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{ fontWeight: "bold", mt: 1 }}
                    >
                      Preț: {flat.rentPrice} €
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => removeFromFavorites(flat.id)}
                    >
                      Șterge de la Favorite
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Card
                sx={{
                  p: 4,
                  backgroundColor: "rgba(255, 255, 255, 0.7)",
                  backdropFilter: "blur(5px)",
                }}
              >
                <Typography sx={{ textAlign: "center" }}>
                  Nu ai adăugat încă niciun apartament la favorite.
                </Typography>
              </Card>
            </Grid>
          )}
        </Grid>
      </Container>
      <Snackbar
        open={notify.isOpen}
        autoHideDuration={4000}
        onClose={() => setNotify({ ...notify, isOpen: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setNotify({ ...notify, isOpen: false })}
          severity={notify.type}
          sx={{ width: "100%" }}
        >
          {notify.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Favorites;
