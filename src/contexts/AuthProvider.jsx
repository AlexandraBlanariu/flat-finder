// Calea: src/contexts/AuthProvider.jsx

import React, { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase";
import { AuthContext } from "./auth-context.js"; // <<<--- IMPORTUL CARE LIPSEA
import { collection, query, where, onSnapshot } from "firebase/firestore";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeChat, setActiveChat] = useState(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    let unsubscribeMessages;
    if (currentUser) {
      const messagesQuery = query(
        collection(db, "messages"),
        where("ownerUid", "==", currentUser.uid),
        where("isRead", "==", false)
      );
      unsubscribeMessages = onSnapshot(messagesQuery, (querySnapshot) => {
        querySnapshot.docChanges().forEach((change) => {
          if (change.type === "added") {
            const newMessage = change.doc.data();
            const messageTime = newMessage.createdAt.toDate();
            const now = new Date();
            if ((now.getTime() - messageTime.getTime()) < 15000) {
              setActiveChat({ 
                flatId: newMessage.flatId, 
                ownerUid: newMessage.ownerUid 
              });
            }
          }
        });
      });
    }
    return () => { if (unsubscribeMessages) unsubscribeMessages(); };
  }, [currentUser]);

  const value = {
    currentUser,
    loading,
    activeChat,
    setActiveChat,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}