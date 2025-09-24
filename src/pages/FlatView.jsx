import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { AuthContext } from "../contexts/auth-context.js";
import {
  Container,
  Box,
  Typography,
  CircularProgress,
  Card,
  CardContent,
  Divider,
  Button,
} from "@mui/material";

const FlatView = () => {
  const { flatId } = useParams();
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [flat, setFlat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!flatId || !currentUser) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const flatRef = doc(db, "flats", flatId);
        const flatSnap = await getDoc(flatRef);

        if (!flatSnap.exists()) {
          console.log("Apartamentul nu a fost găsit.");
          setFlat(null);
          setLoading(false);
          return;
        }

        const flatData = { id: flatSnap.id, ...flatSnap.data() };
        setFlat(flatData);

        const isOwner = currentUser.uid === flatData.ownerUid;
        if (!isOwner) {
          setLoading(false);
          return;
        }

        const messagesQuery = query(
          collection(db, "messages"),
          where("flatId", "==", flatId),
          orderBy("createdAt", "desc")
        );
        const messagesSnap = await getDocs(messagesQuery);
        const messagesData = messagesSnap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMessages(messagesData);

        const updates = [];
        messagesSnap.forEach((messageDoc) => {
          if (messageDoc.data().isRead === false) {
            updates.push(updateDoc(messageDoc.ref, { isRead: true }));
          }
        });
        await Promise.all(updates);
      } catch (error) {
        console.error("Eroare la încărcarea datelor:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [flatId, currentUser]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress color="inherit" />
      </Box>
    );
  }

  if (!flat) {
    return (
      <Container>
        <Typography sx={{ textAlign: "center", mt: 4, color: "white" }}>
          Apartamentul nu a fost găsit sau nu aveți acces.
        </Typography>
        <Box sx={{ textAlign: "center", mt: 2 }}>
          <Button variant="contained" onClick={() => navigate(-1)}>
            Înapoi
          </Button>
        </Box>
      </Container>
    );
  }

  const isOwner = currentUser && currentUser.uid === flat.ownerUid;

  return (
    <Container sx={{ mt: 4, mb: 4 }}>
      <Card
        sx={{
          backgroundColor: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(5px)",
        }}
      >
        <CardContent>
          <Typography variant="h4" gutterBottom>
            {flat.streetName}, {flat.city}
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h6">Preț: {flat.rentPrice} € / lună</Typography>
          <Typography>Suprafață: {flat.areaSize} mp</Typography>
          <Typography>An construcție: {flat.yearBuilt}</Typography>
          <Typography>Aer condiționat: {flat.hasAC ? "Da" : "Nu"}</Typography>
          <Typography>
            Disponibil de la:{" "}
            {flat.dateAvailable
              ? new Date(flat.dateAvailable).toLocaleDateString("ro-RO")
              : "Nespecificat"}
          </Typography>
        </CardContent>
      </Card>

      {isOwner && (
        <Box sx={{ mt: 4 }}>
          <Typography
            variant="h5"
            gutterBottom
            sx={{ color: "white", textShadow: "1px 1px 2px #000" }}
          >
            Mesaje Primite
          </Typography>
          {messages.length > 0 ? (
            messages.map((msg) => (
              <Card
                key={msg.id}
                sx={{
                  mb: 2,
                  backgroundColor: "rgba(255, 255, 255, 0.8)",
                  backdropFilter: "blur(5px)",
                }}
              >
                <CardContent>
                  <Typography variant="body1" sx={{ fontStyle: "italic" }}>
                    "{msg.content}"
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="caption">
                    De la: {msg.senderEmail} | Primit la:{" "}
                    {msg.createdAt.toDate().toLocaleString("ro-RO")}
                  </Typography>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card
              sx={{
                p: 2,
                backgroundColor: "rgba(255, 255, 255, 0.8)",
                backdropFilter: "blur(5px)",
              }}
            >
              <Typography sx={{ textAlign: "center" }}>
                Nu ai primit niciun mesaj pentru acest apartament.
              </Typography>
            </Card>
          )}
        </Box>
      )}

      <Button variant="contained" onClick={() => navigate(-1)} sx={{ mt: 4 }}>
        Înapoi la Listă
      </Button>
    </Container>
  );
};

export default FlatView;
