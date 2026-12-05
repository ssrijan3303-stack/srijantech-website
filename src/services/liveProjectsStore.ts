import { supabase } from '../lib/supabase';

export interface ActiveLiveProjectItem {
  id: string;
  title: string;
  category: string;
  description: string;
  live_url: string;
  image_url: string;
  amount: number;
  show_in_slider?: boolean;
  sort_order?: number;
}

const STORAGE_KEY = 'srijantech_active_live_projects_v1';
const DELETED_IDS_KEY = 'srijantech_deleted_live_project_ids_v1';

const DEFAULT_LIVE_PROJECTS: ActiveLiveProjectItem[] = [
  {
    id: 'live-styleshop',
    title: 'StyleShop Billing & Inventory System',
    category: 'Retail Billing & Payroll',
    description:
      'Retail billing, stock inventory, role-based access, and UPI QR payroll management system.',
    live_url: 'https://styleshop-billing-inventory-system-five.vercel.app/',
    image_url: '/assets/projects/ecommerce.webp',
    amount: 25000,
    show_in_slider: true,
    sort_order: 1,
  },
  {
    id: 'live-kisan',
    title: 'Kisan Billing & Stock System',
    category: 'Agri Billing & Inventory',
    description:
      'Billing and stock tracking system built for agricultural supply and trading operations.',
    live_url: 'https://kisan-billing-stock-system.vercel.app/',
    image_url: '/assets/projects/grocery.webp',
    amount: 22000,
    show_in_slider: false,
    sort_order: 2,
  },
  {
    id: 'live-singh-restaurant',
    title: 'Singh Restaurant Website',
    category: 'Restaurant & Hospitality',
    description:
      'Modern restaurant showcase website with menu presentation and direct client enquiries.',
    live_url: 'https://singh-restaurant-website-j99g.vercel.app/',
    image_url: '/assets/projects/restaurant.webp',
    amount: 18000,
    show_in_slider: true,
    sort_order: 3,
  },
];

export const getDeletedLiveProjectIds = (): string[] => {
  try {
    const raw = localStorage.getItem(DELETED_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

export const markLiveProjectAsDeleted = (id: string): void => {
  try {
    const existing = new Set(getDeletedLiveProjectIds());
    existing.add(String(id));
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(existing)));
  } catch {
    return;
  }
};

export const clearDeletedLiveProjectId = (id: string): void => {
  try {
    const next = getDeletedLiveProjectIds().filter((itemId) => itemId !== String(id));
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(next));
  } catch {
    return;
  }
};

const filterOutDeleted = (items: ActiveLiveProjectItem[]): ActiveLiveProjectItem[] => {
  const deletedSet = new Set(getDeletedLiveProjectIds());
  return items.filter((item) => !deletedSet.has(String(item.id)));
};

export const getActiveLiveProjects = (): ActiveLiveProjectItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? filterOutDeleted(parsed) : [];
    }
    return filterOutDeleted(DEFAULT_LIVE_PROJECTS);
  } catch {
    return filterOutDeleted(DEFAULT_LIVE_PROJECTS);
  }
};

export const saveActiveLiveProjects = (items: ActiveLiveProjectItem[]): void => {
  try {
    const filtered = filterOutDeleted(items);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new Event('active_live_projects_updated'));
  } catch {
    return;
  }
};

export const syncLiveProjectsFromSupabase = async (): Promise<ActiveLiveProjectItem[]> => {
  const localItems = getActiveLiveProjects();
  try {
    const { data, error } = await supabase
      .from('active_live_projects')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('Supabase fetch error:', error.message);
      return localItems;
    }

    if (!Array.isArray(data)) {
      return localItems;
    }

    if (data.length === 0) {
      const hasLocalStorage = localStorage.getItem(STORAGE_KEY) !== null;
      if (hasLocalStorage) {
        return localItems;
      }
      return filterOutDeleted(DEFAULT_LIVE_PROJECTS);
    }

    const mapped: ActiveLiveProjectItem[] = filterOutDeleted(
      data.map((row, idx) => ({
        id: String(row.id || `live-${idx + 1}`),
        title: String(row.title || 'Live Project'),
        category: String(row.category || 'Web Application'),
        description: String(row.description || ''),
        live_url: String(row.live_url || 'https://www.srijantech.in'),
        image_url: String(row.image_url || '/assets/projects/ecommerce.webp'),
        amount: Number(row.amount || 0),
        show_in_slider: Boolean(row.show_in_slider),
        sort_order: Number(row.sort_order || idx + 1),
      }))
    );

    saveActiveLiveProjects(mapped);
    return mapped;
  } catch (err) {
    console.error('Supabase sync failed:', err);
    return localItems;
  }
};

export const upsertLiveProjectToSupabase = async (
  item: ActiveLiveProjectItem
): Promise<{ ok: boolean; error?: string }> => {
  clearDeletedLiveProjectId(item.id);
  try {
    const { error } = await supabase.from('active_live_projects').upsert(
      {
        id: item.id,
        title: item.title,
        category: item.category,
        description: item.description,
        live_url: item.live_url,
        image_url: item.image_url,
        amount: item.amount,
        show_in_slider: Boolean(item.show_in_slider),
        sort_order: item.sort_order ?? 1,
      },
      { onConflict: 'id' }
    );
    if (error) {
      console.error('Supabase upsert error:', error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
};

export const deleteLiveProjectFromSupabase = async (
  id: string
): Promise<{ ok: boolean; error?: string }> => {
  markLiveProjectAsDeleted(id);
  try {
    const { error } = await supabase.from('active_live_projects').delete().eq('id', id);
    if (error) {
      console.error('Supabase delete error:', error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
};

export const uploadProjectImageToSupabase = async (
  file: File
): Promise<string | null> => {
  try {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from('project-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      console.error('Supabase image upload error:', error.message);
      return null;
    }

    const { data } = supabase.storage.from('project-images').getPublicUrl(filePath);
    return data?.publicUrl || null;
  } catch (err) {
    console.error('Image upload exception:', err);
    return null;
  }
};
