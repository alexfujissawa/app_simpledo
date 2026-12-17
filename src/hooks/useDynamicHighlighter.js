import { useState, useEffect } from 'react';

/**
 * Hook para controle de sincronização de palavras com áudio.
 * Utiliza busca binária para identificar em O(log n) a palavra ativa pelo tempo do áudio.
 * 
 * @param {Array} alignmentData - Lista de objetos com { word, startTime, endTime }
 * @param {Number} currentAudioPositionSec - Posição atual do áudio em segundos
 * @returns {Number} activeWordIndex - Índice da palavra ativa (-1 se nenhuma)
 */
export function useDynamicHighlighter(alignmentData = [], currentAudioPositionSec = 0) {
  const [activeWordIndex, setActiveWordIndex] = useState(-1);

  useEffect(() => {
    if (!alignmentData || alignmentData.length === 0 || currentAudioPositionSec <= 0) {
      if (activeWordIndex !== -1) setActiveWordIndex(-1);
      return;
    }

    // Busca binária contínua para localizar a palavra ativa sem interrupções por micro-pausas
    let low = 0;
    let high = alignmentData.length - 1;
    let foundIndex = -1;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const item = alignmentData[mid];
      const nextItem = alignmentData[mid + 1];
      const effectiveEnd = nextItem ? nextItem.startTime : item.endTime + 0.5;

      if (currentAudioPositionSec >= item.startTime && currentAudioPositionSec < effectiveEnd) {
        foundIndex = mid;
        break;
      } else if (currentAudioPositionSec < item.startTime) {
        high = mid - 1;
      } else {
        low = mid + 1;
      }
    }

    if (foundIndex !== activeWordIndex) {
      setActiveWordIndex(foundIndex);
    }
  }, [currentAudioPositionSec, alignmentData, activeWordIndex]);

  return activeWordIndex;
}
