"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_CHAT_CHANNELS, SEED_CHAT_MESSAGES } from "@/data/chatSeed";
import { toPersianDigits } from "@/lib/persian";
import type { ChatChannel, ChatMessage, EntityId } from "@/types/schema";
import { clientLocalStorage } from "./storage";

function createChatId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function currentPersianClock(): string {
  try {
    return toPersianDigits(
      new Intl.DateTimeFormat("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date())
    );
  } catch {
    return "هم‌اکنون";
  }
}

interface ChatState {
  channels: ChatChannel[];
  messages: ChatMessage[];
  activeChannelId: EntityId;
  typingByChannel: Record<EntityId, EntityId | null>;

  setActiveChannel: (channelId: EntityId) => void;
  createGroupChannel: (params: {
    workspaceId: EntityId;
    name: string;
    description?: string;
    memberIds: EntityId[];
  }) => ChatChannel;
  openOrCreateDmChannel: (
    workspaceId: EntityId,
    currentUserId: EntityId,
    targetUserId: EntityId,
    targetUserName: string
  ) => ChatChannel;

  sendMessage: (params: {
    channelId: EntityId;
    workspaceId: EntityId;
    senderId: EntityId;
    body: string;
    replyToId?: EntityId | null;
    linkedTaskId?: EntityId | null;
    incrementUnreadIfInactive?: boolean;
  }) => ChatMessage;
  editMessage: (messageId: EntityId, body: string) => void;
  deleteMessage: (messageId: EntityId) => void;
  togglePinMessage: (messageId: EntityId) => void;
  toggleReaction: (
    messageId: EntityId,
    emoji: string,
    userId: EntityId
  ) => void;
  setTypingUser: (channelId: EntityId, userId: EntityId | null) => void;
  postSystemJoinMessage: (params: {
    workspaceId: EntityId;
    userId: EntityId;
    userName: string;
  }) => ChatMessage;
  resetChat: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      channels: SEED_CHAT_CHANNELS,
      messages: SEED_CHAT_MESSAGES,
      activeChannelId: SEED_CHAT_CHANNELS[0].id,
      typingByChannel: {},

      setActiveChannel: (channelId) =>
        set((state) => ({
          activeChannelId: channelId,
          channels: state.channels.map((ch) =>
            ch.id === channelId ? { ...ch, unreadCount: 0 } : ch
          ),
          messages: state.messages.map((m) =>
            m.channelId === channelId ? { ...m, isRead: true } : m
          ),
        })),

      createGroupChannel: ({ workspaceId, name, description, memberIds }) => {
        const cleanName = name.trim().replace(/^#\s*/, "");
        const channel: ChatChannel = {
          id: createChatId("ch"),
          workspaceId,
          type: "group",
          name: cleanName,
          description: description?.trim() || "گروه گفتگوی تیمی",
          memberIds: Array.from(new Set(memberIds)),
          unreadCount: 0,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          channels: [channel, ...state.channels],
          activeChannelId: channel.id,
        }));

        return channel;
      },

      openOrCreateDmChannel: (
        workspaceId,
        currentUserId,
        targetUserId,
        targetUserName
      ) => {
        const existing = get().channels.find(
          (ch) => ch.type === "dm" && ch.dmUserId === targetUserId
        );
        if (existing) {
          get().setActiveChannel(existing.id);
          return existing;
        }

        const dm: ChatChannel = {
          id: createChatId("dm"),
          workspaceId,
          type: "dm",
          name: targetUserName,
          dmUserId: targetUserId,
          memberIds: [currentUserId, targetUserId],
          unreadCount: 0,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          channels: [...state.channels, dm],
          activeChannelId: dm.id,
        }));

        return dm;
      },

      sendMessage: ({
        channelId,
        workspaceId,
        senderId,
        body,
        replyToId = null,
        linkedTaskId = null,
        incrementUnreadIfInactive = false,
      }) => {
        const msg: ChatMessage = {
          id: createChatId("msg"),
          channelId,
          workspaceId,
          senderId,
          body: body.trim(),
          replyToId,
          linkedTaskId,
          reactions: [],
          isPinned: false,
          isEdited: false,
          isRead: true,
          timeLabel: currentPersianClock(),
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          messages: [...state.messages, msg],
          channels: state.channels.map((ch) => {
            if (ch.id !== channelId) return ch;
            const shouldBumpUnread =
              incrementUnreadIfInactive && state.activeChannelId !== channelId;
            return shouldBumpUnread
              ? { ...ch, unreadCount: ch.unreadCount + 1 }
              : ch;
          }),
        }));

        return msg;
      },

      editMessage: (messageId, body) => {
        const trimmed = body.trim();
        if (!trimmed) return;
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === messageId ? { ...m, body: trimmed, isEdited: true } : m
          ),
        }));
      },

      deleteMessage: (messageId) =>
        set((state) => ({
          messages: state.messages.filter((m) => m.id !== messageId),
        })),

      togglePinMessage: (messageId) =>
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === messageId ? { ...m, isPinned: !m.isPinned } : m
          ),
        })),

      toggleReaction: (messageId, emoji, userId) =>
        set((state) => ({
          messages: state.messages.map((m) => {
            if (m.id !== messageId) return m;
            const existing = m.reactions.find((r) => r.emoji === emoji);
            if (!existing) {
              return {
                ...m,
                reactions: [...m.reactions, { emoji, userIds: [userId] }],
              };
            }
            const hasReacted = existing.userIds.includes(userId);
            const nextUserIds = hasReacted
              ? existing.userIds.filter((id) => id !== userId)
              : [...existing.userIds, userId];

            return {
              ...m,
              reactions:
                nextUserIds.length === 0
                  ? m.reactions.filter((r) => r.emoji !== emoji)
                  : m.reactions.map((r) =>
                      r.emoji === emoji ? { ...r, userIds: nextUserIds } : r
                    ),
            };
          }),
        })),

      setTypingUser: (channelId, userId) =>
        set((state) => ({
          typingByChannel: {
            ...state.typingByChannel,
            [channelId]: userId,
          },
        })),

      postSystemJoinMessage: ({ workspaceId, userId, userName }) => {
        const generalChannel =
          get().channels.find((ch) => ch.id === "ch_general") ??
          get().channels.find((ch) => ch.type === "group") ??
          get().channels[0];

        const targetChannelId = generalChannel?.id ?? "ch_general";
        const systemMsg: ChatMessage = {
          id: createChatId("msg_sys"),
          channelId: targetChannelId,
          workspaceId,
          senderId: userId,
          body: `🎉 ${userName} با لینک دعوت به گروه پیوست!`,
          reactions: [{ emoji: "🎉", userIds: ["usr_sara"] }],
          isPinned: false,
          isEdited: false,
          isRead: false,
          isSystem: true,
          timeLabel: currentPersianClock(),
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          messages: [...state.messages, systemMsg],
          channels: state.channels.map((ch) => {
            if (ch.id !== targetChannelId) return ch;
            const nextMembers = ch.memberIds.includes(userId)
              ? ch.memberIds
              : [...ch.memberIds, userId];
            return {
              ...ch,
              memberIds: nextMembers,
              unreadCount: ch.unreadCount + 1,
            };
          }),
        }));

        return systemMsg;
      },

      resetChat: () =>
        set({
          channels: SEED_CHAT_CHANNELS,
          messages: SEED_CHAT_MESSAGES,
          activeChannelId: SEED_CHAT_CHANNELS[0].id,
          typingByChannel: {},
        }),
    }),
    {
      name: "taskline-chat-v1",
      storage: clientLocalStorage,
      skipHydration: true,
      partialize: (state) => ({
        channels: state.channels,
        messages: state.messages,
        activeChannelId: state.activeChannelId,
      }),
    }
  )
);

export function selectTotalUnreadChatCount(channels: ChatChannel[]): number {
  return channels.reduce((sum, ch) => sum + ch.unreadCount, 0);
}

export function selectChannelMessages(
  messages: ChatMessage[],
  channelId: EntityId
): ChatMessage[] {
  return messages.filter((m) => m.channelId === channelId);
}
