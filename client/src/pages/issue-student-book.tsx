import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ITEMS_PER_PAGE = 10;

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
// API calls
async function fetchStudentsAPI({ filters, page, size, token }: any) {
  const query = new URLSearchParams({ page, size, ...filters });
  const res = await fetch(`${API_BASE_URL}/students?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Failed to fetch students");
  return res.json();
}

async function fetchBooksAPI({ filters, page, size, token }: any) {
  const query = new URLSearchParams({ page, size, ...filters });
  const res = await fetch(`${API_BASE_URL}/books?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Failed to fetch books");
  return res.json();
}

async function fetchBookCopiesAPI({ filters, page, size, token }: any) {
  const query = new URLSearchParams({ page, size, ...filters });
  const res = await fetch(`${API_BASE_URL}/book-copies?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Failed to fetch book copies");
  return res.json();
}

// Stepper component
const Stepper = ({ step }: { step: number }) => {
  const steps = [
    { label: "Select Student" },
    { label: "Select Book" },
    { label: "Select Copy" },
    { label: "Set Due Date" },
  ];

  return (
    <div className="relative flex justify-between items-center mb-6">
      <div className="absolute top-3.5 left-0 right-0 h-1 bg-gray-300 z-0"></div>
      <div
        className="absolute top-3.5 h-1 bg-green-500 z-0 transition-all duration-300"
        style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
      ></div>
      {steps.map((s, idx) => {
        const isCompleted = step > idx + 1;
        const isActive = step === idx + 1;
        return (
          <div key={idx} className="flex flex-col items-center relative z-10">
            <div
              className={`w-8 h-8 flex items-center justify-center rounded-full text-white ${
                isActive ? "bg-blue-500" : isCompleted ? "bg-green-500" : "bg-gray-300"
              }`}
            >
              {idx + 1}
            </div>
            <span className="text-sm mt-1 text-center">{s.label}</span>
          </div>
        );
      })}
    </div>
  );
};

export default function IssueStudentBookPage() {
  const token = localStorage.getItem("auth-token") || "";
  const userId = localStorage.getItem("user-id") || "";
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(1);
  const [page, setPage] = useState(1);

  // Filters
  const [studentFilters, setStudentFilters] = useState({
    student_id: "",
    full_name: "",
    dob: "",
    program: "",
  });

  const [bookFilters, setBookFilters] = useState({
    title: "",
    author: "",
    category: "",
    program: "",
    isbn: "",
  });

  const [copyFilters, setCopyFilters] = useState({
    book_id: "",
    accession_number: "",
    status: "",
  });

  // Selected items
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [selectedCopyId, setSelectedCopyId] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState("");

  // Queries
  const { data: studentsData, isLoading: studentsLoading } = useQuery({
    queryKey: ["students", studentFilters, page],
    queryFn: () => fetchStudentsAPI({ filters: studentFilters, page, size: ITEMS_PER_PAGE, token }),
    enabled: step === 1 && !!token,
  });

  const { data: booksData, isLoading: booksLoading } = useQuery({
    queryKey: ["books", bookFilters, page],
    queryFn: () => fetchBooksAPI({ filters: bookFilters, page, size: ITEMS_PER_PAGE, token }),
    enabled: step === 2 && !!token,
  });

  const { data: copiesData, isLoading: copiesLoading } = useQuery({
    queryKey: ["book-copies", selectedBook?.id, copyFilters, page],
    queryFn: () =>
      fetchBookCopiesAPI({ filters: { ...copyFilters, book_id: selectedBook?.id }, page, size: ITEMS_PER_PAGE, token }),
    enabled: step === 3 && !!selectedBook && !!token,
  });

  const students = studentsData?.data || [];
  const totalStudents = studentsData?.count || 0;
  const totalStudentPages = Math.ceil(totalStudents / ITEMS_PER_PAGE);

  const books = booksData?.data || [];
  const totalBooks = booksData?.count || 0;
  const totalBookPages = Math.ceil(totalBooks / ITEMS_PER_PAGE);

  const copies = copiesData?.data || [];
  const totalCopies = copiesData?.count || 0;
  const totalCopyPages = Math.ceil(totalCopies / ITEMS_PER_PAGE);

  // Mutation to issue book
  const { mutate: issueBook, isPending: isIssuing } = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE_URL}/borrows`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          book_copy_id: selectedCopyId,
          librarian_id: userId,
          user_id: selectedStudent.id,
          due_date: new Date(dueDate).toISOString(),
          status: "borrowed",
          renewal_count: 0,
        }),
      });
      if (!res.ok) throw new Error("Failed to issue book");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["book-copies"] });
      toast({ title: "Book issued successfully", description: "Selected copy has been issued to the student." });
      setLocation(`/student-details/${selectedStudent.id}`);
    },
    onError: (error: any) => toast({ title: "Issue failed", description: error.message, variant: "destructive" }),
  });

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 space-y-6">
      <h2 className="text-2xl font-semibold text-center mb-4">Issue Book</h2>
      <Stepper step={step} />

      <Button
        variant="ghost"
        className="flex items-center gap-2"
        onClick={() => {
          if (step === 1) return;
          setStep(step - 1);
        }}
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </Button>

      {/* Step 1: Select Student */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Search and Select Student</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {["student_id", "full_name", "dob", "program"].map((col) => (
                <Input
                  key={col}
                  placeholder={`Search by ${col}`}
                  value={studentFilters[col as keyof typeof studentFilters]}
                  onChange={(e) => setStudentFilters((prev) => ({ ...prev, [col]: e.target.value }))}
                />
              ))}
            </div>
            {studentsLoading ? (
              <p>Loading students...</p>
            ) : students.length === 0 ? (
              <p>No students found.</p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                  {students.map((student: any) => (
                    <div
                      key={student.id}
                      className={`border rounded-lg p-3 shadow-sm hover:bg-blue-50 cursor-pointer ${
                        selectedStudent?.id === student.id ? "border-blue-500 ring-2 ring-blue-400" : ""
                      }`}
                      onClick={() => { setSelectedStudent(student); setStep(2); setPage(1); }}
                    >
                      <h4 className="font-semibold text-sm">{student.full_name}</h4>
                      <p className="text-xs text-gray-600">ID: {student.student_id}</p>
                      <p className="text-xs text-gray-500">Program: {student.program}</p>
                      <p className="text-xs text-gray-500">DOB: {student.dob}</p>
                    </div>
                  ))}
                </div>
                {totalStudentPages > 1 && (
                  <div className="flex justify-between items-center mt-4">
                    <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
                      Previous
                    </Button>
                    <p className="text-sm text-gray-600">
                      Page {page} of {totalStudentPages}
                    </p>
                    <Button disabled={page === totalStudentPages} onClick={() => setPage(page + 1)}>
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Select Book */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Search and Select a Book</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {["title", "author", "category", "program", "isbn"].map((col) => (
                <Input
                  key={col}
                  placeholder={`Search by ${col}`}
                  value={bookFilters[col as keyof typeof bookFilters]}
                  onChange={(e) => setBookFilters((prev) => ({ ...prev, [col]: e.target.value }))}
                />
              ))}
            </div>
            {booksLoading ? (
              <p>Loading books...</p>
            ) : books.length === 0 ? (
              <p>No books found.</p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
                  {books.map((book: any) => (
                    <div
                      key={book.id}
                      className="border rounded-lg p-3 shadow-sm hover:bg-blue-50 transition cursor-pointer"
                      onClick={() => { setSelectedBook(book); setStep(3); setPage(1); }}
                    >
                      {book.cover_image && (
                        <img
                          src={book.cover_image}
                          alt={book.title}
                          className="h-32 w-full object-cover rounded mb-2"
                        />
                      )}
                      <h4 className="font-semibold text-sm">{book.title}</h4>
                      <p className="text-xs text-gray-600">by {book.author}</p>
                      <p className="text-xs text-gray-500">Available: {book.available_copies}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 3: Select Copy */}
      {step === 3 && selectedBook && (
        <Card>
          <CardHeader>
            <CardTitle>Available Copies for "{selectedBook.title}"</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {["accession_number", "status"].map((col) => (
                <Input
                  key={col}
                  placeholder={`Filter by ${col}`}
                  value={copyFilters[col as keyof typeof copyFilters]}
                  onChange={(e) => setCopyFilters((prev) => ({ ...prev, [col]: e.target.value }))}
                />
              ))}
            </div>
            {copiesLoading ? (
              <p>Loading copies...</p>
            ) : copies.length === 0 ? (
              <p>No copies found.</p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                  {copies.map((copy: any) => (
                    <div
                      key={copy.id}
                      className={`border rounded-lg p-3 shadow-sm cursor-pointer transition ${
                        copy.status !== "available"
                          ? "opacity-50 cursor-not-allowed"
                          : selectedCopyId === copy.id
                          ? "border-blue-500 ring-2 ring-blue-400"
                          : "hover:bg-blue-50"
                      }`}
                      onClick={() => copy.status === "available" && setSelectedCopyId(copy.id)}
                    >
                      <div className="p-3 border rounded-lg shadow-sm hover:bg-blue-50 transition cursor-pointer">
                      <h4 className="font-semibold text-sm mb-1">Book Title: <span className="text-black-700">{copy.book.title}</span></h4>
                      <h4 className="font-semibold text-sm mb-1">Book Author: <span className="text-black-700">{copy.book.author}</span></h4>
                      <h4 className="font-semibold text-sm mb-1">Accession Number: <span className="text-blue-700">{copy.accession_number}</span></h4>
                      <span
                        className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${
                          copy.status === "available" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        }`}
                      >
                        {copy.status.toUpperCase()}
                      </span>
                    </div>
                    </div>
                  ))}
                </div>
                <Button disabled={!selectedCopyId} className="mt-4" onClick={() => setStep(4)}>
                  Next
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 4: Set Due Date */}
      {step === 4 && selectedCopyId && (
        <Card>
          <CardHeader>
            <CardTitle>Set Due Date</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            <Button disabled={!dueDate || isIssuing} onClick={() => issueBook()}>
              {isIssuing ? "Issuing..." : "Confirm Issue"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
