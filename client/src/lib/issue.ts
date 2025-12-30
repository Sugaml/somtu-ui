import { BorrowedBook, BorrowedBookQueryParams } from "shared/schema";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

export const fetchBorrows = async (
    params: BorrowedBookQueryParams,
    token: string
  ): Promise<BorrowedBook[]> => {

const url = new URL(`${API_BASE_URL}/borrows`);
  
    if (params.search) url.searchParams.append("search", params.search);
    if (params.program) url.searchParams.append("program", params.program);
    if (params.status) url.searchParams.append("status", params.status);
  
    try {
      const response = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
  
      if (!response.ok) {
        console.error("Response not OK:", response.status, response.statusText);
        throw new Error("Failed to fetch borrows");
      }
  
      const json = await response.json();
      console.log("Raw JSON response:", json);
  
      if (!json.data || !Array.isArray(json.data)) {
        console.error("Unexpected response shape. Expected json.data to be an array.");
        return [];
      }
  
      const borrows: BorrowedBook[] = json.data.map((item: any): BorrowedBook => ({
        id: item.id,
        created_at: item.created_at,
        user_id: item.user_id,
        book_id: item.book_id,
        librarian_id: item.librarian_id,
        borrowed_date: item.borrowed_date,
        due_date: item.due_date,
        returned_date: item.returned_date,
        renewal_count: item.renewal_count,
        status: item.status,
        remarks: item.remarks,
        student: item.student ? {
          full_name: item.student.full_name,
          program: item.student.program,
          student_id: item.student.student_id,
        } : {
          full_name: "",
          program: "",
          student_id: "",
        },
        book_copy: item.book_copy ? {
          id: item.book_copy.id,
          accession_number: item.book_copy.accession_number,
          status: item.book_copy.status,
          book: item.book_copy.book ? {
            title: item.book_copy.book.title,
            author: item.book_copy.book.author,
            cover_image: item.book_copy.book.cover_image,
          } : {
            title: "",
            author: "",
            cover_image: "",
          }
        } : {
          id: "",
          accession_number: "",
          status: "",
        },
      }));
  
      console.log("Mapped borrows:", borrows);
      return borrows;
    } catch (error) {
      console.error("Error in fetchBorrows:", error);
      return [];
    }
  };
  
    

    export interface BorrowedBookStats{
        totalBorrowedBooks: number,
        totalOverdueBooks: number,
        pendingRequests: number,
        dueSoon: number
    }

    export const fetchBorrowedBookStats = async function fetchBorrowedBookStats(token: string): Promise<BorrowedBookStats | null> {
        try {
          const response = await fetch(`${API_BASE_URL}/reports/borrowedbookstats`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
      
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
      
          const json = await response.json();
      
          if (json.error === 0 && json.data) {
            return json.data as BorrowedBookStats;
          } else {
            console.error('API error or no data:', json.message);
            return null;
          }
        } catch (error) {
          console.error('Fetch error:', error);
          return null;
        }
      }


  export interface BorrowedBooRequest {
        user_id: string;
        book_id: string;
        librarian_id: string;
        due_date: string;
        renewal_count: number;
       
  }
export const issueBook = async (token: string, data: BorrowedBooRequest): Promise<BorrowedBook> => {
  const response = await fetch(`${API_BASE_URL}/borrows`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to issue book");
  return await response.json();
};
