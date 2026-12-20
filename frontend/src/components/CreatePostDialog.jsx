import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddPhotoAlternateRoundedIcon from "@mui/icons-material/AddPhotoAlternateRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import api from "../api/axios.js";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

function CreatePostDialog({ open, onClose, onPostCreated }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const imageInput = useRef(null);
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!previewUrl) {
      return undefined;
    }

    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const clearImage = () => {
    setImageFile(null);
    setPreviewUrl("");
    if (imageInput.current) {
      imageInput.current.value = "";
    }
  };

  const resetForm = () => {
    setText("");
    clearImage();
    setErrorMessage("");
  };

  const handleClose = () => {
    if (sending) {
      return;
    }

    resetForm();
    onClose();
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      clearImage();
      setErrorMessage("Please choose an image file.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      clearImage();
      setErrorMessage("Image must be 2 MB or smaller.");
      return;
    }

    setErrorMessage("");
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!text.trim() && !imageFile) {
      return;
    }

    const formData = new FormData();
    formData.append("text", text.trim());
    if (imageFile) {
      formData.append("image", imageFile);
    }

    setSending(true);
    setErrorMessage("");

    try {
      const response = await api.post("/posts", formData);
      onPostCreated(response.data);
      resetForm();
      onClose();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to create your post."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      fullScreen={fullScreen}
      aria-labelledby="create-post-title"
      sx={{
        "& .MuiBackdrop-root": {
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          backgroundColor: (currentTheme) =>
            `${currentTheme.palette.background.default}b8`,
          transition:
            "backdrop-filter 180ms ease, background-color 180ms ease",
        },
      }}
    >
      <DialogTitle
        id="create-post-title"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: { xs: 2.5, sm: 3 },
          pt: 3,
          fontSize: "1.35rem",
          fontWeight: 800,
        }}
      >
        Create post
        <IconButton
          aria-label="Close dialog"
          onClick={handleClose}
          disabled={sending}
          edge="end"
        >
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: { xs: 2.5, sm: 3 }, py: 2 }}>
        {errorMessage && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMessage}
          </Alert>
        )}

        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={4}
          placeholder="What's on your mind?"
          value={text}
          onChange={(event) => setText(event.target.value)}
          inputProps={{ "aria-label": "What's on your mind?" }}
          sx={{
            "& .MuiOutlinedInput-root": { alignItems: "flex-start" },
          }}
        />

        <Box sx={{ mt: 2.5 }}>
          <Button
            component="label"
            variant="outlined"
            startIcon={<AddPhotoAlternateRoundedIcon />}
            disabled={sending}
          >
            Add Image
            <input
              ref={imageInput}
              hidden
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
          </Button>
        </Box>

        {previewUrl && (
          <Box sx={{ position: "relative", mt: 2 }}>
            <Box
              component="img"
              src={previewUrl}
              alt="Selected post"
              sx={{
                display: "block",
                width: "100%",
                maxHeight: 360,
                objectFit: "contain",
                borderRadius: "20px",
                bgcolor: "background.default",
              }}
            />
            <IconButton
              aria-label="Remove selected image"
              onClick={clearImage}
              disabled={sending}
              sx={{
                position: "absolute",
                top: 8,
                right: 8,
                bgcolor: "background.paper",
                border: 1,
                borderColor: "divider",
                "&:hover": { bgcolor: "background.default" },
              }}
            >
              <DeleteOutlineRoundedIcon />
            </IconButton>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: { xs: 2.5, sm: 3 }, pb: 3, pt: 1 }}>
        <Button onClick={handleClose} disabled={sending}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={sending || (!text.trim() && !imageFile)}
        >
          {sending ? (
            <>
              <CircularProgress size={18} color="inherit" sx={{ mr: 1 }} />
              Posting...
            </>
          ) : (
            "Post"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default CreatePostDialog;