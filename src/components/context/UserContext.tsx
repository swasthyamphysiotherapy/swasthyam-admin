'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/firebase/auth';
import { getUserProfile, UserRole, UserType } from '@/firebase/firestore';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  address: string;
  photoURL: string;
  type: UserType;
  role: UserRole;
  firstName: string;
  lastName: string;
  gender: string;
  birthDate: string;
}

interface UserContextType {
  userProfile: UserProfile | null;
  loading: boolean;
  refreshUserProfile: () => Promise<void>;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true); // Start with loading true for initial load
  const { user } = useAuth();

  const fetchUserProfile = async () => {
    if (!user) {
      setUserProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        const nameParts = (profile.displayName || '').split(' ');
          setUserProfile({
          uid: user.uid,
          displayName: profile.displayName || '',
          email: profile.email || user.email || '',
          phone: profile.phone || '',
          address: profile.address || '',
          photoURL: profile.photoURL || user.photoURL || '',
          type: profile.type || 'staff', // Use the actual type from Firestore
          role: profile.role || 'Physiotherapist', // Use the actual role from Firestore
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          gender: profile.gender || 'Male',
          birthDate: profile.birthDate || ''
        });
      } else {        // Create a basic profile from Firebase Auth data if no Firestore profile exists
        setUserProfile({
          uid: user.uid,
          displayName: user.displayName || '',
          email: user.email || '',
          phone: '',
          address: '',
          photoURL: user.photoURL || '',
          type: 'staff' as UserType, // Default to staff if no profile exists
          role: 'Physiotherapist' as UserRole, // Default role
          firstName: user.displayName?.split(' ')[0] || '',
          lastName: user.displayName?.split(' ').slice(1).join(' ') || '',
          gender: 'Male',
          birthDate: ''
        });
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);      // Create a basic profile from Firebase Auth data on error
      if (user) {
        setUserProfile({
          uid: user.uid,
          displayName: user.displayName || '',
          email: user.email || '',
          phone: '',
          address: '',
          photoURL: user.photoURL || '',
          type: 'staff' as UserType, // Default to staff on error
          role: 'Physiotherapist' as UserRole, // Default role
          firstName: user.displayName?.split(' ')[0] || '',
          lastName: user.displayName?.split(' ').slice(1).join(' ') || '',
          gender: 'Male',
          birthDate: ''
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshUserProfile = async () => {
    await fetchUserProfile();
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    if (userProfile) {
      setUserProfile({ ...userProfile, ...updates });
    }
  };

  // Fetch user profile when user changes
  useEffect(() => {
    fetchUserProfile();
  }, [user]);

  const value = {
    userProfile,
    loading,
    refreshUserProfile,
    updateUserProfile
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

export const useUserProfile = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUserProfile must be used within a UserProvider');
  }
  return context;
};
