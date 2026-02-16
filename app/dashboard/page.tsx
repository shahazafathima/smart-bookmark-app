"use client";

import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";

type Bookmark = {
  id: string;
  title: string;
  url: string;
  created_at: string;
};

export default function Dashboard() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  const fetchBookmarks = async () => {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      window.location.href = "/";
      return;
    }

    const { data, error } = await supabase
      .from("bookmarks")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setBookmarks(data);
    }
  };

  useEffect(() => {
    fetchBookmarks();

    // REALTIME subscription
    const channel = supabase
      .channel("realtime-bookmarks")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookmarks" },
        () => {
          fetchBookmarks();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const addBookmark = async () => {
    if (!title || !url) return;

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) return;

    const { error } = await supabase.from("bookmarks").insert([
      {
        title,
        url,
        user_id: user.id,
      },
    ]);

    if (!error) {
      setTitle("");
      setUrl("");
    }
  };

  const deleteBookmark = async (id: string) => {
    await supabase.from("bookmarks").delete().eq("id", id);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-pink-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              📌 Smart Bookmarks
            </h1>
            <p className="text-gray-500 mt-1">
              Save your important links privately and access anytime.
            </p>
          </div>

          <button
            onClick={logout}
            className="bg-red-500 text-white px-5 py-2 rounded-xl shadow hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>

        {/* Add Bookmark Card */}
        <div className="bg-white shadow-lg rounded-2xl p-6 mb-10 border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            ➕ Add a New Bookmark
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <input
              type="text"
              placeholder="Bookmark Title (Eg: Google)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-900 placeholder-gray-400"
            />

            <input
              type="text"
              placeholder="Bookmark URL (Eg: https://google.com)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-900 placeholder-gray-400"
            />
          </div>

          <button
            onClick={addBookmark}
            className="mt-4 w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold shadow hover:bg-indigo-700 transition"
          >
            Add Bookmark
          </button>
        </div>

        {/* Bookmark List */}
        <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            📂 Your Bookmarks
          </h2>

          {bookmarks.length === 0 ? (
            <p className="text-gray-500 text-center py-10">
              No bookmarks yet 😅 Add your first bookmark above!
            </p>
          ) : (
            <ul className="space-y-4">
              {bookmarks.map((bookmark) => (
                <li
                  key={bookmark.id}
                  className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border border-gray-200 rounded-xl p-4 hover:shadow-md transition"
                >
                  <div>
                    <p className="text-lg font-semibold text-gray-900">
                      {bookmark.title}
                    </p>

                    <a
                      href={bookmark.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:underline break-all"
                    >
                      {bookmark.url}
                    </a>

                    <p className="text-sm text-gray-400 mt-1">
                      Added on: {new Date(bookmark.created_at).toLocaleString()}
                    </p>
                  </div>

                  <button
                    onClick={() => deleteBookmark(bookmark.id)}
                    className="bg-red-100 text-red-600 px-4 py-2 rounded-xl font-semibold hover:bg-red-200 transition"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-gray-400 text-sm mt-8">
          Built with Next.js + Supabase 🚀
        </p>
      </div>
    </div>
  );
}
