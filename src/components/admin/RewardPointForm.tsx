'use client';

import { useEffect, useState } from 'react';
import {
  adminSetRewardPoints,
  adminAdjustRewardPoints,
  adminListUsers,
} from '../lib/giftBox';

interface UserOption {
  _id: string;
  fullName: string;
  phone: string;
  userId: string;
  rewardPoints?: number;
}

export default function RewardPointForm({
  onSuccess,
}: {
  onSuccess: () => void;
}) {
  const [users, setUsers] = useState<UserOption[]>([]);
  const [userId, setUserId] = useState('');
  const [points, setPoints] = useState(100);
  const [loading, setLoading] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  // ✅ Users list load
  useEffect(() => {
    const loadUsers = async () => {
      setLoadingUsers(true);
      setUsersError(null);

      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('Login করা নেই — আবার login করুন');

        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.actorType !== 'ADMIN') {
          throw new Error('Admin হিসেবে login করুন');
        }

        const data = await adminListUsers({ limit: 100 });
        const rows = data?.rows || data || [];

        if (!Array.isArray(rows) || rows.length === 0) {
          throw new Error('কোনো user নেই — প্রথমে user register করুন');
        }

        setUsers(rows);
        console.log('✅ Users loaded for reward:', rows.length);
      } catch (e: any) {
        console.error('❌ Load users error:', e.message);
        setUsersError(e.message);
        setUsers([]);
      } finally {
        setLoadingUsers(false);
      }
    };

    loadUsers();
  }, []);

  // ✅ Selected user এর current reward points
  const selectedUser = users.find((u) => u._id === userId);

  const run = async (mode: 'set' | 'adjust') => {
    setMsg(null);
    setLoading(true);
    try {
      const data =
        mode === 'set'
          ? await adminSetRewardPoints(userId, points)
          : await adminAdjustRewardPoints(userId, points);

      setMsg({
        type: 'ok',
        text: `✅ ${
          mode === 'set' ? 'Set' : 'Adjusted'
        } — এখন: ${data.rewardPoints}`,
      });

      // ✅ Local user list update (UI তে reflect)
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId
            ? { ...u, rewardPoints: data.rewardPoints }
            : u,
        ),
      );

      onSuccess();
    } catch (e: any) {
      setMsg({ type: 'err', text: `❌ ${e.message}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-gray-800">⭐ Reward Points</h2>

      {/* ✅ User dropdown */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700">
            User (select করুন)
          </label>
          {!loadingUsers && users.length > 0 && (
            <span className="text-xs text-gray-400">{users.length} users</span>
          )}
        </div>

        <select
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          disabled={loadingUsers || users.length === 0}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none disabled:bg-gray-100"
        >
          <option value="">
            {loadingUsers
              ? '⏳ Loading users...'
              : users.length === 0
              ? '❌ কোনো user পাওয়া যায়নি'
              : '-- User select করুন --'}
          </option>
          {users.map((u) => (
            <option key={u._id} value={u._id}>
              {u.fullName} — {u.phone} ({u.userId})
            </option>
          ))}
        </select>

        {/* Error */}
        {usersError && (
          <div className="mt-2 rounded-lg bg-red-50 p-2 text-xs text-red-600">
            ❌ {usersError}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="ml-2 rounded bg-gray-600 px-2 py-0.5 text-white"
            >
              Reload
            </button>
          </div>
        )}

        {/* Selected user info */}
        {selectedUser && (
          <div className="mt-2 rounded-lg bg-purple-50 p-2 text-xs">
            <p className="text-purple-700">
              <span className="font-semibold">{selectedUser.fullName}</span> —{' '}
              {selectedUser.phone}
            </p>
            <p className="mt-0.5 text-gray-600">
              বর্তমান Reward Points:{' '}
              <span className="font-bold text-pink-600">
                {selectedUser.rewardPoints ?? 0}
              </span>
            </p>
            <p className="mt-0.5 text-[10px] text-gray-400">
              MongoDB _id: {selectedUser._id}
            </p>
          </div>
        )}
      </div>

      {/* Points input */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Points (set = replace, adjust = + / -)
        </label>
        <input
          type="number"
          value={points}
          onChange={(e) => setPoints(Number(e.target.value))}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-200"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-2">
        <button
          disabled={loading || !userId}
          onClick={() => run('set')}
          className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? '...' : 'Set'}
        </button>
        <button
          disabled={loading || !userId}
          onClick={() => run('adjust')}
          className="flex-1 rounded-lg bg-green-600 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? '...' : 'Adjust'}
        </button>
      </div>

      {msg && (
        <p
          className={`rounded-lg p-2 text-sm ${
            msg.type === 'ok'
              ? 'bg-green-50 text-green-700'
              : 'bg-red-50 text-red-600'
          }`}
        >
          {msg.text}
        </p>
      )}
    </div>
  );
}