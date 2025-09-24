import React from "react";
import { Box, Typography } from "@mui/material";

const WelcomeBanner = () => {
  const welcomeText = "Welcome!";

  return (
    <Box sx={{ py: 2, textAlign: "center", overflow: "hidden" }}>
      <Typography
        variant="h1"
        component="h1"
        sx={{
          color: "white",
          fontFamily: "'Dancing Script', cursive",
          textShadow: "2px 2px 8px rgba(0,0,0,0.7)",
          minHeight: { xs: "100px", sm: "140px" },
          fontSize: { xs: "4rem", sm: "6rem" },
        }}
      >
        {welcomeText.split("").map((char, index) => (
          <span
            key={index}
            style={{
              display: "inline-block",
              animation: `fadeInUp 0.5s ease-out forwards`,
              animationDelay: `${index * 0.1}s`,
              opacity: 0,
            }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </Typography>
    </Box>
  );
};

export default WelcomeBanner;
