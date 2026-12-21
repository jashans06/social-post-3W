import { useState } from "react";
import {
  Avatar,
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import MoreHorizRoundedIcon from "@mui/icons-material/MoreHorizRounded";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { getTimeAgo } from "../utils/timeAgo.js";
import CommentSection from "./CommentSection.jsx";

function PostCard({ post, onPostUpdated, onDelete }) {
  const { user } = useAuth();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [likePending, setLikePending] = useState(false);
  const [likeError, setLikeError] = useState("");
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const username = post.username || "User";
  const userLiked = (post.likes || []).includes(user?.username);
  const userId = user?.id || user?._id;
  const postUserId =
    typeof post.user === "object" ? post.user?._id || post.user?.id : post.user;
  const isOwner =
    userId && postUserId && String(userId) === String(postUserId);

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

  const openDeleteDialog = () => {
    setMenuAnchor(null);
    setDeleteError("");
    setDeleteDialogOpen(true);
  };

  const deletePost = async () => {
    if (deletePending) {
      return;
    }

    setDeletePending(true);
    setDeleteError("");

    try {
      await api.delete(`/posts/${post._id}`);
      setDeleteDialogOpen(false);
      onDelete(post._id);
    } catch (error) {
      setDeleteError(
        error.response?.data?.message || "Unable to delete this post."
      );
    } finally {
      setDeletePending(false);
    }
  };

  return (
    <Card
      sx={{
        overflow: "hidden",
        "&:hover": { borderColor: "primary.dark" },
      }}
    >
      <CardContent sx={{ p: { xs: 2, sm: 2.5 }, pb: "16px !important" }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 52,
              height: 52,
              flexShrink: 0,
              boxSizing: "border-box",
              display: "grid",
              placeItems: "center",
              borderRadius: "50%",
              p: "2px",
              background: (currentTheme) =>
                `linear-gradient(135deg, ${currentTheme.palette.primary.light}, ${currentTheme.palette.primary.dark})`,
            }}
          >
            <Avatar
              sx={{
                width: 48,
                height: 48,
                bgcolor: "background.default",
                color: "text.primary",
                border: "2px solid",
                borderColor: "background.paper",
                fontWeight: 700,
              }}
            >
              {username.trim().charAt(0).toUpperCase() || "U"}
            </Avatar>
          </Box>
          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Typography fontWeight={800} lineHeight={1.25}>
              {username}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {getTimeAgo(post.createdAt)}
            </Typography>
          </Box>
          {isOwner && (
            <IconButton
              aria-label="Post options"
              onClick={(event) => setMenuAnchor(event.currentTarget)}
              sx={{ color: "text.secondary" }}
            >
              <MoreHorizRoundedIcon />
            </IconButton>
          )}
        </Stack>

        {post.text && (
          <Typography
            sx={{
              mt: 2,
              fontSize: "1rem",
              lineHeight: 1.65,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            {post.text}
          </Typography>
        )}
      </CardContent>

      {post.image && (
        <Box sx={{ px: { xs: 2, sm: 2.5 }, pb: 2 }}>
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
              borderRadius: "20px",
            }}
          />
        </Box>
      )}

      <Divider />
      <CardActions
        sx={{
          minHeight: 64,
          px: { xs: 2, sm: 2.5 },
          py: 1,
          display: "flex",
          alignItems: "center",
        }}
      >
        <Stack direction="row" spacing={2.5} alignItems="center">
          <Stack
            direction="row"
            spacing={0.5}
            alignItems="center"
            sx={{ minHeight: 40 }}
          >
            <IconButton
              aria-label={userLiked ? "Unlike post" : "Like post"}
              onClick={toggleLike}
              disabled={likePending}
              sx={{
                color: userLiked ? "error.main" : "text.secondary",
                "& .MuiSvgIcon-root": { transition: "transform 140ms ease" },
                "&:active .MuiSvgIcon-root": { transform: "scale(1.2)" },
              }}
            >
              {userLiked ? (
                <FavoriteRoundedIcon />
              ) : (
                <FavoriteBorderRoundedIcon />
              )}
            </IconButton>
            <Typography
              component="span"
              variant="body2"
              color="text.secondary"
              sx={{ display: "inline-flex", alignItems: "center", minHeight: 40, lineHeight: 1 }}
            >
              {(post.likes || []).length}
            </Typography>
          </Stack>

          <Stack
            direction="row"
            spacing={0.5}
            alignItems="center"
            sx={{ minHeight: 40 }}
          >
            <IconButton
              aria-label="Toggle comments"
              aria-expanded={commentsOpen}
              onClick={() => setCommentsOpen((open) => !open)}
              sx={{ color: commentsOpen ? "primary.main" : "text.secondary" }}
            >
              <ChatBubbleOutlineRoundedIcon />
            </IconButton>
            <Typography
              component="span"
              variant="body2"
              color="text.secondary"
              sx={{ display: "inline-flex", alignItems: "center", minHeight: 40, lineHeight: 1 }}
            >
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

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        sx={{
          "& .MuiPaper-root": {
            mt: 1,
            minWidth: 140,
            p: 0.5,
          },
        }}
      >
        <MenuItem
          onClick={openDeleteDialog}
          sx={{ borderRadius: "12px", color: "error.main" }}
        >
          <ListItemIcon sx={{ minWidth: 36, color: "error.main" }}>
            <DeleteOutlineRoundedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => {
          if (!deletePending) {
            setDeleteDialogOpen(false);
          }
        }}
        maxWidth="xs"
        fullWidth
        aria-labelledby={`delete-post-title-${post._id}`}
      >
        <DialogTitle
          id={`delete-post-title-${post._id}`}
          sx={{ fontWeight: 800 }}
        >
          Delete this post?
        </DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            This can&apos;t be undone.
          </Typography>
          {deleteError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            disabled={deletePending}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={deletePost}
            disabled={deletePending}
          >
            {deletePending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Delete"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}

export default PostCard;