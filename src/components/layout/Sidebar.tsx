'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import PersonIcon from '@mui/icons-material/Person';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AssignmentIcon from '@mui/icons-material/Assignment';
import { useUserProfile } from '@/components/context/UserContext';

interface NavItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

// Main navigation items
const mainNavItems: NavItem[] = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    icon: <DashboardIcon />,
  },
  {
    name: 'Patient Management',
    path: '/patient-management',
    icon: <PersonIcon />,
    adminOnly: true,
  },
  {
    name: 'Assessments',
    path: '/assessments',
    icon: <AssignmentIcon />,
  },
  {
    name: 'Staff Management',
    path: '/staff-management',
    icon: <PeopleIcon />,
    adminOnly: true,
  }
];

export default function Sidebar() {
  const pathname = usePathname();
  const { userProfile } = useUserProfile();
  
  // Debug logging to understand user type
  console.log('Sidebar - userProfile:', userProfile);
  console.log('Sidebar - userProfile.type:', userProfile?.type);
  
  // Filter nav items based on user permissions
  const filteredNavItems = mainNavItems.filter(item => {
    if (item.adminOnly) {
      const isAdmin = userProfile?.type === 'admin';
      console.log(`Sidebar - ${item.name} adminOnly check:`, isAdmin);
      return isAdmin;
    }
    return true;
  });
  
  const renderNavItem = (item: NavItem) => {
    const isActive = pathname === item.path;
    
    return (
      <div key={item.path}>
        <ListItemButton
          component={Link}
          href={item.path}
          selected={isActive}
          sx={{ 
            pl: 2,
            color: isActive ? 'primary.main' : 'inherit',
            '&.Mui-selected': {
              backgroundColor: 'rgba(25, 118, 210, 0.08)',
              '&:hover': {
                backgroundColor: 'rgba(25, 118, 210, 0.12)',
              },
            },
          }}
        >
          <ListItemIcon sx={{ color: isActive ? 'primary.main' : 'inherit' }}>
            {item.icon}
          </ListItemIcon>
          <ListItemText primary={item.name} />
        </ListItemButton>
      </div>
    );
  };

  return (
    <>
      {filteredNavItems.map((item) => renderNavItem(item))}
    </>
  );
}
