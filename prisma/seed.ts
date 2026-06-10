import { PrismaClient, College } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

enum CollegeType {
  GOVERNMENT = "GOVERNMENT",
  PRIVATE = "PRIVATE",
  DEEMED = "DEEMED"
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const INDIAN_STATES = [
  "Maharashtra",
  "Karnataka",
  "Tamil Nadu",
  "Delhi",
  "Telangana",
  "Uttar Pradesh",
  "West Bengal",
  "Gujarat",
  "Rajasthan",
  "Kerala"
];

const CITIES: Record<string, string[]> = {
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane"],
  "Karnataka": ["Bengaluru", "Mysuru", "Mangaluru", "Hubli"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Trichy"],
  "Delhi": ["New Delhi", "Dwarka", "Rohini", "Okhla"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Secunderabad"],
  "Uttar Pradesh": ["Noida", "Kanpur", "Lucknow", "Allahabad"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Siliguri"],
  "Gujarat": ["Ahmedabad", "Gandhinagar", "Surat", "Vadodara"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Udaipur"],
  "Kerala": ["Kochi", "Trivandrum", "Calicut", "Thrissur"]
};

const COLLEGE_NAMES = [
  { prefix: "Indian Institute of Technology (IIT)", types: [CollegeType.GOVERNMENT] },
  { prefix: "National Institute of Technology (NIT)", types: [CollegeType.GOVERNMENT] },
  { prefix: "Birla Institute of Technology and Science (BITS)", types: [CollegeType.PRIVATE] },
  { prefix: "Vellore Institute of Technology (VIT)", types: [CollegeType.DEEMED] },
  { prefix: "Amity University", types: [CollegeType.PRIVATE] },
  { prefix: "Symbiosis International University", types: [CollegeType.DEEMED] },
  { prefix: "St. Xavier's College", types: [CollegeType.PRIVATE] },
  { prefix: "Christ University", types: [CollegeType.DEEMED] },
  { prefix: "Delhi Technological University (DTU)", types: [CollegeType.GOVERNMENT] },
  { prefix: "SRM Institute of Science and Technology", types: [CollegeType.DEEMED] },
  { prefix: "Manipal Academy of Higher Education", types: [CollegeType.DEEMED] },
  { prefix: "PSG College of Technology", types: [CollegeType.PRIVATE] },
  { prefix: "RV College of Engineering", types: [CollegeType.PRIVATE] },
  { prefix: "College of Engineering, Pune (COEP)", types: [CollegeType.GOVERNMENT] }
];

const COURSES = [
  "B.Tech Computer Science & Engineering",
  "B.Tech Information Technology",
  "B.Tech Electronics & Communication Engineering",
  "B.Tech Electrical & Electronics Engineering",
  "B.Tech Mechanical Engineering",
  "B.Tech Civil Engineering",
  "B.Tech Biotechnology",
  "M.Tech Computer Science",
  "MBA Finance & Marketing",
  "MCA (Master of Computer Applications)",
  "B.Sc Data Science",
  "B.A. Economics (Hons)"
];

const RECRUITERS = [
  "Google", "Microsoft", "Amazon", "Meta", "Apple", "Goldman Sachs",
  "JP Morgan Chase", "McKinsey & Company", "Deloitte", "PwC",
  "KPMG", "EY", "Tata Consultancy Services (TCS)", "Infosys",
  "Wipro", "HCL Technologies", "Accenture", "Cognizant",
  "Larsen & Toubro (L&T)", "Reliance Industries"
];

const CAMPUS_IMAGES = [
  "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1498243691581-b145c3f54a91?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1525921429624-479b6c294a40?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1607013407627-6ee814329547?auto=format&fit=crop&w=800&q=80"
];

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function main() {
  console.log("Cleaning up existing data...");
  await prisma.savedCollege.deleteMany();
  await prisma.account.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.college.deleteMany();

  console.log("Creating default test user...");
  const hashedPassword = await bcrypt.hash("password123", 10);
  const testUser = await prisma.user.create({
    data: {
      name: "Test User",
      email: "test@example.com",
      password: hashedPassword,
      image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"
    }
  });
  console.log(`Created default user: ${testUser.email} / password123`);

  console.log("Generating colleges...");
  const createdColleges: College[] = [];

  // Generate 50 unique colleges
  for (let i = 0; i < 50; i++) {
    // Pick state & city
    const state = INDIAN_STATES[i % INDIAN_STATES.length];
    const citiesInState = CITIES[state];
    const city = citiesInState[Math.floor(Math.random() * citiesInState.length)];

    // Pick name template
    const template = COLLEGE_NAMES[i % COLLEGE_NAMES.length];
    const type = template.types[Math.floor(Math.random() * template.types.length)];

    // Construct college name
    let name = "";
    if (template.prefix.includes("University") || template.prefix.includes("Academy") || template.prefix.includes("College")) {
      name = `${template.prefix}, ${city}`;
    } else {
      name = `${template.prefix} ${city}`;
    }

    // Add identifier if name duplicate might occur
    if (createdColleges.some(c => c.name === name)) {
      name = `${name} - Campus ${Math.floor(Math.random() * 5) + 1}`;
    }

    const slug = generateSlug(name);
    const established = Math.floor(Math.random() * (2018 - 1950 + 1)) + 1950;

    // Rating
    const rating = Math.round((Math.random() * (5.0 - 3.2) + 3.2) * 10) / 10;
    const totalRating = Math.floor(Math.random() * (850 - 50 + 1)) + 50;

    // Fees JSON (INR)
    // Government colleges have lower fees than private/deemed
    let baseFee = 0;
    if (type === CollegeType.GOVERNMENT) {
      baseFee = Math.floor(Math.random() * (120000 - 30000 + 1)) + 30000;
    } else if (type === CollegeType.PRIVATE) {
      baseFee = Math.floor(Math.random() * (450000 - 180000 + 1)) + 180000;
    } else {
      baseFee = Math.floor(Math.random() * (350000 - 150000 + 1)) + 150000;
    }
    const fees = {
      undergraduate: baseFee,
      postgraduate: Math.round(baseFee * 1.25)
    };

    // Placements JSON
    // Average Package (LPA: Lakhs Per Annum) in INR
    let avgPkg = 0;
    if (type === CollegeType.GOVERNMENT) {
      avgPkg = Math.floor(Math.random() * (1600000 - 600000 + 1)) + 600000;
    } else {
      avgPkg = Math.floor(Math.random() * (1200000 - 450000 + 1)) + 450000;
    }
    const highestPkg = Math.round(avgPkg * (Math.random() * (3.5 - 1.8) + 1.8));

    // Choose 3-6 random recruiters
    const numRecruiters = Math.floor(Math.random() * (6 - 3 + 1)) + 3;
    const shuffledRecruiters = [...RECRUITERS].sort(() => 0.5 - Math.random());
    const topRecruiters = shuffledRecruiters.slice(0, numRecruiters);

    const placements = {
      averagePackage: avgPkg,
      highestPackage: highestPkg,
      topRecruiters
    };

    // Courses: pick 4-8 courses
    const numCourses = Math.floor(Math.random() * (8 - 4 + 1)) + 4;
    const shuffledCourses = [...COURSES].sort(() => 0.5 - Math.random());
    const courses = shuffledCourses.slice(0, numCourses);

    // Image
    const imageUrl = CAMPUS_IMAGES[i % CAMPUS_IMAGES.length];

    // Overview
    const overview = `${name}, established in ${established}, is one of the premier institutions of higher learning in ${city}, ${state}. Acknowledged for its outstanding academic standards, modern infrastructure, and robust placement records, the college offers undergraduate and postgraduate courses in various fields. With a campus size covering acres of state-of-the-art labs, a fully-stocked library, and vibrant student recreational centers, it continues to foster innovation, entrepreneurship, and technical excellence. Recruits are regularly hired by top-tier MNCs like ${topRecruiters[0]} and ${topRecruiters[1]}.`;

    const college = await prisma.college.create({
      data: {
        name,
        slug,
        location: `${city}, ${state}`,
        state,
        type,
        established,
        rating,
        totalRating,
        fees,
        placements,
        courses,
        overview,
        imageUrl
      }
    });

    createdColleges.push(college);
  }

  console.log(`Successfully seeded ${createdColleges.length} colleges.`);

  // Auto-bookmark a few colleges for our test user
  console.log("Bookmarking some colleges for test user...");
  const savedPromises = createdColleges.slice(0, 3).map(college => {
    return prisma.savedCollege.create({
      data: {
        userId: testUser.id,
        collegeId: college.id
      }
    });
  });
  await Promise.all(savedPromises);
  console.log("Bookmarked 3 colleges for test user.");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
