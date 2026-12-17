import { useState, useEffect, useRef, useCallback } from 'react';

const SPEECH_RATES = [0.8, 1, 1.25, 1.5, 2];

function pickPortugueseVoice(voices) {
  if (!voices || voices.length === 0) return null;
  const ptBr = voices.filter((v) => v.lang?.toLowerCase().startsWith('pt-br'));
  const ptAny = voices.filter((v) => v.lang?.toLowerCase().startsWith('pt'));
  const pool = ptBr.length > 0 ? ptBr : ptAny;
  if (pool.length === 0) return null;

  // Priorizar vozes conhecidas mais naturais
  const preferred = pool.find((v) =>
    /google|microsoft|luciana|maria|daniel|francisca|thalita/i.test(v.name)
  );
  return preferred || pool[0];
}

/**
 * Hook de narração em áudio usando Web Speech API (pt-BR).
 * Recebe `utteranceItems`: array de { key, label, text }.
 */
export function useSpeechReader(utteranceItems = []) {
  const isSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [rateIndex, setRateIndex] = useState(1); // 1x padrão
  const [voices, setVoices] = useState([]);

  const itemsRef = useRef(utteranceItems);
  const isPlayingRef = useRef(false);
  const currentIndexRef = useRef(-1);
  const rateRef = useRef(SPEECH_RATES[1]);
  const sessionTokenRef = useRef(0);

  itemsRef.current = utteranceItems;
  rateRef.current = SPEECH_RATES[rateIndex];

  useEffect(() => {
    if (!isSupported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  const cancelSpeech = useCallback(() => {
    sessionTokenRef.current += 1;
    if (isSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignora erro caso navegador já tenha limpo fila
      }
    }
  }, [isSupported]);

  const speakAtIndex = useCallback(
    (idx, customRate = null) => {
      if (!isSupported) return;
      const list = itemsRef.current;
      if (!list || idx < 0 || idx >= list.length) {
        cancelSpeech();
        isPlayingRef.current = false;
        currentIndexRef.current = -1;
        setIsPlaying(false);
        setCurrentIndex(-1);
        return;
      }

      cancelSpeech();
      const myToken = sessionTokenRef.current;
      const item = list[idx];
      const utterance = new SpeechSynthesisUtterance(item.text);
      utterance.lang = 'pt-BR';
      utterance.rate = customRate ?? rateRef.current;

      const selectedVoice = pickPortugueseVoice(voices);
      if (selectedVoice) utterance.voice = selectedVoice;

      currentIndexRef.current = idx;
      isPlayingRef.current = true;
      setCurrentIndex(idx);
      setIsPlaying(true);

      utterance.onend = () => {
        if (sessionTokenRef.current !== myToken) return;
        if (!isPlayingRef.current) return;
        const nextIdx = idx + 1;
        if (nextIdx < itemsRef.current.length) {
          speakAtIndex(nextIdx);
        } else {
          isPlayingRef.current = false;
          currentIndexRef.current = -1;
          setIsPlaying(false);
          setCurrentIndex(-1);
        }
      };

      utterance.onerror = () => {
        if (sessionTokenRef.current !== myToken) return;
        isPlayingRef.current = false;
        setIsPlaying(false);
      };

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, cancelSpeech, voices]
  );

  const play = useCallback(() => {
    if (!isSupported || itemsRef.current.length === 0) return;
    const startIdx =
      currentIndexRef.current >= 0 && currentIndexRef.current < itemsRef.current.length
        ? currentIndexRef.current
        : 0;
    speakAtIndex(startIdx);
  }, [isSupported, speakAtIndex]);

  const pause = useCallback(() => {
    cancelSpeech();
    isPlayingRef.current = false;
    setIsPlaying(false);
  }, [cancelSpeech]);

  const stop = useCallback(() => {
    cancelSpeech();
    isPlayingRef.current = false;
    currentIndexRef.current = -1;
    setIsPlaying(false);
    setCurrentIndex(-1);
  }, [cancelSpeech]);

  const togglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      pause();
    } else {
      play();
    }
  }, [pause, play]);

  const next = useCallback(() => {
    const list = itemsRef.current;
    if (!list.length) return;
    const nextIdx = Math.min(list.length - 1, Math.max(0, currentIndexRef.current + 1));
    speakAtIndex(nextIdx);
  }, [speakAtIndex]);

  const prev = useCallback(() => {
    const list = itemsRef.current;
    if (!list.length) return;
    const prevIdx = Math.max(0, currentIndexRef.current - 1);
    speakAtIndex(prevIdx);
  }, [speakAtIndex]);

  const startFromKey = useCallback(
    (key) => {
      const idx = itemsRef.current.findIndex((item) => item.key === key);
      if (idx >= 0) {
        speakAtIndex(idx);
      }
    },
    [speakAtIndex]
  );

  const cycleRate = useCallback(() => {
    const nextRateIdx = (rateIndex + 1) % SPEECH_RATES.length;
    setRateIndex(nextRateIdx);
    const newRate = SPEECH_RATES[nextRateIdx];
    rateRef.current = newRate;
    if (isPlayingRef.current && currentIndexRef.current >= 0) {
      speakAtIndex(currentIndexRef.current, newRate);
    }
  }, [rateIndex, speakAtIndex]);

  // Limpar áudio ao desmontar
  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, [cancelSpeech]);

  const currentItem =
    currentIndex >= 0 && currentIndex < utteranceItems.length
      ? utteranceItems[currentIndex]
      : null;

  return {
    isSupported,
    isPlaying,
    currentIndex,
    currentKey: currentItem?.key ?? null,
    currentLabel: currentItem?.label ?? null,
    rate: SPEECH_RATES[rateIndex],
    cycleRate,
    play,
    pause,
    stop,
    togglePlay,
    next,
    prev,
    startFromKey,
  };
}
