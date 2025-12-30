import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { X, Pencil, Trash2 } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import {
  fetchBookCopiesByBookID,
  addBookCopies,
  updateBookCopy,
  deleteBookCopy,
} from "@/lib/book";
import { BookCopy } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface BookCopiesProps {
  bookId: string;
  token: string;
  bookTitle?: string;
  bookAuthor?: string;
}

export default function BookCopies({
  bookId,
  token,
  bookTitle,
  bookAuthor,
}: BookCopiesProps) {
  const { toast } = useToast();
  const [page, setPage] = useState<number>(1);
  const [size, setSize] = useState<number>(10);

  // Add copies modal state
  const [showAddCopies, setShowAddCopies] = useState(false);
  const [addCopies, setAddCopies] = useState<number>(0);
  const [startAcc, setStartAcc] = useState<number>(0);
  const [endAcc, setEndAcc] = useState<number>(0);
  const [showConfirm, setShowConfirm] = useState(false);

  // Edit modal state
  const [showEdit, setShowEdit] = useState(false);
  const [editCopy, setEditCopy] = useState<BookCopy | null>(null);
  const [editAcc, setEditAcc] = useState<string>("");
  const [editStatus, setEditStatus] = useState<string>("available");

  // Delete modal state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Fetch copies with pagination
  const { data, isLoading, isError } = useQuery<{
    bookcopies: BookCopy[];
    total: number;
  }>({
    queryKey: ["bookCopies", bookId, page, size],
    queryFn: () => fetchBookCopiesByBookID(bookId, { page, size }, token),
    keepPreviousData: true,
  });

  const totalPages = data ? Math.ceil(data.total / size) : 1;
  const totalCopies = endAcc > startAcc ? endAcc - startAcc + 1 : 0;

  // --- Mutations ---

  const addCopiesMutation = useMutation({
    mutationFn: () =>
      addBookCopies(
        {
          book_id: bookId,
          add_copies: addCopies,
          start_accession_number: startAcc,
          end_accession_number: endAcc,
        },
        token
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookCopies", bookId] });
      toast({
        title: "Copies added",
        description: "New copies added successfully.",
      });
      setShowAddCopies(false);
      setShowConfirm(false);
      setAddCopies(0);
      setStartAcc(0);
      setEndAcc(0);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add copies.",
        variant: "destructive",
      });
    },
  });

  const updateCopyMutation = useMutation({
    mutationFn: () =>
      updateBookCopy(
        editCopy!.id,
        {
          accession_number: editAcc,
          status: editStatus,
        },
        token
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookCopies", bookId] });
      toast({ title: "Copy updated", description: "Book copy updated." });
      setShowEdit(false);
      setEditCopy(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update copy.",
        variant: "destructive",
      });
    },
  });

  const deleteCopyMutation = useMutation({
    mutationFn: (id: string) => deleteBookCopy(id, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookCopies", bookId] });
      toast({ title: "Deleted", description: "Book copy deleted." });
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete copy.",
        variant: "destructive",
      });
    },
  });

  // --- Handlers ---

  const handleAddCopies = () => setShowConfirm(true);
  const confirmAddCopies = () => addCopiesMutation.mutate();
  const cancelAddCopies = () => setShowConfirm(false);

  const handleEdit = (copy: BookCopy) => {
    setEditCopy(copy);
    setEditAcc(copy.accession_number);
    setEditStatus(copy.status);
    setShowEdit(true);
  };

  const handleDelete = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (deleteTargetId) {
      deleteCopyMutation.mutate(deleteTargetId);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setDeleteTargetId(null);
  };

  // --- Render ---

  return (
    <Card className="mb-8">
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b">
        <div className="text-lg font-semibold">
          Book Copies ({data?.total || 0})
        </div>
        <Button onClick={() => setShowAddCopies(true)}>Add Copies</Button>
      </div>

      {/* Content */}
      <CardContent>
        {isLoading ? (
          <p>Loading copies...</p>
        ) : isError ? (
          <p className="text-red-600">Failed to load copies.</p>
        ) : data?.bookcopies.length ? (
          <>
            <div className="grid grid-cols-4 gap-4">
              {data.bookcopies.map((copy) => (
                <div
                  key={copy.id}
                  className="border rounded-lg bg-white shadow-sm p-4 flex flex-col space-y-2 items-start hover:shadow-md transition-shadow relative"
                >
                  <h3 className="text-lg font-semibold text-gray-900">
                    {bookTitle}
                  </h3>
                  <p className="text-sm text-gray-700">Author: {bookAuthor}</p>
                  <p className="text-sm text-gray-800 font-medium">
                    Accession #: {copy.accession_number}
                  </p>
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      copy.status === "available"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {copy.status}
                  </span>

                  {/* Action buttons */}
                  <div className="flex space-x-2 mt-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleEdit(copy)}
                    >
                      <Pencil className="w-4 h-4 text-blue-600" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDelete(copy.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between mt-4">
              <div className="flex items-center space-x-2">
                <Label>Page Size:</Label>
                <Select
                  value={size.toString()}
                  onValueChange={(val) => {
                    setSize(Number(val));
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue placeholder={size.toString()} />
                  </SelectTrigger>
                  <SelectContent>
                    {[5, 10, 20, 50].map((s) => (
                      <SelectItem key={s} value={s.toString()}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  size="sm"
                >
                  Previous
                </Button>
                <span className="px-2">
                  {page} / {totalPages}
                </span>
                <Button
                  onClick={() =>
                    setPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={page === totalPages}
                  size="sm"
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : (
          <p>No copies found.</p>
        )}
      </CardContent>

      {/* --- Add Copies Modal --- */}
      {showAddCopies && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96 relative">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={() => setShowAddCopies(false)}
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-semibold mb-4">Add Copies</h2>
            <div className="space-y-4">
              <div>
                <Label>Total Copies</Label>
                <Input
                  type="number"
                  value={addCopies || ""}
                  onChange={(e) => setAddCopies(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Start Accession Number</Label>
                <Input
                  type="number"
                  value={startAcc || ""}
                  onChange={(e) => setStartAcc(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>End Accession Number</Label>
                <Input
                  type="number"
                  value={endAcc || ""}
                  onChange={(e) => setEndAcc(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
              <Button
                className="w-full mt-2"
                onClick={handleAddCopies}
                disabled={startAcc <= 0 || endAcc <= 0 || endAcc < startAcc}
              >
                Add Copies
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* --- Confirm Add Copies Modal --- */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-80 relative">
            <h2 className="text-lg font-semibold mb-4">Confirm Add Copies</h2>
            <p className="mb-4">
              Are you sure you want to add {totalCopies} copies?
            </p>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={cancelAddCopies}>
                Cancel
              </Button>
              <Button onClick={confirmAddCopies}>Confirm</Button>
            </div>
          </div>
        </div>
      )}

      {/* --- Edit Copy Modal --- */}
      {showEdit && editCopy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96 relative">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={() => setShowEdit(false)}
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-semibold mb-4">Edit Copy</h2>
            <div className="space-y-4">
              <div>
                <Label>Accession Number</Label>
                <Input
                  type="number"
                  value={editAcc}
                  onChange={(e) => setEditAcc(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Status</Label>
                <Select
                  value={editStatus}
                  onValueChange={(val) => setEditStatus(val)}
                >
                  <SelectTrigger className="w-full mt-1">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="issued">Issued</SelectItem>
                    <SelectItem value="lost">Lost</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                className="w-full mt-2"
                onClick={() => updateCopyMutation.mutate()}
              >
                Update Copy
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* --- Delete Confirmation Modal --- */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-80 relative">
            <h2 className="text-lg font-semibold mb-4 text-red-600">
              Confirm Delete
            </h2>
            <p className="mb-4">Are you sure you want to delete this copy?</p>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={cancelDelete}>
                Cancel
              </Button>
              <Button
                onClick={confirmDelete}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
