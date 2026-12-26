import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { LucideIcon } from 'lucide-react';

export interface AdminStatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  color?: 'red' | 'blue' | 'emerald' | 'amber';
}

export const AdminStatCard: React.FC<AdminStatCardProps> = ({
  label,
  value,
  icon: Icon,
  change,
  color = 'red',
}) => {
  const colorMap = {
    red: 'bg-red-50 text-[#B22222]',
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
  };

  return (
    <Card className="bg-white rounded-2xl border border-slate-200 shadow-xs">
      <CardContent className="p-5 flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-xs font-medium text-slate-500">{label}</span>
          <div className="text-2xl font-black text-slate-900">{value}</div>
          {change && (
            <Badge variant="secondary" className="text-[10px] text-emerald-700 bg-emerald-50 border-emerald-200">
              {change}
            </Badge>
          )}
        </div>
        <div className={`p-3 rounded-2xl ${colorMap[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminStatCard;
