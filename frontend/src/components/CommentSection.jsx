import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import api from "../api/axios.js";
import { getTimeAgo } from "../utils/timeAgo.js";

function getLikedByMessage(likes) {
  if (likes.length === 0) {
    return "";
  }

  if (likes.length === 1) {
    return `Liked by ${likes[0]}`;
  }

  if (likes.length === 2) {
    return `Liked by ${likes[0]} and ${likes[1]}`;
  }

  const othersCount = likes.length - 2;
  const othersLabel = othersCount === 1 ? "other" : "others";
  return `Liked by ${likes[0]}, ${likes[1]} and ${othersCount} ${othersLabel}`;
}

function CommentSection({ post, onPostUpdated }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const comments = post.comments || [];
  const likes = post.likes || [];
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
    <Box sx={{ px: 2, pb: 2 }}>
      <Divider sx={{ mb: 2 }} />

      {likes.length > 0 && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", mb: 1.5 }}
        >
          {getLikedByMessage(likes)}
        </Typography>
      )}

      <Stack spacing={1.5} sx={{ mb: 2 }}>
        {comments.map((comment, index) => (
          <Box key={`${comment.createdAt}-${index}`}>
            <Typography variant="body2">
              <Box component="span" sx={{ fontWeight: 700, mr: 0.75 }}>
                {comment.username}
              </Box>
              {comment.text}
            </Typography>
            <Typography variant="caption" color="text.secondary">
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
        onSubmit={handleSubmit}
      >
        <TextField
          fullWidth
          size="small"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write a comment..."
          inputProps={{ "aria-label": "Write a comment" }}
        />
        <Button
          type="submit"
          variant="contained"
          endIcon={<SendRoundedIcon />}
          disabled={!trimmedText || sending}
        >
          Send
        </Button>
      </Stack>
    </Box>
  );
}

export default CommentSection;