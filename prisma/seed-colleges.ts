/**
 * Seeds sample college data (EAV rows + relational child records).
 * Idempotent — skips colleges whose Name cell already matches.
 * Run: npx tsx --env-file=.env prisma/seed-colleges.ts
 */

import { PrismaClient } from "../app/generated/prisma/client";

const prisma = new PrismaClient();

// Column IDs (must match what seed-columns.ts created)
const COL = {
  name: 1,
  status: 2,
  featured: 3,
  location: 4,
  state: 5,
  types: 6,
  coverImage: 7,
  description: 8,
  established: 9,
  phone: 10,
  email: 11,
  website: 12,
};

interface StreamInput {
  name: string;
  duration: string;
  courses: string[];
  feeMin: number;
  feeMax: number;
}

interface RankingInput {
  body: string;
  rank: string;
  year: number;
}

interface CutoffInput {
  exam: string;
  category: string;
  value: string;
}

interface ScholarshipInput {
  name: string;
  provider: string;
  amount: string;
  type: string;
  eligibility: string;
  deadline: string;
}

interface CollegeInput {
  name: string;
  status: string;
  featured: boolean;
  location: string;
  state: string;
  types: string[];
  description: string;
  established: number;
  phone: string;
  email: string;
  website: string;
  streams: StreamInput[];
  rankings: RankingInput[];
  cutoffs: CutoffInput[];
  scholarships: ScholarshipInput[];
}

const COLLEGES: CollegeInput[] = [
  {
    name: "Indian Institute of Technology Madras",
    status: "published",
    featured: true,
    location: "Chennai",
    state: "Tamil Nadu",
    types: ["Engineering", "University"],
    description: "IIT Madras is a premier engineering institution in India, ranked #1 consistently by NIRF. Known for research excellence and strong industry placements.",
    established: 1959,
    phone: "+91-44-2257-8000",
    email: "admissions@iitm.ac.in",
    website: "https://www.iitm.ac.in",
    streams: [
      { name: "B.Tech Computer Science", duration: "4 years", courses: ["Algorithms", "OS", "DBMS", "AI"], feeMin: 100000, feeMax: 120000 },
      { name: "B.Tech Electrical Engineering", duration: "4 years", courses: ["Circuit Theory", "Signals", "Power Systems"], feeMin: 100000, feeMax: 120000 },
      { name: "M.Tech Data Science", duration: "2 years", courses: ["Machine Learning", "Big Data", "Statistics"], feeMin: 120000, feeMax: 140000 },
    ],
    rankings: [
      { body: "NIRF", rank: "1", year: 2024 },
      { body: "QS World", rank: "227", year: 2024 },
      { body: "Times Higher Education", rank: "601-800", year: 2024 },
    ],
    cutoffs: [
      { exam: "JEE Advanced", category: "General", value: "Rank < 50" },
      { exam: "JEE Advanced", category: "OBC", value: "Rank < 200" },
      { exam: "JEE Advanced", category: "SC", value: "Rank < 500" },
    ],
    scholarships: [
      { name: "Merit-cum-Means Scholarship", provider: "IIT Madras", amount: "₹1,00,000/year", type: "merit", eligibility: "CGPA >= 8.0 and family income < 5 LPA", deadline: "2025-09-30" },
      { name: "SC/ST Scholarship", provider: "Government of India", amount: "₹75,000/year", type: "government", eligibility: "SC/ST category students", deadline: "2025-08-31" },
    ],
  },
  {
    name: "Indian Institute of Technology Bombay",
    status: "published",
    featured: true,
    location: "Mumbai",
    state: "Maharashtra",
    types: ["Engineering", "University"],
    description: "IIT Bombay is one of India's top technical institutes, known for entrepreneurship culture, world-class research, and outstanding alumni network.",
    established: 1958,
    phone: "+91-22-2576-7000",
    email: "dean.academic@iitb.ac.in",
    website: "https://www.iitb.ac.in",
    streams: [
      { name: "B.Tech Computer Science", duration: "4 years", courses: ["Algorithms", "Networks", "AI", "Systems"], feeMin: 100000, feeMax: 120000 },
      { name: "B.Tech Electrical Engineering", duration: "4 years", courses: ["Electronics", "Power", "Communications"], feeMin: 100000, feeMax: 120000 },
    ],
    rankings: [
      { body: "NIRF", rank: "3", year: 2024 },
      { body: "QS World", rank: "118", year: 2024 },
    ],
    cutoffs: [
      { exam: "JEE Advanced", category: "General", value: "Rank < 60" },
      { exam: "JEE Advanced", category: "OBC", value: "Rank < 240" },
    ],
    scholarships: [
      { name: "Institute Free Studentship", provider: "IIT Bombay", amount: "₹1,00,000/year", type: "need-based", eligibility: "Family income < 5 LPA", deadline: "2025-09-15" },
    ],
  },
  {
    name: "National Institute of Technology Trichy",
    status: "published",
    featured: true,
    location: "Tiruchirappalli",
    state: "Tamil Nadu",
    types: ["Engineering", "Autonomous"],
    description: "NIT Trichy is consistently ranked among the top NITs in India. Excellent placement record with top MNCs and PSUs recruiting regularly.",
    established: 1964,
    phone: "+91-431-2503000",
    email: "admissions@nitt.edu",
    website: "https://www.nitt.edu",
    streams: [
      { name: "B.Tech Computer Science", duration: "4 years", courses: ["DSA", "OS", "Networks", "Compilers"], feeMin: 150000, feeMax: 180000 },
      { name: "B.Tech Mechanical Engineering", duration: "4 years", courses: ["Thermodynamics", "Manufacturing", "Design"], feeMin: 150000, feeMax: 180000 },
      { name: "B.Tech Civil Engineering", duration: "4 years", courses: ["Structural", "Geotechnical", "Transportation"], feeMin: 150000, feeMax: 180000 },
    ],
    rankings: [
      { body: "NIRF", rank: "8", year: 2024 },
      { body: "NIRF", rank: "15", year: 2024 },
    ],
    cutoffs: [
      { exam: "JEE Main", category: "General", value: "Rank < 5000 (97.5 percentile)" },
      { exam: "JEE Main", category: "OBC", value: "Rank < 12000 (95 percentile)" },
    ],
    scholarships: [
      { name: "NIT Merit Scholarship", provider: "MHRD", amount: "₹50,000/year", type: "merit", eligibility: "Top 10% in class", deadline: "2025-10-31" },
    ],
  },
  {
    name: "Anna University",
    status: "published",
    featured: false,
    location: "Chennai",
    state: "Tamil Nadu",
    types: ["Engineering", "University"],
    description: "Anna University is a state technical university in Tamil Nadu offering engineering, technology, and applied sciences programs across affiliated colleges.",
    established: 1978,
    phone: "+91-44-2235-8000",
    email: "coe@annauniv.edu",
    website: "https://www.annauniv.edu",
    streams: [
      { name: "B.E. Computer Science", duration: "4 years", courses: ["Programming", "DBMS", "Networks", "AI"], feeMin: 50000, feeMax: 65000 },
      { name: "B.E. Electronics & Communication", duration: "4 years", courses: ["Analog", "Digital", "VLSI", "RF"], feeMin: 50000, feeMax: 65000 },
      { name: "M.E. Software Engineering", duration: "2 years", courses: ["Software Design", "Testing", "Architecture"], feeMin: 60000, feeMax: 75000 },
    ],
    rankings: [
      { body: "NIRF", rank: "24", year: 2024 },
    ],
    cutoffs: [
      { exam: "TNEA", category: "General", value: "Cutoff 200/200 (top 500 rank)" },
    ],
    scholarships: [
      { name: "Tamil Nadu Government Scholarship", provider: "Tamil Nadu Government", amount: "₹25,000/year", type: "government", eligibility: "Tamil Nadu residents with income < 2.5 LPA", deadline: "2025-11-30" },
    ],
  },
  {
    name: "PSG College of Technology",
    status: "published",
    featured: false,
    location: "Coimbatore",
    state: "Tamil Nadu",
    types: ["Engineering", "Autonomous"],
    description: "PSG College of Technology is one of the premier autonomous engineering colleges in Tamil Nadu with strong industry connections and excellent placement.",
    established: 1951,
    phone: "+91-422-4344000",
    email: "principal@psgtech.ac.in",
    website: "https://www.psgtech.ac.in",
    streams: [
      { name: "B.E. Computer Science", duration: "4 years", courses: ["Programming", "OS", "DBMS", "Web Dev"], feeMin: 80000, feeMax: 95000 },
      { name: "B.E. Mechanical Engineering", duration: "4 years", courses: ["Manufacturing", "CAD/CAM", "Fluid Mechanics"], feeMin: 80000, feeMax: 95000 },
    ],
    rankings: [
      { body: "NIRF", rank: "45", year: 2024 },
    ],
    cutoffs: [
      { exam: "TNEA", category: "General", value: "Cutoff 195/200 (rank ~1200)" },
    ],
    scholarships: [],
  },
  {
    name: "Vellore Institute of Technology",
    status: "published",
    featured: true,
    location: "Vellore",
    state: "Tamil Nadu",
    types: ["Engineering", "Deemed University"],
    description: "VIT University is a leading deemed university known for diverse programs, strong research output, and excellent global partnerships.",
    established: 1984,
    phone: "+91-416-220-2020",
    email: "admissions@vit.ac.in",
    website: "https://www.vit.ac.in",
    streams: [
      { name: "B.Tech Computer Science", duration: "4 years", courses: ["DSA", "AI", "Cloud", "Cybersecurity"], feeMin: 190000, feeMax: 220000 },
      { name: "B.Tech Mechanical Engineering", duration: "4 years", courses: ["Manufacturing", "Robotics", "Thermal"], feeMin: 170000, feeMax: 200000 },
      { name: "B.Tech Biotechnology", duration: "4 years", courses: ["Genetics", "Bioinformatics", "Biochemistry"], feeMin: 165000, feeMax: 195000 },
    ],
    rankings: [
      { body: "NIRF", rank: "11", year: 2024 },
      { body: "QS World", rank: "801-1000", year: 2024 },
    ],
    cutoffs: [
      { exam: "VITEEE", category: "General", value: "Rank < 15000 (85 percentile)" },
    ],
    scholarships: [
      { name: "VIT Merit Scholarship", provider: "VIT University", amount: "₹50,000/year", type: "merit", eligibility: "VITEEE rank < 1000", deadline: "2025-07-31" },
      { name: "Chancellor's Award", provider: "VIT University", amount: "₹2,00,000 one-time", type: "merit", eligibility: "VITEEE rank < 100", deadline: "2025-07-15" },
    ],
  },
  {
    name: "Sri Venkateswara College of Engineering",
    status: "published",
    featured: false,
    location: "Sriperumbudur",
    state: "Tamil Nadu",
    types: ["Engineering", "Autonomous"],
    description: "SVCE is an autonomous engineering college affiliated to Anna University with consistent NAAC A+ accreditation and strong placement record.",
    established: 1985,
    phone: "+91-44-2714-5777",
    email: "principal@svce.ac.in",
    website: "https://www.svce.ac.in",
    streams: [
      { name: "B.E. Computer Science", duration: "4 years", courses: ["Programming", "AI", "Web", "Mobile"], feeMin: 85000, feeMax: 100000 },
      { name: "B.E. Information Technology", duration: "4 years", courses: ["Networks", "Security", "Cloud", "DevOps"], feeMin: 85000, feeMax: 100000 },
    ],
    rankings: [
      { body: "NIRF", rank: "120", year: 2024 },
    ],
    cutoffs: [
      { exam: "TNEA", category: "General", value: "Cutoff 192/200 (rank ~2500)" },
    ],
    scholarships: [],
  },
  {
    name: "Indian Institute of Management Bangalore",
    status: "published",
    featured: true,
    location: "Bangalore",
    state: "Karnataka",
    types: ["Management", "Autonomous"],
    description: "IIM Bangalore is one of India's top business schools, consistently ranked in top global MBA programs. Known for exceptional leadership development.",
    established: 1973,
    phone: "+91-80-2699-3000",
    email: "pgp@iimb.ac.in",
    website: "https://www.iimb.ac.in",
    streams: [
      { name: "MBA (PGP)", duration: "2 years", courses: ["Strategy", "Finance", "Marketing", "Operations"], feeMin: 2200000, feeMax: 2600000 },
      { name: "Executive MBA", duration: "1 year", courses: ["Leadership", "Strategy", "Digital Transformation"], feeMin: 2600000, feeMax: 3000000 },
    ],
    rankings: [
      { body: "NIRF", rank: "2", year: 2024 },
      { body: "FT Global MBA", rank: "55", year: 2024 },
    ],
    cutoffs: [
      { exam: "CAT", category: "General", value: "99.7 percentile" },
      { exam: "CAT", category: "OBC", value: "97.0 percentile" },
    ],
    scholarships: [
      { name: "IIM Bangalore Fellowship", provider: "IIM Bangalore", amount: "₹5,00,000", type: "merit", eligibility: "Top 5% of PGP batch", deadline: "2025-06-30" },
    ],
  },
  {
    name: "Manipal Academy of Higher Education",
    status: "published",
    featured: false,
    location: "Manipal",
    state: "Karnataka",
    types: ["Engineering", "Medical", "Deemed University"],
    description: "Manipal Academy is a comprehensive deemed university offering programs in engineering, medical, management, and liberal arts with strong global exposure.",
    established: 1953,
    phone: "+91-820-2922-200",
    email: "admissions@manipal.edu",
    website: "https://manipal.edu",
    streams: [
      { name: "B.Tech Computer Science", duration: "4 years", courses: ["AI", "Cloud", "Cybersecurity", "IoT"], feeMin: 230000, feeMax: 270000 },
      { name: "MBBS", duration: "5.5 years", courses: ["Anatomy", "Physiology", "Pathology", "Surgery"], feeMin: 1400000, feeMax: 1700000 },
      { name: "MBA", duration: "2 years", courses: ["Finance", "HR", "Marketing", "International Business"], feeMin: 380000, feeMax: 430000 },
    ],
    rankings: [
      { body: "NIRF", rank: "5", year: 2024 },
    ],
    cutoffs: [
      { exam: "MET", category: "General", value: "Rank < 5000 (82 percentile)" },
    ],
    scholarships: [
      { name: "Manipal Merit Scholarship", provider: "Manipal Academy", amount: "₹1,00,000/year", type: "merit", eligibility: "12th board marks >= 90%", deadline: "2025-07-31" },
    ],
  },
  {
    name: "Amrita Vishwa Vidyapeetham",
    status: "published",
    featured: false,
    location: "Coimbatore",
    state: "Tamil Nadu",
    types: ["Engineering", "Medical", "Deemed University"],
    description: "Amrita is a multi-campus deemed university with strong focus on research, spiritual values, and innovation across engineering, medical, and management disciplines.",
    established: 2003,
    phone: "+91-422-2685-000",
    email: "admissions@amrita.edu",
    website: "https://www.amrita.edu",
    streams: [
      { name: "B.Tech Computer Science", duration: "4 years", courses: ["Programming", "Networks", "AI", "Security"], feeMin: 175000, feeMax: 210000 },
      { name: "B.Tech Artificial Intelligence", duration: "4 years", courses: ["ML", "Deep Learning", "NLP", "Computer Vision"], feeMin: 190000, feeMax: 220000 },
    ],
    rankings: [
      { body: "NIRF", rank: "7", year: 2024 },
    ],
    cutoffs: [
      { exam: "AEEE", category: "General", value: "Rank < 8000 (80 percentile)" },
    ],
    scholarships: [
      { name: "Amrita Scholarship", provider: "Amrita University", amount: "₹75,000/year", type: "merit", eligibility: "AEEE rank < 2000", deadline: "2025-08-15" },
    ],
  },
];

async function main() {
  // Get existing college names to avoid duplicates
  const existingCells = await prisma.colCell.findMany({
    where: { columnId: COL.name },
    select: { value: true, collegeId: true },
  });
  const existingNames = new Set(
    existingCells.map((c) => {
      try { return (c.value as string).replace(/^"|"$/g, "").toLowerCase(); } catch { return ""; }
    })
  );

  let created = 0;
  let skipped = 0;

  for (const college of COLLEGES) {
    if (existingNames.has(college.name.toLowerCase())) {
      console.log(`  Skipped (exists): ${college.name}`);
      skipped++;
      continue;
    }

    // Create the EAV College row
    const row = await prisma.college.create({ data: { rowOrder: created } });
    const collegeId = row.id;

    // Create EAV cells
    const cells = [
      { collegeId, columnId: COL.name, value: JSON.stringify(college.name) },
      { collegeId, columnId: COL.status, value: JSON.stringify({ id: college.status, label: college.status === "published" ? "Published" : "Draft" }) },
      { collegeId, columnId: COL.featured, value: JSON.stringify(college.featured) },
      { collegeId, columnId: COL.location, value: JSON.stringify(college.location) },
      { collegeId, columnId: COL.state, value: JSON.stringify({ id: college.state, label: college.state }) },
      { collegeId, columnId: COL.types, value: JSON.stringify(college.types.map(t => ({ id: t, label: t }))) },
      { collegeId, columnId: COL.description, value: JSON.stringify(college.description) },
      { collegeId, columnId: COL.established, value: JSON.stringify(college.established) },
      { collegeId, columnId: COL.phone, value: JSON.stringify(college.phone) },
      { collegeId, columnId: COL.email, value: JSON.stringify(college.email) },
      { collegeId, columnId: COL.website, value: JSON.stringify(college.website) },
    ];
    await prisma.colCell.createMany({ data: cells });

    // Streams
    for (const s of college.streams) {
      await prisma.stream.create({
        data: { collegeId, name: s.name, duration: s.duration, courses: s.courses, feeMin: s.feeMin, feeMax: s.feeMax },
      });
    }

    // Rankings
    for (const r of college.rankings) {
      await prisma.ranking.create({
        data: { collegeId, body: r.body, rank: r.rank, year: r.year },
      });
    }

    // Cutoffs
    for (const c of college.cutoffs) {
      await prisma.cutoff.create({
        data: { collegeId, exam: c.exam, category: c.category, value: c.value },
      });
    }

    // Scholarships
    for (const sc of college.scholarships) {
      await prisma.scholarship.create({
        data: { collegeId, name: sc.name, provider: sc.provider, amount: sc.amount, type: sc.type, eligibility: sc.eligibility, deadline: sc.deadline },
      });
    }

    console.log(`✓ Created: ${college.name}`);
    created++;
  }

  console.log(`\nDone. Created: ${created}, Skipped: ${skipped}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
