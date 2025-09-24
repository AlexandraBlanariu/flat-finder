import React, { useState, useEffect, useContext } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { AuthContext } from "../contexts/auth-context.js";
import {
  Container,
  Box,
  Typography,
  CircularProgress,
  TextField,
  Button,
  Snackbar,
  Alert,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

const ProfileUpdate = () => {
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState({
    isOpen: false,
    message: "",
    type: "info",
  });

  const validationSchema = Yup.object({
    firstName: Yup.string()
      .min(2, "Prenumele trebuie să aibă cel puțin 2 caractere")
      .required("Câmp obligatoriu"),
    lastName: Yup.string()
      .min(2, "Numele trebuie să aibă cel puțin 2 caractere")
      .required("Câmp obligatoriu"),
    birthDate: Yup.date()
      .required("Câmp obligatoriu")
      .test("age", "Trebuie să aveți între 18 și 120 de ani", (value) => {
        if (!value) return false;
        const today = new Date();
        const birthDate = new Date(value);
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        return age >= 18 && age <= 120;
      }),
  });

  const formik = useFormik({
    initialValues: {
      firstName: "",
      lastName: "",
      birthDate: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const userDocRef = doc(db, "users", currentUser.uid);
        await updateDoc(userDocRef, {
          firstName: values.firstName,
          lastName: values.lastName,
          birthDate: values.birthDate,
        });
        setNotify({
          isOpen: true,
          message: "Profil actualizat cu succes!",
          type: "success",
        });
        setTimeout(() => navigate("/profile"), 2000);
      } catch (error) {
        console.error("Eroare la actualizarea profilului:", error);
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
    const fetchUserData = async () => {
      if (currentUser) {
        const userDocRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
          const userData = docSnap.data();

          const initialData = {
            firstName: userData.firstName || "",
            lastName: userData.lastName || "",
            birthDate: userData.birthDate || "",
          };
          formik.setValues(initialData);
        }
      }
      setLoading(false);
    };
    fetchUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress color="inherit" />
      </Box>
    );
  }

  return (
    <>
      <Container component="main" maxWidth="xs" sx={{ mt: 4, mb: 4 }}>
        <Box
          sx={{
            marginTop: 8,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: { xs: 2, sm: 3 },
            borderRadius: 2,
            boxShadow: "0 3px 5px 2px rgba(0, 0, 0, .1)",
            backgroundColor: "rgba(255, 255, 255, 0.7)",
            backdropFilter: "blur(5px)",
          }}
        >
          <Typography component="h1" variant="h5">
            Actualizează Profilul
          </Typography>
          <Box
            component="form"
            onSubmit={formik.handleSubmit}
            sx={{ mt: 3, width: "100%" }}
          >
            <TextField
              fullWidth
              id="firstName"
              name="firstName"
              label="Prenume"
              value={formik.values.firstName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.firstName && Boolean(formik.errors.firstName)
              }
              helperText={formik.touched.firstName && formik.errors.firstName}
              margin="normal"
            />
            <TextField
              fullWidth
              id="lastName"
              name="lastName"
              label="Nume"
              value={formik.values.lastName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.lastName && Boolean(formik.errors.lastName)}
              helperText={formik.touched.lastName && formik.errors.lastName}
              margin="normal"
            />
            <TextField
              fullWidth
              id="birthDate"
              name="birthDate"
              label="Data nașterii"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={formik.values.birthDate}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.birthDate && Boolean(formik.errors.birthDate)
              }
              helperText={formik.touched.birthDate && formik.errors.birthDate}
              margin="normal"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={formik.isSubmitting}
              sx={{ mt: 3, mb: 2 }}
            >
              Salvează Modificările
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

export default ProfileUpdate;
