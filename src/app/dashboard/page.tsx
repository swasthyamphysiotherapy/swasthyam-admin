'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Box, 
  Paper, 
  Typography,
  Container,
  Stack
} from '@mui/material';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { withAuth } from '@/components/auth/withAuth';

// StatCard Component (included directly to avoid type errors)
const StatCard = ({ 
  title, 
  value, 
  change, 
  icon, 
  color, 
  description 
}: { 
  title: string;
  value: string;
  change: string;
  icon: string;
  color: string;
  description: string;
}) => (
  <Paper 
    elevation={0}
    sx={{
      p: 3,
      height: '100%',
      borderRadius: 4,
      background: color,
      color: 'white',
      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
      '&:hover': {
        transform: 'translateY(-5px)',
        boxShadow: '0 12px 20px rgba(0, 0, 0, 0.2)'
      }
    }}
  >
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
      <Typography variant="h6" fontWeight="medium" sx={{ opacity: 0.9 }}>
        {title}
      </Typography>
      <Box 
        sx={{ 
          backgroundColor: 'rgba(255,255,255,0.2)', 
          borderRadius: '50%', 
          width: 48, 
          height: 48, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center' 
        }}
      >
        <Box component="span" sx={{ fontSize: '1.8rem' }}>{icon}</Box>
      </Box>
    </Box>
    <Typography variant="h3" fontWeight="bold" sx={{ mb: 1 }}>
      {value}
    </Typography>
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Box 
        component="span" 
        sx={{ 
          bgcolor: 'rgba(255,255,255,0.2)', 
          px: 1, 
          py: 0.5, 
          borderRadius: 1, 
          fontSize: '0.85rem', 
          fontWeight: 'medium', 
          mr: 1 
        }}
      >
        {change}
      </Box>
      <Typography variant="body2" sx={{ opacity: 0.8 }}>
        {description}
      </Typography>
    </Box>
  </Paper>
);

function DashboardPage() {
  const router = useRouter();
  
  // Redirect from / to /dashboard for better URL structure
  useEffect(() => {
    if (window.location.pathname === '/') {
      router.push('/dashboard');
    }
  }, [router]);
  
  return (
    <DashboardLayout title="Dashboard">
      <Container maxWidth="xl" sx={{ py: 2 }}>
        {/* Dashboard Title */}
        <Box sx={{ mb: 4, mt: 1 }}>
          <Typography variant="h4" fontWeight="medium" sx={{ mb: 1 }}>
            Swasthyam Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Overview of the physiotherapy center
          </Typography>
        </Box>
        
        {/* Patient Statistics Cards */}
        <Stack 
          direction={{ xs: 'column', md: 'row' }} 
          spacing={3} 
          sx={{ mb: 4 }}
        >
          <Box flex={1}>
            <StatCard
              title="Total Patients"
              value="245"
              change="+12%"
              icon="👥"
              color="linear-gradient(135deg, #125d60 0%, #1a7c80 100%)"
              description="since last month"
            />
          </Box>
          
          <Box flex={1}>
            <StatCard
              title="Active Patients"
              value="187"
              change="+5%"
              icon="🏃"
              color="linear-gradient(135deg, #76d2e3 0%, #4db9ce 100%)"
              description="currently under treatment"
            />
          </Box>
          
          <Box flex={1}>
            <StatCard
              title="New Patients"
              value="18"
              change="+3"
              icon="✨"
              color="linear-gradient(135deg, #19793a 0%, #25a04e 100%)"
              description="this week"
            />
          </Box>
        </Stack>
        
        {/* Patient Registration Graph */}
        <Paper 
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 4,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
            transition: 'box-shadow 0.3s ease',
            '&:hover': {
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.1)'
            }
          }}
        >
          <Typography variant="h6" fontWeight="medium" sx={{ mb: 3 }}>
            Patient Registrations
          </Typography>
          <Box 
            sx={{ 
              height: 350, 
              width: '100%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}
          >
            <Typography color="text.secondary">
              Patient registration graph will be implemented soon
            </Typography>
          </Box>        </Paper>
      </Container>
    </DashboardLayout>
  );
}

export default withAuth(DashboardPage);
