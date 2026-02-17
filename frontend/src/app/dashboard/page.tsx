'use client';

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();

  useEffect(() => {
    const isLoggedIn = false; // later replace with authManager

    if (!isLoggedIn) {
      router.push("/signin");
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <h1 className="text-4xl font-bold">Welcome to Dashboard 🎉</h1>
    </div>
  );
}
