import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import StatsCard from "@/components/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Book, 
  Users, 
  UserCheck, 
  GraduationCap, 
  Settings, 
  Shield, 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  RefreshCw,
  BarChart3,
  PieChart,
  TrendingDown
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useState } from "react";

// Mock data for admin dashboard - replace with actual API calls
const fetchAdminStats = async (token: string) => {
  // This would be replaced with actual API call
  return {
    totalLibrarians: 8,
    totalStudents: 1250,
    totalPrograms: 12,
    totalBooks: 8500,
    activeUsers: 890,
    pendingApprovals: 15,
    systemHealth: 98,
    recentActivities: 45
  };
};

const fetchAdminChartData = async (token: string) => {
  // This would be replaced with actual API call
  return [
    { month: "Jan", users: 1200, books: 8000, programs: 12, librarians: 8 },
    { month: "Feb", users: 1250, books: 8200, programs: 12, librarians: 8 },
    { month: "Mar", users: 1300, books: 8400, programs: 12, librarians: 8 },
    { month: "Apr", users: 1280, books: 8300, programs: 12, librarians: 9 },
    { month: "May", users: 1320, books: 8600, programs: 13, librarians: 9 },
    { month: "Jun", users: 1350, books: 8700, programs: 13, librarians: 9 },
  ];
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const token = localStorage.getItem("auth-token") || "";
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeChartType, setActiveChartType] = useState<"line" | "bar" | "area">("line");

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => fetchAdminStats(token),
    enabled: !!token,
  });

  const { data: chartData, isLoading: chartLoading, refetch: refetchChart } = useQuery({
    queryKey: ['admin-chart-data'],
    queryFn: () => fetchAdminChartData(token),
    enabled: !!token,
  });

  const navigationItems = [
    { label: "Dashboard", path: "/admin-dashboard" },
    { label: "Librarians", path: "/admin/librarians" },
    { label: "Students", path: "/admin/students" },
    { label: "Programs", path: "/admin/programs" },
    { label: "Roles", path: "/admin/roles" },
    { label: "System", path: "/admin/system" },
  ];

  const handleRefresh = async () => {
    await Promise.all([
      refetchStats(),
      refetchChart()
    ]);
  };

  const chartColors = {
    users: "#3b82f6",
    books: "#10b981", 
    programs: "#f59e0b",
    librarians: "#8b5cf6"
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="SOMTU College - Admin Panel" navigationItems={navigationItems} />

      <div className="flex">
        {/* Left Sidebar (desktop only) */}
        <div className="hidden md:block sticky top-0 h-[calc(100vh-64px)]">
          <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((v) => !v)} />
        </div>

        {/* Main Content */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Administrator Dashboard</h1>
            <p className="text-gray-600">
              Welcome back, <span className="font-medium">{user?.name || 'Administrator'}</span> |{" "}
              System Status: <span className="font-medium text-green-600">Healthy</span>
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Librarians"
              value={stats?.totalLibrarians || 0}
              icon={UserCheck}
              color="blue"
              change="↑ 2 from last month"
              changeType="positive"
            />
            <StatsCard
              title="Total Students"
              value={stats?.totalStudents || 0}
              icon={Users}
              color="green"
              change="↑ 50 from last month"
              changeType="positive"
            />
            <StatsCard
              title="Total Programs"
              value={stats?.totalPrograms || 0}
              icon={GraduationCap}
              color="amber"
              change="↑ 1 new program"
              changeType="positive"
            />
            <StatsCard
              title="Pending Approvals"
              value={stats?.pendingApprovals || 0}
              icon={Clock}
              color="red"
              change="5 urgent"
              changeType="negative"
            />
          </div>

          {/* Charts and Management Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Main Chart Section */}
            <div className="lg:col-span-2">
              <Card className="shadow-sm">
                <CardHeader className="px-6 py-4 border-b">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold text-gray-900">
                      System Overview
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {/* Refresh Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRefresh}
                        disabled={statsLoading || chartLoading}
                        className="flex items-center gap-2"
                      >
                        <RefreshCw className={`w-4 h-4 ${(statsLoading || chartLoading) ? 'animate-spin' : ''}`} />
                        Refresh
                      </Button>
                      
                      {/* Chart Type Selector */}
                      <Tabs value={activeChartType} onValueChange={(value) => setActiveChartType(value as any)} className="w-auto">
                        <TabsList className="grid w-full grid-cols-3">
                          <TabsTrigger value="line" className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            Line
                          </TabsTrigger>
                          <TabsTrigger value="bar" className="flex items-center gap-1">
                            <BarChart3 className="w-3 h-3" />
                            Bar
                          </TabsTrigger>
                          <TabsTrigger value="area" className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            Area
                          </TabsTrigger>
                        </TabsList>
                      </Tabs>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="h-64">
                    {chartData && chartData.length > 0 ? (
                      <div className="text-center text-gray-500">
                        Chart visualization would go here
                        <br />
                        <small>Users: {chartData[chartData.length - 1]?.users}, Books: {chartData[chartData.length - 1]?.books}</small>
                      </div>
                    ) : (
                      <div className="text-center text-gray-500">No chart data available</div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="shadow-sm">
              <CardHeader className="px-6 py-4 border-b">
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <Button 
                    onClick={() => setLocation('/admin/librarians')}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <UserCheck className="w-4 h-4 mr-2" />
                    Manage Librarians
                  </Button>
                  <Button 
                    onClick={() => setLocation('/admin/students')}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Manage Students
                  </Button>
                  <Button 
                    onClick={() => setLocation('/admin/programs')}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <GraduationCap className="w-4 h-4 mr-2" />
                    Manage Programs
                  </Button>
                  <Button 
                    onClick={() => setLocation('/admin/roles')}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Role Management
                  </Button>
                  <Button 
                    onClick={() => setLocation('/admin/system')}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    System Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* System Health and Recent Activities */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* System Health */}
            <Card className="shadow-sm">
              <CardHeader className="px-6 py-4 border-b">
                <CardTitle className="text-lg font-semibold text-gray-900">System Health</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Overall Health</span>
                  <span className="text-sm font-medium text-green-600">{stats?.systemHealth || 0}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ width: `${stats?.systemHealth || 0}%` }}
                  ></div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Database</span>
                    <span className="text-green-600">✓ Healthy</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">API Services</span>
                    <span className="text-green-600">✓ Healthy</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">File Storage</span>
                    <span className="text-green-600">✓ Healthy</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Email Service</span>
                    <span className="text-green-600">✓ Healthy</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card className="shadow-sm">
              <CardHeader className="px-6 py-4 border-b">
                <CardTitle className="text-lg font-semibold text-gray-900">Recent Activities</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">New librarian account created</p>
                      <p className="text-xs text-gray-500">2 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Student registration completed</p>
                      <p className="text-xs text-gray-500">5 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-amber-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Program updated</p>
                      <p className="text-xs text-gray-500">10 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Role permissions modified</p>
                      <p className="text-xs text-gray-500">15 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">System backup completed</p>
                      <p className="text-xs text-gray-500">1 hour ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
