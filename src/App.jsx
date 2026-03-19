import React, { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import useStore from './store';
import ChallengeResponse from './components/ChallengeResponse';
import ChatWindow from './components/ChatWindow';

function App() {
    const { session, setSession } = useStore();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setLoading(false);
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, [setSession]);

    if (loading) {
        return <div className="flex h-screen w-full items-center justify-center bg-charcoal-950 text-white">Loading...</div>;
    }

    const isAnonymous = session?.user?.is_anonymous;

    return (
        <div className="bg-charcoal-950 flex flex-col h-screen w-full text-white overflow-hidden">
            {!isAnonymous ? <ChallengeResponse /> : <ChatWindow />}
        </div>
    );
}

export default App;
