import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import StatsCard from "@/components/stats-card";
import RecentActivity from "@/components/recent-activity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Book, ArrowUp, AlertTriangle, Clock, Calendar, BarChart3, PieChart, TrendingUp, RefreshCw } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { fetchLibraryDashboardStats, fetchBooksByProgramStats,fetchChartStats,ChartDataStats, ChartRange } from "@/lib/dashboard";
import {AuditLogQueryParams,fetchAuditLogs,AuditLogResponse} from "@/lib/auditlog";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useMemo, useState } from "react";

export default function AdministratorDashboard() {
  const { user } = useAuth();
  const token = localStorage.getItem("auth-token") || "";

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['borrowedBookStats'],
    queryFn: () => fetchLibraryDashboardStats(token),
    enabled: !!token,
  });

  const { data: programStats, isLoading: programStatsLoading, refetch: refetchProgramStats } = useQuery({
    queryKey: ['program-stats'],
    queryFn: () => fetchBooksByProgramStats(token),
    enabled: !!token,
  });
  
  const [selectedRange, setSelectedRange] = useState<ChartRange>("monthly");
  const [customStart, setCustomStart] = useState<string>("");
  const [customEnd, setCustomEnd] = useState<string>("");
  const [isCustomDateDialogOpen, setIsCustomDateDialogOpen] = useState(false);
  const [activeChartType, setActiveChartType] = useState<"line" | "bar" | "area" | "pie">("line");

  const chartParams = useMemo(() => ({
    range: selectedRange,
    startDate: selectedRange === 'custom' ? customStart || undefined : undefined,
    endDate: selectedRange === 'custom' ? customEnd || undefined : undefined,
  }), [selectedRange, customStart, customEnd]);

  const { data: chartStats, isLoading, refetch: refetchChartStats } = useQuery<ChartDataStats>({
    queryKey: ['chart-stats', chartParams],
    queryFn: () => fetchChartStats(token, chartParams),
    enabled: Boolean(token && (selectedRange !== 'custom' || (customStart && customEnd))),
  });
  const safeData = chartStats || [];

  const params: AuditLogQueryParams = {
    search: "",
    title: "",
    module: "",
    action: "",
    page: 1,
    size: 10,
  };
  
  const { data: auditLogs, isLoading: auditLogsLoading, isError } = useQuery<{
    auditlogs: AuditLogResponse[];
    total: number;
  }>({
    queryKey: ['auditlog', params],
    queryFn: () => fetchAuditLogs(params, token),
    enabled: !!token,
  });
  const recentAuditLogs = auditLogs?.auditlogs ?? [];

  const navigationItems = [
    { label: "Infrastructure", path: "/building" },
    // { label: "Inventory", path: "/inventory-management" },
    // { label: "Students", path: "/student-management" },
    // { label: "Issues", path: "/issue-management" },
  ];

  const programColors = {
    MBA: "tu-bg-blue",
    MBAIT: "tu-bg-green",
    MBAFC: "tu-bg-amber",
    MBAGLM: "bg-purple-500",
  };

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Chart colors for different metrics
  const chartColors = {
    borrowed: "#4f46e5",
    returned: "#16a34a", 
    due: "#f59e0b",
    requests: "#9333ea",
    totalStudents: "#0ea5e9",
    booksAdded: "#ef4444"
  };

  // Pie chart data for program distribution with better colors
  const pieChartColors = [
    "#3b82f6", // Blue
    "#10b981", // Green
    "#f59e0b", // Amber
    "#8b5cf6", // Purple
    "#ef4444", // Red
    "#06b6d4", // Cyan
    "#84cc16", // Lime
    "#f97316", // Orange
  ];
  
  const pieChartData = programStats?.map((program: any, index: number) => ({
    name: program.program_name,
    value: program.count,
    color: pieChartColors[index % pieChartColors.length]
  })) || [];

  const handleCustomDateSubmit = () => {
    if (customStart && customEnd) {
      setSelectedRange("custom");
      setIsCustomDateDialogOpen(false);
    }
  };

  const getRangeDisplayText = () => {
    if (selectedRange === "custom") {
      return `${customStart} to ${customEnd}`;
    }
    return selectedRange.charAt(0).toUpperCase() + selectedRange.slice(1);
  };

  const handleRefresh = async () => {
    await Promise.all([
      refetchStats(),
      refetchProgramStats(),
      refetchChartStats()
    ]);
  };

  const renderChart = () => {
    switch (activeChartType) {
      case "line":
        return (
          <LineChart data={safeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="borrowed" stroke={chartColors.borrowed} strokeWidth={2} name="Borrowed" />
            <Line type="monotone" dataKey="returned" stroke={chartColors.returned} strokeWidth={2} name="Returned" />
            <Line type="monotone" dataKey="due" stroke={chartColors.due} strokeWidth={2} name="Due" />
            <Line type="monotone" dataKey="requests" stroke={chartColors.requests} strokeWidth={2} name="Requests" />
            <Line type="monotone" dataKey="totalStudents" stroke={chartColors.totalStudents} strokeWidth={2} name="Total Students" />
            <Line type="monotone" dataKey="booksAdded" stroke={chartColors.booksAdded} strokeWidth={2} name="Books Added" />
          </LineChart>
        );
      
      case "bar":
        return (
          <BarChart data={safeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="borrowed" fill={chartColors.borrowed} name="Borrowed" />
            <Bar dataKey="returned" fill={chartColors.returned} name="Returned" />
            <Bar dataKey="due" fill={chartColors.due} name="Due" />
            <Bar dataKey="requests" fill={chartColors.requests} name="Requests" />
            <Bar dataKey="totalStudents" fill={chartColors.totalStudents} name="Total Students" />
            <Bar dataKey="booksAdded" fill={chartColors.booksAdded} name="Books Added" />
          </BarChart>
        );
      
      case "area":
        return (
          <AreaChart data={safeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="borrowed" stackId="1" stroke={chartColors.borrowed} fill={chartColors.borrowed} fillOpacity={0.6} name="Borrowed" />
            <Area type="monotone" dataKey="returned" stackId="1" stroke={chartColors.returned} fill={chartColors.returned} fillOpacity={0.6} name="Returned" />
            <Area type="monotone" dataKey="due" stackId="1" stroke={chartColors.due} fill={chartColors.due} fillOpacity={0.6} name="Due" />
            <Area type="monotone" dataKey="requests" stackId="1" stroke={chartColors.requests} fill={chartColors.requests} fillOpacity={0.6} name="Requests" />
            <Area type="monotone" dataKey="totalStudents" stackId="1" stroke={chartColors.totalStudents} fill={chartColors.totalStudents} fillOpacity={0.6} name="Total Students" />
            <Area type="monotone" dataKey="booksAdded" stackId="1" stroke={chartColors.booksAdded} fill={chartColors.booksAdded} fillOpacity={0.6} name="Books Added" />
          </AreaChart>
        );
      
      case "pie":
        return (
          <RechartsPieChart>
            <Pie
              data={pieChartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {pieChartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </RechartsPieChart>
        );
      
      default:
        return (
          <LineChart data={safeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="borrowed" stroke={chartColors.borrowed} strokeWidth={2} name="Borrowed" />
            <Line type="monotone" dataKey="returned" stroke={chartColors.returned} strokeWidth={2} name="Returned" />
            <Line type="monotone" dataKey="due" stroke={chartColors.due} strokeWidth={2} name="Due" />
            <Line type="monotone" dataKey="requests" stroke={chartColors.requests} strokeWidth={2} name="Requests" />
            <Line type="monotone" dataKey="totalStudents" stroke={chartColors.totalStudents} strokeWidth={2} name="Total Students" />
            <Line type="monotone" dataKey="booksAdded" stroke={chartColors.booksAdded} strokeWidth={2} name="Books Added" />
          </LineChart>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="SOMTU Library - Admin" navigationItems={navigationItems} />

      <div className="flex">
        {/* Left Sidebar (desktop only) */}
        <div className="hidden md:block sticky top-0 h-[calc(100vh-64px)]">
          <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((v) => !v)} />
        </div>

        {/* Main Content */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Library Analytics Dashboard</h1>
          <p className="text-gray-600">
            Today is <span className="font-medium">{new Date().toLocaleDateString()}</span> |{" "}
            Total Active Students:{" "}
            <span className="font-medium tu-text-blue">{stats?.totalStudents || 0}</span>
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Books"
            value={stats?.totalBooks || 0}
            icon={Book}
            color="blue"
            change="↑ 2.3% from last month"
            changeType="positive"
          />
          <StatsCard
            title="Books Issued"
            value={stats?.borrowedBooks || 0}
            icon={ArrowUp}
            color="green"
            change="↑ 5.7% from last month"
            changeType="positive"
          />
          <StatsCard
            title="Overdue Books"
            value={stats?.overdueBooks || 0}
            icon={AlertTriangle}
            color="amber"
            change="↑ 12% from last week"
            changeType="negative"
          />
          <StatsCard
            title="Pending Requests"
            value={stats?.pendingRequests || 0}
            icon={Clock}
            color="purple"
            change="12 urgent"
            changeType="neutral"
          />
        </div>

        {/* Charts and Tables Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Chart Section */}
          <div className="lg:col-span-2">
            <Card className="shadow-sm">
              <CardHeader className="px-6 py-4 border-b">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-gray-900">
                    Library Usage Analytics
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    {/* Refresh Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRefresh}
                      disabled={isLoading || statsLoading || programStatsLoading}
                      className="flex items-center gap-2"
                    >
                      <RefreshCw className={`w-4 h-4 ${(isLoading || statsLoading || programStatsLoading) ? 'animate-spin' : ''}`} />
                      Refresh
                    </Button>
                    
                    {/* Chart Type Selector */}
                    <Tabs value={activeChartType} onValueChange={(value) => setActiveChartType(value as any)} className="w-auto">
                      <TabsList className="grid w-full grid-cols-4">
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
                        <TabsTrigger value="pie" className="flex items-center gap-1">
                          <PieChart className="w-3 h-3" />
                          Pie
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                </div>
                
                {/* Date Range Selector */}
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Time Range:</span>
                    <select
                      className="text-sm text-gray-700 border border-gray-300 rounded-md px-3 py-2 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      value={selectedRange}
                      onChange={(e) => {
                        const value = e.target.value as ChartRange;
                        if (value === 'custom') {
                          setIsCustomDateDialogOpen(true);
                        } else {
                          setSelectedRange(value);
                        }
                      }}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="yearly">Yearly</option>
                      <option value="custom">Custom Range</option>
                    </select>
                    {selectedRange === 'custom' && (
                      <span className="text-sm text-gray-500">
                        ({getRangeDisplayText()})
                      </span>
                    )}
                  </div>
                  
                  {/* Custom Date Dialog */}
                  <Dialog open={isCustomDateDialogOpen} onOpenChange={setIsCustomDateDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Set Custom Dates
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Select Custom Date Range</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="start-date">Start Date</Label>
                          <Input
                            id="start-date"
                            type="date"
                            value={customStart}
                            onChange={(e) => setCustomStart(e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="end-date">End Date</Label>
                          <Input
                            id="end-date"
                            type="date"
                            value={customEnd}
                            onChange={(e) => setCustomEnd(e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setIsCustomDateDialogOpen(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleCustomDateSubmit}
                            disabled={!customStart || !customEnd}
                          >
                            Apply Range
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    {renderChart()}
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Program-wise Book Distribution */}
          <Card className="shadow-sm">
            <CardHeader className="px-6 py-4 border-b">
              <CardTitle className="text-lg font-semibold text-gray-900">
                Books by Program
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {programStats?.map((program: any, index: number) => {
                  const colors = Object.keys(programColors);
                  const colorClass = programColors[colors[index % colors.length] as keyof typeof programColors];
                  const percentage = Math.round((program.count / (stats?.totalBooks || 1)) * 100);

                  return (
                    <div key={program.program_name} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 ${colorClass} rounded-full`} />
                        <span className="text-sm text-gray-600">{program.program_name}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">{program.count}</p>
                        <p className="text-xs text-gray-500">{percentage}%</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activities and Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <RecentActivity activities={recentAuditLogs} title="Recent Audit Logs" />

          <Card className="shadow-sm">
            <CardHeader className="px-6 py-4 border-b">
              <CardTitle className="text-lg font-semibold text-gray-900">System Alerts</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="text-red-500 w-4 h-4" />
                  <p className="text-sm font-medium text-red-800">Low Stock Alert</p>
                </div>
                <p className="text-xs text-red-600 mt-1">15 books below minimum stock level</p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <Clock className="text-amber-500 w-4 h-4" />
                  <p className="text-sm font-medium text-amber-800">Overdue Reminders</p>
                </div>
                <p className="text-xs text-amber-600 mt-1">
                  {stats?.overdueBooks || 0} books are overdue - reminders sent
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <Book className="text-blue-500 w-4 h-4" />
                  <p className="text-sm font-medium text-blue-800">System Maintenance</p>
                </div>
                <p className="text-xs text-blue-600 mt-1">Scheduled maintenance on Dec 15, 2AM-4AM</p>
              </div>
            </CardContent>
          </Card>
        </div>
        </div>
      </div>
    </div>
  );
}
