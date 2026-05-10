import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getMyTurfs, deleteTurf } from '../../api/turf.api';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader } from '../../components/ui/Spinner';
import { PageHeader } from '../../components/ui/PageHeader';
import { Icon } from '../../components/ui/Icon';

const SPORT_EMOJI: Record<string, string> = {
  FOOTBALL: '⚽', CRICKET: '🏏', BADMINTON: '🏸', TENNIS: '🎾',
  BASKETBALL: '🏀', VOLLEYBALL: '🏐', TABLE_TENNIS: '🏓',
};

export default function MyTurfs() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ['my-turfs'], queryFn: getMyTurfs });
  const deleteMutation = useMutation({
    mutationFn: deleteTurf,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-turfs'] }),
  });

  const handleDelete = (id: number, name: string) => {
    if (confirm(`Delete turf "${name}"? This cannot be undone.`)) deleteMutation.mutate(id);
  };

  if (isLoading) return <PageLoader label="Loading your turfs..." />;
  if (isError) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <EmptyState icon={<Icon.X size={28} />} title="Couldn't load turfs" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 sm:p-8 animate-fade-in">
      <PageHeader
        title="My turfs"
        subtitle="Manage your venues and pricing"
        action={
          <Link
            to="/owner/turfs/new"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm hover:from-emerald-700 hover:to-emerald-800 transition"
          >
            <Icon.Plus size={16} /> New turf
          </Link>
        }
      />

      {!data?.length ? (
        <EmptyState
          icon={<Icon.Field size={28} />}
          title="No turfs yet"
          message="List your first turf to start accepting bookings."
          action={
            <Link
              to="/owner/turfs/new"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm hover:from-emerald-700 hover:to-emerald-800"
            >
              <Icon.Plus size={16} /> Create turf
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.map((t) => (
            <Card key={t.id} hoverable className="overflow-hidden flex flex-col">
              <div className="h-24 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 relative flex items-end p-3">
                <div className="flex gap-1 flex-wrap">
                  {t.sportOptions.slice(0, 3).map((s) => (
                    <span key={s.sportType} className="text-lg" title={s.sportType}>
                      {SPORT_EMOJI[s.sportType] ?? '🎯'}
                    </span>
                  ))}
                </div>
              </div>
              <div className="p-5 flex flex-col flex-1">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.name}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                  <Icon.Pin size={13} /> {t.address.street}, {t.address.city}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">₹{t.pricePerHour}</span>
                  <span className="text-slate-500 dark:text-slate-400">/hr · {t.availableFrom}–{t.availableTo}</span>
                </p>
                <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Link
                    to={`/owner/turfs/${t.id}/edit`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg transition"
                  >
                    <Icon.Edit size={14} /> Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(t.id, t.name)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 dark:text-rose-400 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 px-3 py-1.5 rounded-lg transition"
                  >
                    <Icon.Trash size={14} /> Delete
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
