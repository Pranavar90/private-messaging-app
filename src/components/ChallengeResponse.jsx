import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { motion } from 'framer-motion';

const SECRET_ANSWER = 'PWA_LITE_2026';

export default function ChallengeResponse() {
    const [answer, setAnswer] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (answer !== SECRET_ANSWER) {
            setError('Incorrect secret answer.');
            return;
        }

        setLoading(true);
        setError('');

        const { error: signInError } = await supabase.auth.signInAnonymously();

        setLoading(false);

        if (signInError) {
            setError(signInError.message);
        }
    };

    return (
        <div className="flex h-screen w-full items-center justify-center bg-charcoal-950 p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-sm p-8 glassmorphism rounded-3xl"
            >
                <h2 className="text-2xl font-semibold text-white mb-6 text-center">Gatekeeper</h2>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <input
                        type="password"
                        placeholder="Enter the Secret Answer"
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-teal-500 transition-colors"
                    />
                    {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 mt-2 bg-teal-900/80 hover:bg-teal-800 text-white rounded-xl font-medium transition-colors border border-teal-700/50 shadow-[0_0_15px_rgba(20,184,166,0.2)] disabled:opacity-50"
                    >
                        {loading ? 'Authenticating...' : 'Enter'}
                    </button>
                </form>
            </motion.div>
        </div>
    );
}
