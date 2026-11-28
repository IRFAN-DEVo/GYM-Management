import React, { useState, useMemo } from 'react';
import { useMemberStore } from '../store/memberStore';
import { useMembershipStore } from '../store/membershipStore';
import { MemberSearch } from '../components/members/MemberSearch';
import { MembersTable } from '../components/members/MembersTable';
import { AddMemberDialog } from '../components/members/AddMemberDialog';
import { Button } from '../components/ui/Button';
import { Plus } from 'lucide-react';

export const MembersPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const members = useMemberStore((state) => state.members);
  const getMemberCurrentRecord = useMembershipStore((state) => state.getMemberCurrentRecord);

  // Combine members with current record and filter by search term
  const filteredMembers = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    return members
      .map((member) => ({
        ...member,
        currentRecord: getMemberCurrentRecord(member.id),
      }))
      .filter((member) => {
        if (!query) return true;
        const matchesName = member.fullName.toLowerCase().includes(query);
        const matchesPhone = member.phoneNumber.includes(query);
        const matchesCode = member.memberCode.toLowerCase().includes(query);
        return matchesName || matchesPhone || matchesCode;
      });
  }, [members, searchTerm, getMemberCurrentRecord]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Members Directory
            </h1>
            <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-slate-100 text-slate-700">
              {filteredMembers.length} {filteredMembers.length === 1 ? 'member' : 'members'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage registrations, view member profiles, and check membership status.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsAddOpen(true)}
          className="gap-2 shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Member</span>
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <MemberSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Search by name, phone (e.g. 9820), or ID (e.g. IF-0101)..."
        />
      </div>

      {/* Members Table */}
      <MembersTable members={filteredMembers} />

      {/* Add Member Dialog */}
      {isAddOpen && (
        <AddMemberDialog
          isOpen={isAddOpen}
          onClose={() => setIsAddOpen(false)}
        />
      )}
    </div>
  );
};
