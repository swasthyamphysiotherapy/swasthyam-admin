import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Skeleton from '@mui/material/Skeleton';
import Chip from '@mui/material/Chip';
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
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  icon: 'patients' | 'appointments' | 'revenue' | 'treatments' | 'newPatients' | 'duration' | 'staff' | 'followup';
  loading?: boolean;
  error?: string | null;
  subtitle?: string;
}

export default function StatCard({ 
  title, 
  value, 
  change, 
  positive, 
  icon, 
  loading = false, 
  error = null,
  subtitle
}: StatCardProps) {  const getChangeColor = () => {
    if (change === 'No change' || change === 'Minimal change') {
      return 'text.secondary';
    }
    if (change === 'New data' || change === 'No appointments') {
      return 'info.main';
    }
    return positive ? 'success.main' : 'error.main';
  };

  const getChangeIcon = () => {
    if (change === 'No change' || change === 'Minimal change' || change === 'New data' || change === 'No appointments') {
      return null;
    }
    return positive ? <ArrowUpwardIcon fontSize="small" /> : <ArrowDownwardIcon fontSize="small" />;
  };

  const getChangeText = () => {
    if (change === 'No change' || change === 'Minimal change' || change === 'New data' || change === 'No appointments') {
      return change;
    }
    return `${change} ${positive ? 'increase' : 'decrease'}`;
  };

  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="60%" height={20} />
              <Skeleton variant="text" width="40%" height={48} sx={{ mt: 1 }} />
            </Box>
            <Skeleton variant="circular" width={56} height={56} />
          </Box>
          <Skeleton variant="text" width="50%" height={20} sx={{ mt: 1.5 }} />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card sx={{ height: '100%', borderColor: 'error.main', borderWidth: 1, borderStyle: 'solid' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {title}
              </Typography>
              <Typography variant="h6" color="error.main">
                Error
              </Typography>
            </Box>
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center',
              backgroundColor: 'error.light',
              borderRadius: '50%',
              width: 56,
              height: 56,
              color: 'error.main'
            }}>
              <ErrorOutlineIcon sx={{ fontSize: 36 }} />
            </Box>
          </Box>
          <Typography variant="caption" color="error.main">
            {error}
          </Typography>
        </CardContent>
      </Card>
    );
  };

  const getIcon = () => {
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
    <Card sx={{ 
      height: '100%',
      transition: 'all 0.2s ease-in-out',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: (theme) => theme.shadows[4]
      }
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" component="div">
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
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
        <Box sx={{ mt: 1.5 }}>
          {change !== 'No change' && change !== 'Minimal change' ? (
            <Chip
              icon={getChangeIcon() || undefined}
              label={getChangeText()}
              size="small"
              variant="outlined"
              sx={{ 
                color: getChangeColor(),
                borderColor: getChangeColor(),
                backgroundColor: `${getChangeColor()}08`,
                fontWeight: 'medium'
              }}
            />
          ) : (
            <Typography sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              color: getChangeColor(),
              fontSize: '0.875rem'
            }}>
              {getChangeText()}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
