import React, { useState, useEffect, useContext } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { AuthContext } from "../contexts/auth-context.js";
import {
  TextField,
  Button,
  Container,
  Typography,
  Box,
  FormControlLabel,
  CircularProgress,
  Switch,
  Snackbar,
  Alert,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

const EditFlat = () => {
  const navigate = useNavigate();
  const { flatId } = useParams();
  const { currentUser } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState({
    isOpen: false,
    message: "",
    type: "info",
  });

  const validationSchema = Yup.object({
    city: Yup.string().required("Orașul este obligatoriu"),
    streetName: Yup.string().required("Numele străzii este obligatoriu"),
    streetNumber: Yup.number()
      .positive("Numărul trebuie să fie pozitiv")
      .required("Numărul este obligatoriu"),
    areaSize: Yup.number()
      .positive("Suprafața trebuie să fie pozitivă")
      .required("Suprafața este obligatorie"),
    rooms: Yup.number()
      .positive("Numărul de camere trebuie să fie pozitiv")
      .integer("Trebuie să fie un număr întreg")
      .required("Numărul de camere este obligatoriu"),
    bathrooms: Yup.number()
      .positive("Numărul de băi trebuie să fie pozitiv")
      .integer("Trebuie să fie un număr întreg")
      .required("Numărul de băi este obligatoriu"),
    hasParking: Yup.boolean(),
    hasAC: Yup.boolean(),
    yearBuilt: Yup.number()
      .integer("Anul trebuie să fie întreg")
      .min(1800)
      .max(new Date().getFullYear())
      .required("Anul este obligatoriu"),
    rentPrice: Yup.number()
      .positive("Prețul trebuie să fie pozitiv")
      .required("Prețul este obligatoriu"),
    dateAvailable: Yup.date().required("Data este obligatorie"),
  });

  const formik = useFormik({
    initialValues: {
      city: "",
      streetName: "",
      streetNumber: "",
      areaSize: "",
      hasAC: false,
      yearBuilt: "",
      rentPrice: "",
      dateAvailable: "",
      rooms: "",
      bathrooms: "",
      hasParking: false,
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const flatRef = doc(db, "flats", flatId);
        await updateDoc(flatRef, values);
        setNotify({
          isOpen: true,
          message: "Apartament actualizat cu succes!",
          type: "success",
        });
        setTimeout(() => navigate("/my-flats"), 2000);
      } catch (error) {
        console.error("Eroare la actualizarea apartamentului:", error);
        setNotify({
          isOpen: true,
          message: "A apărut o eroare la actualizare.",
          type: "error",
        });
      }
      setSubmitting(false);
    },
  });

  useEffect(() => {
    const fetchFlatData = async () => {
      if (!currentUser || !flatId) {
        setLoading(false);
        return;
      }

      const flatRef = doc(db, "flats", flatId);
      const docSnap = await getDoc(flatRef);

      if (docSnap.exists()) {
        const flatData = docSnap.data();

        if (currentUser.uid === flatData.ownerUid) {
          if (
            flatData.dateAvailable &&
            typeof flatData.dateAvailable.toDate === "function"
          ) {
            const date = flatData.dateAvailable.toDate();
            flatData.dateAvailable = date.toISOString().split("T")[0];
          }

          const initialData = {
            city: "",
            streetName: "",
            streetNumber: "",
            areaSize: "",
            hasAC: false,
            yearBuilt: "",
            rentPrice: "",
            dateAvailable: "",
            rooms: "",
            bathrooms: "",
            hasParking: false,
            ...flatData,
          };
          formik.setValues(initialData);
        } else {
          setNotify({
            isOpen: true,
            message: "Nu aveți permisiunea să editați acest apartament.",
            type: "error",
          });
          navigate("/");
        }
      } else {
        setNotify({
          isOpen: true,
          message: "Apartamentul nu a fost găsit.",
          type: "error",
        });
        navigate("/");
      }
      setLoading(false);
    };

    fetchFlatData();
  }, [flatId, currentUser, navigate, formik]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress color="inherit" />
      </Box>
    );
  }

  return (
    <>
      <Container component="main" maxWidth="sm" sx={{ mt: 4, mb: 4 }}>
        <Box
          sx={{
            marginTop: 8,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            backgroundColor: "rgba(255, 255, 255, 0.7)",
            backdropFilter: "blur(5px)",
            padding: 3,
            borderRadius: 2,
            boxShadow: 3,
          }}
        >
          <Typography component="h1" variant="h5">
            Editează Apartamentul
          </Typography>
          <Box
            component="form"
            onSubmit={formik.handleSubmit}
            sx={{ mt: 3, width: "100%" }}
          >
            <TextField
              fullWidth
              name="city"
              label="Oraș"
              value={formik.values.city}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={formik.isSubmitting}
              sx={{ mt: 3, mb: 2 }}
            >
              Actualizează Apartament
            </Button>
          </Box>
        </Box>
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

export default EditFlat;
