"use client";

import React, { useEffect, useRef } from 'react';
import { Commentary } from '@/lib/types';

interface LiveFeedProps {
    messages: Commentary[];
    isActive: boolean;
    isLoading?: boolean;
}

const formatMinute = (minute?: number) => {
    if (minute === undefined || minute === null) return null;
    return `${minute}'`;
};

export const LiveFeed: React.FC<LiveFeedProps> = ({ messages, isActive, isLoading }) => {
    // Show newest messages at the top
    const sortedMessages = [...messages].reverse();

    if (!isActive) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-muted/20 border border-dashed border-border rounded-xl">
                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4 text-muted-foreground">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                </div>
                <h3 className="font-semibold text-sm text-foreground mb-1">No Match Selected</h3>
                <p className="text-xs text-muted-foreground max-w-[200px]">Select a match to view live commentary.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm">
            {/* Header */}
            <div className="p-4 border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                    <h3 className="font-semibold text-sm text-foreground">Live Commentary</h3>
                </div>
                <span className="text-[10px] bg-secondary text-muted-foreground px-2 py-0.5 rounded-full font-medium border border-border">
                    Real-time
                </span>
            </div>

            {/* Feed Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar bg-card/50">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full space-y-2 opacity-50">
                        <div className="w-4 h-4 border-2 border-border border-t-primary rounded-full animate-spin"></div>
                        <span className="text-xs text-muted-foreground">Connecting feed...</span>
                    </div>
                ) : sortedMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                        <span className="text-xs italic">Waiting for updates...</span>
                    </div>
                ) : (
                    sortedMessages.map((msg, index) => {
                        const timestamp = msg.createdAt ? new Date(msg.createdAt) : new Date();
                        const minuteLabel = formatMinute(msg.minute);
                        const isSignificantEvent = ['GOAL', 'WICKET', 'red_card'].includes(msg.eventType || '');

                        return (
                            <div key={msg.id || index} className="animate-in fade-in slide-in-from-top-2 duration-300 flex gap-4 group">
                                {/* Timestamp Column */}
                                <div className="flex flex-col items-end min-w-[3rem] pt-1">
                                    <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
                                        {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    {minuteLabel && (
                                        <span className="text-[10px] font-bold text-muted-foreground mt-0.5">
                                            {minuteLabel}
                                        </span>
                                    )}
                                </div>

                                {/* Timeline Line (Visual Only) */}
                                <div className="relative flex flex-col items-center">
                                    <div className={`w-2 h-2 rounded-full border-2 bg-card z-10 mt-1.5 transition-colors
                                        ${isSignificantEvent ? 'border-primary bg-primary scale-110' : 'border-border'}
                                    `}></div>
                                    {index !== sortedMessages.length - 1 && (
                                        <div className="w-px h-full bg-border absolute top-3 bottom-[-1.5rem]"></div>
                                    )}
                                </div>

                                {/* Content Bubble */}
                                <div className="flex-1 pb-2">
                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                        {(msg.actor || msg.team) && (
                                            <span className="text-xs font-semibold text-foreground">
                                                {msg.actor ? msg.actor : 'Unknown'}{msg.team ? ` · ${msg.team}` : ''}
                                            </span>
                                        )}
                                        {msg.eventType && (
                                            <span className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm font-bold border
                                                ${isSignificantEvent
                                                    ? 'bg-primary text-primary-foreground border-primary'
                                                    : 'bg-secondary text-muted-foreground border-border'}
                                            `}>
                                                {msg.eventType}
                                            </span>
                                        )}
                                    </div>

                                    <p className={`text-sm leading-relaxed
                                        ${isSignificantEvent ? 'font-medium text-foreground' : 'text-muted-foreground'}
                                    `}>
                                        {msg.message}
                                    </p>

                                    {msg.metadata && Object.keys(msg.metadata).length > 0 && (
                                        <div className="mt-2 text-[10px] font-mono text-muted-foreground bg-secondary/50 border border-border p-2 rounded-md inline-block">
                                            {JSON.stringify(msg.metadata).slice(0, 50)}...
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}

            </div>
        </div>
    );
};
