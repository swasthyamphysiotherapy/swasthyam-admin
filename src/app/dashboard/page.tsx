'use client';

import { Box, Container, Stack, LinearProgress, Typography, Paper } from '@mui/material';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { withAuth } from '@/components/auth/withAuth';
import StatCard from '@/components/dashboard/StatCard';
import RevenueChart from '@/components/dashboard/RevenueChart';
import PatientDistributionChart from '@/components/dashboard/PatientDistributionChart';
import AppointmentsTable from '@/components/dashboard/AppointmentsTable';
import { useDashboardData } from '@/hooks/useDashboardData';
import PersonIcon from '@mui/icons-material/Person';
import AssignmentIcon from '@mui/icons-material/Assignment';
import EventIcon from '@mui/icons-material/Event';
import TodayIcon from '@mui/icons-material/Today';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

function DashboardPage() {
  const router = useRouter();
  const { stats, loading } = useDashboardData();
  
  // Redirect from / to /dashboard for better URL structure
  useEffect(() => {
    if (window.location.pathname === '/') {
      router.push('/dashboard');
    }
  }, [router]);
  
  if (loading) {
    return (
      <DashboardLayout title="Dashboard">
        <Container maxWidth="xl" sx={{ py: 2 }}>
          <LinearProgress />
        </Container>
      </DashboardLayout>
    );
  }
  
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
              value={stats.totalPatients.toString()}
              change={stats.patientsChange === 0 ? 'No change' : `${stats.patientsChange > 0 ? '+' : ''}${stats.patientsChange} this month`}
              positive={stats.patientsChange >= 0}
              icon="patients"
            />
          </Box>
          
          <Box flex={1}>
            <StatCard
              title="Total Assessments"
              value={stats.totalAssessments.toString()}
              change={stats.assessmentsChange === 0 ? 'No change' : `${stats.assessmentsChange > 0 ? '+' : ''}${stats.assessmentsChange} this month`}
              positive={stats.assessmentsChange >= 0}
              icon="treatments"
            />
          </Box>
          
          <Box flex={1}>
            <StatCard
              title="Today's Appointments"
              value={stats.todayAppointments.toString()}
              change={stats.todayAppointments === 0 ? 'No appointments' : `${stats.todayAppointments} scheduled`}
              positive={stats.todayAppointments > 0}
              icon="appointments"
            />
          </Box>
        </Stack>
        
        {/* Charts */}
        <Stack 
          direction={{ xs: 'column', md: 'row' }} 
          spacing={3} 
          sx={{ mb: 4 }}
        >
          <Paper 
            elevation={0}
            sx={{
              p: 3,
              flex: 1,
              borderRadius: 4,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
              transition: 'box-shadow 0.3s ease',
              '&:hover': {
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.1)'
              }
            }}
          >
            <Typography variant="h6" fontWeight="medium" sx={{ mb: 3 }}>
              Patient Distribution
            </Typography>
            <Box sx={{ height: 300 }}>
              <PatientDistributionChart data={stats.patientDistribution} />
            </Box>
          </Paper>

          {/* <Paper
            elevation={0}
            sx={{
              p: 3,
              flex: 1,
              borderRadius: 4,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
              transition: 'box-shadow 0.3s ease',
              '&:hover': {
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.1)'
              }
            }}
          >
            <Typography variant="h6" fontWeight="medium" sx={{ mb: 3 }}>
              Revenue Trend
            </Typography>
            <Box sx={{ height: 300 }}>
              <RevenueChart data={stats.revenueStats} />
            </Box>
          </Paper> */}
        </Stack>

        {/* Recent Appointments */}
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
            Recent Appointments
          </Typography>
          <AppointmentsTable appointments={stats.recentAppointments} />
        </Paper>
      </Container>
    </DashboardLayout>
  );
}

export default withAuth(DashboardPage);
