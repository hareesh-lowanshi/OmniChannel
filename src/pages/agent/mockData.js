export const headerData = {
  title: "Agent Workspace",
  subtitle: "Daily agent-wise pause and ready duration report.",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

const tikam = {
  name: "Tikam Mali",
  initials: "TM",
  phone: "+91 9870510001",
  channel: "Whatsapp",
  queue: "Default Queue",
  tag: "#4",
};

// date format: "dd/mm/yyyy hh:mm:ss"
// tag variants: wa | id | outline | danger | success
// Same chats are shown under Open, Closed and Follow Up tabs (as in Figma).
export const chats = [
  {
    id: 1,
    name: "Tikam Mali",
    initials: "TM",
    date: "7/7/2026 01:23:33",
    preview: "Hello from whatsapp jjj agent2",
    contact: tikam,
    tags: [
      { label: "WA", variant: "wa" },
      { label: "#4", variant: "id" },
      { label: "@agent", variant: "outline" },
      { label: "Drop", variant: "danger" },
    ],
  },
  {
    id: 2,
    name: "Tikam Mali",
    initials: "TM",
    date: "7/7/2026 01:23:33",
    preview: "Hello from whatsapp jjj agent2",
    contact: tikam,
    tags: [
      { label: "WA", variant: "wa" },
      { label: "#4", variant: "id" },
      { label: "@agent", variant: "outline" },
      { label: "Not Interested", variant: "success" },
    ],
  },
];

// side: "out" (agent, right, green) | "in" (customer, left, white)
// key = chat id
export const messagesByChat = {
  1: [
    { id: 1, side: "out", text: "I will write from Japan", time: "17:47" },
    { id: 2, side: "out", text: "Good bye!", time: "17:47" },
    { id: 3, side: "out", text: "Japan looks amazing!", time: "10:10" },
    { id: 4, side: "out", file: { name: "IMG_0475", size: "2.4 MB · png" }, time: "10:15" },
    { id: 5, side: "out", file: { name: "IMG_0481", size: "2.8 MB · png" }, time: "10:15" },
    { id: 6, side: "in", text: "Hey where are you now ?", time: "11:40" },
    { id: 7, side: "out", text: "Good morning, In Chennai 😎", time: "11:43" },
    { id: 8, side: "in", text: "had breakfast? whats the special there", time: "11:45" },
    { id: 9, side: "in", text: "Rathna cafe ?", time: "11:45" },
    { id: 10, side: "out", text: "Yeah as always 😜", time: "11:43" },
  ],
  2: [
    { id: 1, side: "in", text: "Hello from whatsapp jjj agent2", time: "01:20" },
    { id: 2, side: "out", text: "Hi Tikam, how can I help you?", time: "01:21" },
    { id: 3, side: "in", text: "Not interested right now", time: "01:23" },
  ],
};

// key = chat id
export const historyByChat = {
  1: [
    {
      id: 1,
      name: "Tikam Mali",
      initials: "TM",
      preview: "Hello from whatsapp...",
      tags: [
        { label: "#4", variant: "id" },
        { label: "@agent", variant: "outline" },
        { label: "@Drop", variant: "outline" },
      ],
    },
  ],
  2: [
    {
      id: 1,
      name: "Tikam Mali",
      initials: "TM",
      preview: "Hello from whatsapp...",
      tags: [
        { label: "#4", variant: "id" },
        { label: "@agent", variant: "outline" },
        { label: "@Drop", variant: "outline" },
      ],
    },
  ],
};