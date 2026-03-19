import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../supabaseClient';
import useStore from '../store';
import MessageBubble from './MessageBubble';
import InputBar from './InputBar';
import StickerPicker from './StickerPicker';
import { AnimatePresence } from 'framer-motion';

export default function ChatWindow() {
    const { session, messages, setMessages, addMessage } = useStore();
    const [showStickers, setShowStickers] = useState(false);
    const [typingUsers, setTypingUsers] = useState(new Set());
    const messagesEndRef = useRef(null);
    const [roomChannel, setRoomChannel] = useState(null);

    // Presence and Realtime Subscription
    useEffect(() => {
        // Fetch initial messages
        const fetchMessages = async () => {
            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .order('created_at', { ascending: true })
                .limit(100);
            if (!error && data) {
                setMessages(data);
            }
        };
        fetchMessages();

        // Subscribe to messages changes
        const messagesChannel = supabase
            .channel('public:messages')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
                // Zustand store method adds it to the end. Duplicates are handled in UI map if needed, 
                // but here we just append logic. In a real app we'd merge by ID.
                addMessage(payload.new);
            })
            .subscribe();

        // Presence channel
        const rChannel = supabase.channel('room_01', {
            config: { presence: { key: session?.user?.id } }
        });

        rChannel
            .on('presence', { event: 'sync' }, () => {
                const state = rChannel.presenceState();
                const activeIds = Object.keys(state);
                useStore.getState().setOnlineUsers(activeIds.length);

                // Find typing users from presence state dynamically
                const typing = new Set();
                Object.values(state).forEach(presences => {
                    presences.forEach(p => {
                        if (p.typing && p.userId !== session?.user?.id) typing.add(p.userId);
                    });
                });
                setTypingUsers(typing);
            })
            .subscribe(async (status) => {
                if (status === 'SUBSCRIBED') {
                    await rChannel.track({ online_at: new Date().toISOString(), typing: false, userId: session?.user?.id });
                }
            });

        setRoomChannel(rChannel);

        // Heartbeat
        const heartbeat = setInterval(async () => {
            if (rChannel.state === 'joined') {
                const isTyping = typingUsers.has(session?.user?.id); // Keep current typing state
                await rChannel.track({ online_at: new Date().toISOString(), typing: isTyping, userId: session?.user?.id });
            }
        }, 5000);

        return () => {
            messagesChannel.unsubscribe();
            rChannel.unsubscribe();
            clearInterval(heartbeat);
        };
    }, [session?.user?.id, setMessages, addMessage]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, typingUsers]);

    // Remove duplicate messages using a Map based on id or content (content fallback for temp msgs)
    const uniqueMessagesMap = new Map();
    messages.forEach(m => {
        // If we have a temp_id and later it gets a real id with same content, it might duplicate unless we are careful.
        // Simple approach: rely on ID if available, otherwise temp_id
        uniqueMessagesMap.set(m.id || m.temp_id, m);
    });
    const uniqueMessages = Array.from(uniqueMessagesMap.values());

    return (
        <div className="flex-1 flex flex-col h-full bg-[#0a0a0a] relative overflow-hidden">
            {/* Header */}
            <div className="h-16 flex items-center px-6 border-b border-white/10 glassmorphism z-10 shrink-0">
                <h2 className="text-lg font-medium">Secure Channel</h2>
                <div className="ml-auto flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                    <span className="text-xs text-white/60">{useStore((state) => state.onlineUsers)} Online</span>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth">
                <AnimatePresence initial={false}>
                    {uniqueMessages.map((msg) => (
                        <MessageBubble key={msg.id || msg.temp_id} message={msg} />
                    ))}
                </AnimatePresence>

                {typingUsers.size > 0 && (
                    <div className="text-white/40 text-xs italic mt-2 ml-2">Someone is typing...</div>
                )}
                <div ref={messagesEndRef} className="h-4" />
            </div>

            {/* Inputs */}
            <InputBar onToggleStickers={() => setShowStickers(prev => !prev)} roomChannel={roomChannel} />

            <StickerPicker isOpen={showStickers} onClose={() => setShowStickers(false)} />
        </div>
    );
}
