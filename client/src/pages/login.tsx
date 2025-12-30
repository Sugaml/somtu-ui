import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { login, saveAuthUser, saveAuthToken, saveStudentID } from "@/lib/auth";
import { useLocation } from "wouter";
import { Building2, Eye, EyeOff } from "lucide-react";
import Logo from "@/assets/logo.jpg";
import BgImage from "@/assets/bg.jpeg";


// Example: You can replace these with real image paths
const LOGO_URL = Logo; // "/assets/logo.png"
const BG_IMAGE_URL = BgImage; // "/assets/bg.jpg"

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { login: setAuthUser } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await login({ username, password });
      saveAuthUser(response.user);
      saveAuthToken(response.accessToken);
      setAuthUser(response.user);
      saveStudentID(response.user?.id);

      toast({
        title: "Login successful",
        description: `Welcome back, ${response.user.fullName}!`,
      });

      if (response.user.role === "administrator") {
        console.log("admin dashboard");
        setLocation("/admin-dashboard");
      } else if (response.user.role === "student") {
        setLocation("/student-dashboard");
      } else if (response.user.role === "librarian") {
        setLocation("/librarian-dashboard");
      }
    } catch (error) {
      toast({
        title: "Login failed",
        description:
          error instanceof Error ? error.message : "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        backgroundImage: BG_IMAGE_URL
          ? `url(${BG_IMAGE_URL})`
          : "linear-gradient(135deg, #2563eb, #1e3a8a)",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <Card className="max-w-md w-full bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-8 text-center bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <div className="w-20 h-20 bg-white rounded-full mx-auto mb-4 flex items-center justify-center shadow-md">
            {LOGO_URL ? (
              <img
                src={LOGO_URL}
                alt="Logo"
                className="w-14 h-14 object-contain"
              />
            ) : (
              <Building2 className="text-blue-600 w-10 h-10" />
            )}
          </div>
          <h1 className="text-2xl font-bold mb-1">SOMTU Library System</h1>
          <p className="text-blue-100">Tribhuvan University</p>
        </div>

        <CardContent className="p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <Label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                User ID
              </Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your student/staff ID"
                required
              />
            </div>

            <div>
              <Label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox id="remember" />
                <Label
                  htmlFor="remember"
                  className="text-sm text-gray-600 cursor-pointer"
                >
                  Remember me
                </Label>
              </div>
              <Button
                variant="link"
                className="text-sm text-blue-600 hover:underline p-0"
              >
                Forgot password?
              </Button>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-200 font-medium"
            >
              {loading ? "Logging in..." : "Login"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
