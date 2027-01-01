import { ChartNoAxesColumn, LogOut, Settings2 } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { Typography } from "@/app/components/ui/typography";
import { useAuth } from "@/app/context/auth";
import { learnPaths } from "@/app/lib/learning";
import { canManageContent } from "@/app/lib/permissions";

export function UserMenu() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="neutral"
          size="icon"
          aria-label="Account menu"
          className="overflow-hidden"
        >
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="size-full" />
          ) : (
            <span className="font-medium uppercase">{user.name.charAt(0)}</span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex flex-col">
          <span className="truncate">{user.name}</span>
          <Typography variant="caption" className="truncate font-normal">
            {user.email}
          </Typography>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to={learnPaths.progress()}>
            <ChartNoAxesColumn />
            Progress
          </Link>
        </DropdownMenuItem>
        {canManageContent(user) && (
          <DropdownMenuItem asChild>
            <Link to={learnPaths.manage()}>
              <Settings2 />
              Manage
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={logout}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
