import React, { useState, useEffect } from 'react';
import {
  getActiveLiveProjects,
  saveActiveLiveProjects,
  ActiveLiveProjectItem,
} from '../services/liveProjectsStore';
import { Plus, Trash2, Edit3, Check, X, ExternalLink, Sliders, Radio } from 'lucide-react';

export const AdminLiveProjectsManager: React.FC = () => {
  const [sectionTab, setSectionTab] = useState<'active_live' | 'slider'>('active_live');
  const [items, setItems] = useState<ActiveLiveProjectItem[]>(() => getActiveLiveProjects());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [liveUrl, setLiveUrl] = useState('https://');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/assets/projects/ecommerce.webp');
  const [amount, setAmount] = useState('25000');
  const [category, setCategory] = useState('Live Project');
  const [showInSlider, setShowInSlider] = useState(true);

  useEffect(() => {
    const sync = () => setItems(getActiveLiveProjects());
    window.addEventListener('active_live_projects_updated', sync);
    return () => window.removeEventListener('active_live_projects_updated', sync);
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setLiveUrl('https://');
    setDescription('');
    setImageUrl('/assets/projects/ecommerce.webp');
    setAmount('25000');
    setCategory('Live Project');
    setShowInSlider(true);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !liveUrl.trim()) return;

    const payload: ActiveLiveProjectItem = {
      id: editingId || `live-${Date.now()}`,
      title: title.trim(),
      live_url: liveUrl.trim(),
      description: description.trim() || '100% live production project by SrijanTech Digital Solutions.',
      image_url: imageUrl.trim() || '/assets/projects/ecommerce.webp',
      amount: Number(amount) || 0,
      category: category.trim() || 'Live Project',
      show_in_slider: showInSlider,
    };

    const next = editingId
      ? items.map((it) => (it.id === editingId ? payload : it))
      : [payload, ...items];

    setItems(next);
    saveActiveLiveProjects(next);
    resetForm();
  };

  const handleEdit = (item: ActiveLiveProjectItem) => {
    setSectionTab('active_live');
    setEditingId(item.id);
    setTitle(item.title);
    setLiveUrl(item.live_url);
    setDescription(item.description);
    setImageUrl(item.image_url);
    setAmount(String(item.amount ?? 0));
    setCategory(item.category);
    setShowInSlider(item.show_in_slider);
  };

  const handleDelete = (id: string) => {
    const next = items.filter((it) => it.id !== id);
    setItems(next);
    saveActiveLiveProjects(next);
    if (editingId === id) resetForm();
  };

  const toggleSlider = (id: string) => {
    const next = items.map((it) =>
      it.id === id ? { ...it, show_in_slider: !it.show_in_slider } : it
    );
    setItems(next);
    saveActiveLiveProjects(next);
  };

  const sliderItems = items.filter((it) => it.show_in_slider);

  return (
    <div className="p-6 rounded-3xl bg-slate-900/95 border border-cyan-500/30 shadow-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSectionTab('active_live')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              sectionTab === 'active_live'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                : 'bg-slate-950 text-slate-300 border border-slate-800 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Active Live Projects ({items.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSectionTab('slider')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              sectionTab === 'slider'
                ? 'bg-gradient-to-r from-fuchsia-500 to-amber-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-300 border border-slate-800 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Slider ({sliderItems.length})</span>
          </button>
        </div>
      </div>

      {sectionTab === 'active_live' ? (
        <>
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-800">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Project Name *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Live URL *</label>
              <input
                type="url"
                required
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-cyan-300 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Amount (INR) *</label>
              <input
                type="number"
                required
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-emerald-300 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Photo URL or Upload</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                />
                <label className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-cyan-300 cursor-pointer">
                  Upload
                  <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-5">
              <input
                id="showInSliderChk"
                type="checkbox"
                checked={showInSlider}
                onChange={(e) => setShowInSlider(e.target.checked)}
                className="w-4 h-4 accent-cyan-500"
              />
              <label htmlFor="showInSliderChk" className="text-xs text-slate-200 font-semibold cursor-pointer">
                Show in Live Slider
              </label>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs text-slate-300 mb-1">Description / Details</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold cursor-pointer"
              >
                {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingId ? 'Save Changes' : 'Add Live Project'}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              )}
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex gap-3 items-start justify-between"
              >
                <div className="flex gap-3 min-w-0">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-20 h-16 rounded-xl object-cover border border-slate-800 flex-shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <h4 className="text-sm font-bold text-white truncate">{item.title}</h4>
                    <a
                      href={item.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-400 truncate max-w-full"
                    >
                      <span className="truncate">{item.live_url}</span>
                      <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    </a>
                    <p className="text-[11px] text-slate-400 line-clamp-1">{item.description}</p>
                    <div className="text-[11px] font-mono font-bold text-emerald-300">
                      INR {Number(item.amount || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 cursor-pointer"
                    aria-label="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 cursor-pointer"
                    aria-label="Delete"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-16 h-14 rounded-xl object-cover border border-slate-800 flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">{item.title}</h4>
                    <p className="text-[11px] font-mono text-cyan-400 truncate">{item.live_url}</p>
                    <p className="text-[11px] text-slate-400 truncate">{item.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleSlider(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                      item.show_in_slider
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.show_in_slider ? 'Active in Slider' : 'Add to Slider'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 cursor-pointer"
                    aria-label="Edit slide"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 cursor-pointer"
                    aria-label="Remove slide"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};