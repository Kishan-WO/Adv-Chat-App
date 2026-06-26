import type { Contact, Message } from "./types/chat";

export const CONTACTS: Contact[] = [
  {
    id: 1,
    name: "Alice Johnson",
    avatar: "AJ",
    lastMessage: "See you tomorrow! 👋",
    time: "9:41 AM",
    unread: 2,
    online: true,
  },
  {
    id: 2,
    name: "Bob Martinez",
    avatar: "BM",
    lastMessage: "Can you share the file?",
    time: "Yesterday",
    unread: 0,
    online: false,
  },
  {
    id: 3,
    name: "Carol White",
    avatar: "CW",
    lastMessage: "That sounds great!",
    time: "Yesterday",
    unread: 5,
    online: true,
  },
  {
    id: 4,
    name: "David Lee",
    avatar: "DL",
    lastMessage: "Okay, I'll check it out.",
    time: "Mon",
    unread: 0,
    online: false,
  },
  {
    id: 5,
    name: "Emma Davis",
    avatar: "ED",
    lastMessage: "Happy birthday! 🎉",
    time: "Sun",
    unread: 1,
    online: true,
  },
  {
    id: 6,
    name: "Frank Wilson",
    avatar: "FW",
    lastMessage: "Let's catch up soon.",
    time: "Sat",
    unread: 0,
    online: false,
  },
];

export const MESSAGES: Record<number, Message[]> = {
  1: [
    { id: 1, text: "Hey! How are you doing?", fromMe: false, time: "9:30 AM" },
    {
      id: 2,
      text: "I'm great, thanks for asking! How about you?",
      fromMe: true,
      time: "9:32 AM",
    },
    {
      id: 3,
      text: "Doing well! Are we still on for tomorrow?",
      fromMe: false,
      time: "9:35 AM",
    },
    {
      id: 4,
      text: "Yes, absolutely! What time works for you?",
      fromMe: true,
      time: "9:36 AM",
    },
    {
      id: 5,
      text: "How about 3 PM at the usual place?",
      fromMe: false,
      time: "9:38 AM",
    },
    { id: 6, text: "Perfect, see you then!", fromMe: true, time: "9:40 AM" },
    { id: 7, text: "See you tomorrow! 👋", fromMe: false, time: "9:41 AM" },
  ],
  2: [
    {
      id: 1,
      text: "Hi! I finished the report.",
      fromMe: false,
      time: "Yesterday",
    },
    {
      id: 2,
      text: "Can you share the file?",
      fromMe: false,
      time: "Yesterday",
    },
  ],
  3: [
    {
      id: 1,
      text: "I was thinking we could revamp the whole project.",
      fromMe: false,
      time: "Yesterday",
    },
    {
      id: 2,
      text: "That's a big undertaking but worth it.",
      fromMe: true,
      time: "Yesterday",
    },
    { id: 3, text: "That sounds great!", fromMe: false, time: "Yesterday" },
  ],
  4: [{ id: 1, text: "Okay, I'll check it out.", fromMe: false, time: "Mon" }],
  5: [{ id: 1, text: "Happy birthday! 🎉", fromMe: false, time: "Sun" }],
  6: [{ id: 1, text: "Let's catch up soon.", fromMe: false, time: "Sat" }],
};
