import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Fab,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import Navbar from "../components/Navbar.jsx";
import PostCard from "../components/PostCard.jsx";
import CreatePostDialog from "../components/CreatePostDialog.jsx";
import api from "../api/axios.js";

const PAGE_SIZE = 5;

// Keep new posts at the top and replace existing posts by their database id.
const addPostToTop = (posts, newPost) => [
  newPost,
  ...posts.filter((post) => post._id !== newPost._id),
];

const replacePost = (posts, updatedPost) =>
  posts.map((post) => (post._id === updatedPost._id ? updatedPost : post));

function Feed() {
  const [posts, setPosts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteSnackbarOpen, setDeleteSnackbarOpen] = useState(false);
  const loadMoreRef = useRef(null);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadFirstPage = async () => {
      try {
        const response = await api.get("/posts", {
          params: { page: 1, limit: PAGE_SIZE },
          signal: controller.signal,
        });
        const data = response.data;

        setPosts((currentPosts) =>
          currentPosts.reduceRight(
            addPostToTop,
            data.posts.reduceRight(addPostToTop, [])
          )
        );
        setCurrentPage(data.currentPage);
        setHasMore(data.hasMore);
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error.response?.data?.message || "Unable to load posts."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadFirstPage();
    return () => controller.abort();
  }, []);

  // Expose an update helper to cards that later add like or comment actions.
  const updatePost = (updatedPost) => {
    setPosts((currentPosts) => replacePost(currentPosts, updatedPost));
  };

  const addPost = (newPost) => {
    setPosts((currentPosts) => addPostToTop(currentPosts, newPost));
    setErrorMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removePost = (postId) => {
    setPosts((currentPosts) =>
      currentPosts.filter((post) => String(post._id) !== String(postId))
    );
    setDeleteSnackbarOpen(true);
  };

  const loadMorePosts = useCallback(async () => {
    if (loadingMoreRef.current || !hasMore) {
      return;
    }

    loadingMoreRef.current = true;
    setLoadingMore(true);
    setErrorMessage("");

    try {
      const response = await api.get("/posts", {
        params: { page: currentPage + 1, limit: PAGE_SIZE },
      });
      const data = response.data;

      setPosts((currentPosts) => {
        const existingIds = new Set(currentPosts.map((post) => post._id));
        const newPosts = data.posts.filter(
          (post) => !existingIds.has(post._id)
        );
        return [...currentPosts, ...newPosts];
      });
      setCurrentPage(data.currentPage);
      setHasMore(data.hasMore);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to load more posts."
      );
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [currentPage, hasMore]);

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || !hasMore || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadMorePosts();
        }
      },
      { rootMargin: "400px 0px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadMorePosts]);

  return (
    <>
      <Navbar />
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Stack spacing={2.5}>
          {errorMessage && (
            <Alert severity="error" onClose={() => setErrorMessage("")}>
              {errorMessage}
            </Alert>
          )}

          {loading ? (
            <Stack alignItems="center" justifyContent="center" sx={{ py: 10 }}>
              <CircularProgress aria-label="Loading posts" />
            </Stack>
          ) : posts.length === 0 ? (
            <Typography
              color="text.secondary"
              sx={{ py: 8, textAlign: "center" }}
            >
              No posts yet. Be the first to share something!
            </Typography>
          ) : (
            <>
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onPostUpdated={updatePost}
                  onDelete={removePost}
                />
              ))}

              {hasMore ? (
                <>
                  <Box ref={loadMoreRef} aria-hidden="true" sx={{ height: 1 }} />
                  <Button
                    variant="outlined"
                    onClick={loadMorePosts}
                    disabled={loadingMore}
                    sx={{ alignSelf: "center", minWidth: 140 }}
                  >
                    {loadingMore ? (
                      <CircularProgress size={20} aria-label="Loading more posts" />
                    ) : (
                      "Load More"
                    )}
                  </Button>
                </>
              ) : (
                <Typography
                  color="text.secondary"
                  sx={{ py: 1, textAlign: "center" }}
                >
                  You&apos;re all caught up
                </Typography>
              )}
            </>
          )}
        </Stack>
      </Container>
      <Fab
        color="default"
        aria-label="Create post"
        onClick={() => setCreateDialogOpen(true)}
        sx={{
          position: "fixed",
          right: { xs: 20, sm: 32 },
          bottom: { xs: 20, sm: 32 },
          zIndex: (theme) => theme.zIndex.fab,
          width: 60,
          height: 60,
          bgcolor: "background.paper",
          color: "primary.main",
          border: 1,
          borderColor: "primary.main",
          "&:hover": {
            bgcolor: "background.paper",
          },
        }}
      >
        <AddRoundedIcon />
      </Fab>
      <CreatePostDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onPostCreated={addPost}
      />
      <Snackbar
        open={deleteSnackbarOpen}
        autoHideDuration={3000}
        onClose={() => setDeleteSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setDeleteSnackbarOpen(false)}
          sx={{ width: "100%", borderRadius: "14px" }}
        >
          Post deleted
        </Alert>
      </Snackbar>
    </>
  );
}

export default Feed;
