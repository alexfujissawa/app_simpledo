import React from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';

export default function AppleAppearanceModal({
  visible,
  onClose,
  theme,
  onSelectTheme,
  fontSize,
  onDecreaseFontSize,
  onIncreaseFontSize,
  themeConfig,
}) {
  return (
    <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.card, { backgroundColor: themeConfig.cardBg, borderColor: themeConfig.border }]}>
              <View style={styles.header}>
                <Text style={[styles.title, { color: themeConfig.text }]}>Aparência e Leitura</Text>
                <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: themeConfig.controlButtonBg }]}>
                  <Text style={[styles.closeBtnText, { color: themeConfig.textSecondary }]}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* Controle de Tamanho de Fonte estilo Apple */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: themeConfig.textSecondary }]}>TAMANHO DO TEXTO</Text>
                <View style={[styles.fontSizeControl, { backgroundColor: themeConfig.controlButtonBg, borderColor: themeConfig.border }]}>
                  <TouchableOpacity
                    style={styles.fontBtn}
                    onPress={onDecreaseFontSize}
                    disabled={fontSize <= 15}
                  >
                    <Text style={[styles.fontBtnSmall, { color: themeConfig.text, opacity: fontSize <= 15 ? 0.3 : 1 }]}>A</Text>
                  </TouchableOpacity>

                  <View style={styles.fontValueArea}>
                    <Text style={[styles.fontValue, { color: themeConfig.text }]}>{fontSize} pt</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.fontBtn}
                    onPress={onIncreaseFontSize}
                    disabled={fontSize >= 28}
                  >
                    <Text style={[styles.fontBtnLarge, { color: themeConfig.text, opacity: fontSize >= 28 ? 0.3 : 1 }]}>A</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Seletor de Tema (Branco, Sépia, Escuro) */}
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: themeConfig.textSecondary }]}>TEMA</Text>
                <View style={styles.themeRow}>
                  <TouchableOpacity
                    style={[
                      styles.themeCard,
                      { backgroundColor: '#FFFFFF', borderColor: theme === 'light' ? '#0071E3' : '#E5E5EA' },
                      theme === 'light' && styles.selectedThemeCard,
                    ]}
                    onPress={() => onSelectTheme('light')}
                  >
                    <Text style={[styles.themeLabel, { color: '#1D1D1F' }]}>Claro</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.themeCard,
                      { backgroundColor: '#FAF6EE', borderColor: theme === 'sepia' ? '#8B4513' : '#E4D8C5' },
                      theme === 'sepia' && styles.selectedThemeCard,
                    ]}
                    onPress={() => onSelectTheme('sepia')}
                  >
                    <Text style={[styles.themeLabel, { color: '#3C3226' }]}>Sépia</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.themeCard,
                      { backgroundColor: '#1C1C1E', borderColor: theme === 'dark' ? '#0A84FF' : '#38383A' },
                      theme === 'dark' && styles.selectedThemeCard,
                    ]}
                    onPress={() => onSelectTheme('dark')}
                  >
                    <Text style={[styles.themeLabel, { color: '#F5F5F7' }]}>Escuro</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  fontSizeControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    height: 48,
    paddingHorizontal: 8,
  },
  fontBtn: {
    width: 50,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fontBtnSmall: {
    fontSize: 14,
    fontWeight: '700',
  },
  fontBtnLarge: {
    fontSize: 22,
    fontWeight: '700',
  },
  fontValueArea: {
    flex: 1,
    alignItems: 'center',
  },
  fontValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeCard: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedThemeCard: {
    borderWidth: 2.5,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
});
