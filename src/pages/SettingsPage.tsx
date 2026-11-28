import React, { useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import { useMembershipStore } from '../store/membershipStore';
import { useMemberStore } from '../store/memberStore';
import { useAttendanceStore } from '../store/attendanceStore';
import { usePaymentStore } from '../store/paymentStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Dialog } from '../components/ui/Dialog';
import { formatCurrency } from '../lib/utils';
import { toast } from 'sonner';
import {
  Building2,
  CalendarCheck,
  ShieldCheck,
  Plus,
  Edit2,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import { MembershipPlan } from '../types/membership';

export const SettingsPage: React.FC = () => {
  const settings = useSettingsStore((state) => state.settings);
  const updateSettings = useSettingsStore((state) => state.updateSettings);
  const toggleHoliday = useSettingsStore((state) => state.toggleHoliday);

  const plans = useMembershipStore((state) => state.plans);
  const addPlan = useMembershipStore((state) => state.addPlan);
  const updatePlan = useMembershipStore((state) => state.updatePlan);
  const togglePlanStatus = useMembershipStore((state) => state.togglePlanStatus);

  // Reset stores for demo
  const resetMembers = useMemberStore((state) => state.resetToDemo);
  const resetAttendance = useAttendanceStore((state) => state.resetToDemo);
  const resetMemberships = useMembershipStore((state) => state.resetToDemo);
  const resetPayments = usePaymentStore((state) => state.resetToDemo);
  const resetSettings = useSettingsStore((state) => state.resetToDemo);

  // Gym Info Form
  const [gymName, setGymName] = useState(settings.gymName);
  const [phoneNumber, setPhoneNumber] = useState(settings.phoneNumber);
  const [address, setAddress] = useState(settings.address);

  // Plan Dialog
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [planName, setPlanName] = useState('');
  const [planDuration, setPlanDuration] = useState(1);
  const [planPrice, setPlanPrice] = useState(1500);

  // Reset Demo Modal
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSaveGymInfo = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ gymName, phoneNumber, address });
    toast.success('Gym details updated successfully');
  };

  const handleOpenAddPlan = () => {
    setEditingPlan(null);
    setPlanName('');
    setPlanDuration(1);
    setPlanPrice(1500);
    setPlanModalOpen(true);
  };

  const handleOpenEditPlan = (plan: MembershipPlan) => {
    setEditingPlan(plan);
    setPlanName(plan.name);
    setPlanDuration(plan.durationMonths);
    setPlanPrice(plan.price);
    setPlanModalOpen(true);
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName.trim()) {
      toast.error('Plan name is required');
      return;
    }
    if (editingPlan) {
      updatePlan(editingPlan.id, {
        name: planName.trim(),
        durationMonths: Number(planDuration),
        price: Number(planPrice),
      });
      toast.success('Plan updated');
    } else {
      addPlan({
        name: planName.trim(),
        durationMonths: Number(planDuration),
        price: Number(planPrice),
        isActive: true,
      });
      toast.success('New plan added');
    }
    setPlanModalOpen(false);
  };

  const handleResetAllToDemo = () => {
    resetMembers();
    resetAttendance();
    resetMemberships();
    resetPayments();
    resetSettings();
    toast.success('Application restored to fresh demo state!');
    setConfirmResetOpen(false);
  };

  const daysOfWeek = [
    { day: 0, label: 'Sunday' },
    { day: 1, label: 'Monday' },
    { day: 2, label: 'Tuesday' },
    { day: 3, label: 'Wednesday' },
    { day: 4, label: 'Thursday' },
    { day: 5, label: 'Friday' },
    { day: 6, label: 'Saturday' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Gym Settings & Configuration
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure gym information, membership packages, and weekly working days.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setConfirmResetOpen(true)}
          className="gap-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Data</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gym Information */}
        <Card className="border-slate-200/80">
          <CardHeader className="flex flex-row items-center gap-2 pb-4">
            <Building2 className="w-4 h-4 text-emerald-600" />
            <CardTitle>Gym Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveGymInfo} className="space-y-4">
              <Input
                label="Gym Name *"
                value={gymName}
                onChange={(e) => setGymName(e.target.value)}
                required
              />

              <Input
                label="Contact Phone Number *"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
              />

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Gym Address *</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="sm">
                  Save Gym Information
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Working Days & Weekly Holidays */}
        <Card className="border-slate-200/80">
          <CardHeader className="flex flex-row items-center gap-2 pb-4">
            <CalendarCheck className="w-4 h-4 text-emerald-600" />
            <CardTitle>Weekly Working Days & Holidays</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-slate-500">
              Select which weekdays the gym is open. Days marked as "Holiday" (Sunday by default) appear in red on attendance calendars and are excluded from attendance rate and streak penalties.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {daysOfWeek.map(({ day, label }) => {
                const isHoliday = (settings.weeklyHolidays || [0]).includes(day);
                return (
                  <div
                    key={day}
                    onClick={() => toggleHoliday(day)}
                    className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer select-none ${
                      isHoliday
                        ? 'bg-rose-50 border-rose-200 text-rose-900'
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span className="text-xs font-bold">{label}</span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        isHoliday
                          ? 'bg-rose-200/60 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isHoliday ? 'Holiday (Closed)' : 'Working Day'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="p-3 bg-slate-50 rounded-lg text-[11px] text-slate-500 border border-slate-200/60">
              <strong>Tip:</strong> Sunday is red by default. Any day toggled here instantly updates the GitHub contribution-style attendance calculations across all member profiles.
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Membership Plans Management */}
      <Card className="border-slate-200/80">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <CardTitle>Membership Plans</CardTitle>
          </div>
          <Button variant="primary" size="sm" onClick={handleOpenAddPlan} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>Add Plan</span>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-y border-slate-200 bg-slate-50 text-slate-600 font-semibold uppercase text-[10px]">
                  <th className="py-2.5 px-4">Plan Name</th>
                  <th className="py-2.5 px-4">Duration</th>
                  <th className="py-2.5 px-4">Price</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {plans.map((plan) => (
                  <tr key={plan.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-bold text-slate-900">{plan.name}</td>
                    <td className="py-3 px-4 text-slate-600 font-medium">
                      {plan.durationMonths} {plan.durationMonths === 1 ? 'Month' : 'Months'}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">
                      {formatCurrency(plan.price)}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => togglePlanStatus(plan.id)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                          plan.isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {plan.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenEditPlan(plan)}
                        className="h-7 px-2 text-slate-600 hover:text-slate-900"
                      >
                        <Edit2 className="w-3.5 h-3.5 mr-1" />
                        <span>Edit</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Plan Add/Edit Modal */}
      {planModalOpen && (
        <Dialog
          isOpen={planModalOpen}
          onClose={() => setPlanModalOpen(false)}
          title={editingPlan ? 'Edit Membership Plan' : 'Add Membership Plan'}
          maxWidth="sm"
        >
          <form onSubmit={handleSavePlan} className="space-y-4">
            <Input
              label="Plan Name *"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder="e.g. Quarterly Pro"
              required
            />

            <Input
              type="number"
              label="Duration (Months) *"
              value={planDuration}
              onChange={(e) => setPlanDuration(Number(e.target.value))}
              min={1}
              required
            />

            <Input
              type="number"
              label="Price (₹) *"
              value={planPrice}
              onChange={(e) => setPlanPrice(Number(e.target.value))}
              min={0}
              required
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setPlanModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save Plan
              </Button>
            </div>
          </form>
        </Dialog>
      )}

      {/* Confirm Reset Demo Modal */}
      {confirmResetOpen && (
        <Dialog
          isOpen={confirmResetOpen}
          onClose={() => setConfirmResetOpen(false)}
          title="Reset to Demo Data"
          maxWidth="sm"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-rose-50 rounded-lg text-rose-800 border border-rose-100 text-xs">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>
                This will reset all members, attendance, plans, and payments to the realistic demo set (15 Indian demo members with rich attendance).
              </span>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setConfirmResetOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" size="sm" onClick={handleResetAllToDemo}>
                Yes, Reset All
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
};
