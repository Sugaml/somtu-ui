import Navbar from "@/components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchMyProfile, resetPassword, uploadProfileImage, updateMyProfile, updateUserImage } from "@/lib/profile";
import { useRef, useState } from "react";

export default function ProfilePage() {
  const { user } = useAuth();
  const token = localStorage.getItem("auth-token") || "";

  const queryClient = useQueryClient();
  const { data: profile } = useQuery({
    queryKey: ["me"],
    queryFn: () => fetchMyProfile(token),
    enabled: !!token,
  });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { mutateAsync: doUpload, isPending: uploading } = useMutation({
    mutationFn: async (file: File) => uploadProfileImage(token, file),
  });

  const { mutateAsync: doUpdateProfile, isPending: updating } = useMutation({
    mutationFn: async (payload: { image?: string; profile_image?: string | null }) => {
      if (payload.image) {
        await updateUserImage(token, profile?.id || user?.id || "", payload.image);
        return fetchMyProfile(token);
      }
      return updateMyProfile(token, { profile_image: payload.profile_image });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });

  async function onPickFile() {
    fileInputRef.current?.click();
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await doUpload(file);
    await doUpdateProfile({ image: url, profile_image: url });
  }

  const { mutateAsync: doReset, isPending } = useMutation({
    mutationFn: () => resetPassword(token, { currentPassword, newPassword }),
  });

  async function onResetPassword() {
    if (!newPassword || newPassword !== confirmPassword) return;
    await doReset();
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    alert("Password reset successful");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Profile" showBackButton onBack={() => history.back()} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>My Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden">
                {profile?.profileImage ? (
                  <img src={profile.profileImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500">No Img</div>
                )}
              </div>
              <div>
                <Button size="sm" className="tu-bg-blue text-white hover:bg-blue-700" onClick={onPickFile} disabled={uploading || updating}>
                  {uploading ? 'Uploading...' : 'Upload Image'}
                </Button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-gray-500">Full Name</div>
                <div className="font-medium text-gray-900">{profile?.fullName || user?.fullName}</div>
              </div>
              <div>
                <div className="text-gray-500">Email</div>
                <div className="font-medium text-gray-900">{profile?.email || user?.email}</div>
              </div>
              <div>
                <div className="text-gray-500">Username</div>
                <div className="font-medium text-gray-900">{profile?.username || user?.username}</div>
              </div>
              <div>
                <div className="text-gray-500">Role</div>
                <div className="font-medium text-gray-900 capitalize">{profile?.role || user?.role}</div>
              </div>
              {profile?.studentId && (
                <div>
                  <div className="text-gray-500">Student ID</div>
                  <div className="font-medium text-gray-900">{profile.studentId}</div>
                </div>
              )}
              {profile?.program && (
                <div>
                  <div className="text-gray-500">Program</div>
                  <div className="font-medium text-gray-900">{profile.program}</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Reset Password</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              <Input
                type="password"
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <Input
                type="password"
                placeholder="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <Button disabled={isPending || !newPassword || newPassword !== confirmPassword} onClick={onResetPassword}>
                {isPending ? "Updating..." : "Update Password"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


