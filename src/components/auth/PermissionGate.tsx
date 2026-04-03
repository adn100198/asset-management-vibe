import React from 'react';
import { usePermissionStore, PVIRole } from '@/store/permission.store';

interface PermissionGateProps {
  action?: string;
  roles?: PVIRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const PermissionGate: React.FC<PermissionGateProps> = ({
  action,
  roles,
  children,
  fallback = null,
}) => {
  const { can, currentRole } = usePermissionStore();
  if (action && !can(action)) return <>{fallback}</>;
  if (roles && !roles.includes(currentRole)) return <>{fallback}</>;
  return <>{children}</>;
};

export default PermissionGate;
