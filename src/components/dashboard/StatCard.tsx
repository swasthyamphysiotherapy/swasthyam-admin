'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import PeopleIcon from '@mui/icons-material/People';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EventIcon from '@mui/icons-material/Event';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import RepeatIcon from '@mui/icons-material/Repeat';

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  icon: 'patients' | 'appointments' | 'revenue' | 'treatments' | 'newPatients' | 'duration' | 'staff' | 'followup';
}

export default function StatCard({ title, value, change, positive, icon }: StatCardProps) {  const getIcon = () => {
    switch (icon) {
      case 'patients':
        return <PeopleIcon sx={{ fontSize: 36 }} />;
      case 'newPatients':
        return <PersonAddIcon sx={{ fontSize: 36 }} />;
      case 'appointments':
        return <EventIcon sx={{ fontSize: 36 }} />;
      case 'revenue':
        return <AttachMoneyIcon sx={{ fontSize: 36 }} />;
      case 'treatments':
        return <HealthAndSafetyIcon sx={{ fontSize: 36 }} />;
      case 'duration':
        return <AccessTimeIcon sx={{ fontSize: 36 }} />;
      case 'staff':
        return <BusinessCenterIcon sx={{ fontSize: 36 }} />;
      case 'followup':
        return <RepeatIcon sx={{ fontSize: 36 }} />;
      default:
        return <PeopleIcon sx={{ fontSize: 36 }} />;
    }
  };

  const getIconColor = () => {
    switch (icon) {
      case 'patients':
        return 'primary.main';
      case 'newPatients':
        return 'primary.dark';
      case 'appointments':
        return 'info.main';
      case 'revenue':
        return 'success.main';
      case 'treatments':
        return 'secondary.main';
      case 'duration':
        return 'warning.main';
      case 'staff':
        return 'info.dark';
      case 'followup':
        return 'success.dark';
      default:
        return 'primary.main';
    }
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" component="div">
              {value}
            </Typography>
          </Box>
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            backgroundColor: `${getIconColor()}15`,
            borderRadius: '50%',
            width: 56,
            height: 56,
            color: getIconColor()
          }}>
            {getIcon()}
          </Box>
        </Box>
        <Typography sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          mt: 1.5, 
          color: positive ? 'success.main' : 'error.main' 
        }} variant="body2">
          {positive ? <ArrowUpwardIcon fontSize="small" /> : <ArrowDownwardIcon fontSize="small" />}
          {change} {positive ? 'increase' : 'decrease'}
        </Typography>
      </CardContent>
    </Card>
  );
}
