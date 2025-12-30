// User
export interface User {
  id: string;
  username: string;
  password: string;
  role: 'student' | 'librarian';
  email: string;
  fullName: string;
  program?: Program;
  studentId?: string;
  createdAt: Date;
}

// Auth
export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: string;
  studentId?: string;
  program?: string;
  profileImage?: string | null;
  isActive: boolean;
  createdAt: string;
}

// Login and Register
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface Book {
  title: string;
  id: string;
  author: string;
  isbn: string;
  publisher: string;
  edition: string;
  category_id: string;
  program_id: string;
  program: Program;
  category: Category;
  totalCopies: number;
  availableCopies: number;
  description: string | null;
  coverImage: string | null;
  createdAt: Date | null;
  // Add copies here
  copies: BookCopy[];
}

// Registration Data
export interface RegisterData {
  username: string;
  password: string;
  email: string;
  fullName: string;
  role: string;
  program?: string;
  studentId?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

// Book Request
export interface BookRequest {
  id: string;
  userId: string | number;
  bookId: string | number;
  status: 'pending' | 'approved' | 'rejected';
  requestDate: Date;
  approvedDate?: Date;
  approvedBy?: number;
}

export interface Student {
  id: number;
  username: string;
  full_name: string;
  role: string;
  gender: string;
  level: string;
  image: string;
  student_id: string;
  email: string;
  dob: string;
  mobile_number?: string;
  enrollment_year?: string;
  program: string;
  borrowedCount: number;
  overdueCount: number;
  fines: number;
  status: string; // 'active' | 'inactive' | 'overdue'; // Adjust values if more exist
  profileImage: string;
}

// Notification
export interface Notification {
  id: string;
  userId: number;
  title: string;
  description: string;
  type: 'due_reminder' | 'fine' | 'request_approved' | 'general';
  isRead: boolean;
  createdAt: Date;
}


export interface Program {
  id: string;          // corresponds to BaseModel ID if it exists
  name: string;
}


export interface BorrowedBook {
    id: string;
    created_at: string;
    user_id: string;
    book_id: string;
    librarian_id: string;
    borrowed_date: string;
    due_date: string;
    returned_date: string | null;
    renewal_count: number;
    status: 'pending' | 'borrowed' | 'returned' | 'overdue' | string;
    remarks: string;
    student: {
      full_name: string;
      program: string;
      student_id: string;
    };
    book_copy: {
      id: string;
      accession_number: string;
      status: string;
      book: {
        title: string;
        author: string;
        cover_image: string;
      };
    };
  }

  export interface BorrowedBookQueryParams {
    title?: string;
    author?: string;
    search?: string;
    program?: string;
    status?: string;
  }

  export interface BookQueryParams {
    search?: string;
    title?: string;
    author?: string;
    status?: string;
    page?: number;
    size?: number;
    category?: string;
  }

  export interface StudentQueryParams {
    full_name?: string;
    program?: string;
    username?: string;
    email?: string;
    student_id?: string;
    dob: string;
    page?: number;
    size?: number;
  }

  export interface StudentResponse {
  students: Student[];
  total: number;
  page: number;
  size: number;
}

export interface AddBookCopiesParams {
  bookId: string;
  startAccessionNumber: number;
  endAccessionNumber: number;
  token: string;
}


export interface BookQueryParams {
  search?: string;
  title?: string;
  program?: string;
  category?: string;
  page?: number;
  size?: number;
}

export interface BookCopiesQueryParams {
  accession_number?: string;
  status?: string;
  page?: number;
  size?: number;
}

export interface BookCopy {
  id: string;
  book_id: string;
  accession_number: string;
  status: "available" | "borrowed" | "reserved" | string;
  createdAt?: Date | null;
}



export interface Category  {
  id: string;
  name: string;
}

export interface InventoryStats {
  totalBooks: number;
  availableBooks: number;
  borrowedBooks: number;
  overdueBooks: number;
  totalStudents: number;
  activeStudents: number;
  pendingRequests: number;
  totalFines: number;
}


export interface AuditLogQueryParams {
    search?: string;
    title?: string;
    module?: string;
    action?: string;
    page?: number;
    size?: number;
  }
  
export interface AuditLogResponse {
    id: string;
    created_at: string; 
    updated_at: string;
    module?: string;
    title?: string;
    user_id?: string;
    action?: string;
    performed_by?: string;
    data?: string;
    details?: string;
    remarks?: string;
    is_active?: boolean;
  }

  export interface BorrowedBook  {
    id: string;
    borrowed_date: string;
    due_date: string;
    returned_date: string | null;
    status: string;
    remarks: string;
    book: {
      title: string;
      author: string;
      cover_image?: string;
    };
  };

  export interface BorrowedBookAPI  {
  id: string;
  borrowed_date: string;
  due_date: string;
  returned_date: string | null;
  status: string;
  remarks: string;
  book_copy: {
    id: string;
    created_at: string;
    book_id: string;
    accession_number: string;
    status: string;
    book: {
      title: string;
      author: string;
      cover_image?: string;
    };
  };
};


// Fine
export interface Fine {
  id: string ;
  userId: number;
  borrowedBookId: number;
  amount: number; // in paisa
  reason: string;
  status: 'pending' | 'paid';
  createdAt: Date;
  paidAt?: Date;
}
