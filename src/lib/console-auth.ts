import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export interface ConsoleUserProfile {
  id: string;
  email: string;
  fullName: string | null;
}

export async function requireConsoleSession(): Promise<ConsoleUserProfile> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .maybeSingle();

  return {
    id: user.id,
    email: profile?.email ?? user.email ?? '',
    fullName: profile?.full_name ?? null,
  };
}