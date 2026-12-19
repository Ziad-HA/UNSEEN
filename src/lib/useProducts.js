import { products } from '../data/products'

// UNSEEN is a portfolio demo: the catalog is intentionally local and static.
// This keeps the storefront independent from Supabase and environment variables.
export default function useProducts() {
  return {
    products,
    loading: false,
    error: '',
  }
}
