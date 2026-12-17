import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://uwsdqrdzfvijezasoswp.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_XHsCKFa-_RVtRTyLdm-aYg_aGfl6G6q';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function fetchChapterVerses(bookId = 1, chapterNumber = 1) {
  try {
    const { data, error } = await supabase
      .from('verses')
      .select('*')
      .eq('book_id', bookId)
      .eq('chapter_number', chapterNumber)
      .order('verse_number', { ascending: true });

    if (error || !data || data.length === 0) {
      return null;
    }
    return data;
  } catch (err) {
    console.warn('Erro ao carregar versículos do Supabase:', err);
    return null;
  }
}

export async function signIn(email, password) {
  return await supabase.auth.signInWithPassword({ email: email.trim(), password });
}

export async function signUp(email, password, fullName) {
  return await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { full_name: fullName.trim() }
    }
  });
}

export async function signOut() {
  return await supabase.auth.signOut();
}

export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getAccessToken() {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token || null;
  } catch (err) {
    console.warn('Erro ao obter token de sessão:', err);
    return null;
  }
}

export async function fetchUserProfile(user) {
  if (!user?.id) return null;

  try {
    const { data: rpcData, error: rpcError } = await supabase.rpc('ensure_my_profile');
    const profileObj = Array.isArray(rpcData) ? rpcData[0] : rpcData;
    if (!rpcError && profileObj?.id) {
      return profileObj;
    }
  } catch (err) {
    console.warn('RPC ensure_my_profile indisponível, usando consulta direta:', err);
  }

  try {
    const { data: rowData, error: rowError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (!rowError && rowData) {
      return rowData;
    }
  } catch (err) {
    console.warn('Erro ao buscar perfil no Supabase:', err);
  }

  return {
    id: user.id,
    email: user.email || null,
    full_name: user.user_metadata?.full_name || null,
    subscription_status: 'free',
    plan_id: null,
    trial_started_at: user.created_at || new Date().toISOString(),
    created_at: user.created_at || new Date().toISOString(),
    _fallback: true,
  };
}

export async function fetchCloudAppState(userId) {
  if (!userId) return null;
  try {
    const { data, error } = await supabase
      .from('user_app_state')
      .select('state_json, updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.warn('Erro ao carregar estado na nuvem:', error);
      return null;
    }
    return data?.state_json || null;
  } catch (err) {
    console.warn('Erro ao consultar user_app_state:', err);
    return null;
  }
}

export async function saveCloudAppState(userId, readingState) {
  if (!userId) return false;
  try {
    const { error } = await supabase
      .from('user_app_state')
      .upsert(
        {
          user_id: userId,
          state_json: readingState,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

    if (error) {
      console.warn('Erro ao salvar estado na nuvem:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Erro ao persistir user_app_state:', err);
    return false;
  }
}
