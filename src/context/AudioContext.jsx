'use client';

import { createContext, useState, useContext, useRef, useEffect, useCallback } from 'react';

const AudioContext = createContext();

export function useAudio() {
    return useContext(AudioContext);
}

// Helper to safely parse JSON from localStorage (never runs on the server)
const loadState = (key, defaultValue) => {
    if (typeof window === 'undefined') return defaultValue;
    try {
        const item = localStorage.getItem(key);
        if (item) return JSON.parse(item);
    } catch (e) {
        console.error('Error loading state from localStorage:', e);
    }
    return defaultValue;
};

export function AudioProvider({ children }) {
    // Start from deterministic defaults so server and client first render match.
    const [currentAudio, setCurrentAudio] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false); // Default to false on reload to respect browser autoplay policies
    const [playlist, setPlaylist] = useState([]);
    const [currentReciter, setCurrentReciter] = useState(null);
    const [currentIndex, setCurrentIndex] = useState(-1);

    const [youtubeVideoId, setYoutubeVideoId] = useState(null);
    const [autoPlayNext, setAutoPlayNext] = useState(true);
    const [isPlayerMinimized, setIsPlayerMinimized] = useState(false);
    const [hydrated, setHydrated] = useState(false);

    // Restore persisted state after mount (client only).
    useEffect(() => {
        setCurrentAudio(loadState('audio_current', null));
        setPlaylist(loadState('audio_playlist', []));
        setCurrentReciter(loadState('audio_reciter', null));
        setCurrentIndex(loadState('audio_index', -1));
        setYoutubeVideoId(loadState('audio_youtube', null));
        setAutoPlayNext(loadState('audio_autoplay', true));
        setIsPlayerMinimized(loadState('audio_minimized', false));
        setHydrated(true);
    }, []);

    // Sync state to localStorage whenever it changes (after hydration).
    useEffect(() => {
        if (!hydrated) return;
        localStorage.setItem('audio_current', JSON.stringify(currentAudio));
        localStorage.setItem('audio_playlist', JSON.stringify(playlist));
        localStorage.setItem('audio_reciter', JSON.stringify(currentReciter));
        localStorage.setItem('audio_index', JSON.stringify(currentIndex));
        localStorage.setItem('audio_youtube', JSON.stringify(youtubeVideoId));
        localStorage.setItem('audio_autoplay', JSON.stringify(autoPlayNext));
        localStorage.setItem('audio_minimized', JSON.stringify(isPlayerMinimized));
    }, [hydrated, currentAudio, playlist, currentReciter, currentIndex, youtubeVideoId, autoPlayNext, isPlayerMinimized]);

    const playTrack = (track, list = [], reciter = null, index = -1) => {
        // If the track has a YouTube video ID, set it
        if (track.youtubeVideoId) {
            setYoutubeVideoId(track.youtubeVideoId);
        } else {
            setYoutubeVideoId(null);
        }

        setCurrentAudio(track);
        setIsPlaying(true);
        setIsPlayerMinimized(false); // Pop open player on new track
        if (list.length > 0) {
            setPlaylist(list);
            setCurrentIndex(index);
        } else {
            setPlaylist([]);
            setCurrentIndex(-1);
        }
        if (reciter) {
            setCurrentReciter(reciter);
        }
    };

    const togglePlay = () => {
        setIsPlaying((prev) => !prev);
    };

    const clearAudio = useCallback(() => {
        setCurrentAudio(null);
        setIsPlaying(false);
        setYoutubeVideoId(null);
        setPlaylist([]);
        setCurrentIndex(-1);
        setCurrentReciter(null);
    }, []);

    const playNext = () => {
        if (currentIndex < playlist.length - 1 && currentIndex !== -1 && currentReciter) {
            const nextIndex = currentIndex + 1;
            const nextItem = playlist[nextIndex];

            // Check if it's a lecture (has .url) or surah
            if (nextItem.url) {
                // lecture
                setCurrentAudio({
                    url: nextItem.url,
                    title: nextItem.title,
                    reciter: currentReciter.name,
                    id: nextItem.id
                });
            } else {
                const chapterNum = String(nextItem.id).padStart(3, '0');
                const url = `https://download.quranicaudio.com/quran/${currentReciter.slug}/${chapterNum}.mp3`;
                setCurrentAudio({
                    url,
                    title: nextItem.name_arabic,
                    reciter: currentReciter.name,
                });
            }
            setYoutubeVideoId(null);
            setCurrentIndex(nextIndex);
            setIsPlaying(true);
        }
    };

    const playPrev = () => {
        if (currentIndex > 0 && currentReciter) {
            const prevIndex = currentIndex - 1;
            const prevItem = playlist[prevIndex];

            if (prevItem.url) {
                setCurrentAudio({
                    url: prevItem.url,
                    title: prevItem.title,
                    reciter: currentReciter.name,
                    id: prevItem.id
                });
            } else {
                const chapterNum = String(prevItem.id).padStart(3, '0');
                const url = `https://download.quranicaudio.com/quran/${currentReciter.slug}/${chapterNum}.mp3`;
                setCurrentAudio({
                    url,
                    title: prevItem.name_arabic,
                    reciter: currentReciter.name,
                });
            }
            setYoutubeVideoId(null);
            setCurrentIndex(prevIndex);
            setIsPlaying(true);
        }
    };

    const value = {
        currentAudio,
        isPlaying,
        setIsPlaying,
        playTrack,
        togglePlay,
        clearAudio,
        playNext,
        playPrev,
        playlist,
        currentReciter,
        currentIndex,
        youtubeVideoId,
        autoPlayNext,
        setAutoPlayNext,
        isPlayerMinimized,
        setIsPlayerMinimized,
        hasNext: currentIndex < playlist.length - 1 && currentIndex !== -1,
        hasPrev: currentIndex > 0
    };

    return (
        <AudioContext.Provider value={value}>
            {children}
        </AudioContext.Provider>
    );
}
