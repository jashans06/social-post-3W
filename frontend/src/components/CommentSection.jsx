import { useState } from "react";
import {
  Alert,
  Box,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import api from "../api/axios.js";
import { getTimeAgo } from "../utils/timeAgo.js";

function CommentSection({ post, onPostUpdated }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const comments = post.comments || [];
  const trimmedText = text.trim();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!trimmedText || sending) {
      return;
    }

    setSending(true);
    setErrorMessage("");

    try {
      const response = await api.post(`/posts/${post._id}/comment`, {
        text: trimmedText,
      });
      onPostUpdated(response.data);
      setText("");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to add your comment."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <Box
      sx={{
        mx: { xs: 1.5, sm: 2.5 },
        mb: { xs: 1.5, sm: 2.5 },
        p: { xs: 1.5, sm: 2 },
        border: 1,
        borderColor: "divider",
        borderRadius: "16px",
        bgcolor: "background.default",
      }}
    >
      <Stack spacing={1.5} sx={{ mb: 2 }}>
        {comments.map((comment, index) => (
          <Box key={`${comment.createdAt}-${index}`}>
            <Typography variant="body2">
              <Box
                component="span"
                sx={{ color: "primary.main", fontWeight: 700, mr: 1.25 }}
              >
                {comment.username}
              </Box>
              <Box
                component="span"
                sx={{ color: "text.primary", fontWeight: 500 }}
              >
                {comment.text}
              </Box>
            </Typography>
            <Typography
              variant="caption"
              sx={{
                display: "block",
                mt: 0.25,
                color: "text.secondary",
                fontWeight: 400,
              }}
            >
              {getTimeAgo(comment.createdAt)}
            </Typography>
          </Box>
        ))}
        {comments.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            No comments yet.
          </Typography>
        )}
      </Stack>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 1.5 }}>
          {errorMessage}
        </Alert>
      )}

      <Stack
        component="form"
        direction="row"
        spacing={1}
        alignItems="center"
        onSubmit={handleSubmit}
      >
        <TextField
          fullWidth
          size="small"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write a comment..."
          inputProps={{ "aria-label": "Write a comment" }}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: "14px",
              bgcolor: "background.paper",
            },
          }}
        />
        <IconButton
          type="submit"
          aria-label="Send comment"
          disabled={!trimmedText || sending}
          sx={{
            flexShrink: 0,
            width: 44,
            height: 44,
            bgcolor: "primary.main",
            color: "primary.contrastText",
            "&:hover": { bgcolor: "primary.dark" },
            "&.Mui-disabled": {
              bgcolor: "action.disabledBackground",
              color: "action.disabled",
            },
          }}
        >
          <SendRoundedIcon />
        </IconButton>
      </Stack>
    </Box>
  );
}

export default CommentSection;