import { useQuery } from '@tanstack/react-query';
import { getAllPayments } from '../../api/payment.api';

export default function AllPayments() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['all-payments'], queryFn: getAllPayments });

  if (isLoading) return <div className="p-8 text-center">Loading...</div>;
  if (isError) return <div className="p-8 text-center text-red-500">Failed to load payments.</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">All Payments</h1>
      {!data?.length ? <p className="text-gray-500">No payments.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-green-700 text-white">
                {['Payment ID', 'Booking ID', 'User ID', 'Amount', 'Status', 'Date'].map((h) => (
                  <th key={h} className="px-4 py-2 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.paymentId} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2">{p.paymentId}</td>
                  <td className="px-4 py-2">{p.bookingId}</td>
                  <td className="px-4 py-2">{p.payerUserId}</td>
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
      )}
    </div>
  );
}
