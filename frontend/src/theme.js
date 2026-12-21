import { createTheme } from "@mui/material/styles";

const colors = {
  background: "#0a0e1a",
  paper: "#0f1424",
  border: "#2a3350",
  borderHover: "#3a496d",
  primary: "#1e88e5",
  muted: "#8b93a7",
  white: "#ffffff",
  error: "#ef5350",
};

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: colors.primary,
    },
    error: {
      main: colors.error,
    },
    background: {
      default: colors.background,
      paper: colors.paper,
    },
    text: {
      primary: colors.white,
      secondary: colors.muted,
    },
    divider: colors.border,
  },
  typography: {
    fontFamily: '"Inter", Arial, sans-serif',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 800 },
    h3: { fontWeight: 800 },
    h4: { fontWeight: 800 },
    h5: { fontWeight: 800 },
    h6: { fontWeight: 700 },
    button: { fontWeight: 600, textTransform: "none" },
  },
  shape: {
    borderRadius: 24,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: (currentTheme) => ({
        ":root": {
          "--social-background": currentTheme.palette.background.default,
          "--social-paper": currentTheme.palette.background.paper,
          "--social-border": currentTheme.palette.divider,
          "--social-primary": currentTheme.palette.primary.main,
          "--social-muted": currentTheme.palette.text.secondary,
          "--social-text": currentTheme.palette.text.primary,
        },
        "html, body, #root": {
          minHeight: "100%",
        },
        body: {
          margin: 0,
          minWidth: 320,
          backgroundColor: currentTheme.palette.background.default,
          color: currentTheme.palette.text.primary,
          fontFamily: currentTheme.typography.fontFamily,
        },
        "*": {
          scrollbarColor: `${currentTheme.palette.divider} ${currentTheme.palette.background.default}`,
          scrollbarWidth: "thin",
        },
        "*::-webkit-scrollbar": {
          width: 8,
          height: 8,
        },
        "*::-webkit-scrollbar-track": {
          backgroundColor: currentTheme.palette.background.default,
        },
        "*::-webkit-scrollbar-thumb": {
          backgroundColor: currentTheme.palette.divider,
          borderRadius: 8,
        },
      }),
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: colors.background,
          backgroundImage: "none",
          borderBottom: `1px solid ${colors.border}`,
          boxShadow: "none",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 600,
          textTransform: "none",
          boxShadow: "none",
        },
        outlined: {
          borderColor: `${colors.primary}99`,
          color: colors.primary,
          "&:hover": {
            borderColor: colors.primary,
            backgroundColor: `${colors.primary}12`,
          },
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: {
          borderRadius: "50%",
          boxShadow: `0 0 22px ${colors.primary}55`,
          transition: "transform 160ms ease, box-shadow 160ms ease",
          "&:hover": {
            transform: "scale(1.06)",
            boxShadow: `0 0 28px ${colors.primary}66`,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: colors.paper,
          border: `1px solid ${colors.border}`,
          borderRadius: 24,
          boxShadow: "none",
          transition: "border-color 160ms ease",
          "&:hover": {
            borderColor: colors.borderHover,
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: colors.paper,
          border: `1px solid ${colors.border}`,
          borderRadius: 24,
          boxShadow: "none",
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: colors.paper,
          border: `1px solid ${colors.border}`,
          borderRadius: 18,
          boxShadow: "none",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: colors.background,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.border,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.primary,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.primary,
            borderWidth: 1,
          },
        },
        input: {
          "&::placeholder": {
            color: colors.muted,
            opacity: 1,
          },
        },
      },
    },
  },
});

export default theme;
