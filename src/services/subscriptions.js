import { Platform } from 'react-native';

const API_KEY_ANDROID = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || 'goog_your_revenuecat_android_api_key';
const API_KEY_IOS = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || 'appl_your_revenuecat_ios_api_key';

let Purchases = null;
if (Platform.OS === 'android' || Platform.OS === 'ios') {
  try {
    Purchases = require('react-native-purchases').default;
  } catch (e) {
    console.warn('RevenueCat SDK não carregado no ambiente atual:', e);
  }
}

/**
 * Inicialização do serviço de assinaturas (RevenueCat no Android/iOS ou Stripe no Web).
 */
export async function initSubscriptions(userId) {
  try {
    if (Platform.OS === 'android' && Purchases) {
      await Purchases.configure({ apiKey: API_KEY_ANDROID, appUserID: userId });
    } else if (Platform.OS === 'ios' && Purchases) {
      await Purchases.configure({ apiKey: API_KEY_IOS, appUserID: userId });
    } else {
      console.log('[SimpleDo Subscriptions] Ambiente Web / Simulado ativo.');
    }
  } catch (e) {
    console.error('Erro ao configurar assinaturas:', e);
  }
}

/**
 * Verifica se o usuário possui acesso Premium ativo.
 */
export async function checkPremiumStatus() {
  try {
    if ((Platform.OS === 'android' || Platform.OS === 'ios') && Purchases) {
      const customerInfo = await Purchases.getCustomerInfo();
      if (customerInfo && customerInfo.entitlements && customerInfo.entitlements.active['PremiumAccess'] !== undefined) {
        return true;
      }
    }
    // No Web / modo demo, simula status ou consulta backend/Stripe
    return false;
  } catch (e) {
    console.error('Erro ao checar assinatura:', e);
    return false;
  }
}

/**
 * Inicia checkout Web (Stripe) ou compra no aplicativo (RevenueCat)
 */
export async function purchasePremiumSubscription() {
  if (Platform.OS === 'web') {
    // Redireciona para o Portal de Pagamento Stripe
    const stripeCheckoutUrl = process.env.EXPO_PUBLIC_STRIPE_CHECKOUT_URL || 'https://mpago.la/29jvJ3m';
    if (typeof window !== 'undefined') {
      window.open(stripeCheckoutUrl, '_blank');
    }
    return { success: true, message: 'Redirecionando para checkout Stripe...' };
  }

  if (Purchases) {
    try {
      const offerings = await Purchases.getOfferings();
      if (offerings.current !== null && offerings.current.availablePackages.length !== 0) {
        const pkg = offerings.current.availablePackages[0];
        const { customerInfo } = await Purchases.purchasePackage(pkg);
        const isPremium = typeof customerInfo.entitlements.active['PremiumAccess'] !== 'undefined';
        return { success: isPremium };
      }
    } catch (e) {
      if (!e.userCancelled) {
        console.error('Erro durante a compra:', e);
      }
      return { success: false, error: e };
    }
  }

  return { success: false, message: 'Plataforma não suportada ou SDK inativo' };
}
