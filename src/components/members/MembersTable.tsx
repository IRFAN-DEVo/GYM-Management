import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Member } from '../../types/member';
import { MembershipRecord } from '../../types/membership';
import { MemberAvatar } from './MemberAvatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { formatDate } from '../../lib/dateUtils';
import { EditMemberDialog } from './EditMemberDialog';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';
import { useMemberStore } from '../../store/memberStore';
import { Eye, Edit2, Trash2, Phone, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface MembersTableProps {
  members: (Member & { currentRecord?: MembershipRecord })[];
}

export const MembersTable: React.FC<MembersTableProps> = ({ members }) => {
  const deleteMember = useMemberStore((state) => state.deleteMember);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [deletingMember, setDeletingMember] = useState<Member | null>(null);

  const handleDelete = () => {
    if (deletingMember) {
      deleteMember(deletingMember.id);
      toast.success(`Member ${deletingMember.fullName} removed.`);
      setDeletingMember(null);
    }
  };

  if (members.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200/80 p-12 text-center">
        <p className="text-sm font-semibold text-slate-700">No members found</p>
        <p className="text-xs text-slate-500 mt-1">
          Try adjusting your search criteria or register a new gym member.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Member ID</th>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Membership</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map((member) => {
                const rec = member.currentRecord;
                const isExpired = rec?.status === 'expired';

                return (
                  <tr
                    key={member.id}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    <td className="py-3 px-4 font-mono font-medium text-slate-600 whitespace-nowrap">
                      {member.memberCode}
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <MemberAvatar name={member.fullName} photo={member.photo} size="sm" />
                        <div>
                          <Link
                            to={`/members/${member.id}`}
                            className="font-bold text-slate-900 hover:text-emerald-600 transition-colors block text-sm"
                          >
                            {member.fullName}
                          </Link>
                          <span className="text-[11px] text-slate-500 flex items-center gap-1 sm:hidden">
                            {member.phoneNumber}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-slate-600 font-mono">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{member.phoneNumber}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {rec?.planName || 'No Plan'}
                    </td>

                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{rec ? formatDate(rec.expiryDate) : '—'}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <Badge variant={isExpired ? 'destructive' : 'success'}>
                        {isExpired ? 'Expired' : 'Active'}
                      </Badge>
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/members/${member.id}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2 text-slate-600 hover:text-emerald-600"
                            title="View Profile"
                          >
                            <Eye className="w-4 h-4" />
                            <span className="hidden md:inline">View</span>
                          </Button>
                        </Link>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingMember(member)}
                          className="h-8 px-2 text-slate-600 hover:text-slate-900"
                          title="Edit Member"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingMember(member)}
                          className="h-8 px-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete Member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editingMember && (
        <EditMemberDialog
          member={editingMember}
          isOpen={!!editingMember}
          onClose={() => setEditingMember(null)}
        />
      )}

      {deletingMember && (
        <DeleteConfirmDialog
          isOpen={!!deletingMember}
          onClose={() => setDeletingMember(null)}
          onConfirm={handleDelete}
          memberName={deletingMember.fullName}
          memberCode={deletingMember.memberCode}
        />
      )}
    </>
  );
};
