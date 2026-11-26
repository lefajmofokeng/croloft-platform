import { createClient } from '@/lib/supabase/server'
import EstimateDetailClient from './estimate-detail-client'
import EstimateBar from '@/components/estimate-bar'

export default async function EstimateDetailPage() {
  const supabase = await createClient()

  const { data: categories } = await supabase
    .from('pricing_categories')
    .select('*, pricing_products(*)')
    .order('display_order', { ascending: true })

  return (
    <>
      <EstimateDetailClient />
      <EstimateBar categories={categories || []} />
    </>
  )
}