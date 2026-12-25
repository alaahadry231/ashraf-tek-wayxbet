"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Images, Loader2, MessageCircle, Plus, Trash2 } from "lucide-react";

type CommentItem = {
  id: number;
  post_id: number;
  author_name: string;
  content: string;
};

type PostItem = {
  id: number;
  title: string;
  description: string | null;
  image_url: string;
  comments: CommentItem[];
};

export default function AdminOurPackagesClient({
  initialPosts,
}: {
  initialPosts: PostItem[];
}) {
  const [posts, setPosts] = useState<PostItem[]>(initialPosts);
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/our-packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, image_url: imageUrl, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(`خطأ: ${data.error}`);
        return;
      }
      setPosts((prev) => [{ ...data.post, comments: [] }, ...prev]);
      setTitle("");
      setImageUrl("");
      setDescription("");
      setMessage("تم نشر الصورة بالمعرض بنجاح!");
    } finally {
      setLoading(false);
    }
  }

  async function deletePost(id: number) {
    if (!confirm("متأكد من حذف هاد المنشور مع كل تعليقاته؟")) return;
    const res = await fetch(`/api/admin/our-packages?id=${id}&type=post`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
      setMessage("تم حذف المنشور.");
    }
  }

  async function deleteComment(postId: number, commentId: number) {
    const res = await fetch(`/api/admin/our-packages?id=${commentId}&type=comment`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) }
            : p
        )
      );
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/admin"
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#FF3B52] hover:underline"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span>العودة للوحة التحكم</span>
        </Link>
        <h1 className="text-2xl font-black text-white sm:text-3xl">إدارة بكجاتنا</h1>
      </div>

      <form onSubmit={handleAdd} className="card-surface mb-10 space-y-4 rounded-2xl p-6">
        <h2 className="text-lg font-extrabold text-white">نشر صورة نتيجة جديدة</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="عنوان المنشور (مثال: ربح بكج السهرة 🔥)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
          />
          <input
            type="url"
            required
            placeholder="رابط الصورة (من @AshraafTekPicBot)"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
            dir="ltr"
          />
        </div>
        <textarea
          rows={2}
          placeholder="وصف قصير (اختياري)..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-xl border border-[#262730] bg-[#0A0A0D] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF1E38]"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-[#FF1E38] px-6 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#FF3B52] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            <span>نشر الصورة</span>
          </button>
        </div>
        {message && (
          <div className="rounded-xl border border-[#FF1E38]/40 bg-[#FF1E38]/10 px-4 py-2.5 text-xs font-bold text-[#FF3B52]">
            {message}
          </div>
        )}
      </form>

      <h2 className="mb-4 text-lg font-extrabold text-white">المنشورات الحالية ({posts.length})</h2>
      {posts.length === 0 ? (
        <div className="card-surface rounded-2xl p-10 text-center text-sm text-[#B3B3BC]">
          <Images className="mx-auto mb-2 h-8 w-8 text-[#FF3B52]/70" />
          ما في صور منشورة لسا.
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="card-surface rounded-2xl p-4">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <img
                    src={post.image_url}
                    alt={post.title}
                    className="h-16 w-16 rounded-xl border border-[#262730] object-cover"
                  />
                  <div>
                    <h3 className="font-extrabold text-white">{post.title}</h3>
                    <p className="text-xs text-[#B3B3BC]">
                      {post.comments.length} تعليق
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deletePost(post.id)}
                  className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#262730] bg-[#0A0A0D] px-3 py-2 text-xs font-bold text-[#B3B3BC] hover:border-[#FF1E38] hover:text-[#FF3B52]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>حذف المنشور</span>
                </button>
              </div>

              {post.comments.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-[#262730] pt-3">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#B3B3BC]">
                    <MessageCircle className="h-3.5 w-3.5 text-[#FF3B52]" />
                    <span>التعليقات:</span>
                  </p>
                  {post.comments.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#0A0A0D] px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#FF3B52]">{c.author_name}: </span>
                        <span className="text-[#B3B3BC]">{c.content}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteComment(post.id, c.id)}
                        className="text-[#71717A] hover:text-[#FF3B52]"
                        title="حذف التعليق"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
