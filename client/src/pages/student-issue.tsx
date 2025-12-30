// src/components/student/StudentIssues.tsx
import { useState } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Search, BookOpen, User, RotateCcw, CheckCircle, Eye } from "lucide-react";

export default function StudentIssues({
  borrowedBooks,
  isLoading,
  renewBookMutation,
  returnBookMutation,
  approveBookMutation,
}: any) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [programFilter, setProgramFilter] = useState("all");

  // ... keep all filtering, badge functions, daysUntilDue logic from your original file

  return (
    <Tabs defaultValue="all-issues" className="space-y-6">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="all-issues">All Issues</TabsTrigger>
        <TabsTrigger value="pending">Pending</TabsTrigger>
        <TabsTrigger value="overdue">Overdue</TabsTrigger>
        <TabsTrigger value="returned">Returned</TabsTrigger>
      </TabsList>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Book Issue Information
        </h1>
        <p className="text-gray-600 mt-1">
          Manage book borrowing activities
        </p>
      </div>

      {/* Filters */}
      <Card className="shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <Label>Search Issues</Label>
            <div className="relative">
              <Input
                type="text"
                placeholder="Search by book title, student name, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
              <Search className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
            </div>
          </div>

          <div>
            <Label>Status</Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="borrowed">Borrowed</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="due-soon">Due Soon</SelectItem>
                <SelectItem value="returned">Returned</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Program</Label>
            <Select value={programFilter} onValueChange={setProgramFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Programs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Programs</SelectItem>
                <SelectItem value="MBA">MBA</SelectItem>
                <SelectItem value="MBAIT">MBAIT</SelectItem>
                <SelectItem value="MBAFC">MBAFC</SelectItem>
                <SelectItem value="MBA GLM">MBA GLM</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Example: All Issues tab */}
      <TabsContent value="all-issues">
        <Card className="shadow-sm overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-gray-200">
            <CardTitle className="text-lg font-semibold text-gray-900">
              All Book Issues
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            {isLoading ? (
              <p>Loading issues...</p>
            ) : borrowedBooks?.length === 0 ? (
              <div className="p-8 text-center">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No book issues found</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Book & Student</TableHead>
                    <TableHead>Issue Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Renewals</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {borrowedBooks.map((borrowedBook: any) => (
                    <TableRow key={borrowedBook.id}>
                      <TableCell>{borrowedBook.book_copy.book.title}</TableCell>
                      <TableCell>
                        {new Date(borrowedBook.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {new Date(borrowedBook.due_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{borrowedBook.status}</TableCell>
                      <TableCell>{borrowedBook.renewal_count}/3</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
