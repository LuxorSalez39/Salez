import { supabase } from './supabaseClient';
import { unwrapResult } from './queryHelpers';

export const locationsService = {
  async getLocations() {
    const result = await supabase
      .from('locations')
      .select('id, name_ar, name_en, latitude, longitude')
      .order('name_en', { ascending: true });

    return unwrapResult(result, 'Failed to fetch locations');
  },

  async getLocationById(id) {
    if (!id) return null;
    const result = await supabase
      .from('locations')
      .select('id, name_ar, name_en, latitude, longitude')
      .eq('id', id)
      .maybeSingle();

    return unwrapResult(result, 'Failed to fetch location');
  },
};