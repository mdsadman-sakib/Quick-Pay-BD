'use client';

import { GiftBox } from '@/types/giftBox';

const statusColor: Record<string, string> = {
  AVAILABLE: 'bg-green-100 text-green-700',
  PENDING_APPROVAL: 'bg-yellow-100 text-yellow-700',
  CLAIMED: 'bg-blue-100 text-blue-700',
  LOCKED: 'bg-gray-100 text-gray-600',
  EXPIRED: 'bg-red-100 text-red-600',
  REJECTED: 'bg-red-100 text-red-700',
};

interface Props {
  boxes: GiftBox[];
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onDelete?: (id: string) => void;
  loading?: boolean;
}

export default function GiftBoxTable({
  boxes,
  onApprove,
  onReject,
  onDelete,
  loading,
}: Props) {
  if (boxes.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
        এখনো কোনো gift box তৈরি হয়নি
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Points</th>
              <th className="px-4 py-3">Bonus</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {boxes.map((b) => {
              const user =
                typeof b.userId === 'object' && b.userId !== null
                  ? b.userId
                  : null;
              const userLabel = user
                ? `${user.fullName || 'User'} (${user.phone || user.userId || ''})`
                : String(b.userId || '—');

              const isPending = b.status === 'PENDING_APPROVAL';
              const canDelete = b.status !== 'PENDING_APPROVAL';

              return (
                <tr key={b._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {b.title}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {userLabel}
                  </td>
                  <td className="px-4 py-3 font-semibold text-pink-600">
                    {b.rewardPointsUsed}
                  </td>
                  <td className="px-4 py-3 font-semibold text-green-600">
                    ৳{b.bonusAmount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    ৳{b.paymentAmount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        statusColor[b.status] || 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {b.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {isPending && (
                        <>
                          <button
                            onClick={() => onApprove?.(b._id)}
                            disabled={loading}
                            className="rounded bg-green-600 px-2 py-1 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            ✅ Approve
                          </button>
                          <button
                            onClick={() => onReject?.(b._id)}
                            disabled={loading}
                            className="rounded bg-orange-600 px-2 py-1 text-xs font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
                          >
                            ❌ Reject
                          </button>
                        </>
                      )}

                      {canDelete && (
                        <button
                          onClick={() => onDelete?.(b._id)}
                          disabled={loading}
                          className="rounded bg-red-600 px-2 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          🗑️ Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}