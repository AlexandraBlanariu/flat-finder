import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import {
  TextField,
  Button,
  Container,
  Typography,
  Box,
  Link,
  Divider,
  Snackbar,
  Alert,
} from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const navigate = useNavigate();
  const [notify, setNotify] = useState({
    isOpen: false,
    message: "",
    type: "info",
  });

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Format de email invalid")
      .required("Câmp obligatoriu"),
    password: Yup.string()
      .min(6, "Parola trebuie să aibă cel puțin 6 caractere")
      .matches(/[a-zA-Z]/, "Parola trebuie să conțină litere")
      .matches(/[0-9]/, "Parola trebuie să conțină cifre")
      .matches(/[^a-zA-Z0-9]/, "Parola trebuie să conțină un caracter special")
      .required("Câmp obligatoriu"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password"), null], "Parolele nu se potrivesc")
      .required("Câmp obligatoriu"),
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
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      birthDate: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
        const user = userCredential.user;
        await setDoc(doc(db, "users", user.uid), {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          birthDate: values.birthDate,
        });
        navigate("/");
      } catch (error) {
        console.error("Eroare la înregistrare:", error);
        setNotify({
          isOpen: true,
          message:
            "A apărut o eroare. Email-ul este posibil să fie deja folosit.",
          type: "error",
        });
      }
      setSubmitting(false);
    },
  });

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const userDocRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(userDocRef);
      if (!docSnap.exists()) {
        await setDoc(userDocRef, {
          firstName: user.displayName.split(" ")[0] || "",
          lastName: user.displayName.split(" ").slice(1).join(" ") || "",
          email: user.email,
          birthDate: "",
        });
      }
      navigate("/");
    } catch (error) {
      console.error("Eroare la autentificarea cu Google:", error);
      setNotify({
        isOpen: true,
        message: "A apărut o eroare la autentificarea cu Google.",
        type: "error",
      });
    }
  };

  return (
    <>
      <Container component="main" maxWidth="xs">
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
            Înregistrare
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
              id="email"
              name="email"
              label="Email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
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
            <TextField
              fullWidth
              id="password"
              name="password"
              label="Parolă"
              type="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password && Boolean(formik.errors.password)}
              helperText={formik.touched.password && formik.errors.password}
              margin="normal"
            />
            <TextField
              fullWidth
              id="confirmPassword"
              name="confirmPassword"
              label="Confirmă Parola"
              type="password"
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.confirmPassword &&
                Boolean(formik.errors.confirmPassword)
              }
              helperText={
                formik.touched.confirmPassword && formik.errors.confirmPassword
              }
              margin="normal"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={formik.isSubmitting}
              sx={{ mt: 3, mb: 2 }}
            >
              Înregistrare
            </Button>

            <Divider sx={{ my: 2 }}>SAU</Divider>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<GoogleIcon />}
              onClick={handleGoogleSignIn}
            >
              Continuă cu Google
            </Button>

            <Typography variant="body2" align="center" sx={{ mt: 2 }}>
              Aveți deja cont?{" "}
              <Link
                href="/login"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/login");
                }}
                sx={{ cursor: "pointer", fontWeight: "bold" }}
              >
                Autentificați-vă
              </Link>
            </Typography>
          </Box>
        </Box>
      </Container>
      <Snackbar
        open={notify.isOpen}
        autoHideDuration={4000}
        onClose={() => setNotify({ ...notify, isOpen: false })}
      >
        <Alert
          onClose={() => setNotify({ ...notify, isOpen: false })}
          severity={notify.type}
        >
          {notify.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Register;
