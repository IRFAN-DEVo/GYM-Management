import React from 'react';
import { Badge } from '../ui/Badge';

interface MembershipBadgeProps {
  status: 'active' | 'expired';
}

export const MembershipBadge: React.FC<MembershipBadgeProps> = ({ status }) => {
  return (
    <Badge variant={status === 'active' ? 'success' : 'destructive'}>
      {status === 'active' ? 'Active Membership' : 'Expired Membership'}
    </Badge>
  );
};
