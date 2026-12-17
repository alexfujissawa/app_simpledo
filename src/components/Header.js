import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Platform } from 'react-native';

export default function Header({
  bookName = 'Gênesis',
  chapterNumber = 1,
  version = 'NVI',
  isPremium = false,
  onOpenPremium,
  user = null,
  onOpenAuth,
  onSignOut,
  onOpenAppearance,
  themeConfig,
}) {
  const userDisplayName = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.split(' ')[0]
    : user?.email?.split('@')[0] || 'Conta';

  return (
    <View style={[styles.headerContainer, { backgroundColor: themeConfig.headerBg, borderBottomColor: themeConfig.border }]}>
      {/* Área Esquerda: Título do Livro + Capítulo estilo Apple Books */}
      <View style={styles.titleArea}>
        <View style={styles.chapterBadge}>
          <Text style={[styles.bookTitle, { color: themeConfig.text }]}>
            {bookName} {chapterNumber}
          </Text>
          <Text style={[styles.chevron, { color: themeConfig.textSecondary }]}>▾</Text>
        </View>
        <View style={[styles.versionPill, { backgroundColor: themeConfig.controlButtonBg }]}>
          <Text style={[styles.versionText, { color: themeConfig.textSecondary }]}>{version}</Text>
        </View>
      </View>

      {/* Área Direita: Botão aA (Aparência), Perfil / Login, Assinar */}
      <View style={styles.actionsArea}>
        {/* Botão Apple aA de personalização */}
        <TouchableOpacity
          style={[styles.iconButton, { backgroundColor: themeConfig.controlButtonBg, borderColor: themeConfig.border }]}
          onPress={onOpenAppearance}
          accessibilityLabel="Ajustar aparência e tamanho do texto"
        >
          <Text style={[styles.appearanceIconText, { color: themeConfig.text }]}>aA</Text>
        </TouchableOpacity>

        {user ? (
          <View style={styles.userSection}>
            <View style={[styles.userAvatar, { backgroundColor: themeConfig.controlButtonBg }]}>
              <Text style={[styles.userAvatarText, { color: themeConfig.text }]}>
                {userDisplayName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.logoutPill, { backgroundColor: themeConfig.controlButtonBg }]}
              onPress={onSignOut}
            >
              <Text style={[styles.logoutPillText, { color: themeConfig.textSecondary }]}>Sair</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.loginPill, { backgroundColor: themeConfig.controlButtonBg, borderColor: themeConfig.border }]}
            onPress={onOpenAuth}
          >
            <Text style={[styles.loginPillText, { color: themeConfig.text }]}>Entrar</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.premiumBadge,
            isPremium
              ? { backgroundColor: '#DCFCE7', borderColor: '#BBF7D0' }
              : { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' },
          ]}
          onPress={onOpenPremium}
        >
          <Text style={[styles.premiumText, { color: isPremium ? '#166534' : '#92400E' }]}>
            {isPremium ? '👑 PREMIUM' : '⭐ PRO'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    height: 60,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    zIndex: 10,
    ...(Platform.OS === 'web' && {
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      position: 'sticky',
      top: 0,
    }),
  },
  titleArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chapterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.4,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  },
  chevron: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: -2,
  },
  versionPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  versionText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  actionsArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appearanceIconText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userAvatarText: {
    fontSize: 12,
    fontWeight: '700',
  },
  logoutPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  logoutPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  loginPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  loginPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  premiumBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  premiumText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
