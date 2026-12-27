"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function Signup() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function signup() {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    } else {
      alert("Check your email for confirmation!");
    }
  }

  return (
    <div className="max-w-md mx-auto p-10">
      <h1 className="text-3xl font-bold">Create Account</h1>

      <input
        className="border p-3 w-full my-3"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        className="border p-3 w-full my-3"
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        className="bg-black text-white p-3 w-full"
        onClick={signup}
      >
        Sign Up
      </button>
    </div>
  );
}