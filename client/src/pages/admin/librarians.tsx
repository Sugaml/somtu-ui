import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useState } from "react";
import { 
  UserCheck, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter,
  MoreHorizontal,
  Shield,
  Mail,
  Phone
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

// Mock data - replace with actual API calls
const fetchLibrarians = async (token: string) => {
  return [
    {
      id: 1,
      name: "John Doe",
      email: "john.doe@somtu.edu.np",
      phone: "+977-9841234567",
      role: "Senior Librarian",
      status: "active",
      department: "Library Services",
      joinDate: "2023-01-15",
      permissions: ["books", "students", "reports"]
    },
    {
      id: 2,
      name: "Jane Smith",
      email: "jane.smith@somtu.edu.np",
      phone: "+977-9841234568",
      role: "Assistant Librarian",
      status: "active",
      department: "Library Services",
      joinDate: "2023-03-20",
      permissions: ["books", "students"]
    },
    {
      id: 3,
      name: "Mike Johnson",
      email: "mike.johnson@somtu.edu.np",
      phone: "+977-9841234569",
      role: "Librarian",
      status: "inactive",
      department: "Library Services",
      joinDate: "2023-06-10",
      permissions: ["books"]
    }
  ];
};

const createLibrarian = async (token: string, data: any) => {
  // Mock API call
  console.log("Creating librarian:", data);
  return { success: true, id: Math.random() };
};

const updateLibrarian = async (token: string, id: number, data: any) => {
  // Mock API call
  console.log("Updating librarian:", id, data);
  return { success: true };
};

const deleteLibrarian = async (token: string, id: number) => {
  // Mock API call
  console.log("Deleting librarian:", id);
  return { success: true };
};

export default function AdminLibrarians() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("auth-token") || "";
  
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedLibrarian, setSelectedLibrarian] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: librarians, isLoading } = useQuery({
    queryKey: ['admin-librarians'],
    queryFn: () => fetchLibrarians(token),
    enabled: !!token,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => createLibrarian(token, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-librarians'] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Success",
        description: "Librarian created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create librarian",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => updateLibrarian(token, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-librarians'] });
      setIsEditDialogOpen(false);
      setSelectedLibrarian(null);
      toast({
        title: "Success",
        description: "Librarian updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update librarian",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteLibrarian(token, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-librarians'] });
      toast({
        title: "Success",
        description: "Librarian deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete librarian",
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

  const filteredLibrarians = librarians?.filter((librarian: any) => {
    const matchesSearch = librarian.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         librarian.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || librarian.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const handleEdit = (librarian: any) => {
    setSelectedLibrarian(librarian);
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
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Librarian Management</h1>
                <p className="text-gray-600">Manage librarian accounts, roles, and permissions</p>
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add Librarian
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Add New Librarian</DialogTitle>
                  </DialogHeader>
                  <CreateLibrarianForm 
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
                      placeholder="Search by name or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="sm:w-48">
                  <Label htmlFor="status">Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Librarians Table */}
          <Card>
            <CardHeader>
              <CardTitle>Librarians ({filteredLibrarians.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Join Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLibrarians.map((librarian: any) => (
                    <TableRow key={librarian.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{librarian.name}</div>
                          <div className="text-sm text-gray-500">{librarian.phone}</div>
                        </div>
                      </TableCell>
                      <TableCell>{librarian.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{librarian.role}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={librarian.status === "active" ? "default" : "secondary"}>
                          {librarian.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{librarian.department}</TableCell>
                      <TableCell>{new Date(librarian.joinDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(librarian)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <ConfirmDialog
                            title="Delete Librarian"
                            description={`Are you sure you want to delete ${librarian.name}? This action cannot be undone.`}
                            confirmText="Delete"
                            cancelText="Cancel"
                            onConfirm={() => handleDelete(librarian.id)}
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
                <DialogTitle>Edit Librarian</DialogTitle>
              </DialogHeader>
              {selectedLibrarian && (
                <EditLibrarianForm 
                  librarian={selectedLibrarian}
                  onSubmit={(data) => updateMutation.mutate({ id: selectedLibrarian.id, data })}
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

// Create Librarian Form Component
function CreateLibrarianForm({ onSubmit, isLoading }: { onSubmit: (data: any) => void; isLoading: boolean }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    department: "Library Services",
    permissions: [] as string[]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Full Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="phone">Phone</Label>
        <Input
          id="phone"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="role">Role</Label>
        <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Senior Librarian">Senior Librarian</SelectItem>
            <SelectItem value="Assistant Librarian">Assistant Librarian</SelectItem>
            <SelectItem value="Librarian">Librarian</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Creating..." : "Create Librarian"}
        </Button>
      </div>
    </form>
  );
}

// Edit Librarian Form Component
function EditLibrarianForm({ librarian, onSubmit, isLoading }: { librarian: any; onSubmit: (data: any) => void; isLoading: boolean }) {
  const [formData, setFormData] = useState({
    name: librarian.name,
    email: librarian.email,
    phone: librarian.phone,
    role: librarian.role,
    department: librarian.department,
    status: librarian.status,
    permissions: librarian.permissions
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="edit-name">Full Name</Label>
        <Input
          id="edit-name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="edit-email">Email</Label>
        <Input
          id="edit-email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="edit-phone">Phone</Label>
        <Input
          id="edit-phone"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="edit-role">Role</Label>
        <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Senior Librarian">Senior Librarian</SelectItem>
            <SelectItem value="Assistant Librarian">Assistant Librarian</SelectItem>
            <SelectItem value="Librarian">Librarian</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="edit-status">Status</Label>
        <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Updating..." : "Update Librarian"}
        </Button>
      </div>
    </form>
  );
}
