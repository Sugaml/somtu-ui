import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import StatsCard from "@/components/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Book,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  Plus,
  Download,
  Search,
  ChevronLeft,
  ChevronRight,
  Edit,
  Eye,
  Trash2
} from "lucide-react";
import { Book as BookType } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { fetchInventoryStats, fetchBooks } from "@/lib/book";
import CreateBookModal from "./AddBookModal";

const PAGE_SIZE = 10;
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

export default function InventoryManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<BookType | null>(null);

  const [titleQuery, setTitleQuery] = useState("");
  const [authorQuery, setAuthorQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all-programs");
  const [categoryFilter, setCategoryFilter] = useState("all-categories");
  const [statusFilter, setStatusFilter] = useState("all-status");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const { toast } = useToast();
  const token = localStorage.getItem("auth-token") || "";

  const { data: stats } = useQuery({
    queryKey: ['inventoryStats'],
    queryFn: () => fetchInventoryStats(token),
    enabled: !!token,
  });

  const { data, isLoading } = useQuery<{ books: BookType[]; total: number }, Error>({
    queryKey: ['books', searchQuery, titleQuery, authorQuery, programFilter, statusFilter, page, PAGE_SIZE],
    queryFn: () =>
      fetchBooks(
        {
          title: titleQuery,
          author: authorQuery,
          search: search,
          page: page,
          size: PAGE_SIZE,
        },
        token
      ),
    enabled: !!token,
  });

  const books = data?.books || [];
  const totalBooks = data?.total || 0;
  const totalPages = Math.ceil(totalBooks / PAGE_SIZE);

  const deleteBookMutation = useMutation({
    mutationFn: async (bookId: string) => {
      const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete book');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast({
        title: "Book deleted",
        description: "Book has been removed from inventory",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete book",
        variant: "destructive",
      });
    },
  });

  const handleDeleteClick = (book: BookType) => {
    setBookToDelete(book);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (bookToDelete) {
      deleteBookMutation.mutate(bookToDelete.id);
      setDeleteModalOpen(false);
    }
  };

  const getStatusBadge = (book: BookType) => {
    if (book.availableCopies === 0) return <Badge className="bg-red-100 text-red-800">Out of Stock</Badge>;
    if (book.availableCopies <= 2) return <Badge className="tu-bg-amber bg-opacity-10 tu-text-amber">Low Stock</Badge>;
    return <Badge className="tu-bg-green bg-opacity-10 tu-text-green">Available</Badge>;
  };

  const getProgramBadge = (program: string) => {
    const programColors = {
      MBA: "tu-bg-blue bg-opacity-10 tu-text-blue",
      "MBA IT": "tu-bg-green bg-opacity-10 tu-text-green",
      "MBA FC": "tu-bg-amber bg-opacity-10 tu-text-amber",
      "MBA GLM": "bg-purple-100 text-purple-600",
    };
    return <Badge className={programColors[program as keyof typeof programColors] || "bg-gray-100 text-gray-600"}>{program}</Badge>;
  };

  const filteredBooks = books?.filter((book: BookType) => {
    if (statusFilter === "available" && book.availableCopies === 0) return false;
    if (statusFilter === "out-of-stock" && book.availableCopies > 0) return false;
    if (statusFilter === "low-stock" && book.availableCopies > 2) return false;
    return true;
  });

  const navigationItems = [
    { label: "Analytics", path: "/librarian-dashboard" },
    { label: "Inventory", path: "/inventory-management" },
    { label: "Students", path: "/student-management" },
    { label: "Issues", path: "/issue-management" },
  ];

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
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
              <p className="text-gray-600 mt-1">Manage your library's book collection</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button onClick={() => setIsModalOpen(true)} className="tu-bg-blue text-white hover:bg-blue-700 flex items-center">
                <Plus className="w-4 h-4 mr-2" /> Add New Book
              </Button>
              <CreateBookModal open={isModalOpen} onOpenChange={setIsModalOpen} />
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" /> Export Data
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <StatsCard title="Total Books" value={stats?.totalBooks || 0} icon={Book} color="blue" />
            <StatsCard title="Available" value={stats?.availableBooks || 0} icon={CheckCircle} color="green" />
            <StatsCard title="Borrowed" value={stats?.borrowedBooks || 0} icon={ExternalLink} color="amber" />
            <StatsCard
              title="Low Stock Alert"
              value={filteredBooks?.filter(b => b.availableCopies <= 2 && b.availableCopies > 0).length || 0}
              icon={AlertTriangle}
              color="red"
            />
          </div>

          {/* Filters */}
          <Card className="shadow-sm p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="search">Search Books</Label>
                <div className="relative">
                  <Input id="search" type="text" placeholder="Search by title, author..." value={titleQuery} onChange={e => setTitleQuery(e.target.value)} className="pl-10" />
                  <Search className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                </div>
              </div>

              <div>
                <Label>Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger><SelectValue placeholder="All Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-status">All Status</SelectItem>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="borrowed">Borrowed</SelectItem>
                    <SelectItem value="low-stock">Low Stock</SelectItem>
                    <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Category</Label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger><SelectValue placeholder="All Categories" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-categories">All Categories</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="Marketing">Marketing</SelectItem>
                    <SelectItem value="Management">Management</SelectItem>
                    <SelectItem value="Economics">Economics</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          {/* Inventory Table */}
          <Card className="shadow-sm overflow-hidden">
            <CardHeader className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-gray-900">Book Inventory</CardTitle>
                <div className="text-sm text-gray-500">
                  Showing 1-{Math.min(20, filteredBooks?.length || 0)} of {filteredBooks?.length || 0} books
                </div>
              </div>
            </CardHeader>

            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                  <p className="text-gray-500 mt-2">Loading inventory...</p>
                </div>
              ) : filteredBooks?.length === 0 ? (
                <div className="p-8 text-center">
                  <Book className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No books found matching your criteria</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[300px]">Book Details</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBooks.slice(0, 20).map(book => (
                      <TableRow key={book.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex items-center space-x-4">
                            <img src={book.coverImage || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c"} alt={book.title} className="w-10 h-14 object-cover rounded" />
                            <div>
                              <div className="text-sm font-medium text-gray-900">{book.title}</div>
                              <div className="text-sm text-gray-500">by {book.author}</div>
                              <div className="text-xs text-gray-400">ISBN: {book.isbn}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getProgramBadge(book?.category?.name)}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>Total: <span className="font-medium">{book.totalCopies}</span></div>
                            <div>Available: <span className="font-medium text-green-500">{book.availableCopies}</span></div>
                            <div>Borrowed: <span className="font-medium text-amber-500">{book.totalCopies - book.availableCopies}</span></div>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(book)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button variant="ghost" size="sm" className="tu-text-blue hover:tu-bg-blue hover:bg-opacity-10" onClick={() => window.location.href = '/update-book/' + book.id}><Edit className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="sm" className="text-gray-600 hover:bg-gray-100" onClick={() => window.location.href = '/book/' + book.id}><Eye className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => handleDeleteClick(book)} disabled={deleteBookMutation.isPending}><Trash2 className="w-4 h-4" /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {/* Pagination */}
              <div className="flex justify-between items-center px-6 py-4 border-t border-gray-200 bg-white">
                <Button variant="outline" size="sm" onClick={() => setPage(old => Math.max(old - 1, 1))} disabled={page === 1}><ChevronLeft className="w-4 h-4 mr-1" /> Prev</Button>
                <span className="text-sm text-gray-700">Page <span className="font-medium">{page}</span> of <span className="font-medium">{totalPages}</span></span>
                <Button variant="outline" size="sm" onClick={() => setPage(old => (old < totalPages ? old + 1 : old))} disabled={page === totalPages}>Next <ChevronRight className="w-4 h-4 ml-1" /></Button>
              </div>
            </div>
          </Card>

          {/* Delete Confirmation Modal */}
          {deleteModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white rounded-lg shadow-lg w-96 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Confirm Delete</h2>
                <p className="text-gray-600 mb-6">
                  Are you sure you want to delete <span className="font-medium">{bookToDelete?.title}</span>?
                </p>
                <div className="flex justify-end space-x-4">
                  <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-100" onClick={() => setDeleteModalOpen(false)}>Cancel</Button>
                  <Button className="bg-red-600 text-white hover:bg-red-700" onClick={confirmDelete}>Delete</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
