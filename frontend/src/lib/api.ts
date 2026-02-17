import { API_BASE_URL } from "./constants";
import { Commentary, Match } from "./types";

export const fetchMatches = async (limit = 50): Promise<Match[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/matches?limit=${limit}`, {
            method: "GET",
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return data.data;
    } catch (error) {
        // Propagate error to be handled by the UI layer
        throw error;
    }
};

export const fetchMatchCommentary = async (
    matchId: string | number,
    limit = 100
): Promise<Commentary[]> => {
    try {
        const response = await fetch(
            `${API_BASE_URL}/matches/${matchId}/commentary?limit=${limit}`,
            {
                method: "GET",
            }
        );

        if (!response.ok) {
            throw new Error(`API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return data.data;
    } catch (error) {
        throw error;
    }
};
