import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BookOpenIcon,
  TagIcon,
  AcademicCapIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { UserIcon, Book, X, Pencil } from "lucide-react";
import { useParams } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { fetchbook, updateBook } from "@/lib/book";
import { Book as BookType } from "@shared/schema";
import BookCopies from "./book-copies";

// Image Preview Component
function ImagePreview({ src, alt }: { src: string; alt: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <img
        src={src}
        alt={alt}
        className="w-48 h-64 object-cover rounded-lg shadow-md cursor-pointer"
        onClick={() => setIsOpen(true)}
      />
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setIsOpen(false)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
            }}
            className="absolute top-6 right-6 p-2 bg-red-500 text-white rounded-full shadow-lg"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={src}
            alt={alt}
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}

// Edit Modal Component
function EditBookModal({
  book,
  isOpen,
  onClose,
  onSave,
}: {
  book: BookType;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<BookType>) => void;
}) {
  const [form, setForm] = useState({
    title: book.title,
    author: book.author,
    publisher: book.publisher,
    edition: book.edition,
    description: book.description || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Edit Book</h2>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(form);
          }}
          className="space-y-4"
        >
          <div>
            <label className="text-sm font-medium">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full border rounded p-2 mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Author</label>
            <input
              type="text"
              name="author"
              value={form.author}
              onChange={handleChange}
              className="w-full border rounded p-2 mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Publisher</label>
            <input
              type="text"
              name="publisher"
              value={form.publisher}
              onChange={handleChange}
              className="w-full border rounded p-2 mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Edition</label>
            <input
              type="text"
              name="edition"
              value={form.edition}
              onChange={handleChange}
              className="w-full border rounded p-2 mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full border rounded p-2 mt-1"
              rows={3}
            />
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white rounded"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BookDetail() {
  const { toast } = useToast();
  const { id } = useParams();
  const token = localStorage.getItem("auth-token") || "";
  const queryClient = useQueryClient();

  const [editOpen, setEditOpen] = useState(false);

  // Fetch book details
  const { data: book, isLoading, isError } = useQuery<BookType>({
    queryKey: ["book", id],
    queryFn: () => fetchbook({ search: "" }, id?.toString() || "", token),
    enabled: !!token && !!id,
  });

  const mutation = useMutation({
    mutationFn: (data: Partial<BookType>) => updateBook(id!, token, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries(["book", id]);
      toast({ title: "Book updated successfully", description: updated.title });
      setEditOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update book",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="SOMTU Library - Admin" showBackButton backPath="/librarian-dashboard" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Book Details Card */}
        <Card className="mb-8">
          <CardHeader className="flex justify-between items-center">
            <CardTitle className="flex items-center space-x-3">
              <span>Book Details</span>
              {book && (
                <button
                  onClick={() => setEditOpen(true)}
                  className="flex items-center px-3 py-1 text-sm bg-indigo-100 text-indigo-800 rounded hover:bg-indigo-200"
                >
                  <Pencil className="w-4 h-4 mr-1" /> Edit
                </button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="py-6 text-gray-800 bg-white">
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-4 w-2/3 bg-gray-200 rounded-md animate-pulse" />
                ))}
              </div>
            ) : isError || !book ? (
              <p className="text-red-600 font-semibold">Failed to load book details.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Cover Image */}
                <div className="flex justify-center">
                  {book.coverImage ? (
                    <ImagePreview src={book.coverImage} alt={book.title} />
                  ) : (
                    <div className="w-48 h-64 flex items-center justify-center bg-gray-100 border rounded-lg">
                      <Book className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Book Info */}
                <dl className="col-span-2 grid grid-cols-2 gap-x-8 gap-y-6">
                  <div className="flex items-center space-x-3">
                    <BookOpenIcon className="h-6 w-6 text-indigo-600" />
                    <div>
                      <dt className="text-sm font-semibold text-gray-900">Title</dt>
                      <dd className="mt-1 text-sm text-gray-600">{book.title}</dd>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <UserIcon className="h-6 w-6 text-indigo-600" />
                    <div>
                      <dt className="text-sm font-semibold text-gray-900">Author</dt>
                      <dd className="mt-1 text-sm text-gray-600">{book.author}</dd>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <DocumentTextIcon className="h-6 w-6 text-indigo-600" />
                    <div>
                      <dt className="text-sm font-semibold text-gray-900">Publisher</dt>
                      <dd className="mt-1 text-sm text-gray-600">{book.publisher}</dd>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <DocumentTextIcon className="h-6 w-6 text-indigo-600" />
                    <div>
                      <dt className="text-sm font-semibold text-gray-900">Edition</dt>
                      <dd className="mt-1 text-sm text-gray-600">{book.edition}</dd>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <TagIcon className="h-6 w-6 text-indigo-600" />
                    <div>
                      <dt className="text-sm font-semibold text-gray-900">Category</dt>
                      <dd className="mt-1 text-sm text-gray-600">{book?.catagory?.name}</dd>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <AcademicCapIcon className="h-6 w-6 text-indigo-600" />
                    <div>
                      <dt className="text-sm font-semibold text-gray-900">Copies</dt>
                      <dd className="mt-1 text-sm text-gray-600">{book?.totalCopies}</dd>
                    </div>
                  </div>
                  {book.description && (
                    <div className="col-span-2">
                      <dt className="text-sm font-semibold text-gray-900">Description</dt>
                      <dd className="mt-1 text-sm text-gray-600">{book.description}</dd>
                    </div>
                  )}
                </dl>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Book Copies Component */}
        {book?.id && (
          <BookCopies
            bookId={book.id}
            token={token}
            bookTitle={book.title}
            bookAuthor={book.author}
          />
        )}
      </div>

      {/* Edit Modal */}
      {book && (
        <EditBookModal
          book={book}
          isOpen={editOpen}
          onClose={() => setEditOpen(false)}
          onSave={(data) => mutation.mutate(data)}
        />
      )}
    </div>
  );
}
