import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import PricingCalculator from './pricing-calculator'
import EstimateBar from '@/components/estimate-bar'

export default async function ProductCalculatorPage({
  params,
}: {
  params: Promise<{ productId: string }>
}) {
  const { productId } = await params
  const supabase = await createClient()

  const { data: product } = await supabase
    .from('pricing_products')
    .select('*, pricing_addons(*, pricing_addon_options(*)), pricing_categories(name)')
    .eq('id', productId)
    .single()

  if (!product) {
    notFound()
  }

  const { data: categories } = await supabase
    .from('pricing_categories')
    .select('*, pricing_products(*)')
    .order('display_order', { ascending: true })

    return (
    <>
      <PricingCalculator product={product} categoryName={product.pricing_categories?.name || ''} />
      <EstimateBar categories={categories || []} />
    </>
  )
}