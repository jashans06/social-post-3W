import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#1e88e5",
    },
    background: {
      default: "#0b1120",
      paper: "#111a2e",
    },
    text: {
      primary: "#ffffff",
      secondary: "#aab4c3",
    },
    divider: "#1f2a44",
  },
  typography: {
    fontFamily: "Roboto, Arial, sans-serif",
  },
  shape: {
    borderRadius: 20,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: "none",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #1f2a44",
        },
      },
    },
  },
});

export default theme;
