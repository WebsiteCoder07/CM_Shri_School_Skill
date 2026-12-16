"use client";
import { Toaster } from "react-hot-toast";
export function ToastHost() {
  return <Toaster position="top-right" toastOptions={{ style: { borderRadius: "12px", fontSize: "14px" } }} />;
}
