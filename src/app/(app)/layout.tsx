"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  BotMessageSquare,
  Calendar,
  HeartHandshake,
  LayoutGrid,
  Sparkles,
  Users,
} from "lucide-react";
import { AppLogo } from "@/components/common/AppLogo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const menuItems = [
  {
    href: "/",
    label: "Dashboard",
    icon: LayoutGrid,
  },
  {
    href: "/chatbot",
    label: "AI Assessment",
    icon: BotMessageSquare,
  },
  {
    href: "/wellness-hub",
    label: "Wellness Hub",
    icon: Sparkles,
  },
  {
    href: "/counselors",
    label: "Find a Counselor",
    icon: HeartHandshake,
  },
  {
    href: "/appointments",
    label: "Book Appointment",
    icon: Calendar,
  },
  {
    href: "/forum",
    label: "Community",
    icon: Users,
  },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center justify-between">
            <AppLogo />
            <SidebarTrigger />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={{ children: item.label }}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
           <div className="flex items-center gap-3 p-2">
              <Avatar>
                <AvatarImage src="https://picsum.photos/100" alt="User" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden">
                <p className="font-medium truncate">Alex Turner</p>
                <p className="text-sm text-muted-foreground truncate">alex.turner@example.com</p>
              </div>
           </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  );
}
