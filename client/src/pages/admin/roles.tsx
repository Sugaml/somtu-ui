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
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useState } from "react";
import { 
  Shield, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Users,
  BookOpen,
  FileText,
  Settings,
  BarChart3
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

// Mock data - replace with actual API calls
const fetchRoles = async (token: string) => {
  return [
    {
      id: 1,
      name: "Administrator",
      description: "Full system access with all privileges",
      permissions: ["users", "books", "students", "reports", "system", "roles"],
      userCount: 2,
      isDefault: false,
      createdAt: "2023-01-01"
    },
    {
      id: 2,
      name: "Librarian",
      description: "Library management and book operations",
      permissions: ["books", "students", "reports"],
      userCount: 8,
      isDefault: true,
      createdAt: "2023-01-01"
    },
    {
      id: 3,
      name: "Student",
      description: "Basic student access to library services",
      permissions: ["books"],
      userCount: 1250,
      isDefault: true,
      createdAt: "2023-01-01"
    },
    {
      id: 4,
      name: "Assistant Librarian",
      description: "Limited library management access",
      permissions: ["books", "students"],
      userCount: 3,
      isDefault: false,
      createdAt: "2023-03-15"
    }
  ];
};

const createRole = async (token: string, data: any) => {
  // Mock API call
  console.log("Creating role:", data);
  return { success: true, id: Math.random() };
};

const updateRole = async (token: string, id: number, data: any) => {
  // Mock API call
  console.log("Updating role:", id, data);
  return { success: true };
};

const deleteRole = async (token: string, id: number) => {
  // Mock API call
  console.log("Deleting role:", id);
  return { success: true };
};

const availablePermissions = [
  { id: "users", label: "User Management", icon: Users },
  { id: "books", label: "Book Management", icon: BookOpen },
  { id: "students", label: "Student Management", icon: Users },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
  { id: "system", label: "System Settings", icon: Settings },
  { id: "roles", label: "Role Management", icon: Shield }
];

export default function AdminRoles() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("auth-token") || "";
  
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: roles, isLoading } = useQuery({
    queryKey: ['admin-roles'],
    queryFn: () => fetchRoles(token),
    enabled: !!token,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => createRole(token, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-roles'] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Success",
        description: "Role created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create role",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => updateRole(token, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-roles'] });
      setIsEditDialogOpen(false);
      setSelectedRole(null);
      toast({
        title: "Success",
        description: "Role updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update role",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteRole(token, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-roles'] });
      toast({
        title: "Success",
        description: "Role deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete role",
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

  const filteredRoles = roles?.filter((role: any) => 
    role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    role.description.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleEdit = (role: any) => {
    setSelectedRole(role);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  const getPermissionIcon = (permissionId: string) => {
    const permission = availablePermissions.find(p => p.id === permissionId);
    return permission?.icon || Shield;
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
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Role Management</h1>
                <p className="text-gray-600">Manage user roles and permissions</p>
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Create Role
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Create New Role</DialogTitle>
                  </DialogHeader>
                  <CreateRoleForm 
                    onSubmit={(data) => createMutation.mutate(data)}
                    isLoading={createMutation.isPending}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Search */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex-1">
                <Label htmlFor="search">Search Roles</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Search by role name or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Roles Table */}
          <Card>
            <CardHeader>
              <CardTitle>Roles ({filteredRoles.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Users</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRoles.map((role: any) => (
                    <TableRow key={role.id}>
                      <TableCell>
                        <div className="font-medium">{role.name}</div>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="text-sm text-gray-600 truncate">
                          {role.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {role.permissions.map((permission: string) => {
                            const Icon = getPermissionIcon(permission);
                            return (
                              <Badge key={permission} variant="outline" className="text-xs">
                                <Icon className="w-3 h-3 mr-1" />
                                {permission}
                              </Badge>
                            );
                          })}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{role.userCount} users</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={role.isDefault ? "default" : "outline"}>
                          {role.isDefault ? "Default" : "Custom"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(role)}
                            disabled={role.isDefault}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <ConfirmDialog
                            title="Delete Role"
                            description={`Are you sure you want to delete the "${role.name}" role? This action cannot be undone.`}
                            confirmText="Delete"
                            cancelText="Cancel"
                            onConfirm={() => handleDelete(role.id)}
                            trigger={
                              <Button 
                                variant="outline" 
                                size="sm"
                                disabled={role.isDefault}
                              >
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
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Edit Role</DialogTitle>
              </DialogHeader>
              {selectedRole && (
                <EditRoleForm 
                  role={selectedRole}
                  onSubmit={(data) => updateMutation.mutate({ id: selectedRole.id, data })}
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

// Create Role Form Component
function CreateRoleForm({ onSubmit, isLoading }: { onSubmit: (data: any) => void; isLoading: boolean }) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    permissions: [] as string[]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        permissions: [...prev.permissions, permissionId]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        permissions: prev.permissions.filter(p => p !== permissionId)
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Role Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          required
        />
      </div>
      <div>
        <Label>Permissions</Label>
        <div className="grid grid-cols-2 gap-3 mt-2">
          {availablePermissions.map((permission) => {
            const Icon = permission.icon;
            return (
              <div key={permission.id} className="flex items-center space-x-2">
                <Checkbox
                  id={permission.id}
                  checked={formData.permissions.includes(permission.id)}
                  onCheckedChange={(checked) => handlePermissionChange(permission.id, checked as boolean)}
                />
                <Label htmlFor={permission.id} className="text-sm flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  {permission.label}
                </Label>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Creating..." : "Create Role"}
        </Button>
      </div>
    </form>
  );
}

// Edit Role Form Component
function EditRoleForm({ role, onSubmit, isLoading }: { role: any; onSubmit: (data: any) => void; isLoading: boolean }) {
  const [formData, setFormData] = useState({
    name: role.name,
    description: role.description,
    permissions: role.permissions
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        permissions: [...prev.permissions, permissionId]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        permissions: prev.permissions.filter(p => p !== permissionId)
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="edit-name">Role Name</Label>
        <Input
          id="edit-name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="edit-description">Description</Label>
        <Input
          id="edit-description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          required
        />
      </div>
      <div>
        <Label>Permissions</Label>
        <div className="grid grid-cols-2 gap-3 mt-2">
          {availablePermissions.map((permission) => {
            const Icon = permission.icon;
            return (
              <div key={permission.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`edit-${permission.id}`}
                  checked={formData.permissions.includes(permission.id)}
                  onCheckedChange={(checked) => handlePermissionChange(permission.id, checked as boolean)}
                />
                <Label htmlFor={`edit-${permission.id}`} className="text-sm flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  {permission.label}
                </Label>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Updating..." : "Update Role"}
        </Button>
      </div>
    </form>
  );
}
