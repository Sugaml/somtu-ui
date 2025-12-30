import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useState } from "react";
import { 
  GraduationCap, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Users,
  BookOpen,
  Calendar
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

// Mock data - replace with actual API calls
const fetchPrograms = async (token: string) => {
  return [
    {
      id: 1,
      name: "MBA",
      code: "MBA",
      description: "Master of Business Administration",
      duration: "2 years",
      totalStudents: 450,
      totalBooks: 1200,
      status: "active",
      createdAt: "2023-01-01"
    },
    {
      id: 2,
      name: "MBAIT",
      code: "MBAIT",
      description: "Master of Business Administration in Information Technology",
      duration: "2 years",
      totalStudents: 320,
      totalBooks: 800,
      status: "active",
      createdAt: "2023-01-01"
    },
    {
      id: 3,
      name: "MBAFC",
      code: "MBAFC",
      description: "Master of Business Administration in Finance and Control",
      duration: "2 years",
      totalStudents: 280,
      totalBooks: 950,
      status: "active",
      createdAt: "2023-01-01"
    },
    {
      id: 4,
      name: "MBA GLM",
      code: "MBAGLM",
      description: "Master of Business Administration in Global Leadership and Management",
      duration: "2 years",
      totalStudents: 200,
      totalBooks: 600,
      status: "inactive",
      createdAt: "2023-03-15"
    }
  ];
};

const createProgram = async (token: string, data: any) => {
  // Mock API call
  console.log("Creating program:", data);
  return { success: true, id: Math.random() };
};

const updateProgram = async (token: string, id: number, data: any) => {
  // Mock API call
  console.log("Updating program:", id, data);
  return { success: true };
};

const deleteProgram = async (token: string, id: number) => {
  // Mock API call
  console.log("Deleting program:", id);
  return { success: true };
};

export default function AdminPrograms() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("auth-token") || "";
  
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: programs, isLoading } = useQuery({
    queryKey: ['admin-programs'],
    queryFn: () => fetchPrograms(token),
    enabled: !!token,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => createProgram(token, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-programs'] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Success",
        description: "Program created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create program",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => updateProgram(token, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-programs'] });
      setIsEditDialogOpen(false);
      setSelectedProgram(null);
      toast({
        title: "Success",
        description: "Program updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update program",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteProgram(token, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-programs'] });
      toast({
        title: "Success",
        description: "Program deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete program",
        variant: "destructive",
      });
    },
  });

  const navigationItems = [
    { label: "Dashboard", path: "/admin-dashboard" },
    { label: "Librarians", path: "/admin/librarians" },
    { label: "Students", path: "/admin/students" },
    { label: "Programs", path: "/admin/programs" },
    { label: "Roles", path: "/admin/roles" },
    { label: "System", path: "/admin/system" },
  ];

  const filteredPrograms = programs?.filter((program: any) => {
    const matchesSearch = program.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         program.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || program.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const handleEdit = (program: any) => {
    setSelectedProgram(program);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="SOMTU College - Admin Panel" navigationItems={navigationItems} />

      <div className="flex">
        {/* Left Sidebar */}
        <div className="hidden md:block sticky top-0 h-[calc(100vh-64px)]">
          <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((v) => !v)} />
        </div>

        {/* Main Content */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Program Management</h1>
                <p className="text-gray-600">Manage academic programs and their configurations</p>
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add Program
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Add New Program</DialogTitle>
                  </DialogHeader>
                  <CreateProgramForm 
                    onSubmit={(data) => createMutation.mutate(data)}
                    isLoading={createMutation.isPending}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="search"
                      placeholder="Search by program name or code..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="sm:w-48">
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Programs Table */}
          <Card>
            <CardHeader>
              <CardTitle>Programs ({filteredPrograms.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Program</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Students</TableHead>
                    <TableHead>Books</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPrograms.map((program: any) => (
                    <TableRow key={program.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{program.name}</div>
                          <div className="text-sm text-gray-500">{program.description}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{program.code}</Badge>
                      </TableCell>
                      <TableCell>{program.duration}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4 text-gray-500" />
                          {program.totalStudents}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <BookOpen className="w-4 h-4 text-gray-500" />
                          {program.totalBooks}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={program.status === "active" ? "default" : "secondary"}>
                          {program.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(program)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <ConfirmDialog
                            title="Delete Program"
                            description={`Are you sure you want to delete "${program.name}"? This action cannot be undone.`}
                            confirmText="Delete"
                            cancelText="Cancel"
                            onConfirm={() => handleDelete(program.id)}
                            trigger={
                              <Button variant="outline" size="sm">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            }
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Edit Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Edit Program</DialogTitle>
              </DialogHeader>
              {selectedProgram && (
                <EditProgramForm 
                  program={selectedProgram}
                  onSubmit={(data) => updateMutation.mutate({ id: selectedProgram.id, data })}
                  isLoading={updateMutation.isPending}
                />
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}

// Create Program Form Component
function CreateProgramForm({ onSubmit, isLoading }: { onSubmit: (data: any) => void; isLoading: boolean }) {
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    duration: "",
    status: "active"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Program Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="code">Program Code</Label>
        <Input
          id="code"
          value={formData.code}
          onChange={(e) => setFormData({ ...formData, code: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="duration">Duration</Label>
        <Input
          id="duration"
          value={formData.duration}
          onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
          placeholder="e.g., 2 years"
          required
        />
      </div>
      <div>
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Creating..." : "Create Program"}
        </Button>
      </div>
    </form>
  );
}

// Edit Program Form Component
function EditProgramForm({ program, onSubmit, isLoading }: { program: any; onSubmit: (data: any) => void; isLoading: boolean }) {
  const [formData, setFormData] = useState({
    name: program.name,
    code: program.code,
    description: program.description,
    duration: program.duration,
    status: program.status
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="edit-name">Program Name</Label>
        <Input
          id="edit-name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="edit-code">Program Code</Label>
        <Input
          id="edit-code"
          value={formData.code}
          onChange={(e) => setFormData({ ...formData, code: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="edit-description">Description</Label>
        <Textarea
          id="edit-description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="edit-duration">Duration</Label>
        <Input
          id="edit-duration"
          value={formData.duration}
          onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="edit-status">Status</Label>
        <select
          id="edit-status"
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Updating..." : "Update Program"}
        </Button>
      </div>
    </form>
  );
}
