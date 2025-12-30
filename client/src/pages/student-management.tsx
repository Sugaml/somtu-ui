import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import StatsCard from "@/components/stats-card";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  GraduationCap,
  BookOpen,
  AlertTriangle,
  FileText,
  Search,
  Plus,
  Download,
  Eye,
  Send,
  CheckCircle,
  Ban,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Student } from "@shared/schema";
import { fetchStudents } from "@/lib/student";
import { fetchInventoryStats } from "@/lib/book";
import StudentAddModal from "./add-student";

export default function StudentManagement() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [full_name, setFullNameQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("overdue");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const { toast } = useToast();

  const navigationItems = [
    { label: "Analytics", path: "/librarian-dashboard" },
    { label: "Inventory", path: "/inventory-management" },
    { label: "Students", path: "/student-management" },
    { label: "Issues", path: "/issue-management" },
  ];

  const token = localStorage.getItem("auth-token") || "";

  // Fetch stats
  const { data: stats } = useQuery({
    queryKey: ['inventoryStats'],
    queryFn: () => fetchInventoryStats(token),
    enabled: !!token,
  });

  // Fetch students with server-side pagination
  const { data: studentsData, isLoading } = useQuery({
    queryKey: ['students', searchQuery,full_name, programFilter, statusFilter, currentPage, pageSize],
    queryFn: () =>
      fetchStudents(
        {
          full_name: full_name,
          username: searchQuery,
          email: searchQuery,
          student_id: searchQuery,
          dob: searchQuery,
          program: programFilter === "all" ? undefined : programFilter,
          page: currentPage,
          size: pageSize,
        },
        token
      ),
    enabled: !!token,
  });

  const students = studentsData?.students || [];
  const totalStudents = studentsData?.total || 0;
  const totalPages = Math.ceil(totalStudents / pageSize);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Reset to first page whenever filters or page size change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, programFilter, statusFilter, pageSize]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active": return <Badge className="tu-bg-green bg-opacity-10 tu-text-green">Active</Badge>;
      case "overdue": return <Badge className="bg-red-100 text-red-800">Overdue</Badge>;
      case "high-risk": return <Badge className="bg-red-100 text-red-800">High Risk</Badge>;
      case "warning": return <Badge className="bg-amber-100 text-amber-800">Warning</Badge>;
      case "clearance": return <Badge className="bg-purple-100 text-purple-800">Pending Clearance</Badge>;
      default: return <Badge className="bg-gray-100 text-gray-600">Unknown</Badge>;
    }
  };

  const getProgramBadge = (program: string) => {
    const programColors: Record<string, string> = {
      MBA: "tu-bg-blue bg-opacity-10 tu-text-blue",
      MBAIT: "tu-bg-green bg-opacity-10 tu-text-green",
      MBAFC: "tu-bg-amber bg-opacity-10 tu-text-amber",
      "MBA GLM": "bg-purple-100 text-purple-600",
    };
    return <Badge className={programColors[program] || "bg-gray-100 text-gray-600"}>{program}</Badge>;
  };

  const handleSendReminder = (studentName: string) => toast({ title: "Reminder sent", description: `Overdue reminder sent to ${studentName}` });
  const handleClearStudent = (studentName: string) => toast({ title: "Student cleared", description: `${studentName} has been cleared for library access` });
  const handleBlockStudent = (studentName: string) => toast({ title: "Student blocked", description: `${studentName} has been temporarily blocked`, variant: "destructive" });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="SOMTU Library - Admin" navigationItems={navigationItems} />
      <div className="flex">
        <div className="hidden md:block sticky top-0 h-[calc(100vh-64px)]">
          <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(v => !v)} />
        </div>

        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Student Management</h1>
              <p className="text-gray-600 mt-1">Monitor and manage student library accounts</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex justify-end mb-4">
              <Button
                onClick={() => setIsAddModalOpen(true)}
                className="tu-bg-blue text-white hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" /> Add New Student
              </Button>
            </div>

            {/* Add Student Modal */}
            <StudentAddModal
              isOpen={isAddModalOpen}
              onClose={() => setIsAddModalOpen(false)}
            />

              <Button variant="outline"><Download className="w-4 h-4 mr-2" /> Export Data</Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <StatsCard title="Total Students" value={stats?.totalStudents || 0} icon={GraduationCap} color="blue" />
            <StatsCard title="Active Borrowers" value={stats?.activeStudents || 0} icon={BookOpen} color="green" />
            <StatsCard title="Overdue Students" value={students.filter(s => s.overdueCount > 0).length} icon={AlertTriangle} color="amber" />
            <StatsCard title="Pending Clearance" value={0} icon={FileText} color="red" />
          </div>

          {/* Filters */}
          <Card className="shadow-sm p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">Search Students</Label>
                <div className="relative">
                  <Input id="search" type="text" placeholder="Search by name, student ID, or email..." value={full_name} onChange={e => setFullNameQuery(e.target.value)} className="pl-10" />
                  <Search className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                </div>
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">Program</Label>
                <Select value={programFilter} onValueChange={setProgramFilter}>
                  <SelectTrigger><SelectValue placeholder="All Programs" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Programs</SelectItem>
                    <SelectItem value="MBA">MBA</SelectItem>
                    <SelectItem value="MBA IT">MBA IT</SelectItem>
                    <SelectItem value="MBA FC">MBA FC</SelectItem>
                    <SelectItem value="MBA GLM">MBA GLM</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger><SelectValue placeholder="All Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="overdue">Has Overdue</SelectItem>
                    <SelectItem value="fines">Has Fines</SelectItem>
                    <SelectItem value="clearance">Pending Clearance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          {/* Table */}
          <Card className="shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              {students.length === 0 ? (
                <div className="p-8 text-center">
                  <GraduationCap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No students found matching your criteria</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[300px]">Student</TableHead>
                      <TableHead>Program</TableHead>
                      <TableHead>Books</TableHead>
                      <TableHead>Fines</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map(student => (
                      <TableRow key={student.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex items-center space-x-4">
                            <img src={student.profileImage || '/default-profile.png'} alt={student.full_name} className="w-10 h-10 rounded-full" />
                            <div>
                              <div className="text-sm font-medium text-gray-900">{student.full_name}</div>
                              <div className="text-sm text-gray-500">{student.student_id}</div>
                              <div className="text-xs text-gray-400">{student.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getProgramBadge(student.program)}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>Borrowed: <span className="font-medium tu-text-amber">{student.borrowedCount}</span></div>
                            <div>Overdue: <span className="font-medium text-red-500">{student.overdueCount}</span></div>
                          </div>
                        </TableCell>
                        <TableCell><span className="font-medium text-red-600">Rs. {student.fines}</span></TableCell>
                        <TableCell>{getStatusBadge(student.status)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button variant="ghost" size="sm" className="tu-text-blue hover:tu-bg-blue hover:bg-opacity-10" onClick={() => window.location.href = '/student-details/' + student.id}><Eye className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="sm" className="tu-text-amber hover:tu-bg-amber hover:bg-opacity-10" onClick={() => handleSendReminder(student.full_name)}><Send className="w-4 h-4" /></Button>
                            {(student.status === "warning" || student.status === "overdue") ? (
                              <Button variant="ghost" size="sm" className="tu-text-green hover:tu-bg-green hover:bg-opacity-10" onClick={() => handleClearStudent(student.full_name)}><CheckCircle className="w-4 h-4" /></Button>
                            ) : (
                              <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => handleBlockStudent(student.full_name)}><Ban className="w-4 h-4" /></Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center px-6 py-4 border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <Button size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>Prev</Button>
                <span className="text-sm">Page {currentPage} of {totalPages}</span>
                <Button size="sm" disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(currentPage + 1)}>Next</Button>
              </div>
              <div className="flex items-center space-x-2">
                <Label>Page Size:</Label>
                <Select value={pageSize.toString()} onValueChange={value => setPageSize(Number(value))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
