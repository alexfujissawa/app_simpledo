import React from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity, SafeAreaView } from 'react-native';

export default function PremiumModal({
  visible,
  onClose,
  onSubscribe,
  isPremium,
}) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <SafeAreaView style={styles.modalCard}>
          <View style={styles.header}>
            <Text style={styles.badge}>👑 SIMPLEDO PREMIUM</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Desbloqueie a Experiência Completa</Text>
          <Text style={styles.subtitle}>
            Acesse narração em alta definição com vozes neurais e sincronismo dinâmico em toda a Bíblia.
          </Text>

          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>⚡</Text>
              <Text style={styles.featureText}>Sincronização por palavra sem limite</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🎙️</Text>
              <Text style={styles.featureText}>Vozes Neurais de alta definição (Google Cloud TTS)</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📖</Text>
              <Text style={styles.featureText}>Todas as versões bíblicas (NVI, ARA, NVT)</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>💾</Text>
              <Text style={styles.featureText}>Download para escutar offline</Text>
            </View>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.pricePeriod}>Apenas</Text>
            <Text style={styles.priceValue}>R$ 14,90 <Text style={styles.pricePeriod}>/ mês</Text></Text>
            <Text style={styles.guaranteeText}>Cancele a qualquer momento sem taxas.</Text>
          </View>

          <TouchableOpacity
            style={styles.subscribeButton}
            onPress={onSubscribe}
          >
            <Text style={styles.subscribeText}>
              {isPremium ? 'ASSINATURA ATIVA' : 'ASSINAR COM DESCONTO'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={styles.laterButton}>
            <Text style={styles.laterText}>Continuar no plano gratuito</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  badge: {
    color: '#D97706',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: '#64748B',
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: '#64748B',
    marginBottom: 20,
  },
  featuresList: {
    marginBottom: 20,
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    fontSize: 18,
  },
  featureText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
  },
  priceContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  priceValue: {
    fontSize: 26,
    fontWeight: '900',
    color: '#2563EB',
    marginVertical: 4,
  },
  pricePeriod: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  guaranteeText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  subscribeButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  subscribeText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  laterButton: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  laterText: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '600',
  },
});
