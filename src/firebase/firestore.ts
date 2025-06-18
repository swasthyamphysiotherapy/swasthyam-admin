'use client';

import { 
  collection, 
  doc, 
  getDoc, 
  updateDoc, 
  serverTimestamp,
  setDoc,
  getDocs,
  query,
  where,
  DocumentData,
  deleteDoc
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail 
} from 'firebase/auth';
import { db, storage, auth } from './config';

// User types - broad categories
export type UserType = 'admin' | 'staff' | 'patient';

// User roles - specific job roles
export type UserRole = 
  | 'Chief Physiotherapist'
  | 'Physiotherapist' 
  | 'Physiotherapy Assistant'
  | 'Receptionist'
  | 'Housekeeping'
  | 'Admin';

// Patient-specific types
export type PatientStatus = 'active' | 'inactive' | 'discharged';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'Unknown';
export type MaritalStatus = 'Single' | 'Married' | 'Divorced' | 'Widowed';

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email?: string;
}

// Assessment-related types for physiotherapy
export type AssessmentType = 'initial' | 'followup' | 'discharge' | 'progress';
export type PainScale = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type StrengthGrade = 0 | 1 | 2 | 3 | 4 | 5; // Manual Muscle Testing scale
export type FunctionalLevel = 'independent' | 'min_assist' | 'mod_assist' | 'max_assist' | 'dependent';
export type TestResult = 'positive' | 'negative' | 'inconclusive' | 'not_tested';

export interface BodyRegion {
  region: string;
  side: 'left' | 'right' | 'bilateral';
  painLevel: PainScale;
  painType: string[];
  notes: string;
}

export interface ROMAssessment {
  joint: string;
  movement: string;
  side: 'left' | 'right' | 'bilateral';
  activeROM: number;
  passiveROM: number;
  normalROM: number;
  unit: 'degrees' | 'cm' | 'inches';
  painOnMovement: boolean;
  endFeel: string;
  limitation: string;
}

export interface MuscleStrengthTest {
  muscleGroup: string;
  side: 'left' | 'right' | 'bilateral';
  strength: StrengthGrade;
  painOnTesting: boolean;
  notes: string;
}

export interface SpecialTest {
  category: string;
  testName: string;
  side: 'left' | 'right' | 'bilateral' | 'n/a';
  result: TestResult;
  description: string;
  notes: string;
}

export interface FunctionalAssessment {
  category: string;
  activity: string;
  baseline: FunctionalLevel;
  current: FunctionalLevel;
  goals: string;
  notes: string;
}

export interface PosturalAssessment {
  view: 'anterior' | 'posterior' | 'lateral_left' | 'lateral_right';
  findings: string[];
  deviations: string;
  notes: string;
}

export interface GaitAssessment {
  walkingAid: string;
  speed: 'slow' | 'normal' | 'fast';
  pattern: string[];
  deviations: string[];
  distance: string;
  endurance: string;
  notes: string;
}

export interface TreatmentGoal {
  category: 'pain' | 'rom' | 'strength' | 'function' | 'other';
  description: string;
  timeframe: 'short' | 'medium' | 'long';
  targetValue: string;
  currentValue: string;
  achieved: boolean;
}

export interface PatientAssessment {
  uid: string;
  patientId: string;
  assessmentDate: string;
  assessmentType: AssessmentType;
  therapistId: string;
  therapistName: string;
  
  // Subjective Assessment
  chiefComplaint: string;
  historyOfPresentIllness: string;
  painAssessment: {
    currentPain: PainScale;
    worstPain: PainScale;
    leastPain: PainScale;
    painRegions: BodyRegion[];
    painBehavior: string;
    aggravatingFactors: string[];
    relievingFactors: string[];
    painPattern: string;
  };
  functionalLimitations: string[];
  previousTreatments: string;
  socialHistory: string;
  
  // Objective Assessment
  vitalSigns: {
    bloodPressure: string;
    heartRate: string;
    temperature: string;
    respiratoryRate: string;
  };
  observation: {
    general: string;
    posture: PosturalAssessment[];
    gait: GaitAssessment;
    skinCondition: string;
    assistiveDevices: string[];
  };
  palpation: {
    tenderness: string[];
    swelling: string[];
    temperature: string[];
    muscle_tone: string[];
    trigger_points: string[];
  };
  rangeOfMotion: ROMAssessment[];
  muscleStrength: MuscleStrengthTest[];
  specialTests: SpecialTest[];
  functionalTests: FunctionalAssessment[];
  neurologicalTests: {
    sensation: string;
    reflexes: string;
    coordination: string;
    balance: string;
  };
  
  // Assessment & Plan
  clinicalImpression: string;
  diagnosis: string[];
  problemList: string[];
  treatmentGoals: TreatmentGoal[];
  treatmentPlan: {
    frequency: string;
    duration: string;
    techniques: string[];
    modalities: string[];
    exercises: string[];
    homeProgram: string[];
    precautions: string[];
  };
  prognosis: string;
  expectedOutcomes: string;
  nextAssessmentDate: string;
  
  // Progress Notes (for follow-up assessments)
  progressNotes?: {
    improvementSince: string;
    goalProgress: string;
    complianceNotes: string;
    modificationsToTreatment: string;
  };
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'completed' | 'reviewed';
}

export interface MedicalHistory {
  condition: string;
  diagnosedDate: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  notes?: string;
}

export interface Insurance {
  provider: string;
  policyNumber: string;
  expiryDate: string;
  coverageAmount?: string;
}

export interface Specialty {
  id: string;
  name: string;
  description: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  type: UserType;  // admin or staff
  role: UserRole;      // specific job role
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
  gender?: string;
  birthDate?: string;
  joiningDate?: string | null;
  shiftTimings?: string;
  specialties?: string[];
  lastLoginTime?: any; // Firestore timestamp
  isActive?: boolean; // Whether the user account is active
  createdAt?: any; // Firestore timestamp - when the user was created
  emailVerified?: boolean; // Whether the user's email is verified
}

export interface PatientProfile {
  uid: string;
  patientId: string; // Unique patient ID (auto-generated)
  displayName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  dateOfBirth: string;
  age?: number; // Calculated field
  gender: string;
  bloodGroup: BloodGroup;
  maritalStatus: MaritalStatus;
  occupation?: string;
  emergencyContact: EmergencyContact;
  medicalHistory: MedicalHistory[];
  insurance?: Insurance;
  primaryComplaint?: string;
  referredBy?: string; // Doctor or clinic that referred the patient
  assignedPhysiotherapist?: string; // UID of assigned staff member
  status: PatientStatus;
  photoURL?: string;
  notes?: string;
  createdAt: any; // Firestore timestamp
  updatedAt: any; // Firestore timestamp
  lastVisit?: any; // Firestore timestamp
  isActive: boolean;
}

const USERS_COLLECTION = 'users';

// Get user profile from Firestore
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, USERS_COLLECTION, uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const userData = userSnap.data() as UserProfile;
      // Always include the document ID as uid
      userData.uid = userSnap.id;
      return userData;
    }
    return null;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw error;
  }
}

// Update user profile in Firestore
export async function updateUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  try {
    const userRef = doc(db, USERS_COLLECTION, uid);
    
    // Remove email from the data to be updated (email cannot be changed)
    const { email, ...updateData } = data;
    
    await updateDoc(userRef, updateData);
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
}

// Update user's last login time
export async function updateLastLoginTime(uid: string): Promise<void> {
  try {
    const userRef = doc(db, USERS_COLLECTION, uid);
    await updateDoc(userRef, {
      lastLoginTime: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating last login time:', error);
    // Don't throw, just log the error as this is not critical
  }
}

// Create a new user profile if it doesn't exist
export async function createUserProfileIfNotExists(
  uid: string, 
  email: string, 
  displayName: string = '',
  type: UserType = 'staff',
  role: UserRole = 'Physiotherapy Assistant'
): Promise<void> {
  try {
    const userRef = doc(db, USERS_COLLECTION, uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid,
        email,
        displayName,
        type,
        role,
        lastLoginTime: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }
}

// Toggle user active status (activate/deactivate)
export async function toggleUserActiveStatus(uid: string, isActive: boolean): Promise<void> {
  try {
    const userRef = doc(db, USERS_COLLECTION, uid);
    await updateDoc(userRef, { isActive });
    return;
  } catch (error) {
    console.error('Error toggling user active status:', error);
    throw error;
  }
}

// List of available specialties for physiotherapists
export const specialties: Specialty[] = [
  {
    id: "neuro",
    name: "Neurological Physiotherapy",
    description: "Rehabilitation for conditions affecting the brain, spinal cord, and peripheral nerves."
  },
  {
    id: "ortho",
    name: "Orthopedic / Musculoskeletal Physiotherapy",
    description: "Treatment of bone, joint, muscle, and ligament injuries including post-surgical rehab."
  },
  {
    id: "pediatrics",
    name: "Pediatric Physiotherapy",
    description: "Therapy for infants and children with developmental, neurological, or orthopedic conditions."
  },
  {
    id: "cardio",
    name: "Cardiopulmonary Physiotherapy",
    description: "Rehabilitation for patients with heart and lung conditions, including post-surgery recovery."
  },
  {
    id: "geriatrics",
    name: "Geriatric Physiotherapy",
    description: "Focus on mobility, balance, and fall prevention in elderly patients with age-related issues."
  },
  {
    id: "womens_health",
    name: "Women's Health / Pelvic Health Physiotherapy",
    description: "Specialized care for women, focusing on pregnancy recovery, incontinence, and pelvic floor issues."
  },
  {
    id: "sports",
    name: "Sports Physiotherapy",
    description: "Management and prevention of sports injuries and performance enhancement for athletes."
  },
  {
    id: "pain_mgmt",
    name: "Pain Management Physiotherapy",
    description: "Treatment for chronic pain conditions such as fibromyalgia and myofascial pain syndrome."
  },
  {
    id: "posture",
    name: "Postural Correction / Ergonomic Physiotherapy",
    description: "Focus on correcting poor posture and preventing musculoskeletal pain from sedentary lifestyles."
  },
  {
    id: "prosthetics",
    name: "Prosthetics & Orthotics Rehabilitation",
    description: "Rehabilitation and training for patients using artificial limbs or orthopedic supports."
  }
];

export const roles: UserRole[] = [
  'Chief Physiotherapist',
  'Physiotherapist',
  'Physiotherapy Assistant',
  'Receptionist',
  'Housekeeping',
  'Admin'
];

// Helper function to determine user type based on role
export function getUserTypeFromRole(role: UserRole): UserType {
  switch (role) {
    case 'Admin':
      return 'admin';
    case 'Chief Physiotherapist':
    case 'Physiotherapist':
    case 'Physiotherapy Assistant':
    case 'Receptionist':
    case 'Housekeeping':
      return 'staff';
    default:
      return 'staff';
  }
}

// Helper function to get available roles for a user type
export function getAvailableRoles(type: UserType): UserRole[] {
  switch (type) {
    case 'admin':
      return ['Admin'];
    case 'staff':
      return [
        'Chief Physiotherapist',
        'Physiotherapist',
        'Physiotherapy Assistant',
        'Receptionist',
        'Housekeeping'
      ];
    default:
      return roles;
  }
}

interface NewStaffData {
  email: string;
  displayName: string;
  type: UserType;
  role: UserRole;
  phone?: string;
  address?: string;
  joiningDate?: string;
  shiftTimings?: string;
  specialties?: string[];
}

// Create a new staff member with Firebase Auth and Firestore profile
export async function createStaffMember(data: NewStaffData, tempPassword: string = "Swasthyam@123", sendResetEmail: boolean = true): Promise<string> {
  try {
    // Check if email already exists
    const usersRef = collection(db, USERS_COLLECTION);
    const emailQuery = query(usersRef, where("email", "==", data.email));
    const querySnapshot = await getDocs(emailQuery);
    
    if (!querySnapshot.empty) {
      throw new Error('A user with this email already exists');
    }
    
    // Create the user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, data.email, tempPassword);
    const user = userCredential.user;
      // Create the user profile in Firestore
    const userRef = doc(db, USERS_COLLECTION, user.uid);      await setDoc(userRef, {
      uid: user.uid,
      email: data.email,
      displayName: data.displayName,
      type: data.type,
      role: data.role,
      phone: data.phone || "",
      address: data.address || "",
      joiningDate: data.joiningDate || new Date().toISOString().split('T')[0],
      shiftTimings: data.shiftTimings || "",
      specialties: data.specialties || [],
      lastLoginTime: null,
      isActive: true,
      createdAt: serverTimestamp()
    });
    
    // Send password reset email so the user can set their own password
    if (sendResetEmail) {
      await sendPasswordResetEmail(auth, data.email)
        .catch(err => console.error('Error sending password reset email:', err));
    }
    
    return user.uid;
  } catch (error) {
    console.error('Error creating staff member:', error);
    throw error;
  }
}

// User creation using Firebase Auth REST API to avoid session interference
interface CreateUserData {
  email: string;
  password: string;
  displayName: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  type: UserType;
  role: UserRole;
  gender?: string;
  birthDate?: string;
}

export async function createUserWithFirestore(userData: CreateUserData): Promise<string> {
  try {
    // Check if email already exists
    const usersRef = collection(db, USERS_COLLECTION);
    const emailQuery = query(usersRef, where("email", "==", userData.email));
    const querySnapshot = await getDocs(emailQuery);
    
    if (!querySnapshot.empty) {
      throw new Error('A user with this email already exists');
    }
    
    // Get Firebase API key from config
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (!apiKey) {
      throw new Error('Firebase API key not found');
    }
    
    // Create user using Firebase Auth REST API
    const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: userData.email,
        password: userData.password,
        returnSecureToken: true,
      }),
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error?.message || 'Failed to create user');
    }
    
    const uid = result.localId;
    
    // Create user profile in Firestore
    const userRef = doc(db, USERS_COLLECTION, uid);
    await setDoc(userRef, {
      uid,
      email: userData.email,
      displayName: userData.displayName,
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      phone: userData.phone || '',
      address: userData.address || '',
      type: userData.type,
      role: userData.role,
      gender: userData.gender || 'Male',
      birthDate: userData.birthDate || '',
      joiningDate: new Date().toISOString().split('T')[0],
      lastLoginTime: null,
      isActive: true,
      createdAt: serverTimestamp()
    });
    
    // Send password reset email so user can set their own password
    try {
      await sendPasswordResetEmail(auth, userData.email);
    } catch (emailError) {
      console.warn('Could not send password reset email:', emailError);
      // Don't fail the user creation if email fails
    }
    
    return uid;
  } catch (error: any) {
    console.error('Error creating user:', error);
    throw new Error(error.message || 'Failed to create user');
  }
}

// Get staff member details by ID
export async function getStaffDetail(uid: string): Promise<UserProfile | null> {
  if (!uid || uid === 'undefined') {
    console.error('Invalid UID provided to getStaffDetail:', uid);
    return null;
  }
  return getUserProfile(uid);
}

// Get all staff members from Firestore
export async function getAllStaff(): Promise<UserProfile[]> {
  try {
    const staffQuery = query(collection(db, USERS_COLLECTION));
    const querySnapshot = await getDocs(staffQuery);
    
    const staffData: UserProfile[] = [];
    querySnapshot.forEach((doc) => {
      // Make sure to include the document ID as the uid
      const userData = doc.data() as UserProfile;
      userData.uid = doc.id;
      staffData.push(userData);
    });
    
    return staffData;
  } catch (error) {
    console.error('Error fetching staff data:', error);
    throw error;
  }
}

// Get all users (both admin and staff)
export async function getAllUsers(): Promise<UserProfile[]> {
  try {
    const usersQuery = query(collection(db, USERS_COLLECTION));
    const querySnapshot = await getDocs(usersQuery);
    
    const userData: UserProfile[] = [];
    querySnapshot.forEach((doc) => {
      const user = { ...doc.data(), uid: doc.id } as UserProfile;
      userData.push(user);
    });
    
    return userData.sort((a, b) => a.displayName.localeCompare(b.displayName));
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
}

// Delete user (comprehensive cleanup from Firestore, Storage, and Auth)
export async function deleteUser(uid: string): Promise<void> {
  try {
    // Step 1: Get user profile to check for profile picture
    const userProfile = await getUserProfile(uid);
    
    // Step 2: Delete profile picture from Firebase Storage if it exists
    if (userProfile?.photoURL) {
      try {
        await deleteProfilePicture(userProfile.photoURL);
        console.log(`Profile picture deleted for user ${uid}`);
      } catch (storageError) {
        console.warn('Error deleting profile picture:', storageError);
        // Continue with deletion even if profile picture deletion fails
      }
    }
    
    // Step 3: Delete user document from Firestore
    const userRef = doc(db, USERS_COLLECTION, uid);
    await deleteDoc(userRef);
    console.log(`User ${uid} removed from Firestore`);
    
    // Step 4: Note about Firebase Auth deletion
    // We can't delete from Firebase Auth directly from the frontend for security reasons
    // In a production environment, you would need to implement a Cloud Function to delete the auth user
    // The auth account will remain but be inactive since the Firestore profile is deleted
    console.log(`User ${uid} successfully deleted. Note: Firebase Auth account still exists and should be removed via Cloud Function for complete cleanup.`);
    
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}

// Image upload functions
export async function uploadProfilePicture(
  userId: string, 
  file: File
): Promise<string> {
  try {
    // Create a reference to the file location in Firebase Storage
    const fileExtension = file.name.split('.').pop();
    const fileName = `profile_${userId}_${Date.now()}.${fileExtension}`;
    const storageRef = ref(storage, `profile-pictures/${fileName}`);
    
    // Upload the file
    const snapshot = await uploadBytes(storageRef, file);
    
    // Get the download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return downloadURL;
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    throw error;
  }
}

export async function deleteProfilePicture(photoURL: string): Promise<void> {
  try {
    if (!photoURL) return;
    
    // Extract the file path from the URL
    const url = new URL(photoURL);
    const pathMatch = url.pathname.match(/\/o\/(.+?)\?/);
    
    if (pathMatch) {
      const filePath = decodeURIComponent(pathMatch[1]);
      const storageRef = ref(storage, filePath);
      await deleteObject(storageRef);
    }
  } catch (error) {
    console.error('Error deleting profile picture:', error);
    // Don't throw here as it's not critical if the file deletion fails
  }
}

// ============================================================================
// PATIENT MANAGEMENT FUNCTIONS
// ============================================================================

const PATIENTS_COLLECTION = 'patients';

// Helper function to generate unique patient ID
function generatePatientId(): string {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `PT${year}${month}${day}${random}`;
}

// Helper function to calculate age from date of birth
function calculateAge(dateOfBirth: string): number {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

// Get all patients
export async function getAllPatients(): Promise<PatientProfile[]> {
  try {
    const patientsQuery = query(collection(db, PATIENTS_COLLECTION));
    const querySnapshot = await getDocs(patientsQuery);
    
    const patientsData: PatientProfile[] = [];
    querySnapshot.forEach((doc) => {
      const patient = { ...doc.data(), uid: doc.id } as PatientProfile;
      // Calculate age if dateOfBirth exists
      if (patient.dateOfBirth) {
        patient.age = calculateAge(patient.dateOfBirth);
      }
      patientsData.push(patient);
    });
    
    return patientsData.sort((a, b) => a.displayName.localeCompare(b.displayName));
  } catch (error) {
    console.error('Error fetching patients:', error);
    throw error;
  }
}

// Get patient by UID
export async function getPatientProfile(uid: string): Promise<PatientProfile | null> {
  try {
    const patientRef = doc(db, PATIENTS_COLLECTION, uid);
    const patientSnap = await getDoc(patientRef);
    
    if (patientSnap.exists()) {
      const patientData = patientSnap.data() as PatientProfile;
      patientData.uid = patientSnap.id;
      
      // Calculate age if dateOfBirth exists
      if (patientData.dateOfBirth) {
        patientData.age = calculateAge(patientData.dateOfBirth);
      }
      
      return patientData;
    }
    return null;
  } catch (error) {
    console.error('Error fetching patient profile:', error);
    throw error;
  }
}

// Create new patient
export async function createPatient(patientData: Omit<PatientProfile, 'uid' | 'patientId' | 'age' | 'createdAt' | 'updatedAt'>): Promise<string> {
  try {
    // Check if email already exists
    const patientsRef = collection(db, PATIENTS_COLLECTION);
    const emailQuery = query(patientsRef, where("email", "==", patientData.email));
    const querySnapshot = await getDocs(emailQuery);
    
    if (!querySnapshot.empty) {
      throw new Error('A patient with this email already exists');
    }
    
    // Generate unique patient ID
    let patientId = generatePatientId();
    
    // Check if patient ID exists (very rare collision)
    let idExists = true;
    while (idExists) {
      const idQuery = query(patientsRef, where("patientId", "==", patientId));
      const idSnapshot = await getDocs(idQuery);
      if (idSnapshot.empty) {
        idExists = false;
      } else {
        patientId = generatePatientId();
      }
    }
    
    // Create patient document
    const patientRef = doc(patientsRef);
    const newPatient: PatientProfile = {
      ...patientData,
      uid: patientRef.id,
      patientId,
      age: calculateAge(patientData.dateOfBirth),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    await setDoc(patientRef, newPatient);
    
    return patientRef.id;
  } catch (error) {
    console.error('Error creating patient:', error);
    throw error;
  }
}

// Update patient profile
export async function updatePatientProfile(uid: string, data: Partial<PatientProfile>): Promise<void> {
  try {
    const patientRef = doc(db, PATIENTS_COLLECTION, uid);
    
    // Remove read-only fields
    const { uid: _, patientId, createdAt, ...updateData } = data;
    
    // Recalculate age if dateOfBirth is being updated
    if (updateData.dateOfBirth) {
      updateData.age = calculateAge(updateData.dateOfBirth);
    }
    
    // Add updatedAt timestamp
    updateData.updatedAt = serverTimestamp();
    
    await updateDoc(patientRef, updateData);
  } catch (error) {
    console.error('Error updating patient profile:', error);
    throw error;
  }
}

// Delete patient
export async function deletePatient(uid: string): Promise<void> {
  try {
    // Get patient profile to check for profile picture
    const patientProfile = await getPatientProfile(uid);
    
    // Delete profile picture from Firebase Storage if it exists
    if (patientProfile?.photoURL) {
      try {
        await deleteProfilePicture(patientProfile.photoURL);
        console.log(`Profile picture deleted for patient ${uid}`);
      } catch (storageError) {
        console.warn('Error deleting patient profile picture:', storageError);
        // Continue with deletion even if profile picture deletion fails
      }
    }
    
    // Delete patient document from Firestore
    const patientRef = doc(db, PATIENTS_COLLECTION, uid);
    await deleteDoc(patientRef);
    console.log(`Patient ${uid} deleted from Firestore`);
    
  } catch (error) {
    console.error('Error deleting patient:', error);
    throw error;
  }
}

// Update patient last visit time
export async function updatePatientLastVisit(uid: string): Promise<void> {
  try {
    const patientRef = doc(db, PATIENTS_COLLECTION, uid);
    await updateDoc(patientRef, {
      lastVisit: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating patient last visit:', error);
    throw error;
  }
}

// Search patients by name, email, or patient ID
export async function searchPatients(searchTerm: string): Promise<PatientProfile[]> {
  try {
    const patientsRef = collection(db, PATIENTS_COLLECTION);
    const allPatients = await getAllPatients();
    
    // Filter patients based on search term
    const filteredPatients = allPatients.filter(patient => 
      patient.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phone.includes(searchTerm)
    );
    
    return filteredPatients;
  } catch (error) {
    console.error('Error searching patients:', error);
    throw error;
  }
}

// Get patients assigned to a specific physiotherapist
export async function getPatientsByPhysiotherapist(physiotherapistUid: string): Promise<PatientProfile[]> {
  try {
    const patientsRef = collection(db, PATIENTS_COLLECTION);
    const patientsQuery = query(patientsRef, where("assignedPhysiotherapist", "==", physiotherapistUid));
    const querySnapshot = await getDocs(patientsQuery);
    
    const patientsData: PatientProfile[] = [];
    querySnapshot.forEach((doc) => {
      const patient = { ...doc.data(), uid: doc.id } as PatientProfile;
      if (patient.dateOfBirth) {
        patient.age = calculateAge(patient.dateOfBirth);
      }
      patientsData.push(patient);
    });
    
    return patientsData.sort((a, b) => a.displayName.localeCompare(b.displayName));  } catch (error) {
    console.error('Error fetching patients by physiotherapist:', error);
    throw error;
  }
}

// Assessment Management Functions
const ASSESSMENTS_COLLECTION = 'assessments';

// Create a new assessment
export async function createAssessment(assessment: Omit<PatientAssessment, 'uid' | 'createdAt' | 'updatedAt'>): Promise<string> {
  try {
    const assessmentRef = doc(collection(db, ASSESSMENTS_COLLECTION));
    const timestamp = new Date().toISOString();
    
    const newAssessment: PatientAssessment = {
      ...assessment,
      uid: assessmentRef.id,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    
    await setDoc(assessmentRef, newAssessment);
    return assessmentRef.id;
  } catch (error) {
    console.error('Error creating assessment:', error);
    throw error;
  }
}

// Get all assessments for a specific patient
export async function getPatientAssessments(patientId: string): Promise<PatientAssessment[]> {
  try {
    const assessmentsQuery = query(
      collection(db, ASSESSMENTS_COLLECTION),
      where('patientId', '==', patientId)
    );
    
    const querySnapshot = await getDocs(assessmentsQuery);
    const assessments: PatientAssessment[] = [];
    
    querySnapshot.forEach((doc) => {
      assessments.push(doc.data() as PatientAssessment);
    });
    
    // Sort by assessment date (newest first)
    return assessments.sort((a, b) => new Date(b.assessmentDate).getTime() - new Date(a.assessmentDate).getTime());
  } catch (error) {
    console.error('Error fetching patient assessments:', error);
    throw error;
  }
}

// Get a single assessment by ID
export async function getAssessmentById(assessmentId: string): Promise<PatientAssessment | null> {
  try {
    const assessmentDoc = await getDoc(doc(db, ASSESSMENTS_COLLECTION, assessmentId));
    
    if (assessmentDoc.exists()) {
      return assessmentDoc.data() as PatientAssessment;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching assessment:', error);
    throw error;
  }
}

// Update an assessment
export async function updateAssessment(assessmentId: string, data: Partial<PatientAssessment>): Promise<void> {
  try {
    const assessmentRef = doc(db, ASSESSMENTS_COLLECTION, assessmentId);
    
    await updateDoc(assessmentRef, {
      ...data,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error updating assessment:', error);
    throw error;
  }
}

// Delete an assessment
export async function deleteAssessment(assessmentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, ASSESSMENTS_COLLECTION, assessmentId));
  } catch (error) {
    console.error('Error deleting assessment:', error);
    throw error;
  }
}

// Get all assessments by therapist
export async function getAssessmentsByTherapist(therapistId: string): Promise<PatientAssessment[]> {
  try {
    const assessmentsQuery = query(
      collection(db, ASSESSMENTS_COLLECTION),
      where('therapistId', '==', therapistId)
    );
    
    const querySnapshot = await getDocs(assessmentsQuery);
    const assessments: PatientAssessment[] = [];
    
    querySnapshot.forEach((doc) => {
      assessments.push(doc.data() as PatientAssessment);
    });
    
    return assessments.sort((a, b) => new Date(b.assessmentDate).getTime() - new Date(a.assessmentDate).getTime());
  } catch (error) {
    console.error('Error fetching assessments by therapist:', error);
    throw error;
  }
}

// Get recent assessments across all patients
export async function getRecentAssessments(limit: number = 10): Promise<PatientAssessment[]> {
  try {
    const assessmentsQuery = query(
      collection(db, ASSESSMENTS_COLLECTION)
    );
    
    const querySnapshot = await getDocs(assessmentsQuery);
    const assessments: PatientAssessment[] = [];
    
    querySnapshot.forEach((doc) => {
      assessments.push(doc.data() as PatientAssessment);
    });
    
    // Sort by assessment date and limit results
    return assessments
      .sort((a, b) => new Date(b.assessmentDate).getTime() - new Date(a.assessmentDate).getTime())
      .slice(0, limit);
  } catch (error) {
    console.error('Error fetching recent assessments:', error);
    throw error;
  }
}
