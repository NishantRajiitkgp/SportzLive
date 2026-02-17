"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Match } from '@/lib/types';

interface MatchCardProps {
    match: Match;
    isActive: boolean;
    onWatch: (id: string | number) => void;
    onUnwatch: (id: string | number) => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match, isActive, onWatch, onUnwatch }) => {
    const statusLower = match.status.toLowerCase();
    const isLive = statusLower === 'live';
    const [homePulse, setHomePulse] = useState(false);
    const [awayPulse, setAwayPulse] = useState(false);
    const prevScoreRef = useRef({ home: match.homeScore, away: match.awayScore });
    const pulseTimeoutRef = useRef<{ home?: ReturnType<typeof setTimeout>; away?: ReturnType<typeof setTimeout> }>({});

    // Determine action button text
    const actionLabel = (() => {
        if (isLive) return isActive ? 'Watching Live' : 'Watch Live';
        if (statusLower === 'finished') return isActive ? 'Viewing Recap' : 'View Recap';
        return isActive ? 'Viewing Match' : 'View Match';
    })();

    // Score update animation logic
    useEffect(() => {
        const prevScore = prevScoreRef.current;
        const homeChanged = prevScore.home !== match.homeScore;
        const awayChanged = prevScore.away !== match.awayScore;

        if (homeChanged) {
            setHomePulse(true);
            if (pulseTimeoutRef.current.home) clearTimeout(pulseTimeoutRef.current.home);
            pulseTimeoutRef.current.home = setTimeout(() => setHomePulse(false), 900);
        }

        if (awayChanged) {
            setAwayPulse(true);
            if (pulseTimeoutRef.current.away) clearTimeout(pulseTimeoutRef.current.away);
            pulseTimeoutRef.current.away = setTimeout(() => setAwayPulse(false), 900);
        }

        prevScoreRef.current = { home: match.homeScore, away: match.awayScore };

        return () => {
            if (pulseTimeoutRef.current.home) clearTimeout(pulseTimeoutRef.current.home);
            if (pulseTimeoutRef.current.away) clearTimeout(pulseTimeoutRef.current.away);
        };
    }, [match.homeScore, match.awayScore]);

    const displayStatus = match.status.charAt(0).toUpperCase() + match.status.slice(1).toLowerCase();

    return (
        <div
            className={`
                relative p-5 rounded-xl border transition-all duration-300
                ${isActive
                    ? 'bg-secondary/30 border-primary/10 shadow-lg'
                    : 'bg-card border-border hover:border-primary/30 hover:shadow-md'
                }
            `}
        >
            {/* Header: Sport & Status */}
            <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-secondary/80 px-2.5 py-1 rounded-full border border-border/50">
                    {match.sport}
                </span>
                <div className="flex items-center gap-2.5">
                    {isLive && (
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20">
                            <span className="flex h-1.5 w-1.5 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
                            </span>
                            <span className="text-[10px] font-bold text-red-500 tracking-wide">LIVE</span>
                        </div>
                    )}
                    {!isLive && (
                        <span className="text-xs font-medium text-muted-foreground px-2 py-0.5 bg-secondary rounded-full">
                            {displayStatus}
                        </span>
                    )}
                </div>
            </div>

            {/* Teams & Score */}
            <div className="flex flex-col gap-4 mb-6">
                <div className="flex justify-between items-center group">
                    <span className="font-semibold text-base text-foreground group-hover:text-primary transition-colors">
                        {match.homeTeam}
                    </span>
                    <span
                        className={`
                            font-bold text-lg px-3 py-1 min-w-[2.5rem] text-center rounded-md transition-all duration-300
                            ${homePulse ? 'bg-primary text-primary-foreground scale-110 shadow-sm' : 'bg-secondary/50 text-foreground'}
                        `}
                    >
                        {match.homeScore}
                    </span>
                </div>
                <div className="flex justify-between items-center group">
                    <span className="font-semibold text-base text-foreground group-hover:text-primary transition-colors">
                        {match.awayTeam}
                    </span>
                    <span
                        className={`
                            font-bold text-lg px-3 py-1 min-w-[2.5rem] text-center rounded-md transition-all duration-300
                            ${awayPulse ? 'bg-primary text-primary-foreground scale-110 shadow-sm' : 'bg-secondary/50 text-foreground'}
                        `}
                    >
                        {match.awayScore}
                    </span>
                </div>
            </div>

            {/* Footer: Action */}
            <div className="flex items-center justify-between mt-auto pt-4 border-t border-dashed border-border">
                <span className="text-xs text-muted-foreground font-mono">
                    {new Date(match.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onWatch(match.id)}
                        disabled={isActive}
                        className={`
                            px-4 py-2 rounded-lg font-semibold text-xs transition-all duration-200
                            ${isActive
                                ? 'bg-secondary text-muted-foreground cursor-default border border-transparent'
                                : 'bg-primary/90 text-primary-foreground hover:bg-primary hover:shadow-lg hover:shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] shadow-sm border border-transparent'
                            }
                        `}
                    >
                        {actionLabel}
                    </button>
                    {isActive && (
                        <button
                            onClick={() => onUnwatch(match.id)}
                            className="px-3 py-2 rounded-lg font-medium text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                        >
                            Close
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
