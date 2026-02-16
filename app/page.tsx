"use client";

import { supabase } from "@/lib/supabaseClient";
import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        window.location.href = "/dashboard";
      }
    };

    checkUser();
  }, []);

  const loginWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md text-center">
        <h1 className="text-2xl font-bold mb-4">Smart Bookmark App</h1>
        <p className="text-gray-600 mb-6">Login using Google to continue</p>

        <button
          onClick={loginWithGoogle}
          className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800"
        >
          Sign in with Google
        </button>
      </div>
    </div>
  );
}
