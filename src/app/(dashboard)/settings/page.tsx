"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
export default function SettingsPage() {
  const { profile, refreshProfile } = useAuth();
  const supabase = createClient();
  const [name, setName] = useState(profile?.full_name ?? "");
  const [password, setPassword] = useState("");
  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("profiles").update({ full_name: name }).eq("id", profile!.id);
    if (error) toast.error(error.message); else { toast.success("Profile updated"); refreshProfile(); }
  }
  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) toast.error(error.message); else { toast.success("Password changed"); setPassword(""); }
  }
  return (
    <div className="space-y-5">
      <div><h1 className="font-display text-2xl font-bold">Settings</h1><p className="text-sm text-slate-500">Manage your account</p></div>
      <Card><CardContent className="pt-5">
        <h2 className="font-semibold">Profile</h2>
        <form onSubmit={saveProfile} className="mt-3 space-y-3">
          <div><Label>Full name</Label><Input value={name} onChange={e=>setName(e.target.value)} /></div>
          <div><Label>Email</Label><Input value={profile?.email ?? ""} disabled /></div>
          <div><Label>Role</Label><Input value={profile?.role ?? ""} disabled className="capitalize" /></div>
          <Button type="submit">Save profile</Button>
        </form>
      </CardContent></Card>
      <Card><CardContent className="pt-5">
        <h2 className="font-semibold">Change password</h2>
        <form onSubmit={changePassword} className="mt-3 space-y-3">
          <div><Label>New password</Label><Input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={6} /></div>
          <Button type="submit">Update password</Button>
        </form>
      </CardContent></Card>
    </div>
  );
}
