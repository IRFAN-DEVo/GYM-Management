import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { AttendanceRecord } from '../../types/attendance';
import { getMonthlyCheckInChartData } from '../../lib/dateUtils';
import { BarChart3 } from 'lucide-react';

interface MonthlyCheckinChartProps {
  attendanceRecords: AttendanceRecord[];
}

export const MonthlyCheckinChart: React.FC<MonthlyCheckinChartProps> = ({
  attendanceRecords,
}) => {
  const data = getMonthlyCheckInChartData(attendanceRecords, 6);

  return (
    <Card className="p-5">
      <CardHeader className="p-0 pb-4 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            <span>Monthly Check-in Comparison</span>
          </CardTitle>
          <p className="text-xs text-slate-500">
            Total check-in volume per month (counts all entries including multiple daily visits)
          </p>
        </div>
      </CardHeader>
      <CardContent className="p-0 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="monthName"
              tick={{ fontSize: 11, fill: '#64748b' }}
              axisLine={{ stroke: '#e2e8f0' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: '#64748b' }}
              axisLine={{ stroke: '#e2e8f0' }}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderRadius: '8px',
                border: 'none',
                color: '#fff',
                fontSize: '12px',
                padding: '8px 12px',
              }}
              formatter={(val: number) => [`${val} check-ins`, 'Total Visits']}
              labelStyle={{ color: '#94a3b8', marginBottom: '2px', fontWeight: 600 }}
              cursor={{ fill: '#f8fafc' }}
            />
            <Bar
              dataKey="checkIns"
              fill="#10b981"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
