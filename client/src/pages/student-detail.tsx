import Navbar from "@/components/layout/navbar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchStudent, updateStudent } from "@/lib/student";
import { fetchBorrowedBooks } from "@/lib/borrow";
import { Student } from "@shared/schema";
import { useParams } from "wouter";
import { useState } from "react";
import StudentProfile from "./student-profile";
import StudentIssues from "./student-issue";

export default function StudentDetail() {
  const { id } = useParams();
  const token = localStorage.getItem("auth-token") || "";
  const queryClient = useQueryClient();

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Student>>({});

  // Fetch student
  const { data: student, isLoading: studentLoading, isError } = useQuery<Student>({
    queryKey: ["student", id],
    queryFn: () => fetchStudent({ search: "" }, id ?? "", token),
    enabled: !!token,
    onSuccess: (data) => setFormData(data), // populate formData
  });

  // Fetch borrowed books
  const { data: borrowedBooks, isLoading: borrowedLoading } = useQuery({
    queryKey: ["borrowedBooks", id],
    queryFn: () => fetchBorrowedBooks(id ?? "", token),
    enabled: !!token,
  });

  // Update student mutation
  const updateMutation = useMutation({
    mutationFn: (updatedData: Partial<Student>) => updateStudent(id ?? "", updatedData, token),
    onSuccess: () => {
      queryClient.invalidateQueries(["student", id]);
      setEditing(false);
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        title="SOMTU Library - Admin"
        showBackButton
        backPath="/librarian-dashboard"
        navigationItems={[
          { label: "Analytics", path: "/librarian-dashboard" },
          { label: "Inventory", path: "/inventory-management" },
          { label: "Students", path: "/student-management" },
          { label: "Issues", path: "/issue-management" },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with Edit button */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Student Information</h1>
            <p className="text-gray-600 mt-1">Student Account</p>
          </div>
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            onClick={() => setEditing(!editing)}
          >
            {editing ? "Cancel" : "Edit"}
          </button>
        </div>

        {/* Profile */}
        <StudentProfile
          student={student}
          isLoading={studentLoading}
          isError={isError}
          editing={editing}
          formData={formData}
          handleChange={handleChange}
          handleSave={handleSave}
          isSaving={updateMutation.isLoading}
        />

        {/* Borrowed Books / Issues */}
        <div className="mt-10">
          <StudentIssues borrowedBooks={borrowedBooks} isLoading={borrowedLoading} />
        </div>
      </div>
    </div>
  );
}
