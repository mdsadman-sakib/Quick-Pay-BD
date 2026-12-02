'use client';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-xl font-bold">App Settings</h2>

      <Card>
        <CardContent className="p-6 space-y-6">
          <CardTitle>General Settings</CardTitle>
          
          <div className="space-y-4">
            <div>
              <Label>App Name</Label>
              <Input defaultValue="QuickPayBD" />
            </div>
            <div>
              <Label>Support Phone</Label>
              <Input defaultValue="01700000000" />
            </div>
            <div>
              <Label>Support Email</Label>
              <Input defaultValue="support@quickpaybd.com" />
            </div>
          </div>

          <hr />

          <CardTitle>Registration Settings</CardTitle>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Public Registration</p>
              <p className="text-xs text-muted-foreground">Allow new users to register via the app.</p>
            </div>
            <Switch defaultChecked />
          </div>

          <Button className="w-full mt-4">Save Settings</Button>
        </CardContent>
      </Card>
    </div>
  );
}