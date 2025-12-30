import { Switch, Route, Redirect } from "wouter";
import { useAuth } from "@/hooks/use-auth";

// Pages
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";

// Student Pages
import StudentDashboard from "@/pages/student-dashboard";
import BookCatalog from "@/pages/librarian/book-catalog";
import QRScanner from "@/pages/librarian/qr-scanner";
import MyBooks from "@/pages/librarian/my-books";
import OrderBookPage from "@/pages/librarian/order-book";

// Librarian Pages
import LibrarianDashboard from "@/pages/librarian/librarian-dashboard";
import InventoryManagement from "@/pages/librarian/inventory-management";
import StudentManagement from "@/pages/student-management";
import AddBook from "@/pages/librarian/add-book";
import BookDetail from "@/pages/librarian/book";
import UpdateBook from "@/pages/librarian/update-book";
import IssueBookPage from "@/pages/librarian/issue-book";
import IssueStudentBookPage from "@/pages/librarian/issue-student-book";
import IssueManagement from "@/pages/librarian/issue-management";
import Reports from "@/pages/librarian/reports";

// Admin Pages
import AdministratorDashboard from "@/pages/administrator/administrator";
import BuildingsPage from "@/pages/administrator/infrastructure";
import AdminLibrarians from "@/pages/admin/librarians";
import AdminRoles from "@/pages/admin/roles";
import AdminPrograms from "@/pages/admin/programs";

// Common Pages
import StudentDetail from "@/pages/student";
import ProfilePage from "@/pages/profile";

// -----------------------------
// Protected Route Component
// -----------------------------
function ProtectedRoute({
  children,
  requiredRoles,
}: {
  children: React.ReactNode;
  requiredRoles?: string[]; // support multiple roles
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-b-2 border-blue-500 rounded-full" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/" />;
  }

  if (
    requiredRoles &&
    !requiredRoles.includes(user.role.toLowerCase())
  ) {
    // Redirect based on user role
    const role = user.role.toLowerCase();
    if (role === "administrator") return <Redirect to="/admin-dashboard" />;
    if (role === "student") return <Redirect to="/student-dashboard" />;
    return <Redirect to="/librarian-dashboard" />;
  }

  return <>{children}</>;
}

// -----------------------------
// Public Route Component
// -----------------------------
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-b-2 border-blue-500 rounded-full" />
      </div>
    );
  }

  if (user) {
    const role = user.role.toLowerCase();
    if (role === "administrator") return <Redirect to="/admin-dashboard" />;
    if (role === "student") return <Redirect to="/student-dashboard" />;
    return <Redirect to="/librarian-dashboard" />;
  }

  return <>{children}</>;
}

// -----------------------------
// Main Router
// -----------------------------
export default function AppRouter() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/">
        <PublicRoute>
          <Login />
        </PublicRoute>
      </Route>

      {/* Student Routes */}
      <Route path="/student-dashboard">
        <ProtectedRoute requiredRoles={["student"]}>
          <StudentDashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/book-catalog">
        <ProtectedRoute requiredRoles={["student"]}>
          <BookCatalog />
        </ProtectedRoute>
      </Route>

      <Route path="/qr-scanner">
        <ProtectedRoute requiredRoles={["student"]}>
          <QRScanner />
        </ProtectedRoute>
      </Route>

      <Route path="/my-books">
        <ProtectedRoute requiredRoles={["student"]}>
          <MyBooks />
        </ProtectedRoute>
      </Route>

      <Route path="/order-book/:id">
        <ProtectedRoute requiredRoles={["student"]}>
          <OrderBookPage />
        </ProtectedRoute>
      </Route>

      {/* Librarian Routes */}
      <Route path="/librarian-dashboard">
        <ProtectedRoute requiredRoles={["librarian"]}>
          <LibrarianDashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/inventory-management">
        <ProtectedRoute requiredRoles={["librarian"]}>
          <InventoryManagement />
        </ProtectedRoute>
      </Route>

      <Route path="/student-management">
        <ProtectedRoute requiredRoles={["librarian"]}>
          <StudentManagement />
        </ProtectedRoute>
      </Route>

      <Route path="/add-book">
        <ProtectedRoute requiredRoles={["librarian"]}>
          <AddBook />
        </ProtectedRoute>
      </Route>

      <Route path="/book/:id">
        <ProtectedRoute requiredRoles={["librarian"]}>
          <BookDetail />
        </ProtectedRoute>
      </Route>

      <Route path="/update-book/:id">
        <ProtectedRoute requiredRoles={["librarian"]}>
          <UpdateBook />
        </ProtectedRoute>
      </Route>

      <Route path="/issue-book/:id">
        <ProtectedRoute requiredRoles={["librarian"]}>
          <IssueBookPage />
        </ProtectedRoute>
      </Route>

      <Route path="/issue-student-book">
        <ProtectedRoute requiredRoles={["librarian"]}>
          <IssueStudentBookPage />
        </ProtectedRoute>
      </Route>

      <Route path="/student-details/:id">
        <ProtectedRoute requiredRoles={["librarian"]}>
          <StudentDetail />
        </ProtectedRoute>
      </Route>

      <Route path="/issue-management">
        <ProtectedRoute requiredRoles={["librarian"]}>
          <IssueManagement />
        </ProtectedRoute>
      </Route>

      <Route path="/reports">
        <ProtectedRoute requiredRoles={["librarian"]}>
          <Reports />
        </ProtectedRoute>
      </Route>

      {/* Administrator Routes */}
      <Route path="/admin-dashboard">
        <ProtectedRoute requiredRoles={["administrator"]}>
          <AdministratorDashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/building">
        <ProtectedRoute requiredRoles={["administrator"]}>
          <BuildingsPage />
        </ProtectedRoute>
      </Route>

      <Route path="/admin/librarians">
        <ProtectedRoute requiredRoles={["administrator"]}>
          <AdminLibrarians />
        </ProtectedRoute>
      </Route>

      <Route path="/admin/roles">
        <ProtectedRoute requiredRoles={["administrator"]}>
          <AdminRoles />
        </ProtectedRoute>
      </Route>

      <Route path="/admin/programs">
        <ProtectedRoute requiredRoles={["administrator"]}>
          <AdminPrograms />
        </ProtectedRoute>
      </Route>

      {/* Common Routes */}
      <Route path="/profile">
        <ProtectedRoute>
          <ProfilePage />
        </ProtectedRoute>
      </Route>

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}
