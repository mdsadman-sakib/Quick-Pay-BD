'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { api } from '@/components/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await api.post('/admin/auth/forgot-password', { email }).catch(() => null);
    setSent(true);
    setLoading(false);
  };

  return (
    <Card className="shadow-2xl border-0">
      <CardContent className="p-8">
        <Link href="/login" className="inline-flex items-center text-xs text-muted-foreground hover:text-primary mb-4">
          <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to sign in
        </Link>
        <h1 className="text-2xl font-bold mb-1">Reset your password</h1>
        <p className="text-sm text-muted-foreground mb-6">Enter your admin email.</p>
        {sent ? (
          <div className="text-center py-4">
            <Mail className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
            <p className="text-sm">If that email is registered, a reset link has been sent.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Sending…' : 'Send Reset Link'}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}