import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock } from "lucide-react";
import { Link } from "wouter";

export interface Post {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  date: string;
  readTime: string;
  coverImage?: string;
}

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <Link href={`/blog/${post.slug}`}>
      <Card className="overflow-hidden hover-elevate transition-all group cursor-pointer h-full" data-testid={`card-post-${post.slug}`}>
        <div className="aspect-video bg-muted relative overflow-hidden">
          {post.coverImage && (
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          )}
          <div className="absolute top-3 left-3">
            <Badge data-testid="badge-post-category">{post.category}</Badge>
          </div>
        </div>
        <div className="p-5 space-y-3">
          <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-primary transition-colors" data-testid="text-post-title">
            {post.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2" data-testid="text-post-description">
            {post.description}
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2">
            <span className="flex items-center gap-1" data-testid="text-post-date">
              <Calendar className="h-3.5 w-3.5" />
              {post.date}
            </span>
            <span className="flex items-center gap-1" data-testid="text-post-readtime">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
