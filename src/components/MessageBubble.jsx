import React from 'react';
import { motion } from 'framer-motion';
import useStore from '../store';

export default function MessageBubble({ message }) {
    const { session } = useStore();
    const isMine = session?.user?.id === message.sender_id;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100 }}
            className={`flex w-full ${isMine ? 'justify-end' : 'justify-start'} my-2`}
        >
            <div
                className={`max-w-[75%] px-4 py-3 rounded-2xl ${isMine
                        ? 'bg-slate-800 border-[0.5px] border-slate-700 text-white rounded-br-sm'
                        : 'bg-teal-900 shadow-[0_0_15px_rgba(20,184,166,0.2)] text-white rounded-bl-sm'
                    }`}
            >
                {message.type === 'sticker' ? (
                    <img src={message.content} alt="Sticker" loading="lazy" className="w-24 h-24 object-contain" />
                ) : (
                    <p className="whitespace-pre-wrap break-words text-[15px]">{message.content}</p>
                )}
            </div>
        </motion.div>
    );
}
