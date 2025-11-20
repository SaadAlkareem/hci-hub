"use client"

import { useState, useMemo } from "react"
import { Search, UserX, MoreVertical, Users, ChevronDown } from "lucide-react"
import { format } from "date-fns"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { InvitationSourceBadge } from "@/components/features/invitations/invitation-source-badge"

import type { ProjectMemberWithProfile, MemberRole, InvitationSource } from "@/lib/types/database"

interface TeamMembersListProps {
  members: ProjectMemberWithProfile[]
  currentUserId: string
  projectOwnerId: string
  isLoading?: boolean
  onRoleChange?: (memberId: string, newRole: MemberRole) => Promise<void>
  onRemoveMember?: (memberId: string) => Promise<void>
  className?: string
}

const ROLE_LABELS: Record<MemberRole, string> = {
  owner: 'Owner',
  editor: 'Editor',
  member: 'Member',
  viewer: 'Viewer',
}

const ROLE_COLORS: Record<MemberRole, string> = {
  owner: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  editor: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  member: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  viewer: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
}

export function TeamMembersList({
  members,
  currentUserId,
  projectOwnerId,
  isLoading = false,
  onRoleChange,
  onRemoveMember,
  className,
}: TeamMembersListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<MemberRole | 'all'>('all')
  const [sourceFilter, setSourceFilter] = useState<InvitationSource | 'all'>('all')
  const [sortBy, setSortBy] = useState<'name' | 'role' | 'joined'>('joined')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  const isOwner = currentUserId === projectOwnerId

  // Get initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  // Filter and sort members
  const filteredAndSortedMembers = useMemo(() => {
    let filtered = members

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        member =>
          member.profile.full_name.toLowerCase().includes(query) ||
          member.profile.email.toLowerCase().includes(query)
      )
    }

    // Role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(member => member.role === roleFilter)
    }

    // Source filter
    if (sourceFilter !== 'all') {
      filtered = filtered.filter(member => member.invitation_source === sourceFilter)
    }

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0

      switch (sortBy) {
        case 'name':
          comparison = a.profile.full_name.localeCompare(b.profile.full_name)
          break
        case 'role':
          const roleOrder = { owner: 0, editor: 1, member: 2, viewer: 3 }
          comparison = roleOrder[a.role] - roleOrder[b.role]
          break
        case 'joined':
          const dateA = new Date(a.invitation_accepted_at || a.joined_at || a.created_at)
          const dateB = new Date(b.invitation_accepted_at || b.joined_at || b.created_at)
          comparison = dateA.getTime() - dateB.getTime()
          break
      }

      return sortOrder === 'asc' ? comparison : -comparison
    })

    return sorted
  }, [members, searchQuery, roleFilter, sourceFilter, sortBy, sortOrder])

  const handleSort = (column: 'name' | 'role' | 'joined') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('asc')
    }
  }

  const formatJoinDate = (member: ProjectMemberWithProfile) => {
    const date = member.invitation_accepted_at || member.joined_at || member.created_at
    try {
      return format(new Date(date), 'MMM d, yyyy')
    } catch {
      return 'N/A'
    }
  }

  if (isLoading) {
    return (
      <div className={cn("space-y-4", className)}>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (members.length === 0) {
    return (
      <div className={cn("text-center p-12 border border-dashed rounded-lg", className)}>
        <Users className="h-12 w-12 mx-auto text-slate-400 mb-4" />
        <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
          No team members yet
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Invite team members to collaborate on this project
        </p>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input
            type="text"
            placeholder="Search members..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={roleFilter} onValueChange={(value) => setRoleFilter(value as MemberRole | 'all')}>
          <SelectTrigger className="w-full sm:w-[140px]">
            <SelectValue placeholder="All Roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="owner">Owner</SelectItem>
            <SelectItem value="editor">Editor</SelectItem>
            <SelectItem value="member">Member</SelectItem>
            <SelectItem value="viewer">Viewer</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sourceFilter} onValueChange={(value) => setSourceFilter(value as InvitationSource | 'all')}>
          <SelectTrigger className="w-full sm:w-[140px]">
            <SelectValue placeholder="All Sources" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="link">Link</SelectItem>
            <SelectItem value="direct">Direct</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Members Table */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead
                className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center gap-1">
                  Member
                  <ChevronDown className={cn(
                    "h-4 w-4 transition-transform",
                    sortBy === 'name' && sortOrder === 'desc' && "rotate-180"
                  )} />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                onClick={() => handleSort('role')}
              >
                <div className="flex items-center gap-1">
                  Role
                  <ChevronDown className={cn(
                    "h-4 w-4 transition-transform",
                    sortBy === 'role' && sortOrder === 'desc' && "rotate-180"
                  )} />
                </div>
              </TableHead>
              <TableHead>Source</TableHead>
              <TableHead
                className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                onClick={() => handleSort('joined')}
              >
                <div className="flex items-center gap-1">
                  Joined
                  <ChevronDown className={cn(
                    "h-4 w-4 transition-transform",
                    sortBy === 'joined' && sortOrder === 'desc' && "rotate-180"
                  )} />
                </div>
              </TableHead>
              <TableHead>Invited By</TableHead>
              {isOwner && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedMembers.map((member) => {
              const canManage = isOwner && member.user_id !== projectOwnerId

              return (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={member.profile.avatar_url || undefined} />
                        <AvatarFallback>
                          {getInitials(member.profile.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">
                          {member.profile.display_name || member.profile.full_name}
                          {member.user_id === currentUserId && (
                            <span className="text-xs text-slate-500 ml-2">(You)</span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">{member.profile.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {canManage && onRoleChange ? (
                      <Select
                        value={member.role}
                        onValueChange={(role) => onRoleChange(member.id, role as MemberRole)}
                      >
                        <SelectTrigger className="w-[110px] h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(ROLE_LABELS)
                            .filter(([value]) => value !== 'owner')
                            .map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Badge className={ROLE_COLORS[member.role]}>
                        {ROLE_LABELS[member.role]}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <InvitationSourceBadge source={member.invitation_source} />
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                    {formatJoinDate(member)}
                  </TableCell>
                  <TableCell>
                    {member.inviter_profile ? (
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={member.inviter_profile.avatar_url || undefined} />
                          <AvatarFallback className="text-xs">
                            {getInitials(member.inviter_profile.full_name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {member.inviter_profile.display_name || member.inviter_profile.full_name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-slate-400">-</span>
                    )}
                  </TableCell>
                  {isOwner && (
                    <TableCell className="text-right">
                      {canManage && onRemoveMember ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreVertical className="h-4 w-4" />
                              <span className="sr-only">Open menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              className="text-red-600 dark:text-red-400"
                              onClick={() => onRemoveMember(member.id)}
                            >
                              <UserX className="h-4 w-4 mr-2" />
                              Remove member
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : null}
                    </TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {/* Results Summary */}
      <div className="text-sm text-slate-500 dark:text-slate-400">
        Showing {filteredAndSortedMembers.length} of {members.length} members
      </div>
    </div>
  )
}
