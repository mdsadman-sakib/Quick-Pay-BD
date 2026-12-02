'use client';

import { useEffect, useState } from 'react';
import GiftBoxForm from '@/components/admin/GiftBoxForm';
import RewardPointForm from '@/components/admin/RewardPointForm';
import GiftBoxTable from '@/components/admin/GiftBoxTable';
import { GiftBox } from '@/types/giftBox';
import {
  adminListGiftBoxes,
  adminListUsers,
  adminApproveGiftBox,
  adminRejectGiftBox,
  adminDeleteGiftBox,
  adminDeleteGiftBoxHistory,
} from '@/components/lib/giftBox';

interface UserOption {
  _id: string;
  fullName: string;
  phone: string;
  userId: string;
}

export default function AdminGiftBoxPage() {
  const [boxes, setBoxes] = useState<GiftBox[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [status, setStatus] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Users load
  useEffect(() => {
    adminListUsers({ limit: 100 })
      .then((data) => {
        const rows = data?.rows || data || [];
        setUsers(rows);
      })
      .catch((e) => console.error('Users load error:', e));
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminListGiftBoxes({
        userId: userId || undefined,
        status: status || undefined,
      });
      setBoxes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, userId]);

  // ✅ Approve handler
  const handleApprove = async (id: string) => {
    if (!confirm('Approve এই claim? টাকা user এর wallet এ যাবে।')) return;
    setActionLoading(true);
    try {
      await adminApproveGiftBox(id);
      alert('✅ Approved — টাকা user এর wallet এ credit হয়েছে');
      load();
    } catch (e: any) {
      alert(`❌ ${e.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // ✅ Reject handler
  const handleReject = async (id: string) => {
    const reason = prompt('Reject এর কারণ:');
    if (reason === null) return;
    setActionLoading(true);
    try {
      const result = await adminRejectGiftBox(id, reason || 'Rejected');
      alert(
        `✅ Rejected — ${result.rewardPointsRefunded || 0} reward points ফেরত দেওয়া হয়েছে`,
      );
      load();
    } catch (e: any) {
      alert(`❌ ${e.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // ✅ Delete single
  const handleDelete = async (id: string) => {
    if (!confirm('এই gift box history delete করবেন?')) return;
    setActionLoading(true);
    try {
      await adminDeleteGiftBox(id);
      alert('✅ Deleted');
      load();
    } catch (e: any) {
      alert(`❌ ${e.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // ✅ Bulk delete history
  const handleDeleteHistory = async () => {
    const msg = userId
      ? 'এই user এর সব claimed/rejected/expired history delete করবেন?'
      : 'সব user এর claimed/rejected/expired history delete করবেন?';
    if (!confirm(msg)) return;
    setActionLoading(true);
    try {
      const result = await adminDeleteGiftBoxHistory(userId || undefined);
      alert(`✅ ${result.deletedCount} gift box(es) deleted`);
      load();
    } catch (e: any) {
      alert(`❌ ${e.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-6xl px-4">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              🎁 Gift Box Dashboard
            </h1>
            <p className="text-sm text-gray-500">
              Reward point ও gift box manage করুন
            </p>
          </div>

          {/* ✅ Bulk delete history button */}
          <button
            onClick={handleDeleteHistory}
            disabled={actionLoading}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            🗑️ Delete All History
          </button>
        </div>

        {/* Forms */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <GiftBoxForm onSuccess={load} />
          <RewardPointForm onSuccess={load} />
        </div>

        {/* Filters */}
        <div className="mt-8 mb-4 flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Filter by Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none"
            >
              <option value="">All</option>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="PENDING_APPROVAL">PENDING APPROVAL</option>
              <option value="CLAIMED">CLAIMED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="EXPIRED">EXPIRED</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Filter by User
            </label>
            <select
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="min-w-[220px] rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none"
            >
              <option value="">All Users</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.fullName} — {u.phone}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={load}
            disabled={loading}
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700 disabled:opacity-50"
          >
            🔄 Refresh
          </button>

          {(status || userId) && (
            <button
              onClick={() => {
                setStatus('');
                setUserId('');
              }}
              className="rounded-lg bg-gray-500 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-600"
            >
              ✕ Clear Filters
            </button>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-600 border-t-transparent" />
          </div>
        ) : (
          <GiftBoxTable
            boxes={boxes}
            onApprove={handleApprove}
            onReject={handleReject}
            onDelete={handleDelete}
            loading={actionLoading}
          />
        )}
      </div>
    </div>
  );
}