'use client';

import { useEffect, useState } from 'react';
import { adminCreateGiftBox, adminListUsers } from '../lib/giftBox';

interface UserOption {
  _id: string;
  fullName: string;
  phone: string;
  userId: string;
}

export default function GiftBoxForm({ onSuccess }: { onSuccess: () => void }) {
  // ✅ ডিফল্ট ভ্যালু খালি করে দেওয়া হয়েছে, যাতে এডমিন যেকোনো পরিমাণ টাকা টাইপ করতে পারে
  const [form, setForm] = useState({
    userId: '',
    rewardPointsUsed: 100,
    bonusAmount: '', 
    paymentAmount: '',
    title: 'Bonus Gift Box',
    description: '',
  });

  const [users, setUsers] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // ✅ Users load
  useEffect(() => {
    const loadUsers = async () => {
      setLoadingUsers(true);
      setUsersError(null);

      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('Login করা নেই — আবার login করুন');

        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp * 1000 < Date.now()) {
          throw new Error('Token expired — আবার login করুন');
        }
        if (payload.actorType !== 'ADMIN') {
          throw new Error('এই token admin এর নয় — Admin হিসেবে login করুন');
        }

        const data = await adminListUsers({ limit: 100 });
        const rows = data?.rows || data || [];

        if (!Array.isArray(rows) || rows.length === 0) {
          throw new Error('কোনো user নেই — প্রথমে user register করুন');
        }

        setUsers(rows);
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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!form.userId) {
      setMsg({ type: 'err', text: '❌ User select করুন' });
      return;
    }
    if (!form.paymentAmount || !form.bonusAmount) {
      setMsg({ type: 'err', text: '❌ Payment এবং Bonus Amount দিন' });
      return;
    }

    setLoading(true);
    try {
      const paymentNum = Number(form.paymentAmount);
      const bonusNum = Number(form.bonusAmount);

      // ✅ totalAmount বের করে পেলোডে পাঠানো হচ্ছে
      const payload = {
        ...form,
        paymentAmount: paymentNum,
        bonusAmount: bonusNum,
        totalAmount: paymentNum + bonusNum,
      };

      await adminCreateGiftBox(payload);
      setMsg({ type: 'ok', text: '✅ Gift box তৈরি হয়েছে!' });
      onSuccess();
      
      // ফর্ম রিসেট
      setForm({
        ...form,
        userId: '',
        title: 'Bonus Gift Box',
        description: '',
        paymentAmount: '',
        bonusAmount: '',
      });
    } catch (err: any) {
      setMsg({ type: 'err', text: `❌ ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  const payment = Number(form.paymentAmount) || 0;
  const bonus = Number(form.bonusAmount) || 0;
  const total = payment + bonus;

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-gray-800">🎁 নতুন Gift Box তৈরি করুন</h2>

      {/* ───────── User Select ───────── */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700">
            User <span className="text-red-500">*</span>
          </label>
          {!loadingUsers && users.length > 0 && (
            <span className="text-xs text-gray-400">{users.length} users</span>
          )}
        </div>
        <select
          value={form.userId}
          onChange={(e) => setForm({ ...form, userId: e.target.value })}
          disabled={loadingUsers || users.length === 0}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-200 disabled:bg-gray-100"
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

        {usersError && (
          <div className="mt-2 rounded-lg bg-red-50 p-3 text-xs">
            <p className="mb-2 font-medium text-red-700">❌ {usersError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded bg-gray-600 px-2 py-1 text-white"
            >
              Reload
            </button>
          </div>
        )}
      </div>

      {/* ───────── Title & Description ───────── */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Title
        </label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="যেমন: Special Bonus Box"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-200"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Description (ঐচ্ছিক)
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="যেমন: এই বক্সে আপনি পাচ্ছেন বিশেষ ছাড়"
          rows={2}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-200"
        />
      </div>

      {/* ───────── Reward Points ───────── */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Reward Points Required
        </label>
        <input
          type="number"
          value={form.rewardPointsUsed}
          onChange={(e) =>
            setForm({ ...form, rewardPointsUsed: Number(e.target.value) })
          }
          placeholder="100"
          min={0}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-200"
        />
        <p className="mt-1 text-[10px] text-gray-400">
          User claim করতে এই পরিমাণ reward point লাগবে
        </p>
      </div>

      {/* ───────── Bonus Amount ───────── */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Bonus Amount (৳) <span className="text-red-500">*</span>
        </label>
        <input
          type="number"
          value={form.bonusAmount}
          onChange={(e) =>
            setForm({ ...form, bonusAmount: e.target.value })
          }
          placeholder="যেকোনো পরিমাণ (যেমন: 5000)"
          min={0}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-200"
        />
        <p className="mt-1 text-[10px] text-gray-400">
          Claim approve হলে user এই পরিমাণ টাকা পাবে
        </p>
      </div>

      {/* ───────── Payment Amount ───────── */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Payment Amount (৳) <span className="text-red-500">*</span>
        </label>
        <input
          type="number"
          value={form.paymentAmount}
          onChange={(e) =>
            setForm({ ...form, paymentAmount: e.target.value })
          }
          placeholder="যেকোনো পরিমাণ (যেমন: 1000)"
          min={0}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-200"
        />
        <p className="mt-1 text-[10px] text-gray-400">
          User যত টাকা payment করতে হবে
        </p>
      </div>

      {/* ───────── Total Preview ───────── */}
      <div className="rounded-lg bg-purple-50 p-4 text-sm border border-purple-100">
        <div className="flex justify-between text-gray-600 mb-1">
          <span>Payment:</span>
          <span className="font-semibold">৳{payment.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-gray-600 mb-2">
          <span>Bonus:</span>
          <span className="text-green-600 font-semibold">
            ৳{bonus.toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between border-t border-purple-200 pt-2 font-bold text-purple-700 text-base">
          <span>Total Offer:</span>
          <span>৳{total.toLocaleString()}</span>
        </div>
      </div>

      {/* ───────── Submit ───────── */}
      <button
        type="submit"
        disabled={loading || !form.userId}
        className="w-full rounded-lg bg-purple-600 py-3 font-bold text-white transition hover:bg-purple-700 disabled:opacity-50"
      >
        {loading ? 'Creating...' : 'Create Gift Box'}
      </button>

      {msg && (
        <p
          className={`rounded-lg p-3 text-sm font-semibold ${
            msg.type === 'ok'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-600 border border-red-200'
          }`}
        >
          {msg.text}
        </p>
      )}
    </form>
  );
}