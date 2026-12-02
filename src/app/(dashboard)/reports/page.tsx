'use client';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, DollarSign, Users } from 'lucide-react';

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">System Reports</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600"><DollarSign /></div>
            <div>
              <p className="text-sm text-muted-foreground">Total Volume (Est)</p>
              <p className="text-2xl font-bold">৳ 1,50,000</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600"><TrendingUp /></div>
            <div>
              <p className="text-sm text-muted-foreground">Today's Profit</p>
              <p className="text-2xl font-bold">৳ 2,400</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-600"><Users /></div>
            <div>
              <p className="text-sm text-muted-foreground">New Users (This Week)</p>
              <p className="text-2xl font-bold">45</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6 text-center py-20">
          <BarChart3 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <CardTitle className="mb-2">Detailed Reports Coming Soon</CardTitle>
          <p className="text-muted-foreground text-sm">Advanced analytics and downloadable CSV reports will be available here.</p>
        </CardContent>
      </Card>
    </div>
  );
}