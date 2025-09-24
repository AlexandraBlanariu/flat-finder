import React, { useState, useEffect, useContext, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/auth-context.js";
import {
  collection,
  getDocs,
  doc,
  deleteDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  Typography,
  Container,
  CircularProgress,
  Grid,
  TextField,
  FormControlLabel,
  Badge,
  Switch,
  Snackbar,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import MailIcon from "@mui/icons-material/Mail";
import FilterSidebar from "../components/FilterSidebar";

const Home = () => {
  const [allFlats, setAllFlats] = useState([]);
  const [filteredFlats, setFilteredFlats] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser, setActiveChat } = useContext(AuthContext);
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    city: "",
    hasAC: false,
    rooms: "",
    yearStart: "",
    priceRange: [0, 5000],
    bathrooms: "",
    hasParking: false,
    sortBy: "createdAt_desc",
  });

  const [notify, setNotify] = useState({
    isOpen: false,
    message: "",
    type: "info",
  });
  const [unreadMessages, setUnreadMessages] = useState({});

  const fetchFlats = useCallback(async () => {
    try {
      const flatsQuerySnapshot = await getDocs(collection(db, "flats"));
      const flatsData = flatsQuerySnapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setAllFlats(flatsData);

      if (currentUser) {
        const unreadQuery = query(
          collection(db, "messages"),
          where("ownerUid", "==", currentUser.uid),
          where("isRead", "==", false)
        );
        const unreadSnapshot = await getDocs(unreadQuery);
        const messagesCount = {};
        unreadSnapshot.forEach((doc) => {
          const flatId = doc.data().flatId;
          messagesCount[flatId] = (messagesCount[flatId] || 0) + 1;
        });
        setUnreadMessages(messagesCount);
      }
    } catch (error) {
      console.error("Eroare la preluarea datelor: ", error);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    setLoading(true);
    fetchFlats();
  }, [fetchFlats]);

  const applyFiltersAndSort = useCallback(() => {
    let result = [...allFlats];
    if (filters.city) {
      result = result.filter(
        (flat) =>
          flat.city &&
          flat.city.toLowerCase().includes(filters.city.toLowerCase())
      );
    }
    if (filters.hasAC) {
      result = result.filter((flat) => flat.hasAC === true);
    }
    if (filters.rooms) {
      result = result.filter(
        (flat) => flat.rooms && flat.rooms === parseInt(filters.rooms, 10)
      );
    }
    if (filters.yearStart) {
      result = result.filter(
        (flat) =>
          flat.yearBuilt && flat.yearBuilt >= parseInt(filters.yearStart, 10)
      );
    }
    if (filters.priceRange) {
      result = result.filter(
        (flat) =>
          flat.rentPrice >= filters.priceRange[0] &&
          flat.rentPrice <= filters.priceRange[1]
      );
    }
    if (filters.bathrooms) {
      result = result.filter(
        (flat) =>
          flat.bathrooms && flat.bathrooms >= parseInt(filters.bathrooms, 10)
      );
    }
    if (filters.hasParking) {
      result = result.filter((flat) => flat.hasParking === true);
    }

    result.sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
      const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
      switch (filters.sortBy) {
        case "price_asc":
          return (a.rentPrice || 0) - (b.rentPrice || 0);
        case "price_desc":
          return (b.rentPrice || 0) - (a.rentPrice || 0);
        case "date_asc":
          return dateA - dateB;
        default:
          return dateB - dateA;
      }
    });
    setFilteredFlats(result);
  }, [filters, allFlats]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [filters, allFlats, applyFiltersAndSort]);

  const handleDelete = async (flatId) => {
    if (window.confirm("Ești sigur?")) {
      await deleteDoc(doc(db, "flats", flatId));
      setNotify({
        isOpen: true,
        message: "Apartament șters!",
        type: "success",
      });
      fetchFlats();
    }
  };

  const toggleFavorite = async (flatId) => {
    if (!currentUser)
      return setNotify({
        isOpen: true,
        message: "Trebuie să fii logat!",
        type: "warning",
      });
    const flatRef = doc(db, "flats", flatId);
    const flat = allFlats.find((f) => f.id === flatId);
    if (!flat) return;
    const isFavorited = flat.favoritedBy?.includes(currentUser.uid);
    await updateDoc(flatRef, {
      favoritedBy: isFavorited
        ? arrayRemove(currentUser.uid)
        : arrayUnion(currentUser.uid),
    });
    setNotify({
      isOpen: true,
      message: "Lista de favorite a fost actualizată!",
      type: "info",
    });
    fetchFlats();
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
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", lg: "row" },
          gap: 3,
          mt: 4,
          mb: 4,
          px: { xs: 2, sm: 3 },
        }}
      >
        <Box
          sx={{
            width: { xs: "100%", lg: "25%" },
            maxWidth: { lg: "300px" },
            flexShrink: 0,
            mb: { xs: 3, lg: 0 },
          }}
        >
          <FilterSidebar filters={filters} setFilters={setFilters} />
        </Box>

        <Box
          sx={{
            width: { xs: "100%", lg: "75%" },
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{
              p: 1.5,
              mb: 4,
              borderRadius: 2,
              boxShadow: 3,
              backgroundColor: "rgba(255, 255, 255, 0.7)",
              backdropFilter: "blur(5px)",
            }}
          >
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Oraș"
                  size="small"
                  variant="outlined"
                  value={filters.city}
                  onChange={(e) =>
                    setFilters({ ...filters, city: e.target.value })
                  }
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  label="Nr. Camere"
                  size="small"
                  variant="outlined"
                  type="number"
                  value={filters.rooms}
                  onChange={(e) =>
                    setFilters({ ...filters, rooms: e.target.value })
                  }
                />
              </Grid>
              <Grid item xs={6} sm={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={filters.hasAC}
                      onChange={(e) =>
                        setFilters({ ...filters, hasAC: e.target.checked })
                      }
                    />
                  }
                  label={<Typography variant="body2">AC</Typography>}
                />
              </Grid>
            </Grid>
          </Box>
          <Grid container spacing={3}>
            {filteredFlats.map((flat) => {
              const isOwner = currentUser && currentUser.uid === flat.ownerUid;
              const unreadCount = unreadMessages[flat.id] || 0;
              return (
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
                        sx={{
                          mt: 1,
                          fontSize: "0.8rem",
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "0.5rem",
                        }}
                      >
                        {flat.rooms && <span>{flat.rooms} camere</span>}
                        {flat.bathrooms && <span>| {flat.bathrooms} băi</span>}
                        <span>| Suprafață: {flat.areaSize} mp</span>
                        <span>| An: {flat.yearBuilt}</span>
                        {flat.hasParking && <span>| Parcare</span>}
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{ fontWeight: "bold", mt: 1 }}
                      >
                        Preț: {flat.rentPrice} €
                      </Typography>
                      <Typography variant="caption">
                        Adăugat de: {flat.ownerEmail}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      {!isOwner && currentUser && (
                        <>
                          <Button
                            size="small"
                            onClick={() => toggleFavorite(flat.id)}
                          >
                            {flat.favoritedBy?.includes(currentUser.uid)
                              ? "❤️ Șterge Favorit"
                              : "🤍 Adaugă Favorit"}
                          </Button>
                          <Button
                            size="small"
                            onClick={() =>
                              setActiveChat({
                                flatId: flat.id,
                                ownerUid: flat.ownerUid,
                              })
                            }
                          >
                            Trimite Mesaj
                          </Button>
                        </>
                      )}
                      {isOwner && (
                        <>
                          <Button
                            size="small"
                            onClick={() =>
                              setActiveChat({
                                flatId: flat.id,
                                ownerUid: flat.ownerUid,
                              })
                            }
                          >
                            <Badge badgeContent={unreadCount} color="error">
                              <MailIcon
                                sx={{ mr: unreadCount > 0 ? 0.5 : 0 }}
                              />
                            </Badge>
                            {unreadCount > 0 ? "Mesaje Noi" : "Vezi Mesaje"}
                          </Button>
                          <Button
                            size="small"
                            onClick={() => navigate(`/edit-flat/${flat.id}`)}
                          >
                            Editare
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            onClick={() => handleDelete(flat.id)}
                          >
                            Ștergere
                          </Button>
                        </>
                      )}
                    </CardActions>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </Box>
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

export default Home;
