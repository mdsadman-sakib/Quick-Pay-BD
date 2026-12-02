'use client';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShieldAlert, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminsPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Admin Management</h2>
          <p className="text-sm text-muted-foreground">Manage Super Admins, Managers, and Support Staff.</p>
        </div>
        <Button disabled><UserPlus className="w-4 h-4 mr-2" /> Add Admin</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y border-b">
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="font-bold">Super Admin</p>
                <p className="text-sm text-muted-foreground">01700000000</p>
              </div>
              <Badge color="green">SUPER_ADMIN</Badge>
            </div>
            
            <div className="p-4 flex items-center justify-center py-12 bg-slate-50">
              <div className="text-center">
                <ShieldAlert className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">Only Super Admin can add new admins.</p>
                <p className="text-xs text-slate-400 mt-1">Role based access control is active.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}