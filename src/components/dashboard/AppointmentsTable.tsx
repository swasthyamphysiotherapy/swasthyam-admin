'use client';

import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import MoreVertIcon from '@mui/icons-material/MoreVert';

interface Appointment {
  id: string;
  time: string;
  patient: string;
  contactNumber: string;
  treatment: string;
  therapist: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
}

const appointments: Appointment[] = [
  {
    id: '1',
    time: '09:00 AM',
    patient: 'Rajesh Kumar',
    contactNumber: '+91 98765 43210',
    treatment: 'Back Pain Therapy',
    therapist: 'Dr. Sharma',
    status: 'scheduled',
  },
  {
    id: '2',
    time: '10:30 AM',
    patient: 'Priya Singh',
    contactNumber: '+91 87654 32109',
    treatment: 'Knee Rehabilitation',
    therapist: 'Dr. Patel',
    status: 'scheduled',
  },
  {
    id: '3',
    time: '11:45 AM',
    patient: 'Amit Verma',
    contactNumber: '+91 76543 21098',
    treatment: 'Shoulder Assessment',
    therapist: 'Dr. Sharma',
    status: 'scheduled',
  },
  {
    id: '4',
    time: '01:15 PM',
    patient: 'Sunita Gupta',
    contactNumber: '+91 65432 10987',
    treatment: 'Cervical Traction',
    therapist: 'Dr. Patel',
    status: 'scheduled',
  },
  {
    id: '5',
    time: '03:00 PM',
    patient: 'Vikram Malhotra',
    contactNumber: '+91 54321 09876',
    treatment: 'Post-Surgery Rehab',
    therapist: 'Dr. Sharma',
    status: 'scheduled',
  },
];

export default function AppointmentsTable() {
  return (
    <TableContainer>
      <Table sx={{ minWidth: 650 }} aria-label="appointments table">
        <TableHead>
          <TableRow>
            <TableCell>Time</TableCell>
            <TableCell>Patient Name</TableCell>
            <TableCell>Contact Number</TableCell>
            <TableCell>Treatment</TableCell>
            <TableCell>Therapist</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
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
              <TableCell component="th" scope="row">
                {appointment.time}
              </TableCell>
              <TableCell>{appointment.patient}</TableCell>
              <TableCell>{appointment.contactNumber}</TableCell>
              <TableCell>{appointment.treatment}</TableCell>
              <TableCell>{appointment.therapist}</TableCell>
              <TableCell>
                <Chip
                  label={appointment.status}
                  color={
                    appointment.status === 'scheduled'
                      ? 'primary'
                      : appointment.status === 'completed'
                      ? 'success'
                      : appointment.status === 'cancelled'
                      ? 'error'
                      : 'warning'
                  }
                  size="small"
                />
              </TableCell>
              <TableCell align="right">
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <IconButton size="small">
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small">
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
