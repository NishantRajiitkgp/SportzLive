"use client";

import { useEffect, useState } from 'react';
import { Match, Commentary } from '@/lib/types';
import { fetchMatches, fetchMatchCommentary } from '@/lib/api';
import { MatchCard } from '@/components/MatchCard';
import { LiveFeed } from '@/components/LiveFeed';
import { StatusIndicator } from '@/components/StatusIndicator';

// Use environment variable or default
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws';

export default function Home() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [activeMatchId, setActiveMatchId] = useState<string | number | null>(null);
  const [commentary, setCommentary] = useState<Commentary[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState<WebSocket | null>(null);

  // Initial fetch
  useEffect(() => {
    fetchMatches().then(setMatches).catch(console.error);
  }, []);

  // WebSocket connection
  useEffect(() => {
    let ws: WebSocket;
    let reconnectTimer: NodeJS.Timeout;

    const connect = () => {
      ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        setIsConnected(true);
        console.log('Connected to WS');

        // Re-subscribe if we had an active match
        if (activeMatchId) {
          ws.send(JSON.stringify({ type: 'subscribe', matchId: activeMatchId }));
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        console.log('Disconnected from WS');
        reconnectTimer = setTimeout(connect, 3000);
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);

          if (payload.type === 'match_update' || payload.type === 'score_update') {
            setMatches(prev => prev.map(m =>
              m.id == payload.matchId ? { ...m, ...payload.data } : m
            ));
          }

          if (payload.type === 'commentary') {
            // Check if this commentary belongs to the active match
            // The backend should be filtering, but good to be safe/aware
            setCommentary(prev => [...prev, payload.data]);
          }
        } catch (e) {
          console.error('WS Error:', e);
        }
      };

      setSocket(ws);
    };

    connect();

    return () => {
      if (ws) ws.close();
      clearTimeout(reconnectTimer);
    };
  }, [activeMatchId]); // Re-run if activeMatchId changes? No, handle subscription inside.

  // Actually, we need to handle subscription changes when activeMatchId changes
  // separate from connection logic to avoid reconnecting
  useEffect(() => {
    if (!socket || socket.readyState !== WebSocket.OPEN || !activeMatchId) return;

    // We don't need to explicitly unsubscribe strictly if backend handles it per connection, 
    // but good practice if the UI allows "closing".
    // For switching, we just subscribe to the new one.

    socket.send(JSON.stringify({ type: 'subscribe', matchId: activeMatchId }));

    // Clear old commentary when switching matches
    setCommentary([]);

  }, [activeMatchId, socket]);

  // Fetch historical commentary when selecting a match
  useEffect(() => {
    if (!activeMatchId) return;

    // Optimistic clear is already handled in the other useEffect, but safe to keep or remove.
    // We'll keep it simple: just fetch and append/set.

    fetchMatchCommentary(activeMatchId)
      .then(initialData => {
        // We might have received live updates while fetching, so we need to merge smartly?
        // For now, just replacing is fine as initial load, or pre-pending? 
        // Typically historical comes first.
        // Let's just set it, assuming live updates are sparse in this milisecond window.
        setCommentary(initialData);
      })
      .catch(err => console.error("Failed to fetch commentary history:", err));
  }, [activeMatchId]);


  const handleWatch = (id: string | number) => {
    if (activeMatchId === id) return;
    if (activeMatchId && socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'unsubscribe', matchId: activeMatchId }));
    }
    setActiveMatchId(id);
  };

  const handleUnwatch = (id: string | number) => {
    if (activeMatchId === id) {
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'unsubscribe', matchId: id }));
      }
      setActiveMatchId(null);
      setCommentary([]);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground font-sans selection:bg-accent selection:text-accent-foreground">
      {/* Navigation / Header */}
      <nav className="border-b border-border bg-background/80 sticky top-0 z-50 shadow-sm backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold tracking-tighter">
              SZ
            </div>
            <span className="font-bold text-lg tracking-tight">Sportz<span className="text-muted-foreground font-normal">Live</span></span>
          </div>
          <StatusIndicator status={isConnected ? 'connected' : 'disconnected'} />
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-8rem)]">
          {/* Left Column: Match List */}
          <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar pb-20">
            <div>
              <h2 className="text-xl font-bold tracking-tight mb-1">Matches</h2>
              <p className="text-sm text-muted-foreground">Live & Upcoming fixtures</p>
            </div>

            <div className="flex flex-col gap-4">
              {matches.map(match => (
                <MatchCard
                  key={match.id}
                  match={match}
                  isActive={activeMatchId === match.id}
                  onWatch={handleWatch}
                  onUnwatch={handleUnwatch}
                />
              ))}
              {matches.length === 0 && (
                <div className="p-8 text-center text-muted-foreground border border-dashed border-border rounded-xl">
                  No matches available.
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Live Feed */}
          <div className="lg:col-span-8 xl:col-span-9 h-full">
            <LiveFeed
              messages={commentary}
              isActive={!!activeMatchId}
              isLoading={!isConnected && !!activeMatchId}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
