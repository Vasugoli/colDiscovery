export type CollegeType = "GOVERNMENT" | "PRIVATE" | "DEEMED";

export interface CollegeFees {
  undergraduate: number;
  postgraduate: number;
}

export interface CollegePlacements {
  averagePackage: number;
  highestPackage: number;
  topRecruiters: string[];
}

export interface College {
  id: string;
  name: string;
  slug: string;
  location: string;
  state: string;
  type: CollegeType;
  established: number;
  rating: number;
  totalRating: number;
  fees: CollegeFees;
  placements: CollegePlacements;
  courses: string[];
  overview: string;
  imageUrl: string | null;
  createdAt: Date | string;
}

export interface SavedCollege {
  id: string;
  userId: string;
  collegeId: string;
  savedAt: Date | string;
  college?: College;
}

export interface User {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  createdAt: Date | string;
}
