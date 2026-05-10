import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';
import { getMyPayments, initiatePayment, refundPayment } from '../../api/payment.api';
import { Card } from '../../components/ui/Card';
import { Badge, paymentTone } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader } from '../../components/ui/Spinner';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';

export default function MyPayments() {
  const location = useLocation();
  const pending = location.state as { bookingId: number; amount: number } | null;
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const [payDone, setPayDone] = useState(false);

  const queryClient = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['my-payments'],
    queryFn: getMyPayments,
  });

  const refund = useMutation({
    mutationFn: refundPayment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-payments'] }),
  });

  const handlePay = async () => {
    if (!pending) return;
    try {
      setPaying(true);
      setPayError('');
      await initiatePayment({ bookingId: pending.bookingId });
      setPayDone(true);
      refetch();
    } catch (e) {
      const msg = axios.isAxiosError(e)
        ? (e.response?.data?.message ?? 'Payment failed. Please try again.')
        : 'Payment failed. Please try again.';
      setPayError(msg);
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 sm:p-8 animate-fade-in">
      <PageHeader title="Payments" subtitle="Pay for bookings and view your transaction history" />

      {pending && !payDone && (
        <Card className="mb-6 p-6 bg-gradient-to-br from-amber-50 to-white dark:from-amber-500/10 dark:to-transparent border-l-4 border-amber-400">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Pending payment</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Booking #{pending.bookingId} · <span className="font-semibold">₹{pending.amount?.toFixed(2)}</span>
              </p>
              {payError && <p className="text-sm text-rose-600 dark:text-rose-400 mt-2">{payError}</p>}
            </div>
            <Button onClick={handlePay} disabled={paying} size="lg">
              {paying ? 'Processing...' : 'Pay now'}
            </Button>
          </div>
        </Card>
      )}

      {payDone && (
        <Card className="mb-6 p-4 border-l-4 border-emerald-500 bg-emerald-50/60 dark:bg-emerald-500/10">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
            <Icon.Check size={18} /> Payment successful
          </div>
        </Card>
      )}

      {isLoading && <PageLoader label="Loading payments..." />}
      {isError && (
        <EmptyState icon={<Icon.X size={28} />} title="Couldn't load payments" />
      )}
      {data && data.length === 0 && !isLoading && (
        <EmptyState
          icon={<Icon.Receipt size={28} />}
          title="No payments yet"
          message="Once you pay for a booking, it'll appear here."
        />
      )}

      {data && data.length > 0 && (
        <div className="grid gap-3">
          {data.map((p) => (
            <Card key={p.paymentId} className="p-5">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Payment #{p.paymentId}</span>
                    <Badge tone={paymentTone(p.status)}>{p.status}</Badge>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">Booking #{p.bookingId}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{new Date(p.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs uppercase font-semibold tracking-wide text-slate-400 dark:text-slate-500">Amount</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">₹{p.amount.toFixed(2)}</p>
                  </div>
                  {p.status === 'SUCCESS' && (
                    <button
                      onClick={() => {
                        if (confirm('Refund this payment?')) refund.mutate(p.paymentId);
                      }}
                      disabled={refund.isPending}
                      className="text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 px-3 py-1.5 rounded-lg disabled:opacity-50"
                    >
                      Refund
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
