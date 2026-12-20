import { Card, CardContent, Typography } from "@mui/material";

function PostCard({ post }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="subtitle1" fontWeight={700}>
          {post.username}
        </Typography>
        {post.text && (
          <Typography color="text.secondary" sx={{ mt: 1, whiteSpace: "pre-wrap" }}>
            {post.text}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

export default PostCard;