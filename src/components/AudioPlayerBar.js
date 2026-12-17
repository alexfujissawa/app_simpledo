import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Platform } from 'react-native';

export default function AudioPlayerBar({
  isPlaying,
  playbackPosition,
  duration,
  onTogglePlayPause,
  onSeek,
  playbackRate = 1.0,
  onChangeRate,
  themeConfig,
}) {
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (playbackPosition / duration) * 100)) : 0;

  const handleSkipBack = () => {
    if (onSeek) onSeek(Math.max(0, playbackPosition - 10));
  };

  const handleSkipForward = () => {
    if (onSeek) onSeek(Math.min(duration, playbackPosition + 10));
  };

  return (
    <View style={styles.floatingContainer}>
      <View
        style={[
          styles.playerIsland,
          {
            backgroundColor: themeConfig.playerBg,
            borderColor: themeConfig.playerBorder,
          },
        ]}
      >
        {/* Barra de Progresso estilo Apple (delicada no topo do pill) */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.progressBarTouchArea}
          onPress={(event) => {
            const { locationX } = event.nativeEvent;
            const estimatedWidth = 320;
            const percent = Math.min(1, Math.max(0, locationX / estimatedWidth));
            if (duration > 0 && onSeek) {
              onSeek(percent * duration);
            }
          }}
        >
          <View style={[styles.progressTrack, { backgroundColor: themeConfig.progressTrack }]}>
            <View style={[styles.progressFill, { width: `${progressPercent}%`, backgroundColor: themeConfig.progressFill }]} />
          </View>
        </TouchableOpacity>

        {/* Linha de Controles: Tempo, Skip -10, Play/Pause, Skip +10, Velocidade */}
        <View style={styles.controlsRow}>
          {/* Marcador de Tempo */}
          <View style={styles.timeArea}>
            <Text style={[styles.timeCurrent, { color: themeConfig.text }]}>{formatTime(playbackPosition)}</Text>
            <Text style={[styles.timeDivider, { color: themeConfig.textSecondary }]}>/</Text>
            <Text style={[styles.timeTotal, { color: themeConfig.textSecondary }]}>{formatTime(duration)}</Text>
          </View>

          {/* Grupo Central de Reprodução (estilo Apple Podcasts) */}
          <View style={styles.playbackGroup}>
            {/* Voltar 10 segundos */}
            <TouchableOpacity
              style={[styles.skipButton, { backgroundColor: themeConfig.controlButtonBg }]}
              onPress={handleSkipBack}
              accessibilityLabel="Voltar 10 segundos"
            >
              <Text style={[styles.skipIcon, { color: themeConfig.text }]}>↺10</Text>
            </TouchableOpacity>

            {/* Botão Circular Central de Play / Pause */}
            <TouchableOpacity
              style={[styles.circularPlayButton, { backgroundColor: themeConfig.playButtonBg }]}
              onPress={onTogglePlayPause}
              accessibilityLabel={isPlaying ? 'Pausar áudio' : 'Ouvir narração'}
            >
              <Text style={[styles.playIcon, { color: themeConfig.playButtonIcon }]}>
                {isPlaying ? '❚❚' : '▶'}
              </Text>
            </TouchableOpacity>

            {/* Avançar 10 segundos */}
            <TouchableOpacity
              style={[styles.skipButton, { backgroundColor: themeConfig.controlButtonBg }]}
              onPress={handleSkipForward}
              accessibilityLabel="Avançar 10 segundos"
            >
              <Text style={[styles.skipIcon, { color: themeConfig.text }]}>10↻</Text>
            </TouchableOpacity>
          </View>

          {/* Botão de Velocidade */}
          <TouchableOpacity
            style={[styles.speedPill, { backgroundColor: themeConfig.controlButtonBg }]}
            onPress={onChangeRate}
            accessibilityLabel={`Velocidade de reprodução: ${playbackRate}x`}
          >
            <Text style={[styles.speedText, { color: themeConfig.controlButtonText }]}>
              {playbackRate}x
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 99,
  },
  playerIsland: {
    width: '100%',
    maxWidth: 520,
    borderRadius: 32,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 28,
    elevation: 12,
    ...(Platform.OS === 'web' && {
      backdropFilter: 'blur(25px)',
      WebkitBackdropFilter: 'blur(25px)',
    }),
  },
  progressBarTouchArea: {
    paddingVertical: 6,
    width: '100%',
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  timeArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    minWidth: 74,
  },
  timeCurrent: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  timeDivider: {
    fontSize: 10,
    opacity: 0.5,
  },
  timeTotal: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  playbackGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  skipButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipIcon: {
    fontSize: 11,
    fontWeight: '800',
  },
  circularPlayButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 6,
  },
  playIcon: {
    fontSize: 17,
    fontWeight: '900',
    marginLeft: Platform.OS === 'web' ? 2 : 1,
  },
  speedPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    minWidth: 42,
    alignItems: 'center',
  },
  speedText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
