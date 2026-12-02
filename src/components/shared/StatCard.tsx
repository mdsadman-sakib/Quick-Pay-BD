import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '../lib/utils';


export function StatCard({ label, value, icon: Icon, accent = 'bg-primary/10 text-primary' }: { label: string; value: string | number; icon: LucideIcon; accent?: string }) {
  return (
    <Card>
      <CardContent className="p-6 flex items-center gap-4">
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shrink-0', accent)}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground truncate">{label}</p>
          <p className="text-2xl font-bold truncate">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}