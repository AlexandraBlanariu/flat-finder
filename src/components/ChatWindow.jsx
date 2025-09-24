// Calea: src/components/ChatWindow.jsx

import React, { useState, useEffect, useContext } from 'react';
import { db } from '../firebase';
// --- AICI ESTE MODIFICAREA CHEIE ---
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc, addDoc } from 'firebase/firestore';
import { AuthContext } from '../contexts/auth-context.js';
import { 
    Card, Box, Typography, IconButton, CardContent, 
    TextField, Button, CircularProgress, CardActions, Divider 
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const ChatWindow = ({ chatInfo, onClose }) => {
    const { currentUser } = useContext(AuthContext);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newMessage, setNewMessage] = useState('');

    useEffect(() => {
        if (!chatInfo || !currentUser) return;
        
        const messagesQuery = query(
            collection(db, "messages"),
            where("flatId", "==", chatInfo.flatId),
            orderBy("createdAt", "asc")
        );

        const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
            const messagesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setMessages(messagesData);
            setLoading(false);

            if (currentUser.uid === chatInfo.ownerUid) {
                snapshot.docs.forEach(messageDoc => {
                    if(messageDoc.data().isRead === false) {
                        updateDoc(doc(db, "messages", messageDoc.id), { isRead: true });
                    }
                });
            }
        }, (error) => {
            console.error("Eroare la onSnapshot:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [chatInfo, currentUser]);

    const handleSendMessage = async () => {
        if (newMessage.trim() === '' || !chatInfo) return;
        try {
            await addDoc(collection(db, "messages"), {
                content: newMessage,
                flatId: chatInfo.flatId,
                ownerUid: chatInfo.ownerUid,
                senderUid: currentUser.uid,
                senderEmail: currentUser.email,
                createdAt: new Date(),
                isRead: false,
            });
            setNewMessage('');
        } catch (error) {
            console.error("Eroare la trimiterea mesajului:", error);
        }
    };

    if (!chatInfo) return null;

    return (
         <Card sx={{
            position: 'fixed', bottom: 0, right: '20px', width: '350px', zIndex: 1300,
            boxShadow: 6, borderRadius: '8px 8px 0 0', display: 'flex', flexDirection: 'column'
         }}>
             <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, backgroundColor: 'primary.main', color: 'white' }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold', ml: 1 }}>Conversație</Typography>
                <IconButton onClick={onClose} size="small" sx={{ color: 'white' }}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </Box>
            <CardContent sx={{ height: '300px', overflowY: 'auto', p: 1, flexGrow: 1 }}>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <CircularProgress size={24} />
                    </Box>
                ) : messages.length === 0 ? (
                    <Typography variant="caption" sx={{ textAlign: 'center', display: 'block', mt: 2 }}>
                        Fii primul care trimite un mesaj!
                    </Typography>
                ) : (
                    messages.map(msg => (
                        <Box key={msg.id} sx={{
                            mb: 1, p: 1, borderRadius: 2,
                            backgroundColor: msg.senderUid === currentUser.uid ? 'primary.light' : '#f0f0f0',
                            color: msg.senderUid === currentUser.uid ? 'white' : 'black',
                            ml: msg.senderUid === currentUser.uid ? 'auto' : 0,
                            mr: msg.senderUid === currentUser.uid ? 0 : 'auto',
                            maxWidth: '80%',
                        }}>
                            <Typography variant="body2">{msg.content}</Typography>
                            <Typography variant="caption" sx={{ display: 'block', textAlign: 'right', opacity: 0.7 }}>
                                {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                            </Typography>
                        </Box>
                    ))
                )}
            </CardContent>
            
            <Divider />
            <CardActions sx={{ p: 1 }}>
                <TextField 
                    fullWidth 
                    size="small" 
                    variant="standard"
                    label="Scrie un mesaj..." 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                />
                <Button variant="contained" size="small" onClick={handleSendMessage} sx={{ ml: 1 }}>
                    Trimite
                </Button>
            </CardActions>
        </Card>
    );
};

export default ChatWindow;