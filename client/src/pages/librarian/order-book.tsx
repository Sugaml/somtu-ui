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

// API call to get book copies
async function fetchBookCopiesAPI({ filters, page, size, token }: any) {
  const query = new URLSearchParams({ page, size, ...filters });
  const res = await fetch(`${API_BASE_URL}/book-copies?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Failed to fetch book copies");
  return res.json();
}

// Stepper component (2 steps now)
const Stepper = ({ step }: { step: number }) => {
  const steps = [{ label: "Select Book Copy" }, { label: "Set Due Date" }];

  return (
    <div className="relative flex justify-between items-center mb-6">
      {/* Gray line */}
      <div className="absolute top-3.5 left-0 right-0 h-1 bg-gray-300 z-0"></div>
      {/* Progress line */}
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

export default function OrderBookPage() {
  const { id: bookId } = useParams(); // book id from params
  const token = localStorage.getItem("auth-token") || "";
  const userId = localStorage.getItem("user-id") || "";
  const studentId = localStorage.getItem("student-id") || ""; // assuming student id is also stored
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(1);
  const [page, setPage] = useState(1);

  // Filters
  const [copyFilters, setCopyFilters] = useState({
    book_id: bookId,
    accession_number: "",
    status: "",
  });

  const [selectedCopyId, setSelectedCopyId] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState("");

  // Query for copies
  const { data: copiesData, isLoading: copiesLoading } = useQuery({
    queryKey: ["book-copies", bookId, copyFilters, page],
    queryFn: () =>
      fetchBookCopiesAPI({
        filters: { ...copyFilters, book_id: bookId },
        page,
        size: ITEMS_PER_PAGE,
        token,
      }),
    enabled: !!bookId && !!token,
  });

  const copies = copiesData?.data || [];
  const totalCopies = copiesData?.count || 0;
  const totalCopyPages = Math.ceil(totalCopies / ITEMS_PER_PAGE);

  // Mutation
  const { mutate: orderBook, isPending: isOrdering } = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE_URL}/borrows`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          book_copy_id: selectedCopyId,
          librarian_id: userId,
          user_id: localStorage.getItem("studentId"),
          due_date: new Date(dueDate).toISOString(),
          status: "pending",
          renewal_count: 0,
        }),
      });
      if (!res.ok) throw new Error("Failed to order book");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["book-copies"] });
      toast({ title: "Book ordered successfully", description: "Selected copy has been issued to the student." });
      setLocation(`/book-catalog`);
    },
    onError: (error: any) => toast({ title: "Order failed", description: error.message, variant: "destructive" }),
  });

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 space-y-6">
      <h2 className="text-2xl font-semibold text-center mb-4">Order Book</h2>
      <Stepper step={step} />

      {/* Back button */}
      <Button
        variant="ghost"
        className="flex items-center gap-2"
        onClick={() => {
          if (step === 1) return setLocation(`/student-details/${studentId}`);
          setStep(step - 1);
        }}
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </Button>

      {/* Step 1: Book copy selection */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Available Copies</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {["accession_number", "status"].map((col) => (
                <Input
                  key={col}
                  placeholder={`Filter by ${col}`}
                  value={copyFilters[col as keyof typeof copyFilters]}
                  onChange={(e) =>
                    setCopyFilters((prev) => ({ ...prev, [col]: e.target.value }))
                  }
                />
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Total Available Copies: <span className="font-semibold">{totalCopies}</span>
            </p>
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
                      <h4 className="font-semibold text-sm mb-1">
                        Accession Number: <span className="text-blue-700">{copy.accession_number}</span>
                      </h4>
                      <span
                        className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${
                          copy.status === "available" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        }`}
                      >
                        {copy.status.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
                {totalCopyPages > 1 && (
                  <div className="flex justify-between items-center mt-4">
                    <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
                      Previous
                    </Button>
                    <p className="text-sm text-gray-600">
                      Page {page} of {totalCopyPages}
                    </p>
                    <Button disabled={page === totalCopyPages} onClick={() => setPage(page + 1)}>
                      Next
                    </Button>
                  </div>
                )}
                <Button disabled={!selectedCopyId} onClick={() => setStep(2)}>
                  Next
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Set Due Date */}
      {step === 2 && selectedCopyId && (
        <Card>
          <CardHeader>
            <CardTitle>Set Due Date</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
            <Button disabled={!dueDate || isOrdering} onClick={() => orderBook()}>
              {isOrdering ? "Ordering..." : "Confirm Order"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
