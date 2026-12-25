// lib/ai/prompts.ts
import type { CoverLetterTone } from "@/lib/cover-letter";

const TONE_GUIDANCE: Record<CoverLetterTone, string> = {
  professional: "formal but friendly, in plain business English.",
  enthusiastic: "warm and energetic, with real interest in the work.",
  creative: "distinctive, with some personality, while staying professional.",
  formal: "traditional and reserved.",
};

export const CV_PROMPTS = {
  enhanceSummary: (summary: string, role?: string) => `
You are an expert CV writer specializing in professional summaries. Your task is to enhance the following professional summary to make it more impactful, achievement-focused, and ATS-friendly.

Original Summary:
${summary}

${role ? `Target Role: ${role}` : ""}

Requirements:
1. Create THREE variations with different styles:
   - CONSERVATIVE: Traditional, formal, risk-averse
   - DYNAMIC: Action-oriented, confident, results-driven
   - BALANCED: Mix of both approaches

2. Each variation should:
   - Be 50-100 words
   - Start with a strong professional descriptor
   - Include 2-3 key achievements or skills
   - Use action verbs, and any figures the original gives
   - Be ATS-friendly (avoid graphics, tables, special characters)
   - Sound natural and authentic

3. Focus on:
   - What makes the candidate unique
   - Concrete achievements over responsibilities
   - Skills that match the target role
   - Industry-specific terminology

4. Use only facts from the original summary. Never invent a figure, employer, qualification, skill, or achievement.

Return ONLY a valid JSON object in this exact format:
{
  "conservative": "Enhanced summary text here...",
  "dynamic": "Enhanced summary text here...",
  "balanced": "Enhanced summary text here..."
}

Do not include any other text, explanations, or markdown formatting.
`,

  enhanceExperience: (
    description: string,
    position: string,
    company: string
  ) => `
You are an expert CV writer specializing in work experience descriptions. Transform the following job description into powerful, achievement-focused bullet points.

Position: ${position}
Company: ${company}

Original Description:
${description}

Requirements:
1. Create THREE variations of bullet points (3-5 bullets each):
   - RESULTS: Focus on outcomes, with the figures the description gives
   - RESPONSIBILITY: Focus on scope, leadership, and ownership
   - BALANCED: Mix of both approaches

2. Each bullet should:
   - Start with a strong action verb (Led, Developed, Managed, Increased, etc.)
   - Demonstrate impact and value
   - Be concise (1-2 lines max)
   - Use the STAR method (Situation, Task, Action, Result) implicitly

3. Action verbs to use: Led, Managed, Developed, Increased, Reduced, Implemented, Spearheaded, Optimized, Streamlined, Designed, Built, Launched

4. Use only facts from the original description. Keep every figure it gives, and never invent one: the candidate will be asked about these in an interview. Where it gives no figure, describe the outcome in words.

Return ONLY a valid JSON object in this exact format:
{
  "results": ["Bullet 1", "Bullet 2", "Bullet 3", "Bullet 4"],
  "responsibility": ["Bullet 1", "Bullet 2", "Bullet 3", "Bullet 4"],
  "balanced": ["Bullet 1", "Bullet 2", "Bullet 3", "Bullet 4"]
}

Do not include any other text, explanations, or markdown formatting.
`,

  /** Only the paragraphs. lib/cover-letter.ts adds everything around them. */
  coverLetterBody: (data: {
    jobTitle: string;
    companyName: string;
    jobDescription: string | null;
    tone: CoverLetterTone;
    /** The CV as plain text, or null when none was chosen. */
    background: string | null;
  }) => `
Write the body of a cover letter for a job application in Kenya.

Position: ${data.jobTitle}
Company: ${data.companyName}

${
  data.jobDescription
    ? `<job_description>\n${data.jobDescription}\n</job_description>`
    : "No job description was given. Don't guess at what it might have said."
}

${
  data.background
    ? `<cv>\n${data.background}\n</cv>`
    : "The candidate gave no CV. Where the letter needs a fact about them, leave a gap in square brackets for them to fill in, such as [your most relevant achievement]."
}

Tone: ${TONE_GUIDANCE[data.tone]}

What to write:
- Three or four short paragraphs, 250 to 330 words in all.
- Open with the role and the strongest reason this candidate suits it.
- Then take two or three things from the CV and connect each to something the job needs.
- Close by asking for an interview.

Rules:
- Use only facts from the CV and the job description. Never invent an employer, qualification, figure, or achievement, or anything about the company. If the job asks for something the CV doesn't show, leave it out rather than claim it.
- Don't copy sentences from the CV, and avoid stock phrases such as "I am a hard worker".
- Use British spelling.

Return only the paragraphs, separated by blank lines. The address, date, greeting, subject line, sign-off, and name are added separately, so leave them out. No markdown and no commentary.
`,
};

// Additional helper for ATS optimization
export const ATS_OPTIMIZATION_PROMPT = (cvContent: string) => `
You are an ATS (Applicant Tracking System) optimization expert. Analyze this CV and provide actionable recommendations to improve its ATS compatibility score.

CV Content:
${cvContent}

Analyze and score (0-100) on these criteria:
1. **Format & Structure** (20 points)
   - Use of standard section headings
   - Clean formatting (no tables, text boxes, graphics)
   - Consistent date formats
   - Proper use of whitespace

2. **Keywords & Skills** (25 points)
   - Relevant industry keywords
   - Technical skills mentioned
   - Use of standard job titles
   - Action verbs in experience

3. **Contact Information** (15 points)
   - Email address present
   - Phone number present
   - Location/city included
   - LinkedIn URL (bonus)

4. **Experience & Education** (20 points)
   - Clear company names and dates
   - Measurable achievements
   - Education properly formatted
   - No employment gaps explained

5. **Content Quality** (20 points)
   - Clear, concise language
   - No spelling/grammar errors
   - Appropriate length (1-2 pages)
   - Professional tone

Return ONLY a valid JSON object:
{
  "overallScore": 85,
  "categoryScores": {
    "format": 18,
    "keywords": 20,
    "contact": 15,
    "experience": 18,
    "content": 17
  },
  "recommendations": [
    "Add more technical skills keywords",
    "Include LinkedIn profile URL",
    "Quantify achievements with metrics"
  ],
  "strengths": [
    "Clear section headings",
    "Good use of action verbs"
  ]
}
`;
