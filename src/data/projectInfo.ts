export interface TeamMember {
  name: string;
  usn: string;
}

export const PROJECT_INFO = {
  collegeName: 'Guru Nanak Dev Engineering College, Bidar',
  university: 'VTU Belagavi',
  departmentName: 'Department of Computer Science & Engineering',
  projectType: 'CSE Mini Project',
  teamName: 'Team CodePath AI',
  guideName: 'Prof. Aishwarya',
  members: [
    { name: 'Aditya Sonth', usn: '3GN24CS007' },
    { name: 'Amit', usn: '3GN24CS016' },
    { name: 'Aditya Patil', usn: '3GN24CS008' },
  ] as TeamMember[],
};
