/**
 * SALEZ data models - lookup tables
 * Supabase-friendly shape: stable ids/slugs, bilingual names, sort/order flags.
 */

export const categories = [
  { id: 'men', slug: 'men', nameEn: 'Men', nameAr: 'رجالي', icon: 'shirt', sortOrder: 1, isActive: true },
  { id: 'women', slug: 'women', nameEn: 'Women', nameAr: 'حريمي', icon: 'dress', sortOrder: 2, isActive: true },
  { id: 'kids', slug: 'kids', nameEn: 'Kids', nameAr: 'أطفال', icon: 'baby', sortOrder: 3, isActive: true },
  { id: 'shoes', slug: 'shoes', nameEn: 'Shoes', nameAr: 'أحذية', icon: 'shoe', sortOrder: 4, isActive: true },
]

export const dealTypes = [
  { id: 'discount', slug: 'discount', nameEn: 'Percentage', nameAr: 'خصم نسبة', sortOrder: 1, isActive: true },
  { id: 'bundle', slug: 'bundle', nameEn: 'Bundle', nameAr: 'عرض حزمة', sortOrder: 2, isActive: true },
  { id: 'bogo', slug: 'bogo', nameEn: 'Buy 1 Get 1', nameAr: 'اشتري 1 واحصل على 1', sortOrder: 3, isActive: true },
  { id: 'clearance', slug: 'clearance', nameEn: 'Clearance', nameAr: 'تصفية', sortOrder: 4, isActive: true },
  { id: 'seasonal', slug: 'seasonal', nameEn: 'Seasonal Sale', nameAr: 'تخفيضات موسمية', sortOrder: 5, isActive: true },
]

export const locations = [
  { id: 'karnak', slug: 'karnak', nameEn: 'Karnak', nameAr: 'الكرنك', cityEn: 'Luxor', cityAr: 'الأقصر', isActive: true },
  { id: 'corniche', slug: 'corniche', nameEn: 'Corniche', nameAr: 'الكورنيش', cityEn: 'Luxor', cityAr: 'الأقصر', isActive: true },
  { id: 'east-bank', slug: 'east-bank', nameEn: 'East Bank', nameAr: 'البر الشرقي', cityEn: 'Luxor', cityAr: 'الأقصر', isActive: true },
  { id: 'west-bank', slug: 'west-bank', nameEn: 'West Bank', nameAr: 'البر الغربي', cityEn: 'Luxor', cityAr: 'الأقصر', isActive: true },
  { id: 'downtown', slug: 'downtown', nameEn: 'Downtown', nameAr: 'وسط البلد', cityEn: 'Luxor', cityAr: 'الأقصر', isActive: true },
]

// Backward-compatible exports used by existing UI.
export const CATEGORIES = categories
export const DEAL_TYPES = dealTypes.map((type) => ({ ...type, ar: type.nameAr, en: type.nameEn }))
export const LOCATIONS = locations.map((location) => ({ ...location, ar: location.nameAr, en: location.nameEn }))

export const getCategoryById = (id) => categories.find((category) => category.id === id)
export const getDealTypeById = (id) => dealTypes.find((type) => type.id === id)
export const getLocationById = (id) => locations.find((location) => location.id === id)
