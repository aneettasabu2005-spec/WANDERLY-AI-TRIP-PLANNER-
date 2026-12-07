import { useEffect, useState } from 'react';
import { Check, Loader2, Save } from 'lucide-react';
import { Modal } from './Modal';
import { api, ApiError } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { TRAVEL_STYLES, INTERESTS } from '../lib/constants';
import { cn, formatMoney } from '../lib/format';
import type { SavedTrip, TripSummary } from '../types';

export interface EditableTrip {
  id: string;
  title: string;
  travelers: number;
  budgetTarget: number;
  style: string;
  interests: string[];
  notes?: string;
}

export function EditTripModal({
  open,
  trip,
  onClose,
  onSaved,
}: {
  open: boolean;
  trip: EditableTrip | null;
  onClose: () => void;
  onSaved?: (trip: SavedTrip, summary: TripSummary) => void;
}) {
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [budgetTarget, setBudgetTarget] = useState(0);
  const [style, setStyle] = useState('Relaxation');
  const [interests, setInterests] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!trip) return;
    setTitle(trip.title);
    setTravelers(trip.travelers);
    setBudgetTarget(trip.budgetTarget);
    setStyle(trip.style);
    setInterests(trip.interests || []);
    setError('');
  }, [trip]);

  if (!trip) return null;

  const toggleInterest = (name: string) => {
    setInterests((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    );
  };

  const handleSave = async () => {
    if (title.trim().length < 2) {
      setError('Please give your trip a name.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const response = await api.updateTrip(trip.id, {
        title: title.trim(),
        travelers,
        budgetTarget,
        style,
        interests,
      });
      toast('Trip updated.');
      onSaved?.(response.trip, response.summary);
      onClose();
    } catch (saveError) {
      setError(saveError instanceof ApiError ? saveError.message : 'Could not update this trip.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit your trip"
      subtitle="Tweak the details without losing your itinerary."
    >
      <div className="space-y-5 p-5 sm:p-6">
        <div>
          <label htmlFor="trip-title" className="label">Trip name</label>
          <input
            id="trip-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={140}
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="trip-travelers" className="label">Travellers</label>
            <input
              id="trip-travelers"
              type="number"
              min={1}
              max={16}
              value={travelers}
              onChange={(event) => setTravelers(Number(event.target.value))}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="trip-budget" className="label">Budget (USD)</label>
            <input
              id="trip-budget"
              type="number"
              min={0}
              step={100}
              value={budgetTarget}
              onChange={(event) => setBudgetTarget(Number(event.target.value))}
              className="input-field"
            />
          </div>
        </div>
        <p className="-mt-3 text-[10px] text-navy-400">
          Current estimate: {formatMoney(trip.budgetTarget)} target budget
        </p>

        <div>
          <span className="label">Travel style</span>
          <div className="grid grid-cols-2 gap-2">
            {TRAVEL_STYLES.map((item) => {
              const active = style === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setStyle(item.name)}
                  className={cn(
                    'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition',
                    active
                      ? 'border-sky-400 bg-sky-50 text-navy-950 ring-1 ring-sky-100'
                      : 'border-navy-100 text-navy-600 hover:border-sky-200',
                  )}
                >
                  <item.icon size={14} className={active ? 'text-sky-600' : 'text-navy-400'} />
                  {item.name}
                  {active && <Check size={11} className="ml-auto text-sky-600" />}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="label">Interests</span>
          <div className="flex flex-wrap gap-1.5">
            {INTERESTS.map((item) => {
              const active = interests.includes(item.name);
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => toggleInterest(item.name)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-bold transition',
                    active
                      ? 'border-teal-400 bg-teal-50 text-teal-800'
                      : 'border-navy-200 text-navy-500 hover:border-teal-200',
                  )}
                >
                  <item.icon size={11} />
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>

        {error && <div className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">{error}</div>}

        <div className="flex justify-end gap-2 border-t border-navy-100 pt-4">
          <button type="button" onClick={onClose} disabled={saving} className="btn-secondary !py-2.5">
            Cancel
          </button>
          <button type="button" onClick={handleSave} disabled={saving} className="btn-primary !py-2.5">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
