import { serviceClient } from '@/lib/supabase/service'

export type AppNotification = {
  id: string
  user_id: string
  kind: string
  title: string
  body: string | null
  url: string | null
  dedupe_key: string | null
  read_at: string | null
  created_at: string
}

export async function listNotifications(userId: string, limit = 40) {
  const sb = serviceClient()
  const { data, error } = await sb
    .from('notifications')
    .select('id, user_id, kind, title, body, url, dedupe_key, read_at, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data || []) as AppNotification[]
}

export async function countUnread(userId: string) {
  const sb = serviceClient()
  const { count, error } = await sb
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .is('read_at', null)
  if (error) return 0
  return count ?? 0
}
