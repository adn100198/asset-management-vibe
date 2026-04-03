import { usePermissionStore, PVIRole } from '@/store/permission.store';

export const usePermission = () => {
  const { currentRole, can } = usePermissionStore();
  return {
    currentRole,
    can,
    hasRole: (role: PVIRole) => currentRole === role,
    hasAnyRole: (roles: PVIRole[]) => roles.includes(currentRole),
  };
};

export default usePermission;
