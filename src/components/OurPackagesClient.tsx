"use client";

import { useEffect, useState } from "react";
import { Heart, MessageCircle, Send, X } from "lucide-react";

type CommentItem = {
  id: number;
  post_id: number;
  author_name: string;
  content: string;
  created_at: string;
};

type PostItem = {
  id: number;
  title: string;
  description: string | null;
  image_url: string;
  likes_count: number;
  comments: CommentItem[];
};

function getVisitorId() {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("ashraf_visitor_id");
  if (!id) {
    id = "v_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("ashraf_visitor_id", id);
  }
  return id;
}

export default function OurPackagesClient({ initialPosts }: { initialPosts: PostItem[] }) {
  const [posts, setPosts] = useState<PostItem[]>(initialPosts);
  const [visitorId, setVisitorId] = useState("");
  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [openComments, setOpenComments] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [lightbox, setLightbox] = useState<PostItem | null>(null);

  useEffect(() => {
    setVisitorId(getVisitorId());
    try {
      const saved = JSON.parse(localStorage.getItem("ashraf_liked_posts") || "[]");
      if (Array.isArray(saved)) setLikedIds(saved);
    } catch {
      setLikedIds([]);
    }
  }, []);

  async function toggleLike(postId: number) {
    const vid = visitorId || getVisitorId();
    const res = await fetch("/api/our-packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "like", postId, visitorId: vid }),
    });
    const data = await res.json();
    if (!res.ok) return;

    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, likes_count: data.count } : p))
    );
    setLikedIds((prev) => {
      const next = data.liked
        ? Array.from(new Set([...prev, postId]))
        : prev.filter((id) => id !== postId);
      localStorage.setItem("ashraf_liked_posts", JSON.stringify(next));
      return next;
    });
  }

  async function submitComment(e: React.FormEvent, postId: number) {
    e.preventDefault();
    if (!authorName.trim() || !commentText.trim()) return;

    const res = await fetch("/api/our-packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "comment",
        postId,
        authorName,
        content: commentText,
      }),
    });
    const data = await res.json();
    if (!res.ok) return;

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, data.comment] } : p
      )
    );
    setCommentText("");
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => {
          const isLiked = likedIds.includes(post.id);
          const showComments = openComments === post.id;

          return (
            <div key={post.id} className="card-surface flex flex-col overflow-hidden rounded-2xl">
              <button
                type="button"
                onClick={() => setLightbox(post)}
                className="aspect-square w-full overflow-hidden border-b border-[#262730] bg-[#0A0A0D]"
              >
                <img
                  src={post.image_url}
                  alt={post.title}
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </button>

              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-base font-extrabold text-white">{post.title}</h2>
                {post.description && (
                  <p className="mt-1.5 text-sm text-[#B3B3BC]">{post.description}</p>
                )}

                <div className="mt-4 flex items-center gap-3 border-t border-[#262730] pt-3">
                  <button
                    type="button"
                    onClick={() => toggleLike(post.id)}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      isLiked
                        ? "bg-[#FF1E38]/20 text-[#FF3B52] border border-[#FF1E38]/40"
                        : "bg-[#0A0A0D] text-[#B3B3BC] border border-[#262730] hover:text-white"
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isLiked ? "fill-[#FF3B52]" : ""}`} />
                    <span>{post.likes_count}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOpenComments(showComments ? null : post.id)}
                    className="flex items-center gap-1.5 rounded-lg border border-[#262730] bg-[#0A0A0D] px-3 py-1.5 text-xs font-bold text-[#B3B3BC] transition hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{post.comments.length} تعليق</span>
                  </button>
                </div>

                {showComments && (
                  <div className="mt-3 space-y-2.5 border-t border-[#262730] pt-3">
                    {post.comments.length === 0 ? (
                      <p className="text-xs text-[#71717A]">كن أول من يعلّق!</p>
                    ) : (
                      <div className="max-h-40 space-y-2 overflow-y-auto pl-1">
                        {post.comments.map((c) => (
                          <div key={c.id} className="rounded-xl bg-[#0A0A0D] p-2.5 text-xs">
                            <p className="font-bold text-[#FF3B52]">{c.author_name}</p>
                            <p className="mt-0.5 text-[#B3B3BC]">{c.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <form onSubmit={(e) => submitComment(e, post.id)} className="space-y-2 pt-1">
                      <input
                        type="text"
                        required
                        placeholder="اسمك"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        className="w-full rounded-lg border border-[#262730] bg-[#0A0A0D] px-3 py-1.5 text-xs text-white outline-none focus:border-[#FF1E38]"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          placeholder="اكتب تعليقك..."
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          className="flex-1 rounded-lg border border-[#262730] bg-[#0A0A0D] px-3 py-1.5 text-xs text-white outline-none focus:border-[#FF1E38]"
                        />
                        <button
                          type="submit"
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF1E38] text-white hover:bg-[#FF3B52]"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-3xl rounded-2xl border border-[#262730] bg-[#111216] p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#FF1E38]"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightbox.image_url}
              alt={lightbox.title}
              className="max-h-[80vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
