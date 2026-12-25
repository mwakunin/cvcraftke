import type { CVFormData } from "@/lib/types/cv";

/** An invented person, used to draw template previews and in tests. */
export const SAMPLE_CV: Omit<CVFormData, "templateId" | "accentColor"> = {
  title: "Sample CV",
  personalInfo: {
    fullName: "Wanjirũ Achieng",
    email: "wanjiru@example.com",
    phone: "+254 700 000 000",
    location: "Nairobi, Kenya",
    linkedIn: "https://www.linkedin.com/in/example",
    website: "https://example.com",
    github: "https://github.com/example",
  },
  summary:
    "Operations manager with eight years in logistics and retail across East Africa. Known for turning slow manual processes into simple systems that teams keep using.",
  experience: [
    {
      id: "1",
      position: "Operations Manager",
      company: "Example Logistics Ltd",
      location: "Nairobi",
      startDate: "2021-03",
      current: true,
      description: "",
      achievements: [
        "Cut average delivery time from 72 to 41 hours by re-planning 14 routes",
        "Led a team of 26 across three depots, with staff turnover down by a third",
        "Moved supplier payments to M-Pesa, closing the books four days sooner",
      ],
    },
    {
      id: "2",
      position: "Logistics Coordinator",
      company: "Sample Retail Group",
      location: "Mombasa",
      startDate: "2017-06",
      endDate: "2021-02",
      current: false,
      description: "",
      achievements: [
        "Tracked 1,200 monthly shipments with 99% of paperwork right first time",
        "Trained 40 store staff on a new stock system in six weeks",
      ],
    },
    {
      id: "3",
      position: "Stores Assistant",
      company: "Demo Supplies",
      location: "Nakuru",
      startDate: "2015-01",
      endDate: "2017-05",
      current: false,
      description:
        "Received, checked and shelved stock for a regional building-supplies wholesaler.",
      achievements: [],
    },
  ],
  education: [
    {
      id: "1",
      institution: "Example University",
      degree: "BCom",
      field: "Supply Chain Management",
      location: "Nairobi",
      startDate: "2011",
      endDate: "2015",
      grade: "Second Class Honours, Upper Division",
    },
  ],
  skills: {
    technical: ["Route planning", "Excel", "SAP", "Power BI", "Procurement"],
    soft: ["Leadership", "Negotiation"],
    languages: [
      { language: "English", proficiency: "fluent" },
      { language: "Kiswahili", proficiency: "native" },
    ],
  },
  certifications: [
    {
      id: "1",
      name: "Certified Supply Chain Professional",
      issuer: "Example Institute",
      date: "2022-08",
    },
  ],
  projects: [
    {
      id: "1",
      name: "Depot dashboard",
      description:
        "Live view of stock and late deliveries, used daily by all three depots.",
      technologies: ["Power BI", "SQL"],
    },
  ],
};
