import React from 'react';
import { Snackbar, Alert } from '@mui/material';

const Notification = ({ notify, setNotify }) => {
    const handleClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setNotify({ ...notify, isOpen: false });
    };

    return (
        <Snackbar
            open={notify.isOpen}
            autoHideDuration={3000}
            onClose={handleClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
            <Alert onClose={handleClose} severity={notify.type || 'info'}>
                {notify.message}
            </Alert>
        </Snackbar>
    );
};

export default Notification;