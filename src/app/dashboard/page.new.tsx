'use client';

import { Box, Paper, Typography, Container, Stack, LinearProgress } from '@mui/material';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { withAuth } from '@/components/auth/withAuth';
import RevenueChart from '@/components/dashboard/RevenueChart';
import PatientDistributionChart from '@/components/dashboard/PatientDistributionChart';
import AppointmentsTable from '@/components/dashboard/AppointmentsTable';
import { useDashboardData } from '@/hooks/useDashboardData';
import PersonIcon from '@mui/icons-material/Person';
import AssignmentIcon from '@mui/icons-material/Assignment';
import EventIcon from '@mui/icons-material/Event';
import TodayIcon from '@mui/icons-material/Today';
import { useAuth } from '@/components/auth/UserContext';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  icon: React.ReactNode;
  trendUp?: boolean;
}

const StatCard = ({ title, value, change, icon, trendUp }: StatCardProps) => {
  return (
    <Paper 
      elevation={0} 
      sx={{ 
        p: 3, 
        border: '1px solid #e0e0e0',
        borderRadius: 2,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between'
      }}
    >
      <Box>
        <Typography color="text.secondary" variant="body2" gutterBottom>
          {title}
        </Typography>
        <Typography variant="h4" sx={{ color: '#125d60', fontWeight: 'bold', mb: 1 }}>
          {value}
        </Typography>
        {change && (
          <Typography 
            variant="body2" 
            sx={{ 
              color: trendUp ? 'success.main' : 'error.main',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5
            }}
          >
            {change} vs last month
          </Typography>
        )}
      </Box>
      <Box 
        sx={{ 
          p: 1.5,
          bgcolor: '#e8f5e9',
          borderRadius: 2,
          color: '#2e7d32'
        }}
      >
        {icon}
      </Box>
    </Paper>
  );
};

function Dashboard() {
  const { user } = useAuth();
  const { loading, stats } = useDashboardData();

  if (loading) {
    return (
      <DashboardLayout title="Dashboard">
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <LinearProgress />
        </Container>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Dashboard">
      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Stats Grid */}
        <Box 
          sx={{ 
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' },
            gap: 3,
            mb: 4
          }}
        >
          <StatCard
            title="Total Patients"
            value={stats.totalPatients}
            icon={<PersonIcon />}
          />
          <StatCard
            title="Total Assessments"
            value={stats.totalAssessments}
            icon={<AssignmentIcon />}
          />
          <StatCard
            title="Total Appointments"
            value={stats.totalAppointments}
            icon={<EventIcon />}
          />
          <StatCard
            title="Today's Appointments"
            value={stats.todayAppointments}
            icon={<TodayIcon />}
          />
        </Box>

        {/* Charts Grid */}
        <Box 
          sx={{ 
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
            gap: 3,
            mb: 4
          }}
        >
          <RevenueChart data={stats.revenueStats} />
          <PatientDistributionChart data={stats.patientDistribution} />
        </Box>

        {/* Recent Appointments */}
        <Box>
          <AppointmentsTable appointments={stats.recentAppointments} />
        </Box>
      </Container>
    </DashboardLayout>
  );
}

export default withAuth(Dashboard);
