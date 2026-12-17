/**
 * TaskLine (تسک‌لاین) Collaborative Team Workspace Schema
 *
 * Mirrors the Supabase PostgreSQL schema (`001_collaborative_workspaces.sql`)
 * for seamless Auth, PostgreSQL CRUD, RLS, and Realtime channel syncing.
 */

export type EntityId = string;
export type ISODateString = string;

/* -------------------------------------------------------------------------- */
/* Collaboration & Multi-Workspace Entities                                   */
/* -------------------------------------------------------------------------- */

export type UserRole = "owner" | "admin" | "member" | "viewer";
export type WorkspaceType = "personal" | "team";
export type AvatarColorToken = "indigo" | "rose" | "emerald" | "amber" | "sky";
export type AvatarCategory = "boy" | "girl" | "man" | "woman";
export type AvatarPresetId =
  | "amir"
  | "parsa"
  | "mahan"
  | "sara"
  | "negin"
  | "taraneh"
  | "arash"
  | "kaveh"
  | "farhad"
  | "maryam"
  | "nazanin"
  | "elham"
  | "initials";

export interface User {
  id: EntityId;
  name: string;
  email?: string;
  /** Custom uploaded image Data URL or remote URL */
  avatar?: string;
  avatarPreset?: AvatarPresetId;
  avatarColor?: AvatarColorToken;
  initials?: string;
  role: UserRole;
  roleTitle?: string;
  planLabel?: string;
  presence?: "online" | "away" | "busy" | "offline";
}

export interface Workspace {
  id: EntityId;
  name: string;
  type: WorkspaceType;
  members: User[];
  inviteCode?: string;
  accentColor?: "cyan" | "purple" | "pink" | "emerald";
  createdAt?: ISODateString;
}

export interface WorkspaceInvitation {
  id: EntityId;
  workspaceId: EntityId;
  email: string;
  role: UserRole;
  inviteLink: string;
  invitedBy: EntityId;
  createdAt: ISODateString;
}

/* -------------------------------------------------------------------------- */
/* Task Entity, Comments & Notifications                                      */
/* -------------------------------------------------------------------------- */

export type TaskHorizon = "daily" | "weekly" | "monthly";
export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high";
export type TaskCategory = string;
export type CategoryColorToken =
  | "sky"
  | "violet"
  | "amber"
  | "emerald"
  | "rose"
  | "cyan";

export interface CategoryMeta {
  id: EntityId;
  name: TaskCategory;
  colorToken: CategoryColorToken;
}

export interface Task {
  id: EntityId;
  workspaceId: EntityId;
  title: string;
  description: string;
  horizon: TaskHorizon;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate: string;
  time?: string;
  creatorId: EntityId;
  /** Primary assignee (kept synced with assigneeIds[0] for backward compatibility) */
  assigneeId?: EntityId;
  /** Supports selecting 0, 1, or multiple teammates as assignees */
  assigneeIds: EntityId[];
  commentsCount: number;
  weekDayIndex?: number;
  monthDay?: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type CommentKind = "comment" | "activity";

export interface TaskComment {
  id: EntityId;
  taskId: EntityId;
  workspaceId: EntityId;
  authorId: EntityId;
  body: string;
  kind: CommentKind;
  timeLabel: string;
  createdAt: ISODateString;
}

export type NotificationType =
  | "assigned"
  | "status_changed"
  | "commented"
  | "invite";

export interface AppNotification {
  id: EntityId;
  workspaceId: EntityId;
  taskId?: EntityId;
  actorId: EntityId;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  timeLabel: string;
  createdAt: ISODateString;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  horizon: TaskHorizon;
  status?: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate?: string;
  time?: string;
  assigneeId?: EntityId;
  assigneeIds?: EntityId[];
  weekDayIndex?: number;
  monthDay?: number;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

/* -------------------------------------------------------------------------- */
/* UI & Sync Supporting Types                                                 */
/* -------------------------------------------------------------------------- */

export type NavigationSection =
  | "dashboard"
  | "tasks"
  | "calendar"
  | "plans"
  | "analytics"
  | "chat"
  | "settings";

export type WindowDisplayMode = "floating" | "maximized";
export type SupabaseConnectionState = "local" | "connecting" | "live";

export type MeshThemeId = "aurora" | "ocean" | "sunset" | "monochrome";
export type GlassBlurLevel = "low" | "medium" | "high";
export type UIDensity = "comfortable" | "compact";
export type WeekStartDay = "saturday" | "sunday" | "monday";
export type TimeFormat = "12h" | "24h";
export type SettingsTabId =
  | "profile"
  | "appearance"
  | "tasks"
  | "workspace"
  | "notifications"
  | "data";

export interface NotificationPreferences {
  dailyReminders: boolean;
  deadlineAlerts: boolean;
  taskAssignedAlerts: boolean;
  weeklyDigest: boolean;
  completionSound: boolean;
}

export interface MonthOption {
  id: string;
  monthName: string;
  titleLabel: string;
  yearLabel: string;
  monthNumber: number;
  totalDays: number;
}

/* -------------------------------------------------------------------------- */
/* Team Chat & Messaging Entities (Supabase Realtime Ready)                   */
/* -------------------------------------------------------------------------- */

export type ChatChannelType = "group" | "dm";

export interface ChatChannel {
  id: EntityId;
  workspaceId: EntityId;
  type: ChatChannelType;
  name: string;
  description?: string;
  dmUserId?: EntityId;
  memberIds: EntityId[];
  unreadCount: number;
  createdAt: ISODateString;
}

export interface ChatReaction {
  emoji: string;
  userIds: EntityId[];
}

export interface ChatMessage {
  id: EntityId;
  channelId: EntityId;
  workspaceId: EntityId;
  senderId: EntityId;
  body: string;
  replyToId?: EntityId | null;
  linkedTaskId?: EntityId | null;
  reactions: ChatReaction[];
  isPinned?: boolean;
  isEdited?: boolean;
  isRead?: boolean;
  isSystem?: boolean;
  timeLabel: string;
  createdAt: ISODateString;
}

export interface RegisteredAccount {
  userId: EntityId;
  email: string;
  username: string;
  password: string;
}
