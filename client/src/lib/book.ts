import { BookQueryParams, BookCopiesQueryParams, Book, InventoryStats, BookCopy } from "@shared/schema";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

export const fetchBooks = async (
  params: BookQueryParams,
  token: string
): Promise<{ books: Book[]; total: number }> => {
  const url = new URL(`${API_BASE_URL}/books`);
  
  if (params.search) url.searchParams.append("search", params.search);
  if (params.title) url.searchParams.append("title", params.title);
  if (params.author) url.searchParams.append("author", params.author);
  if (params.category) url.searchParams.append("category", params.category);
  if (params.page) url.searchParams.append("page", params.page.toString());
  if (params.size) url.searchParams.append("size", params.size.toString());
  
  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) throw new Error("Failed to fetch books");

  const json = await response.json();

  return {
    books: json.data.map((item: any): Book => ({
      id: item.id,
      createdAt: item.created_at ? new Date(item.created_at) : null,
      title: item.title,
      author: item.author,
      isbn: item.isbn,
      edition: item.edition,
      publisher: item.publisher,
      category_id: item.category_id,
      category: item.category,
      program_id: item.program_id,
      program: item.program,
      totalCopies: item.total_copies,
      availableCopies: item.available_copies,
      description: item.description || null,
      coverImage: item.cover_image || null,
      copies: item.Copies ? item.Copies.map((copy: any): BookCopy => ({
        id: copy.id,
        book_id: copy.book_id,
        accession_number: copy.accession_number,
        status: copy.status,
        createdAt: copy.created_at ? new Date(copy.created_at) : null,
      })) : [],
    })),
    total: json.count,
  };
};

export const fetchbook = async (
  params: BookQueryParams,
  id: string,
  token: string
): Promise<Book> => {
  const url = new URL(`${API_BASE_URL}/books/${id}`);
  
  if (params.search) url.searchParams.append("search", params.search);
  if (params.program) url.searchParams.append("program", params.program);

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch student");
  }

  const json = await response.json();

  return {
    id: json.data.id,
    createdAt: json.data.created_at ? new Date(json.data.created_at) : null,
    title: json.data.title,
    author: json.data.author,
    isbn: json.data.isbn,
    edition: json.data.edition,
    publisher: json.data.publisher,
    category_id: json.data.category_id,
    program_id: json.data.program_id,
    program: json.data.program,
    catagory: json.data.category,
    totalCopies: json.data.total_copies,
    availableCopies: json.data.available_copies,
    description: json.data.description || null,
    coverImage: json.data.cover_image || null,
    copies: json.data.copies ? json.data.copies.map((copy: any): BookCopy => ({
      id: copy.id,
      book_id: copy.book_id,
      accession_number: copy.accession_number,
      status: copy.status,
      createdAt: copy.created_at ? new Date(copy.created_at) : null,
    })) : [],
  };
};

export const fetchInventoryStats = async (token: string): Promise<InventoryStats> => {
  const url = new URL(`${API_BASE_URL}/reports/inventory-stats`);

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) throw new Error("Failed to fetch inventory stats");

    const json = await response.json();

    return {
      totalBooks: json.data.totalBooks ?? 0,
      availableBooks: json.data.availableBooks ?? 0,
      borrowedBooks: json.data.borrowedBooks ?? 0,
      overdueBooks: json.data.overdueBooks ?? 0,
      totalStudents: json.data.totalStudents ?? 0,
      activeStudents: json.data.activeStudents ?? 0,
      pendingRequests: json.data.pendingRequests ?? 0,
      totalFines: json.data.totalFines ?? 0,
    };
  } catch {
    return {
      totalBooks: 0,
      availableBooks: 0,
      borrowedBooks: 0,
      overdueBooks: 0,
      totalStudents: 0,
      activeStudents: 0,
      pendingRequests: 0,
      totalFines: 0,
    };
  }
};

export interface AddBookCopiesPayload {
  book_id: string;
  add_copies: number;
  start_accession_number: number;
  end_accession_number: number;
}

export async function addBookCopies(payload: AddBookCopiesPayload, token: string) {
  const response = await fetch(`${API_BASE_URL}/book-copies`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Failed to add book copies");
  }

  return response.json();
}

export const fetchBookCopiesByBookID = async (
  id: string,
  params: BookCopiesQueryParams,
  token: string
): Promise<{ bookcopies: BookCopy[]; total: number }> => {
  const url = new URL(`${API_BASE_URL}/books/${id}/book-copies`);

  if (params.accession_number) url.searchParams.append("accession_number", params.accession_number);
  if (params.status) url.searchParams.append("status", params.status || "");
  if (params.page) url.searchParams.append("page", params.page.toString());
  if (params.size) url.searchParams.append("size", params.size.toString());

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) throw new Error("Failed to fetch book copies by book ID");

  const json = await response.json();

  return {
    bookcopies: json.data.map((item: any): BookCopy => ({
      id: item.id,
      createdAt: item.created_at ? new Date(item.created_at) : null,
      book_id: item.book_id,
      accession_number: item.accession_number,
      status: item.status,
    })),
    total: json.count,
  };
};

// Update a single book copy
export async function updateBookCopy(id: string, payload: Partial<BookCopy>, token: string) {
  const response = await fetch(`${API_BASE_URL}/book-copies/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Failed to update book copy");
  }

  return response.json();
}

// Delete a single book copy
export async function deleteBookCopy(id: string, token: string) {
  const response = await fetch(`${API_BASE_URL}/book-copies/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to delete book copy");
  }

  return { success: true };
}

export async function updateBook(id: string, token: string, data: Partial<Book>): Promise<Book> {
  const res = await fetch(`${API_BASE_URL}/books/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Failed to update book");
  }

  return res.json();
}