import { supabase } from './supabaseClient';
import { unwrapResult } from './queryHelpers';

export const categoriesService = {
  async getCategories({ includeInactive = false } = {}) {
    let query = supabase
      .from('categories')
      .select('id, name_ar, name_en, slug, image_url, display_order, is_active')
      .order('display_order', { ascending: true })
      .order('name_en', { ascending: true });

    if (!includeInactive) {
      query = query.eq('is_active', true);
    }

    const result = await query;
    return unwrapResult(result, 'Failed to fetch categories');
  },

  async getCategoryBySlug(slug) {
    if (!slug) return null;
    const result = await supabase
      .from('categories')
      .select('id, name_ar, name_en, slug, image_url, display_order, is_active')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    return unwrapResult(result, 'Failed to fetch category');
  },
};