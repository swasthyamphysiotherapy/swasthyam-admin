'use client';

import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import MoreVertIcon from '@mui/icons-material/MoreVert';

interface Appointment {
  id: string;
  patientName: string;
  date: string;
  time: string;
  type: string;
  status: string;
  therapistName?: string;
  therapistId?: string;
}

interface AppointmentsTableProps {
  appointments: Appointment[];
}

export default function AppointmentsTable({ appointments }: AppointmentsTableProps) {
  if (!appointments || appointments.length === 0) {
    return (
      <TableContainer>
        <Table>
          <TableBody>
            <TableRow>
              <TableCell colSpan={6} align="center">No appointments found</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  return (
    <TableContainer>
      <Table sx={{ minWidth: 650 }} aria-label="appointments table">
        <TableHead>
          <TableRow>
            <TableCell>Patient Name</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Time</TableCell>
            <TableCell>Type</TableCell>
            <TableCell>Therapist</TableCell>
            <TableCell>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {appointments.map((appointment) => (
            <TableRow
              key={appointment.id}
              sx={{
                '&:last-child td, &:last-child th': { border: 0 },
                '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
              }}
            >
              <TableCell>{appointment.patientName}</TableCell>
              <TableCell>{appointment.date}</TableCell>
              <TableCell>{appointment.time}</TableCell>
              <TableCell>{appointment.type}</TableCell>
              <TableCell>
                {appointment.therapistName && appointment.therapistName !== 'Unknown' ? (
                  <Typography variant="body2">
                    {appointment.therapistName}
                  </Typography>
                ) : appointment.therapistName === 'Unknown' ? (
                  <Typography variant="body2" color="warning.main">
                    Unknown
                  </Typography>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Not assigned
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <Chip
                  label={appointment.status}
                  color={
                    appointment.status.toLowerCase() === 'scheduled'
                      ? 'primary'
                      : appointment.status.toLowerCase() === 'completed'
                      ? 'success'
                      : appointment.status.toLowerCase() === 'cancelled'
                      ? 'error'
                      : 'warning'
                  }
                  size="small"
                  sx={{ textTransform: 'capitalize' }}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
