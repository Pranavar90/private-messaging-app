import React, { useState, useRef } from 'react';
import { Smile, Send } from 'lucide-react';
import { supabase } from '../supabaseClient';
import useStore from '../store';

export default function InputBar({ onToggleStickers, roomChannel }) {
    const [text, setText] = useState('');
    const { session, addMessage } = useStore();
    const typingTimeoutRef = useRef(null);

    const handleTyping = (e) => {
        setText(e.target.value);

        // Broadcast typing state
        if (roomChannel && roomChannel.state === 'joined') {
            roomChannel.track({ typing: true, userId: session?.user?.id });

            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

            typingTimeoutRef.current = setTimeout(() => {
                roomChannel.track({ typing: false, userId: session?.user?.id, online_at: new Date().toISOString() });
            }, 1500);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        if (roomChannel && roomChannel.state === 'joined') {
            roomChannel.track({ typing: false, userId: session?.user?.id, online_at: new Date().toISOString() });
        }

        const payload = {
            temp_id: Date.now().toString(),
            sender_id: session?.user?.id,
            content: text,
            type: 'text',
            created_at: new Date().toISOString(),
        };

        setText('');

        // Optimistic Update
        addMessage(payload);

        // Persist API Call
        await supabase.from('messages').insert({
            sender_id: payload.sender_id,
            content: payload.content,
            type: payload.type,
        });
    };

    return (
        <form onSubmit={handleSend} className="p-4 bg-charcoal-950 border-t border-white/5 flex gap-3 z-10">
            <button
                type="button"
                onClick={onToggleStickers}
                className="p-3 bg-white/5 text-white/70 hover:text-white rounded-xl hover:bg-white/10 transition shrink-0"
            >
                <Smile className="w-6 h-6" />
            </button>
            <input
                type="text"
                value={text}
                onChange={handleTyping}
                placeholder="Type a secure message..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-white/40 focus:outline-none focus:border-teal-500/50 transition"
            />
            <button
                type="submit"
                disabled={!text.trim()}
                className="p-3 bg-teal-900/80 hover:bg-teal-800 text-white rounded-xl border border-teal-700/50 transition-colors disabled:opacity-50 shrink-0"
            >
                <Send className="w-5 h-5" />
            </button>
        </form>
    );
}
