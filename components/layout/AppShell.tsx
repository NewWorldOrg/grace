'use client'

import { useState, useCallback, Fragment } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from 'components/ui/breadcrumb'
import { Button } from 'components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from 'components/ui/avatar'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  useSidebar,
} from 'components/ui/sidebar'
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  ChevronRight,
  User,
  Settings,
  LogOut,
  X,
  LayoutDashboard,
  Pill,
  ClipboardList,
} from 'lucide-react'
import { ThemeToggle } from 'components/theme/ThemeToggle'

interface NavItem {
  text: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

interface NavGroup {
  text: string
  href: string
  items: NavItem[]
}

const NAV_GROUPS: NavGroup[] = [
  {
    text: '服薬指導室',
    href: '/dashboard',
    items: [
      { text: 'ダッシュボード', href: '/dashboard', icon: LayoutDashboard },
      { text: '薬一覧', href: '/medication/drugs', icon: Pill },
      { text: '服薬履歴', href: '/medication/history', icon: ClipboardList },
    ],
  },
]

const NAV_EXTRA: NavItem[] = [
  { text: '設定', href: '/settings', icon: Settings },
]

interface AppShellProps {
  children: React.ReactNode
  title?: string
  user?: {
    name: string
    iconUrl: string | null
  }
  breadcrumbs?: { text: string; href: string }[]
  initialSidebarOpen?: boolean
}

function SidebarTop() {
  const { state, isMobile, setOpen, setOpenMobile } = useSidebar()

  if (isMobile) {
    return (
      <SidebarHeader className="h-12 shrink-0 flex-row items-center justify-between px-4">
        <span className="text-lg font-bold">Grace</span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="メニューを閉じる"
          onClick={() => setOpenMobile(false)}
        >
          <X className="size-4" />
        </Button>
      </SidebarHeader>
    )
  }

  if (state === 'collapsed') {
    return (
      <SidebarHeader className="h-12 shrink-0 items-center justify-center">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="サイドバーを開く"
          onClick={() => setOpen(true)}
        >
          <PanelLeftOpen className="size-4" />
        </Button>
      </SidebarHeader>
    )
  }

  return (
    <SidebarHeader className="h-12 shrink-0 flex-row items-center justify-between px-4">
      <Link href="/dashboard" className="text-lg font-bold hover:opacity-80">
        Grace
      </Link>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="サイドバーを閉じる"
        onClick={() => setOpen(false)}
      >
        <PanelLeftClose className="size-4" />
      </Button>
    </SidebarHeader>
  )
}

function NavMenu({
  items,
  activeHref,
}: {
  items: NavItem[]
  activeHref: string
}) {
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarMenu>
      {items.map((item) => {
        const active = activeHref === item.href
        return (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              isActive={active}
              tooltip={item.text}
              render={
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpenMobile(false)}
                />
              }
            >
              <item.icon />
              <span>{item.text}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      })}
    </SidebarMenu>
  )
}

function AppSidebar({ activeHref }: { activeHref: string }) {
  const { state } = useSidebar()
  const [groupOpen, setGroupOpen] = useState(true)

  return (
    <Sidebar
      collapsible="icon"
      labels={{ title: 'Grace', description: 'メニュー' }}
    >
      <SidebarTop />
      <SidebarContent>
        {NAV_GROUPS.map((group) => (
          <Collapsible
            key={group.href}
            open={groupOpen || state === 'collapsed'}
            onOpenChange={setGroupOpen}
          >
            <SidebarGroup>
              <SidebarGroupLabel
                className="cursor-pointer gap-2"
                render={<CollapsibleTrigger />}
              >
                {groupOpen ? (
                  <ChevronDown className="size-4" />
                ) : (
                  <ChevronRight className="size-4" />
                )}
                {group.text}
              </SidebarGroupLabel>
              <CollapsibleContent>
                <SidebarGroupContent>
                  <NavMenu items={group.items} activeHref={activeHref} />
                </SidebarGroupContent>
              </CollapsibleContent>
            </SidebarGroup>
          </Collapsible>
        ))}
        <SidebarSeparator />
        <SidebarGroup>
          <NavMenu items={NAV_EXTRA} activeHref={activeHref} />
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}

function MobileMenuButton() {
  const { isMobile, setOpenMobile } = useSidebar()
  if (!isMobile) return null

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="メニューを開く"
      className="mr-2"
      onClick={() => setOpenMobile(true)}
    >
      <Menu className="size-4" />
    </Button>
  )
}

function UserMenu({ user }: { user: NonNullable<AppShellProps['user']> }) {
  const router = useRouter()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" className="flex items-center gap-2 px-2" />
        }
      >
        <Avatar className="size-7">
          {user.iconUrl ? (
            <AvatarImage src={user.iconUrl} alt={user.name} />
          ) : null}
          <AvatarFallback>
            <User className="size-3.5" />
          </AvatarFallback>
        </Avatar>
        <span className="text-sm hidden sm:inline">{user.name}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={() => router.push('/settings')}
        >
          <Settings className="mr-2 size-4" />
          設定
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={() => {
            window.location.href = '/logout'
          }}
        >
          <LogOut className="mr-2 size-4" />
          ログアウト
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function AppShell({
  children,
  title,
  user,
  breadcrumbs,
  initialSidebarOpen = true,
}: AppShellProps) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpenState] = useState(initialSidebarOpen)

  const setSidebarOpen = useCallback((open: boolean) => {
    setSidebarOpenState(open)
    document.cookie = `grace-sidebar-open=${open}; path=/; max-age=31536000; SameSite=Lax`
  }, [])

  const activeHref = pathname.startsWith('/medication/drugs')
    ? '/medication/drugs'
    : pathname.startsWith('/medication/history')
      ? '/medication/history'
      : pathname

  return (
    <SidebarProvider
      open={sidebarOpen}
      onOpenChange={setSidebarOpen}
      className="h-dvh min-h-0"
    >
      <AppSidebar activeHref={activeHref} />
      <SidebarInset className="min-w-0 overflow-hidden">
        <header className="flex items-center border-b bg-background px-4 h-12 shrink-0">
          <MobileMenuButton />
          <h1 className="text-base font-semibold">{title ?? 'Grace'}</h1>
          <div className="flex-1" />
          <div className="flex items-center gap-1">
            <ThemeToggle
              labels={{
                trigger: 'テーマ切替',
                menu: 'テーマ',
                light: 'ライト',
                dark: 'ダーク',
                system: 'システム',
              }}
            />
            {user && <UserMenu user={user} />}
          </div>
        </header>

        {breadcrumbs && breadcrumbs.length > 0 && (
          <div className="border-b px-4 py-2">
            <Breadcrumb>
              <BreadcrumbList>
                {breadcrumbs.map((crumb, i) => (
                  <Fragment key={crumb.href}>
                    {i > 0 && <BreadcrumbSeparator />}
                    <BreadcrumbItem>
                      <BreadcrumbLink render={<Link href={crumb.href} />}>
                        {crumb.text}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                  </Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
