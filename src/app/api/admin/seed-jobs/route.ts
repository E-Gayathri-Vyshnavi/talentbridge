import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/mongodb';
import { Job } from '@/models';
import { ADMIN_COOKIE, verifyAdminToken } from '@/lib/session';

const SAMPLE_JOBS = [
  {
    slug: 'senior-fullstack-nextjs-technova',
    title: 'Senior Full Stack Next.js Developer',
    companyName: 'TechNova India',
    department: 'Software & IT',
    location: 'Hyderabad / Hybrid',
    experienceRange: '3 - 6 Years',
    salaryRange: '₹14 - 22 LPA',
    description:
      'Build high-performance web applications using Next.js, TypeScript, Tailwind CSS, and MongoDB. Work directly with engineering leads on scalable product features.',
    status: 'Published',
  },
  {
    slug: 'frontend-react-engineer-pixelcraft',
    title: 'Frontend React Engineer',
    companyName: 'PixelCraft Labs',
    department: 'Engineering',
    location: 'Bengaluru / Remote',
    experienceRange: '1 - 3 Years',
    salaryRange: '₹8 - 12 LPA',
    description:
      'Craft responsive, accessible UI components with React, TypeScript, and modern CSS. Collaborate with designers to ship fast, polished user experiences.',
    status: 'Published',
  },
  {
    slug: 'data-analyst-sql-powerbi-finlytics',
    title: 'Data Analyst (SQL & Power BI)',
    companyName: 'Finlytics Corp',
    department: 'Data & Analytics',
    location: 'Remote',
    experienceRange: '1 - 4 Years',
    salaryRange: '₹6 - 10 LPA',
    description:
      'Analyze business datasets, build executive dashboards in Power BI, and write optimized SQL queries to drive weekly product and growth decisions.',
    status: 'Published',
  },
  {
    slug: 'backend-nodejs-developer-cloudscale',
    title: 'Backend Node.js Developer',
    companyName: 'CloudScale Systems',
    department: 'Software & IT',
    location: 'Chennai / Hybrid',
    experienceRange: '2 - 5 Years',
    salaryRange: '₹10 - 16 LPA',
    description:
      'Design RESTful APIs and microservices using Node.js, Express, and MongoDB. Focus on authentication, caching, and low-latency performance.',
    status: 'Published',
  },
  {
    slug: 'product-designer-uiux-brightflow',
    title: 'UI/UX Product Designer',
    companyName: 'BrightFlow Digital',
    department: 'Product & Design',
    location: 'Hyderabad / On-site',
    experienceRange: '2 - 4 Years',
    salaryRange: '₹9 - 14 LPA',
    description:
      'Lead end-to-end user research, wireframing, and high-fidelity Figma prototypes for B2B SaaS and mobile recruitment workflows.',
    status: 'Published',
  },
  {
    slug: 'hr-talent-acquisition-specialist-nexgen',
    title: 'Talent Acquisition Specialist',
    companyName: 'NexGen Consulting',
    department: 'HR & Operations',
    location: 'Pune / Hybrid',
    experienceRange: '1 - 3 Years',
    salaryRange: '₹4 - 7 LPA',
    description:
      'Manage full-cycle technical recruiting, screen candidate pipelines, coordinate interviews, and deliver a transparent candidate experience.',
    status: 'Published',
  },
];

export async function POST() {
  try {
    const token = (await cookies()).get(ADMIN_COOKIE)?.value;
    const admin = await verifyAdminToken(token);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized. Please log in as Admin.' }, { status: 401 });
    }

    await connectDB();

    let created = 0;
    for (const job of SAMPLE_JOBS) {
      const exists = await Job.findOne({ slug: job.slug });
      if (!exists) {
        await Job.create({
          ...job,
          createdBy: admin.sub,
        });
        created++;
      }
    }

    return NextResponse.json({
      message: `Seeded ${created} new published job(s).`,
      totalSampleJobs: SAMPLE_JOBS.length,
    });
  } catch (err) {
    console.error('Seed jobs error:', err);
    return NextResponse.json({ error: 'Failed to seed jobs.' }, { status: 500 });
  }
}