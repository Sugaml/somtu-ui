import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, LogOut, User, Building2, Menu } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { fetchNotifications, NotificationItem, markAllNotificationsRead } from "@/lib/notification";
import { useMemo } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import Logo from "@/assets/logo.jpg";

interface NavbarProps {
  title: string;
  showBackButton?: boolean;
  backPath?: string;
  onBack?: () => void;
  navigationItems?: Array<{
    label: string;
    path: string;
    onClick?: () => void;
  }>;
}

export default function Navbar({ 
  title, 
  showBackButton = false, 
  backPath = "/", 
  onBack,
  navigationItems = [] 
}: NavbarProps) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const token = localStorage.getItem("auth-token") || "";

  const { data: notifData, isLoading: notifLoading, isError: notifError, refetch } = useQuery<{ notifications: NotificationItem[]; total: number }>({
    queryKey: ['notifications'],
    queryFn: () => fetchNotifications({ page: 1, size: 10 }, token),
    enabled: !!token,
    refetchOnWindowFocus: false,
  });

  const unreadCount = useMemo(() => {
    const list = notifData?.notifications || [];
    return list.filter((n) => !n.isRead).length;
  }, [notifData]);

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            {/* Mobile menu trigger */}
            <div className="md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" className="p-2 text-gray-600 hover:text-gray-800">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80">
                  <SheetHeader>
                  <SheetTitle className="flex items-center space-x-2">
                    {/* Logo always before title */}
                    <img src={Logo} alt="Logo" className="h-6 w-auto rounded" />

                    {/* Show title only if it exists */}
                    {title && <span>{title}</span>}
                  </SheetTitle>
                </SheetHeader>
                  <div className="mt-6 space-y-1">
                    {navigationItems.map((item, index) => (
                      <Link key={index} href={item.path}>
                        <Button
                          variant={location === item.path ? "default" : "ghost"}
                          className={`w-full justify-start ${location === item.path ? 'tu-bg-blue text-white hover:bg-blue-700' : 'text-gray-700'}`}
                          onClick={item.onClick}
                        >
                          {item.label}
                        </Button>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-6 border-t pt-4 space-y-1">
                    <Link href={'/profile'}>
                      <Button variant="ghost" className="w-full justify-start">Profile</Button>
                    </Link>
                    <ConfirmDialog
                      title="Log out?"
                      description="You will be redirected to the login page."
                      confirmText="Logout"
                      trigger={<Button variant="ghost" className="w-full justify-start text-red-600">Logout</Button>}
                      onConfirm={() => {
                        logout();
                        window.location.href = '/';
                      }}
                    />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
            {showBackButton ? (
              onBack ? (
                <Button
                  variant="ghost"
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
                  onClick={onBack}
                >
                  <span>←</span>
                  <span>Back</span>
                </Button>
              ) : (
                <Link href={backPath}>
                  <Button variant="ghost" className="flex items-center space-x-2 text-gray-600 hover:text-gray-800">
                    <span>←</span>
                    <span>Back</span>
                  </Button>
                </Link>
              )
            ) : (
              <div className="flex items-center space-x-2">
                <Building2 className="tu-text-blue text-xl" />
                <span className="font-bold text-gray-900">{title}</span>
              </div>
            )}
            
            {/* Hide desktop nav items per request; only show bell and avatar on the right */}
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <DropdownMenu onOpenChange={(open) => {
                if (open) refetch();
              }}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="bg-gray-100 p-2 rounded-full text-gray-600 hover:text-gray-800">
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 min-w-5 px-1 flex items-center justify-center">
                        {unreadCount}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <DropdownMenuLabel className="flex items-center justify-between">
                    <span>Notifications</span>
                    <button
                      className="text-[11px] text-blue-600 hover:underline disabled:text-gray-400"
                      disabled={(notifData?.notifications?.length ?? 0) === 0}
                      onClick={async (e) => {
                        e.preventDefault();
                        try {
                          await markAllNotificationsRead(token);
                          await refetch();
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                    >
                      Mark all as read
                    </button>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {notifError && (
                    <DropdownMenuItem className="text-red-600">Failed to load</DropdownMenuItem>
                  )}
                  {notifLoading && (
                    <DropdownMenuItem>Loading...</DropdownMenuItem>
                  )}
                  {!notifLoading && (notifData?.notifications?.length ?? 0) === 0 && (
                    <DropdownMenuItem>No notifications</DropdownMenuItem>
                  )}
                  {(notifData?.notifications || []).map((n) => (
                    <DropdownMenuItem key={n.id} className={`flex flex-col items-start ${n.isRead ? 'opacity-70' : ''}`}>
                      <span className="text-sm font-medium text-gray-900">{n.title}</span>
                      {n.description ? (
                        <span className="text-xs text-gray-600 line-clamp-2">{n.description}</span>
                      ) : null}
                      <span className="mt-1 text-[10px] text-gray-400">{new Date(n.createdAt).toLocaleString()}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
              <button className="flex items-center space-x-2 focus:outline-none">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.fullName || "User"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-4 h-4 text-gray-600" />
                  )}
                </div>
                <span className="hidden sm:inline text-sm font-medium text-gray-700">
                  {user?.fullName}
                </span>
              </button>
            </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={'/profile'}>
                    <a className="w-full text-left">Profile</a>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="tu-text-amber text-red-600 focus:text-red-700">
                  <ConfirmDialog
                    title="Log out?"
                    description="You will be redirected to the login page."
                    confirmText="Logout"
                    trigger={
                      <button className="w-full text-left flex items-center">
                        <LogOut className="w-4 h-4 mr-2" /> Logout
                      </button>
                    }
                    onConfirm={() => {
                      logout();
                      window.location.href = '/';
                    }}
                  />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* Standalone logout button removed per request; using dropdown with confirmation */}
          </div>
        </div>
      </div>
    </nav>
  );
}
