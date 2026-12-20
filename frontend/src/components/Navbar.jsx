import { useState } from "react";
import {
  AppBar,
  Avatar,
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuAnchor, setMenuAnchor] = useState(null);
  const username = user?.username || "User";
  const avatarLetter = username.trim().charAt(0).toUpperCase() || "U";

  const closeMenu = () => setMenuAnchor(null);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "background.default",
        color: "text.primary",
      }}
    >
      <Toolbar sx={{ width: "100%", maxWidth: 1200, minHeight: 72, mx: "auto" }}>
        <Typography
          component="h1"
          variant="h4"
          sx={{ flexGrow: 1, fontWeight: 800, letterSpacing: "-0.04em" }}
        >
          Social
        </Typography>
        <Box>
          <IconButton
            aria-label="Open account menu"
            aria-controls={menuAnchor ? "account-menu" : undefined}
            aria-haspopup="true"
            onClick={(event) => setMenuAnchor(event.currentTarget)}
            sx={{
              p: "2px",
              background: (currentTheme) =>
                `linear-gradient(135deg, ${currentTheme.palette.primary.light}, ${currentTheme.palette.primary.dark})`,
              "&:hover": { background: "primary.main" },
            }}
          >
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: "background.paper",
                color: "text.primary",
                fontWeight: 700,
                border: "2px solid",
                borderColor: "background.default",
              }}
            >
              {avatarLetter}
            </Avatar>
          </IconButton>
          <Menu
            id="account-menu"
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={closeMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            transitionDuration={180}
            sx={{
              "& .MuiPaper-root": {
                mt: 1.5,
                minWidth: 240,
                p: 1,
              },
            }}
          >
            <Stack spacing={0.25} sx={{ px: 1.5, py: 1.25 }}>
              <Typography fontWeight={700}>{username}</Typography>
              <Typography variant="body2" color="text.secondary">
                {user?.email}
              </Typography>
            </Stack>
            <Divider sx={{ my: 0.5 }} />
            <MenuItem onClick={handleLogout} sx={{ borderRadius: "12px", py: 1 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <LogoutRoundedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Logout</ListItemText>
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;