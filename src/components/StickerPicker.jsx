import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../supabaseClient';
import useStore from '../store';
import { X } from 'lucide-react';

const STICKER_MANIFEST = [
    { id: '1', url: 'https://cdn-icons-png.flaticon.com/512/3233/3233483.png' }, // Example placeholders
    { id: '2', url: 'https://cdn-icons-png.flaticon.com/512/3233/3233486.png' },
    { id: '3', url: 'https://cdn-icons-png.flaticon.com/512/3233/3233488.png' },
    { id: '4', url: 'https://cdn-icons-png.flaticon.com/512/3233/3233491.png' },
];

export default function StickerPicker({ isOpen, onClose }) {
    const { session, addMessage } = useStore();

    const handleSendSticker = async (stickerUrl) => {
        const tempMsg = {
            temp_id: Date.now().toString(),
            sender_id: session?.user?.id,
            content: stickerUrl,
            type: 'sticker',
            created_at: new Date().toISOString(),
        };

        // Optimistic Update
        addMessage(tempMsg);
        onClose();

        // Persist
        await supabase.from('messages').insert({
            sender_id: tempMsg.sender_id,
            content: tempMsg.content,
            type: tempMsg.type,
        });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="absolute bottom-0 left-0 right-0 h-64 bg-slate-900 border-t border-white/10 p-4 z-50 rounded-t-3xl shadow-2xl"
                >
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-white font-medium">Stickers</h3>
                        <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition">
                            <X className="w-5 h-5 text-white/70" />
                        </button>
                    </div>
                    <div className="grid grid-cols-4 gap-4 overflow-y-auto h-40 custom-scrollbar pb-4 pr-2">
                        {STICKER_MANIFEST.map((sticker) => (
                            <button
                                key={sticker.id}
                                onClick={() => handleSendSticker(sticker.url)}
                                className="aspect-square bg-white/5 rounded-xl hover:bg-white/10 transition flex items-center justify-center p-2 border border-transparent hover:border-teal-500/50"
                            >
                                <img src={sticker.url} alt="sticker" loading="lazy" className="w-full h-full object-contain" />
                            </button>
                        ))}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
