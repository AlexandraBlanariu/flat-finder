

import React, { useContext } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../firebase";
import { AuthContext } from "../contexts/auth-context.js";
import {
  TextField,
  Button,
  Container,
  Typography,
  Box,
  FormControlLabel,
  Grid,
  Switch,
  Snackbar,
  Alert,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

const NewFlat = () => {
  const navigate = useNavigate();
  const { currentUser } = useContext(AuthContext);
  const [notify, setNotify] = React.useState({ isOpen: false, message: '', type: 'info' });

  const validationSchema = Yup.object({
    city: Yup.string().required("Orașul este obligatoriu"),
    streetName: Yup.string().required("Numele străzii este obligatoriu"),
    streetNumber: Yup.number().positive("Numărul trebuie să fie pozitiv").required("Numărul este obligatoriu"),
    areaSize: Yup.number().positive("Suprafața trebuie să fie pozitivă").required("Suprafața este obligatorie"),
    rooms: Yup.number().positive("Numărul de camere trebuie să fie pozitiv").integer("Trebuie să fie un număr întreg").required("Numărul de camere este obligatoriu"),
    bathrooms: Yup.number().positive("Numărul de băi trebuie să fie pozitiv").integer("Trebuie să fie un număr întreg").required("Numărul de băi este obligatoriu"),
    hasParking: Yup.boolean(),
    hasAC: Yup.boolean(),
    yearBuilt: Yup.number().integer("Anul trebuie să fie întreg").min(1800, "Anul pare prea vechi").max(new Date().getFullYear(), "Anul nu poate fi în viitor").required("Anul este obligatoriu"),
    rentPrice: Yup.number().positive("Prețul trebuie să fie pozitiv").required("Prețul este obligatoriu"),
    dateAvailable: Yup.date().required("Data este obligatorie"),
  });

  const formik = useFormik({
    initialValues: {
      city: "", streetName: "", streetNumber: "", areaSize: "", rooms: "",
      hasAC: false, yearBuilt: "", rentPrice: "", dateAvailable: "",
      bathrooms: "", hasParking: false,
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      if (!currentUser) {
        setNotify({ isOpen: true, message: 'Trebuie să fii logat!', type: 'error' });
        setSubmitting(false);
        return;
      }
      try {
        await addDoc(collection(db, "flats"), {
          ...values,
          ownerUid: currentUser.uid,
          ownerEmail: currentUser.email,
          createdAt: new Date(),
        });
        setNotify({ isOpen: true, message: 'Apartament adăugat cu succes!', type: 'success' });
        resetForm();
        setTimeout(() => navigate("/"), 2000); 
      } catch (error) {
        console.error("Eroare la adăugarea apartamentului:", error);
        setNotify({ isOpen: true, message: 'A apărut o eroare. Vă rugăm încercați din nou.', type: 'error' });
      }
      setSubmitting(false);
    },
  });

  return (
    <>
      <Container component="main" maxWidth="sm">
        <Box
          sx={{
            marginTop: 8, display: "flex", flexDirection: "column", alignItems: "center",
            backgroundColor: "rgba(255, 255, 255, 0.7)", backdropFilter: "blur(5px)",
            padding: 3, borderRadius: 2, boxShadow: 3,
          }}
        >
          <Typography component="h1" variant="h5">
            Adaugă un Apartament Nou
          </Typography>
          <Box component="form" onSubmit={formik.handleSubmit} sx={{ mt: 3, width: '100%' }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField fullWidth name="city" label="Oraș" value={formik.values.city} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.city && Boolean(formik.errors.city)} helperText={formik.touched.city && formik.errors.city} />
              </Grid>
              <Grid item xs={12} sm={8}>
                <TextField fullWidth name="streetName" label="Nume Stradă" value={formik.values.streetName} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.streetName && Boolean(formik.errors.streetName)} helperText={formik.touched.streetName && formik.errors.streetName} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth name="streetNumber" label="Număr" type="number" value={formik.values.streetNumber} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.streetNumber && Boolean(formik.errors.streetNumber)} helperText={formik.touched.streetNumber && formik.errors.streetNumber} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth name="areaSize" label="Suprafață (mp)" type="number" value={formik.values.areaSize} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.areaSize && Boolean(formik.errors.areaSize)} helperText={formik.touched.areaSize && formik.errors.areaSize} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth name="rooms" label="Număr Camere" type="number" value={formik.values.rooms} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.rooms && Boolean(formik.errors.rooms)} helperText={formik.touched.rooms && formik.errors.rooms} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth name="bathrooms" label="Număr Băi" type="number" value={formik.values.bathrooms} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.bathrooms && Boolean(formik.errors.bathrooms)} helperText={formik.touched.bathrooms && formik.errors.bathrooms} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth name="yearBuilt" label="An Construcție" type="number" value={formik.values.yearBuilt} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.yearBuilt && Boolean(formik.errors.yearBuilt)} helperText={formik.touched.yearBuilt && formik.errors.yearBuilt} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth name="rentPrice" label="Preț Chirie (€)" type="number" value={formik.values.rentPrice} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.rentPrice && Boolean(formik.errors.rentPrice)} helperText={formik.touched.rentPrice && formik.errors.rentPrice} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth name="dateAvailable" label="Disponibil de la" type="date" InputLabelProps={{ shrink: true }} value={formik.values.dateAvailable} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.dateAvailable && Boolean(formik.errors.dateAvailable)} helperText={formik.touched.dateAvailable && formik.errors.dateAvailable} />
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-around', my: 2 }}>
              <FormControlLabel control={<Switch name="hasAC" checked={formik.values.hasAC} onChange={formik.handleChange} />} label="Aer Condiționat" />
              <FormControlLabel control={<Switch name="hasParking" checked={formik.values.hasParking} onChange={formik.handleChange} />} label="Parcare" />
            </Box>

            <Button type="submit" fullWidth variant="contained" disabled={formik.isSubmitting} sx={{ mt: 3, mb: 2 }}>
              Salvează Apartament
            </Button>
          </Box>
        </Box>
      </Container>
      <Snackbar open={notify.isOpen} autoHideDuration={4000} onClose={() => setNotify({ ...notify, isOpen: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setNotify({ ...notify, isOpen: false })} severity={notify.type} sx={{ width: '100%' }}>
          {notify.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default NewFlat;