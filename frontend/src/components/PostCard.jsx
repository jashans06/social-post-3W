import { useState } from "react";
import {
  Avatar,
  Box,
  Card,
  CardActions,
  CardContent,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { getTimeAgo } from "../utils/timeAgo.js";
import CommentSection from "./CommentSection.jsx";

function PostCard({ post, onPostUpdated }) {
  const { user } = useAuth();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [likePending, setLikePending] = useState(false);
  const [likeError, setLikeError] = useState("");
  const username = post.username || "User";
  const userLiked = (post.likes || []).includes(user?.username);

  const toggleLike = async () => {
    if (likePending) {
      return;
    }

    const previousPost = post;
    const optimisticPost = {
      ...post,
      likes: userLiked
        ? post.likes.filter((likedBy) => likedBy !== user.username)
        : [...(post.likes || []), user.username],
    };

    setLikeError("");
    setLikePending(true);
    onPostUpdated(optimisticPost);

    try {
      const response = await api.put(`/posts/${post._id}/like`);
      onPostUpdated(response.data);
    } catch (error) {
      onPostUpdated(previousPost);
      setLikeError(
        error.response?.data?.message || "Unable to update your like."
      );
    } finally {
      setLikePending(false);
    }
  };

  return (
    <Card sx={{ overflow: "hidden", borderRadius: "20px" }}>
      <CardContent sx={{ pb: 1 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar
            sx={{
              width: 44,
              height: 44,
              bgcolor: "primary.main",
              fontWeight: 700,
            }}
          >
            {username.trim().charAt(0).toUpperCase() || "U"}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography fontWeight={700}>{username}</Typography>
            <Typography variant="caption" color="text.secondary">
              {getTimeAgo(post.createdAt)}
            </Typography>
          </Box>
        </Stack>

        {post.text && (
          <Typography
            sx={{ mt: 2, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
          >
            {post.text}
          </Typography>
        )}
      </CardContent>

      {post.image && (
        <Box
          component="img"
          src={post.image}
          alt={`Post by ${username}`}
          sx={{
            display: "block",
            width: "100%",
            maxHeight: 500,
            objectFit: "contain",
            bgcolor: "background.default",
          }}
        />
      )}

      <CardActions sx={{ px: 2, py: 1 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Stack direction="row" spacing={0.5} alignItems="center">
            <IconButton
              aria-label={userLiked ? "Unlike post" : "Like post"}
              onClick={toggleLike}
              disabled={likePending}
              size="small"
              sx={{ color: userLiked ? "#ef5350" : "text.secondary" }}
            >
              {userLiked ? (
                <FavoriteRoundedIcon />
              ) : (
                <FavoriteBorderRoundedIcon />
              )}
            </IconButton>
            <Typography variant="body2" color="text.secondary">
              {(post.likes || []).length}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={0.5} alignItems="center">
            <IconButton
              aria-label="Toggle comments"
              aria-expanded={commentsOpen}
              onClick={() => setCommentsOpen((open) => !open)}
              size="small"
              sx={{ color: "text.secondary" }}
            >
              <ChatBubbleOutlineRoundedIcon />
            </IconButton>
            <Typography variant="body2" color="text.secondary">
              {(post.comments || []).length}
            </Typography>
          </Stack>
        </Stack>
      </CardActions>

      {likeError && (
        <Typography
          role="alert"
          variant="caption"
          color="error"
          sx={{ display: "block", px: 2, pb: 1 }}
        >
          {likeError}
        </Typography>
      )}

      {commentsOpen && (
        <CommentSection post={post} onPostUpdated={onPostUpdated} />
      )}
    </Card>
  );
}

export default PostCard;