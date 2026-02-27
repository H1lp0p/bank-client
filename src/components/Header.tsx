import { useNavigate } from "react-router";
import { Button } from "./ui/button";
import { LogOut } from "lucide-react";
import { getCurrentUser, logout } from "../lib/storage";
import { BrandLogo } from "./BrandLogo";

export function Header() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="border-b-2 border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <BrandLogo size="md" />
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground font-mono">{user?.email}</span>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Выйти
          </Button>
        </div>
      </div>
    </header>
  );
}