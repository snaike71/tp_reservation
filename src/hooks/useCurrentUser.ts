import { useQuery } from '@tanstack/react-query';
import { useUser } from '@clerk/clerk-react';
import { getCurrentUser } from '../api';
import { User } from '../types/user';

export function useCurrentUser() {
  const { user: clerkUser } = useUser();
  
  return useQuery<User>({
    // Inclure l'ID Clerk dans la clé pour invalider le cache si l'utilisateur change
    queryKey: ['currentUser', clerkUser?.id],
    queryFn: getCurrentUser,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: false,
    // Ne pas exécuter si pas d'utilisateur Clerk
    enabled: !!clerkUser?.id,
  });
}

export function useIsAdmin() {
  const { data: user, isLoading, isError } = useCurrentUser();
  return {
    // isAdmin est false si loading, erreur, ou pas admin
    isAdmin: !isLoading && !isError && user?.role === 'admin',
    isLoading,
  };
}
