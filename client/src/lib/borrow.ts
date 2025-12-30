import { BorrowedBookAPI } from "@shared/schema";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
  
export const fetchBorrowedBooks = async function fetchBorrowedBooks(studentId: string, token: string): Promise<BorrowedBookAPI[]> {
    const res = await fetch(
      `${API_BASE_URL}/students/${studentId}/borrows`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (!res.ok) throw new Error("Failed to fetch borrowed books");
    const json = await res.json();
    return json.data;
}