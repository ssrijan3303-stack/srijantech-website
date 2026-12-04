import { Project } from '../types';

const STORAGE_KEY = 'srijantech_active_live_projects_v1';

export interface ActiveLiveProjectItem {
  id: string;
  title: string;
  live_url: string;
  description: string;
  image_url: string;
  amount: number;
  category: string;
  show_in_slider: boolean;
}

const DEFAULT_LIVE_PROJECTS: ActiveLiveProjectItem[] = [
  {
    id: 'live-1',
    title: 'SrijanTech Official Portal',
    live_url: 'https://www.srijantech.in',
    description: '100% live full-stack digital agency platform with instant UPI checkout, digital receipts, and admin management.',
    image_url: '/assets/projects/ecommerce.webp',
    amount: 39000,
    category: 'Live Project',
    show_in_slider: true,
  },
];

export const getActiveLiveProjects = (): ActiveLiveProjectItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_LIVE_PROJECTS));
      return DEFAULT_LIVE_PROJECTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_LIVE_PROJECTS;
    return parsed.map((item) => ({
      ...item,
      amount: Number(item?.amount ?? item?.price ?? 0),
    }));
  } catch {
    return DEFAULT_LIVE_PROJECTS;
  }
};

export const saveActiveLiveProjects = (items: ActiveLiveProjectItem[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('active_live_projects_updated'));
};

export const mapLiveItemsToProjects = (items: ActiveLiveProjectItem[]): Project[] =>
  items.map((item) => ({
    id: item.id,
    title: item.title,
    slug: item.id,
    category: item.category || 'Live Project',
    description: item.description,
    thumbnail_url: item.image_url,
    image_url: item.image_url,
    demo_url: item.live_url,
    price: Number(item.amount || 0),
    estimated_cost: Number(item.amount || 0),
    paid_amount: 0,
    status: 'completed',
    technologies: ['React', 'TypeScript', 'Tailwind CSS'],
    is_demo: false,
    is_featured: true,
    tech_stack: ['React', 'TypeScript', 'Tailwind CSS'],
    features: ['100% Production Live', `Amount: INR ${Number(item.amount || 0).toLocaleString('en-IN')}`],
    created_at: new Date().toISOString(),
  }));