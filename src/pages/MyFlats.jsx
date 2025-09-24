import React, { useState, useEffect, useContext, useCallback } from 'react'; 
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/auth-context.js';
import { collection, query, where, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Container, Typography, Grid, Card, CardContent, CardActions, Button, Box, CircularProgress, Snackbar, Alert } from '@mui/material';

const MyFlats = () => {
    const [myFlats, setMyFlats] = useState([]);
    const [loading, setLoading] = useState(true);
    const { currentUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const [notify, setNotify] = useState({ isOpen: false, message: '', type: 'info' });

    
    const fetchMyFlats = useCallback(async () => {
        if (!currentUser) {
            setLoading(false); 
            return;
        }
        setLoading(true);
        try {
            const q = query(collection(db, "flats"), where("ownerUid", "==", currentUser.uid));
            const querySnapshot = await getDocs(q);
            const flatsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setMyFlats(flatsData);
        } catch (error) {
            console.error("Eroare la preluarea apartamentelor mele:", error);
            setNotify({ isOpen: true, message: 'A apărut o eroare la încărcarea apartamentelor.', type: 'error' });
        } finally {
            setLoading(false);
        }
    }, [currentUser]); 

    
    useEffect(() => {
        fetchMyFlats();
    }, [fetchMyFlats]);

    const handleDelete = async (flatId) => {
        if (window.confirm("Ești sigur că vrei să ștergi acest apartament?")) {
            try {
                await deleteDoc(doc(db, "flats", flatId));
                setNotify({ isOpen: true, message: 'Apartament șters cu succes!', type: 'success' });
                fetchMyFlats(); 
            } catch (error) {
                console.error("Eroare la ștergerea apartamentului:", error);
                setNotify({ isOpen: true, message: 'A apărut o eroare la ștergere.', type: 'error' });
            }
        }
    };

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress color="inherit" /></Box>;
    }

    return (
        <>
            <Container sx={{ mt: 4, mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                    <Typography variant="h4" component="h1" sx={{ color: 'white', textShadow: '2px 2px 4px #000000' }}>
                        Apartamentele Mele
                    </Typography>
                    <Button variant="contained" onClick={() => navigate('/add-flat')}>
                        Adaugă un Apartament Nou
                    </Button>
                </Box>

                <Grid container spacing={3}>
                    {myFlats.length > 0 ? (
                        myFlats.map(flat => (
                            <Grid item key={flat.id} xs={12} sm={6} md={4}>
                                <Card sx={{ height: "100%", display: "flex", flexDirection: "column", backgroundColor: "rgba(255, 255, 255, 0.7)", backdropFilter: "blur(5px)" }}>
                                    <CardContent sx={{ flexGrow: 1 }}>
                                        <Typography variant="h6">{flat.streetName}, {flat.city}</Typography>
                                        <Typography color="text.secondary" sx={{ mt: 1, fontSize: '0.8rem' }}>
                                            {flat.rooms && <span>{flat.rooms} camere | </span>}
                                            Suprafață: {flat.areaSize} mp
                                        </Typography>
                                        <Typography variant="body1" sx={{ fontWeight: "bold", mt: 1 }}>Preț: {flat.rentPrice} €</Typography>
                                    </CardContent>
                                    <CardActions>
                                        <Button size="small" onClick={() => navigate(`/flat/${flat.id}`)}>Vezi Mesaje</Button>
                                        <Button size="small" onClick={() => navigate(`/edit-flat/${flat.id}`)}>Editare</Button>
                                        <Button size="small" color="error" onClick={() => handleDelete(flat.id)}>Ștergere</Button>
                                    </CardActions>
                                </Card>
                            </Grid>
                        ))
                    ) : (
                        <Grid item xs={12}>
                            <Card sx={{ p: 4, backgroundColor: "rgba(255, 255, 255, 0.7)", backdropFilter: "blur(5px)" }}>
                                <Typography sx={{ textAlign: "center" }}>
                                    Nu ai adăugat încă niciun apartament.
                                </Typography>
                            </Card>
                        </Grid>
                    )}
                </Grid>
            </Container>
            <Snackbar open={notify.isOpen} autoHideDuration={4000} onClose={() => setNotify({ ...notify, isOpen: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert onClose={() => setNotify({ ...notify, isOpen: false })} severity={notify.type} sx={{ width: '100%' }}>
                    {notify.message}
                </Alert>
            </Snackbar>
        </>
    );
};

export default MyFlats;