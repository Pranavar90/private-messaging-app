import { create } from 'zustand';

const useStore = create((set) => ({
    session: null,
    setSession: (session) => set({ session }),
    messages: [],
    setMessages: (messages) => set({ messages }),
    addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
    onlineUsers: 0,
    setOnlineUsers: (count) => set({ onlineUsers: count }),
}));

export default useStore;
