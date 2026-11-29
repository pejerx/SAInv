import { useContext } from 'react';
import { InvitationContext } from '../context/invitationContextDefinition.js';
export const useInvitation = () => {
  const value = useContext(InvitationContext);
  if (!value) throw new Error('useInvitation must be used inside InvitationProvider');
  return value;
};
