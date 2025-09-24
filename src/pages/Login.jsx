import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import {
  TextField,
  Button,
  Container,
  Typography,
  Link,
  Box,
  Modal,
  Divider,
  Snackbar,
  Alert,
} from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import { useNavigate } from "react-router-dom";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
};

const Login = () => {
  const navigate = useNavigate();
  const [openModal, setOpenModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [notify, setNotify] = useState({
    isOpen: false,
    message: "",
    type: "info",
  });

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Format de email invalid")
      .required("Câmp obligatoriu"),
    password: Yup.string().required("Câmp obligatoriu"),
  });

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await signInWithEmailAndPassword(auth, values.email, values.password);
        navigate("/");
      } catch (error) {
        console.error("Eroare la autentificare:", error);
        setNotify({
          isOpen: true,
          message: "Email-ul sau parola sunt incorecte.",
          type: "error",
        });
      }
      setSubmitting(false);
    },
  });

  const handlePasswordReset = async () => {
    if (!resetEmail) {
      return setNotify({
        isOpen: true,
        message: "Te rog introdu o adresă de email.",
        type: "warning",
      });
    }
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setNotify({
        isOpen: true,
        message: "Un link de resetare a fost trimis la adresa ta de email.",
        type: "success",
      });
      setOpenModal(false);
      setResetEmail("");
    } catch (error) {
      console.error("Eroare la trimiterea email-ului de resetare:", error);
      setNotify({
        isOpen: true,
        message:
          "A apărut o eroare. Verifică dacă adresa de email este corectă.",
        type: "error",
      });
    }
  };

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
            Autentificare
          </Typography>
          <Box
            component="form"
            onSubmit={formik.handleSubmit}
            sx={{ mt: 1, width: "100%" }}
          >
            <TextField
              fullWidth
              id="email"
              name="email"
              label="Adresă de Email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
              margin="normal"
              autoComplete="email"
              autoFocus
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
              autoComplete="current-password"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={formik.isSubmitting}
              sx={{ mt: 3, mb: 2 }}
            >
              Autentificare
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

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                mt: 2,
                alignItems: "center",
                width: "100%",
              }}
            >
              <Typography variant="body2">
                <Link
                  component="button"
                  type="button"
                  variant="body2"
                  onClick={() => setOpenModal(true)}
                  sx={{ cursor: "pointer" }}
                >
                  Am uitat parola
                </Link>
              </Typography>
              <Typography variant="body2">
                <Link
                  href="/register"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/register");
                  }}
                  sx={{ cursor: "pointer", fontWeight: "bold" }}
                >
                  Înregistrați-vă
                </Link>
              </Typography>
            </Box>
          </Box>
        </Box>
        <Modal open={openModal} onClose={() => setOpenModal(false)}>
          <Box sx={modalStyle}>
            <Typography variant="h6" component="h2">
              Resetează Parola
            </Typography>
            <TextField
              fullWidth
              margin="normal"
              label="Introdu adresa de email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              autoFocus
            />
            <Button
              fullWidth
              variant="contained"
              onClick={handlePasswordReset}
              sx={{ mt: 2 }}
            >
              Trimite Link de Resetare
            </Button>
          </Box>
        </Modal>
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

export default Login;
