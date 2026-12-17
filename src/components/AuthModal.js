import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { signInUser, signUpUser } from '../services/auth';

export default function AuthModal({ visible, onClose, onAuthSuccess }) {
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [isError, setIsError] = useState(false);

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPassword('');
    setMessage(null);
    setIsError(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    setMessage(null);

    if (!email.trim() || !password.trim()) {
      setIsError(true);
      setMessage('Por favor, preencha o e-mail e a senha.');
      return;
    }

    if (!isLoginTab && !fullName.trim()) {
      setIsError(true);
      setMessage('Por favor, informe seu nome completo.');
      return;
    }

    if (password.length < 6) {
      setIsError(true);
      setMessage('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);

    if (isLoginTab) {
      const { data, error } = await signInUser(email, password);
      setLoading(false);
      if (error) {
        setIsError(true);
        setMessage(error.includes('Invalid login credentials') 
          ? 'E-mail ou senha incorretos.' 
          : error);
      } else {
        setIsError(false);
        setMessage('Login realizado com sucesso!');
        setTimeout(() => {
          handleClose();
          if (onAuthSuccess) onAuthSuccess(data?.user);
        }, 600);
      }
    } else {
      const { data, error } = await signUpUser(email, password, fullName);
      setLoading(false);
      if (error) {
        setIsError(true);
        setMessage(error);
      } else {
        setIsError(false);
        if (data?.session) {
          setMessage('Conta criada com sucesso! Você já está conectado.');
          setTimeout(() => {
            handleClose();
            if (onAuthSuccess) onAuthSuccess(data?.user);
          }, 800);
        } else {
          setMessage('Conta criada! Caso seu projeto exija, confirme o link enviado ao seu e-mail.');
          setTimeout(() => {
            setIsLoginTab(true);
          }, 2000);
        }
      }
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
            <View style={styles.modalCard}>
              {/* Header do Modal com botão Fechar */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {isLoginTab ? 'Entrar na sua Conta' : 'Criar Conta Gratuita'}
                </Text>
                <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* Seletor de Abas (Entrar / Cadastrar) */}
              <View style={styles.tabContainer}>
                <TouchableOpacity
                  style={[styles.tabButton, isLoginTab && styles.activeTab]}
                  onPress={() => {
                    setIsLoginTab(true);
                    setMessage(null);
                  }}
                >
                  <Text style={[styles.tabText, isLoginTab && styles.activeTabText]}>
                    ENTRAR
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.tabButton, !isLoginTab && styles.activeTab]}
                  onPress={() => {
                    setIsLoginTab(false);
                    setMessage(null);
                  }}
                >
                  <Text style={[styles.tabText, !isLoginTab && styles.activeTabText]}>
                    CADASTRAR
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Mensagem de Feedback (Erro ou Sucesso) */}
              {message && (
                <View style={[styles.alertBox, isError ? styles.errorBox : styles.successBox]}>
                  <Text style={[styles.alertText, isError ? styles.errorText : styles.successText]}>
                    {message}
                  </Text>
                </View>
              )}

              {/* Formulário */}
              <View style={styles.form}>
                {!isLoginTab && (
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Nome Completo</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Ex: João da Silva"
                      placeholderTextColor="#94A3B8"
                      value={fullName}
                      onChangeText={setFullName}
                      autoCapitalize="words"
                    />
                  </View>
                )}

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>E-mail</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="seuemail@exemplo.com"
                    placeholderTextColor="#94A3B8"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Senha</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Mínimo 6 caracteres"
                    placeholderTextColor="#94A3B8"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={true}
                  />
                </View>

                <TouchableOpacity
                  style={styles.submitButton}
                  onPress={handleSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.submitButtonText}>
                      {isLoginTab ? 'ENTRAR' : 'CRIAR CONTA'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  keyboardView: {
    width: '100%',
    maxWidth: 420,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#64748B',
    fontWeight: '700',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  activeTabText: {
    color: '#0F172A',
  },
  alertBox: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  successBox: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  alertText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  errorText: {
    color: '#B91C1C',
  },
  successText: {
    color: '#15803D',
  },
  form: {
    gap: 14,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
  },
  submitButton: {
    height: 48,
    backgroundColor: '#2563EB',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
