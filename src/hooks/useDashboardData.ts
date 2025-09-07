import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { getAllUsers, UserProfile } from '@/firebase/firestore';

interface DashboardStats {
  totalPatients: number;
  totalAssessments: number;
  totalAppointments: number;
  todayAppointments: number;
  // Change tracking
  patientsChange: number;
  assessmentsChange: number;
  appointmentsChange: number;
  revenueStats: {
    labels: string[];
    data: number[];
  };
  patientDistribution: {
    labels: string[];
    data: number[];
  };
  recentAppointments: Array<{
    id: string;
    patientName: string;
    date: string;
    time: string;
    type: string;
    status: string;
    therapistName?: string;
    therapistId?: string;
  }>;
}

export const useDashboardData = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    totalAssessments: 0,
    totalAppointments: 0,
    todayAppointments: 0,
    patientsChange: 0,
    assessmentsChange: 0,
    appointmentsChange: 0,
    revenueStats: {
      labels: [],
      data: []
    },
    patientDistribution: {
      labels: [],
      data: []
    },
    recentAppointments: []
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Get total patients
        const patientsSnapshot = await getDocs(collection(db, 'patients'));
        const totalPatients = patientsSnapshot.size;

        // Get total assessments
        const assessmentsSnapshot = await getDocs(collection(db, 'assessments'));
        const totalAssessments = assessmentsSnapshot.size;

        // Get appointments data
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const appointmentsRef = collection(db, 'appointments');
        const appointmentsSnapshot = await getDocs(appointmentsRef);
        const totalAppointments = appointmentsSnapshot.size;

        // Calculate changes from last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        thirtyDaysAgo.setHours(0, 0, 0, 0);
        
        // Get counts from 30 days ago
        let patientsThirtyDaysAgo = 0;
        let assessmentsThirtyDaysAgo = 0;
        let appointmentsThirtyDaysAgo = 0;
        
        try {
          // Count patients created in the last 30 days
          const recentPatientsQuery = query(
            collection(db, 'patients'),
            where('createdAt', '>', Timestamp.fromDate(thirtyDaysAgo))
          );
          const recentPatientsSnapshot = await getDocs(recentPatientsQuery);
          patientsThirtyDaysAgo = totalPatients - recentPatientsSnapshot.size;
        } catch (error) {
          console.warn('Could not fetch recent patients for comparison (createdAt field may not exist):', error);
          // If createdAt field doesn't exist, estimate based on current total
          patientsThirtyDaysAgo = Math.max(0, totalPatients - Math.floor(totalPatients * 0.1)); // Assume 10% growth
        }
        
        try {
          // Count assessments created in the last 30 days
          const recentAssessmentsQuery = query(
            collection(db, 'assessments'),
            where('createdAt', '>', Timestamp.fromDate(thirtyDaysAgo))
          );
          const recentAssessmentsSnapshot = await getDocs(recentAssessmentsQuery);
          assessmentsThirtyDaysAgo = totalAssessments - recentAssessmentsSnapshot.size;
        } catch (error) {
          console.warn('Could not fetch recent assessments for comparison (createdAt field may not exist):', error);
          // If createdAt field doesn't exist, estimate based on current total
          assessmentsThirtyDaysAgo = Math.max(0, totalAssessments - Math.floor(totalAssessments * 0.15)); // Assume 15% growth
        }
        
        try {
          // Count appointments created in the last 30 days
          const recentAppointmentsQuery = query(
            collection(db, 'appointments'),
            where('createdAt', '>', Timestamp.fromDate(thirtyDaysAgo))
          );
          const recentAppointmentsSnapshot = await getDocs(recentAppointmentsQuery);
          appointmentsThirtyDaysAgo = totalAppointments - recentAppointmentsSnapshot.size;
        } catch (error) {
          console.warn('Could not fetch recent appointments for comparison (createdAt field may not exist):', error);
          // If createdAt field doesn't exist, estimate based on current total
          appointmentsThirtyDaysAgo = Math.max(0, totalAppointments - Math.floor(totalAppointments * 0.2)); // Assume 20% growth
        }
        
        // Calculate the changes
        const patientsChange = totalPatients - patientsThirtyDaysAgo;
        const assessmentsChange = totalAssessments - assessmentsThirtyDaysAgo;
        const appointmentsChange = totalAppointments - appointmentsThirtyDaysAgo;

        // Get today's appointments
        const todayQuery = query(
          appointmentsRef,
          where('date', '>=', Timestamp.fromDate(today)),
          where('date', '<=', Timestamp.fromDate(new Date(today.getTime() + 24 * 60 * 60 * 1000)))
        );
        const todaySnapshot = await getDocs(todayQuery);
        const todayAppointments = todaySnapshot.size;

        // Calculate revenue stats for last 6 months
        const months = [];
        const revenueData = [];
        for (let i = 5; i >= 0; i--) {
          const month = new Date();
          month.setMonth(month.getMonth() - i);
          months.push(month.toLocaleString('default', { month: 'short' }));
          
          const startOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
          const endOfMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0);
          
          try {
            const monthQuery = query(
              collection(db, 'payments'),
              where('date', '>=', Timestamp.fromDate(startOfMonth)),
              where('date', '<=', Timestamp.fromDate(endOfMonth))
            );
            
            const paymentsSnapshot = await getDocs(monthQuery);
            const monthRevenue = paymentsSnapshot.docs.reduce(
              (sum, doc) => sum + (doc.data().amount || 0), 
              0
            );
            revenueData.push(monthRevenue);
          } catch (error) {
            console.warn(`Could not fetch revenue for month ${months[months.length - 1]}:`, error);
            revenueData.push(0);
          }
        }

        // Calculate patient distribution by age groups
        const ageGroups = ['0-18', '19-30', '31-50', '51-70', '70+'];
        const ageDistribution = new Array(ageGroups.length).fill(0);

        patientsSnapshot.forEach(doc => {
          const patientData = doc.data();
          let birthDate: Date | null = null;

          if (patientData.dateOfBirth) {
            if (patientData.dateOfBirth.toDate && typeof patientData.dateOfBirth.toDate === 'function') {
              // Firestore Timestamp
              birthDate = patientData.dateOfBirth.toDate();
            } else if (patientData.dateOfBirth instanceof Date) {
              // Regular Date object
              birthDate = patientData.dateOfBirth;
            } else if (typeof patientData.dateOfBirth === 'string') {
              // String date
              birthDate = new Date(patientData.dateOfBirth);
            }
          }

          if (birthDate && !isNaN(birthDate.getTime())) {
            const age = new Date().getFullYear() - birthDate.getFullYear();
            if (age <= 18) ageDistribution[0]++;
            else if (age <= 30) ageDistribution[1]++;
            else if (age <= 50) ageDistribution[2]++;
            else if (age <= 70) ageDistribution[3]++;
            else ageDistribution[4]++;
          }
        });

        // Get recent appointments
        const recentAppointmentsQuery = query(
          appointmentsRef,
          where('date', '>=', Timestamp.fromDate(today))
        );
        const recentAppointmentsSnapshot = await getDocs(recentAppointmentsQuery);
        
        // Get all staff members using the same method as Patient Management
        const allStaff = await getAllUsers();
        const staffList = allStaff.filter(user => 
          user.type === 'staff' && 
          (user.role.includes('Physiotherapist') || user.role === 'Chief Physiotherapist')
        );
        
        console.log('DEBUG: Staff list loaded:', staffList.length, 'physiotherapists');
        console.log('DEBUG: Staff details:', staffList.map(s => ({ uid: s.uid, name: s.displayName, role: s.role })));
        
        // Get all patients to resolve therapist assignments
        const allPatientsSnapshot = await getDocs(collection(db, 'patients'));
        const patientTherapistMap = new Map();
        allPatientsSnapshot.forEach((doc) => {
          const patientData = doc.data();
          const patientName = patientData.displayName || patientData.patientName || 'Unknown Patient';
          if (patientData.assignedPhysiotherapist) {
            // Use the same pattern as Patient Management: staffList.find(s => s.uid === assignedPhysiotherapist)?.displayName
            const therapistName = staffList.find(s => s.uid === patientData.assignedPhysiotherapist)?.displayName || 'Unknown';
            patientTherapistMap.set(patientName, {
              therapistId: patientData.assignedPhysiotherapist,
              therapistName: therapistName
            });
            console.log('DEBUG: Patient therapist mapping:', { patient: patientName, therapistId: patientData.assignedPhysiotherapist, therapistName });
          }
        });
        
        const recentAppointments = recentAppointmentsSnapshot.docs
          .map(doc => {
            const data = doc.data();
            console.log('DEBUG: Raw appointment data:', { id: doc.id, data });
            let appointmentDate = 'Invalid Date';
            
            try {
              if (data.date && data.date.toDate) {
                appointmentDate = data.date.toDate().toLocaleDateString();
              }
            } catch (error) {
              console.warn('Invalid date format in appointment:', doc.id);
            }
            
            // Try to get therapist info from multiple sources
            let therapistName = undefined;
            let therapistId = undefined;
            
            // Use the same logic as Patient Management page for therapist resolution
            if (data.therapistId) {
              therapistId = data.therapistId;
              // Apply the exact same pattern: staffList.find(s => s.uid === therapistId)?.displayName || 'Unknown'
              therapistName = staffList.find(s => s.uid === data.therapistId)?.displayName || 'Unknown';
              console.log('DEBUG: Direct therapist resolution:', { appointmentId: doc.id, therapistId, therapistName });
            } else {
              // Fall back to patient's assigned therapist
              const patientName = data.patientName || 'Unknown Patient';
              const patientTherapist = patientTherapistMap.get(patientName);
              console.log('DEBUG: Patient therapist lookup:', { patientName, found: !!patientTherapist, therapist: patientTherapist });
              if (patientTherapist) {
                therapistId = patientTherapist.therapistId;
                therapistName = staffList.find(s => s.uid === patientTherapist.therapistId)?.displayName || 'Unknown';
                console.log('DEBUG: Patient fallback resolution:', { patientName, therapistId, therapistName });
              }
            }
            
            const appointment = {
              id: doc.id,
              patientName: data.patientName || 'Unknown Patient',
              date: appointmentDate,
              time: data.time || 'Time TBD',
              type: data.type || 'General',
              status: data.status || 'scheduled',
              therapistName,
              therapistId
            };
            
            console.log('DEBUG: Final appointment:', appointment);
            return appointment;
          })
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        
        console.log('DEBUG: Total appointments processed:', recentAppointments.length);
        console.log('DEBUG: Appointments with therapist names:', recentAppointments.filter(apt => apt.therapistName && apt.therapistName !== 'Unknown').length);
        console.log('DEBUG: Final recent appointments:', recentAppointments);

        setStats({
          totalPatients,
          totalAssessments,
          totalAppointments,
          todayAppointments,
          patientsChange,
          assessmentsChange,
          appointmentsChange,
          revenueStats: {
            labels: months,
            data: revenueData
          },
          patientDistribution: {
            labels: ageGroups,
            data: ageDistribution
          },
          recentAppointments
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return { loading, stats };
};
