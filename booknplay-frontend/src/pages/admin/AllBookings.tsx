import { useQuery } from '@tanstack/react-query';
import { getAllBookings } from '../../api/booking.api';
import { Card } from '../../components/ui/Card';
import { Badge, bookingTone } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader } from '../../components/ui/Spinner';
import { PageHeader } from '../../components/ui/PageHeader';
import { Icon } from '../../components/ui/Icon';

export default function AllBookings() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['all-bookings'],
    queryFn: () => getAllBookings(),
  });

  if (isLoading) return <PageLoader label="Loading bookings..." />;
  if (isError) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <EmptyState icon={<Icon.X size={28} />} title="Couldn't load bookings" />
      </div>
    );
  }

  const total = data?.reduce((sum, b) => sum + b.totalAmount, 0) ?? 0;

  return (
    <div className="max-w-7xl mx-auto p-6 sm:p-8 animate-fade-in">
      <PageHeader title="All bookings" subtitle="Platform-wide booking activity" />

      {data && data.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <StatCard label="Total bookings" value={data.length.toString()} icon={<Icon.Calendar size={20} />} />
          <StatCard label="Total revenue" value={`₹${total.toFixed(2)}`} icon={<Icon.Coin size={20} />} accent />
          <StatCard
            label="Cancelled"
            value={data.filter((b) => b.status === 'CANCELLED').length.toString()}
            icon={<Icon.X size={20} />}
          />
        </div>
      )}

      {!data?.length ? (
        <EmptyState icon={<Icon.Calendar size={28} />} title="No bookings yet" />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
                  <th className="px-5 py-3">Booking</th>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Turf</th>
                  <th className="px-5 py-3">Slots</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.map((b) => (
                  <tr key={b.bookingId} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                    <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">#{b.bookingId}</td>
                    <td className="px-5 py-3 text-slate-700 dark:text-slate-300">{b.userId}</td>
                    <td className="px-5 py-3 text-slate-700 dark:text-slate-300">{b.turfId}</td>
                    <td className="px-5 py-3 text-slate-700 dark:text-slate-300">{b.slotIds.length}</td>
                    <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">₹{b.totalAmount.toFixed(2)}</td>
                    <td className="px-5 py-3">
                      <Badge tone={bookingTone(b.status)}>{b.status ?? 'CONFIRMED'}</Badge>
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{new Date(b.bookingTime).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  accent = false,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <Card className="p-5 flex items-center gap-4">
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center ${
          accent
            ? 'bg-emerald-600 text-white shadow-glow'
            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
        }`}
      >
        {icon}
      </div>
      <div>
        <p className="text-xs uppercase font-semibold tracking-wide text-slate-400 dark:text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
      </div>
    </Card>
  );
}
