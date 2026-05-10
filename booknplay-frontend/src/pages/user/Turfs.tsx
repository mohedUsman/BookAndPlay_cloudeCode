import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getAllTurfs } from '../../api/turf.api';
import type { TurfResponseDto } from '../../types';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader } from '../../components/ui/Spinner';
import { PageHeader } from '../../components/ui/PageHeader';
import { Icon } from '../../components/ui/Icon';

const SPORT_EMOJI: Record<string, string> = {
  FOOTBALL: '⚽',
  CRICKET: '🏏',
  BADMINTON: '🏸',
  TENNIS: '🎾',
  BASKETBALL: '🏀',
  VOLLEYBALL: '🏐',
  TABLE_TENNIS: '🏓',
};

function TurfCard({ turf }: { turf: TurfResponseDto }) {
  const sports = turf.sportOptions.map((s) => s.sportType);
  return (
    <Card hoverable className="overflow-hidden flex flex-col">
      <div className="h-32 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 relative flex items-end p-4">
        <div
          className="absolute inset-0 opacity-25"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, white 0, transparent 40%)' }}
        />
        <div className="relative flex gap-1.5 flex-wrap">
          {sports.slice(0, 4).map((s) => (
            <span
              key={s}
              className="bg-white/20 backdrop-blur text-white text-xs font-medium px-2 py-0.5 rounded-full"
            >
              {SPORT_EMOJI[s] ?? '🎯'} {s.replace('_', ' ')}
            </span>
          ))}
        </div>
      </div>
      <div className="p-5 flex flex-col gap-2 flex-1">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">{turf.name}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Icon.Pin size={14} className="flex-shrink-0" />
          {turf.address.street}, {turf.address.city}
        </p>
        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400 mt-1">
          <span className="flex items-center gap-1">
            <Icon.Clock size={14} /> {turf.availableFrom}–{turf.availableTo}
          </span>
        </div>
        <div className="mt-auto pt-3 flex items-center justify-between">
          <div className="text-emerald-700 dark:text-emerald-400 font-bold text-lg">
            ₹{turf.pricePerHour}
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/hr</span>
          </div>
          <Link
            to={`/turfs/${turf.id}`}
            className="text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 px-4 py-1.5 rounded-lg shadow-sm transition"
          >
            Book →
          </Link>
        </div>
      </div>
    </Card>
  );
}

export default function Turfs() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['turfs'], queryFn: () => getAllTurfs() });
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data;
    return data.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.address.city.toLowerCase().includes(q) ||
        t.sportOptions.some((s) => s.sportType.toLowerCase().includes(q)),
    );
  }, [data, search]);

  if (isLoading) return <PageLoader label="Loading turfs..." />;
  if (isError) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <EmptyState
          icon={<Icon.X size={28} />}
          title="Couldn't load turfs"
          message="Check that the booking and turf services are running, then try again."
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 sm:p-8 animate-fade-in">
      <PageHeader
        title="Find a turf"
        subtitle="Discover sports venues near you and book your slot in seconds"
      />

      <div className="relative mb-6 max-w-md">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
          <Icon.Search size={18} />
        </span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, city, or sport"
          className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Icon.Field size={28} />}
          title={search ? 'No matches' : 'No turfs available yet'}
          message={search ? 'Try a different search term.' : 'Check back soon — owners are listing new turfs.'}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((t) => (
            <TurfCard key={t.id} turf={t} />
          ))}
        </div>
      )}
    </div>
  );
}
