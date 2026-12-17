import React, { useState, useEffect } from 'react';
import { X, User, Mail, Lock, CheckCircle, AlertCircle, LogOut } from 'lucide-react';
import { signIn, signUp, signOut } from '../services/supabase';

function translateAuthError(message = '') {
  const msg = String(message);
  if (msg.includes('Invalid login credentials') || msg.includes('Invalid')) {
    return 'E-mail ou senha incorretos.';
  }
  if (msg.includes('User already registered')) {
    return 'Este e-mail já possui uma conta. Faça login para continuar.';
  }
  if (msg.includes('Password should be at least')) {
    return 'A senha deve ter pelo menos 6 caracteres.';
  }
  if (msg.includes('Email not confirmed')) {
    return 'Confirme seu e-mail pelo link enviado antes de entrar.';
  }
  if (msg.includes('Unable to validate email address')) {
    return 'Informe um endereço de e-mail válido.';
  }
  return msg;
}

export default function AuthModal({
  isOpen,
  onClose,
  user,
  onUserChange,
  trialStatus,
  onOpenPricing,
  initialMode = 'login',
  promptMessage = null,
  onAuthSuccess,
  onLogout,
}) {
  const [mode, setMode] = useState(initialMode === 'signup' ? 'signup' : 'login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode === 'signup' ? 'signup' : 'login');
      setFeedback(null);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!email.trim() || !password.trim()) {
      setFeedback({ type: 'error', message: 'Preencha o e-mail e a senha.' });
      return;
    }

    if (mode === 'signup' && !fullName.trim()) {
      setFeedback({ type: 'error', message: 'Informe seu nome completo.' });
      return;
    }

    setLoading(true);

    if (mode === 'login') {
      const { data, error } = await signIn(email, password);
      setLoading(false);
      if (error) {
        setFeedback({
          type: 'error',
          message: translateAuthError(error.message),
        });
      } else {
        onUserChange(data.user);
        onAuthSuccess?.(data.user);
        setFeedback({ type: 'success', message: 'Login realizado com sucesso!' });
        setTimeout(() => onClose(), 400);
      }
    } else {
      const { data, error } = await signUp(email, password, fullName);
      setLoading(false);
      if (error) {
        setFeedback({
          type: 'error',
          message: translateAuthError(error.message),
        });
      } else if (data?.session) {
        onUserChange(data.user);
        onAuthSuccess?.(data.user);
        setFeedback({ type: 'success', message: 'Conta criada com sucesso!' });
        setTimeout(() => onClose(), 500);
      } else {
        setFeedback({
          type: 'success',
          message:
            'Conta criada! Confirme seu e-mail pelo link enviado e depois faça login.',
        });
        setMode('login');
      }
    }
  };

  const handleLogoutClick = async () => {
    if (onLogout) {
      await onLogout();
    } else {
      await signOut();
      onUserChange(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-sm p-6 relative">
        <button
          onClick={onClose}
          aria-label="Fechar"
          className="absolute top-4 right-4 p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {user ? (
          <div className="text-center py-3">
            <div className="w-14 h-14 rounded-full bg-[#F5EBE1] text-[#8C7355] flex items-center justify-center mx-auto mb-3 font-bold text-xl">
              {user.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <h3 className="font-bold text-lg text-stone-900">
              {user.user_metadata?.full_name || 'Usuário SimpleDo'}
            </h3>
            <p className="text-xs text-stone-500 mb-5">{user.email}</p>

            <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-stone-200 text-left text-xs space-y-1.5 mb-5">
              <div className="flex justify-between text-stone-600">
                <span>Status:</span>
                <span className="font-bold text-[#8C7355]">
                  {trialStatus?.label || '7 dias grátis'}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Planos:</span>
                <span className="font-medium text-emerald-600">Sincronizado na sua conta</span>
              </div>
            </div>

            {!trialStatus?.isPremium && onOpenPricing && (
              <button
                onClick={() => {
                  onClose();
                  onOpenPricing();
                }}
                className="w-full mb-2.5 py-2.5 rounded-xl bg-[#8C7355] hover:bg-[#785E3B] text-white text-xs font-semibold cursor-pointer"
              >
                Ver planos (Vitalício ¥2.990)
              </button>
            )}

            <button
              onClick={handleLogoutClick}
              className="w-full py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Desconectar da conta</span>
            </button>
          </div>
        ) : (
          <div>
            <h3 className="font-bold text-xl text-stone-900 mb-1">
              {mode === 'login' ? 'Entrar no SimpleDo' : 'Criar sua Conta'}
            </h3>
            <p className="text-xs text-stone-500 mb-5 leading-relaxed">
              {promptMessage ||
                'Crie sua conta para ativar seus 7 dias grátis, salvar seu progresso na nuvem e vincular sua assinatura.'}
            </p>

            <div className="grid grid-cols-2 p-1 bg-stone-100 rounded-xl mb-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setFeedback(null);
                }}
                className={`py-1.5 rounded-lg transition cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white shadow-xs text-stone-900'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setFeedback(null);
                }}
                className={`py-1.5 rounded-lg transition cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white shadow-xs text-stone-900'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                Cadastre-se
              </button>
            </div>

            {feedback && (
              <div
                className={`p-2.5 rounded-xl text-xs mb-3 flex items-center gap-2 ${
                  feedback.type === 'error'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === 'signup' && (
                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                    Nome Completo
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Seu nome"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8C7355]/30 focus:border-[#8C7355]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8C7355]/30 focus:border-[#8C7355]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                  Senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8C7355]/30 focus:border-[#8C7355]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-2.5 rounded-xl bg-[#8C7355] hover:bg-[#785E3B] text-white text-xs font-semibold transition cursor-pointer shadow-sm active:scale-[0.99] disabled:opacity-50"
              >
                {loading ? 'Processando...' : mode === 'login' ? 'Entrar' : 'Criar Conta'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
