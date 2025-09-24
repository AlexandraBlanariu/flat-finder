import React from 'react';
import { Box, Typography, TextField, Slider, FormControlLabel, Switch } from '@mui/material';

function priceLabelFormat(value) {
    return `${value.toLocaleString()} €`;
}

const FilterSidebar = ({ filters, setFilters }) => {
    const handleFilterChange = (event) => {
        const { name, value, type, checked } = event.target;
        const newValue = type === 'checkbox' ? checked : value;
        setFilters(prevFilters => ({
            ...prevFilters,
            [name]: newValue,
        }));
    };

    const handlePriceChange = (event, newValue) => {
        setFilters(prevFilters => ({
            ...prevFilters,
            priceRange: newValue,
        }));
    };

    return (
        <Box
            sx={{
                p: 2, backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(5px)',
                borderRadius: 2, boxShadow: 3, height: 'fit-content',
            }}
        >
            <Typography variant="h6" gutterBottom>Filtre Avansate</Typography>

            <Box sx={{ mb: 3 }}>
                <Typography gutterBottom variant="body2" sx={{ fontWeight: 'bold' }}>An Construcție</Typography>
                <TextField name="yearStart" label="Construit după anul" type="number" size="small" variant="outlined" value={filters.yearStart || ''} onChange={handleFilterChange} fullWidth />
            </Box>

            <Box sx={{ mb: 3 }}>
                <Typography gutterBottom variant="body2" sx={{ fontWeight: 'bold' }}>Interval Preț</Typography>
                <Slider name="priceRange" value={filters.priceRange} onChange={handlePriceChange} valueLabelDisplay="auto" valueLabelFormat={priceLabelFormat} min={0} max={5000} step={50} sx={{ mx: 1, width: 'calc(100% - 16px)' }} />
                <Typography variant="body2" align="center">{priceLabelFormat(filters.priceRange[0])} - {priceLabelFormat(filters.priceRange[1])}</Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
                <Typography gutterBottom variant="body2" sx={{ fontWeight: 'bold' }}>Număr Băi</Typography>
                <TextField
                    name="bathrooms"
                    label="Număr minim de băi"
                    type="number"
                    size="small"
                    fullWidth
                    variant="outlined"
                    value={filters.bathrooms || ''}
                    onChange={handleFilterChange}
                />
            </Box>

            <Box>
                <FormControlLabel
                    name="hasParking"
                    control={<Switch checked={filters.hasParking || false} onChange={handleFilterChange} />}
                    label={<Typography variant="body2">Are Parcare</Typography>}
                />
            </Box>
        </Box>
    );
};

export default FilterSidebar;