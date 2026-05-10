import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { useState } from 'react';
import { getMyPayments, initiatePayment } from '../../api/payment.api';

export default function MyPayments() {
  const location = useLocation();
  const pending = location.state as { bookingId: number; amount: number } | null;
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const [payDone, setPayDone] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['my-payments'],
    queryFn: getMyPayments,
  });

  const handlePay = async () => {
    if (!pending) return;
    try {
      setPaying(true);
      setPayError('');
      await initiatePayment({ bookingId: pending.bookingId });
      setPayDone(true);
      refetch();
    } catch {
      setPayError('Payment failed. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Payments</h1>

      {pending && !payDone && (
        <div className="bg-yellow-50 border border-yellow-300 rounded p-4 mb-6">
          <p className="font-semibold mb-1">Pending Payment</p>
          <p className="text-sm mb-3">Booking #{pending.bookingId} · ₹{pending.amount?.toFixed(2)}</p>
          {payError && <p className="text-red-500 text-sm mb-2">{payError}</p>}
          <button
            onClick={handlePay}
            disabled={paying}
            className="bg-green-700 text-white px-5 py-2 rounded font-semibold hover:bg-green-800 disabled:opacity-60"
          >
            {paying ? 'Processing...' : 'Pay Now'}
          </button>
        </div>
      )}
      {payDone && <div className="bg-green-50 border border-green-300 rounded p-3 mb-6 text-green-700 font-medium">Payment successful!</div>}

      {isLoading && <p>Loading...</p>}
      {isError && <p className="text-red-500">Failed to load payments.</p>}
      {data && (
        data.length === 0 ? <p className="text-gray-500">No payments yet.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-green-700 text-white">
                  {['Payment ID', 'Booking ID', 'Amount', 'Status', 'Date'].map((h) => (
                    <th key={h} className="px-4 py-2 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((p) => (
                  <tr key={p.paymentId} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-2">{p.paymentId}</td>
                    <td className="px-4 py-2">{p.bookingId}</td>
                    <td className="px-4 py-2">₹{p.amount.toFixed(2)}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${p.status === 'SUCCESS' ? 'bg-green-100 text-green-700' : p.status === 'FAILED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-2">{new Date(p.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
}
