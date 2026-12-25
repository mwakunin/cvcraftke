// lib/ai/prompts.ts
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
   - Use action verbs and quantifiable metrics where possible
   - Be ATS-friendly (avoid graphics, tables, special characters)
   - Sound natural and authentic

3. Focus on:
   - What makes the candidate unique
   - Concrete achievements over responsibilities
   - Skills that match the target role
   - Industry-specific terminology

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
   - RESULTS: Heavy focus on quantifiable outcomes and metrics
   - RESPONSIBILITY: Focus on scope, leadership, and ownership
   - BALANCED: Mix of both approaches

2. Each bullet should:
   - Start with a strong action verb (Led, Developed, Managed, Increased, etc.)
   - Include specific metrics/numbers where possible
   - Demonstrate impact and value
   - Be concise (1-2 lines max)
   - Use the STAR method (Situation, Task, Action, Result) implicitly

3. Action verbs to use: Led, Managed, Developed, Increased, Reduced, Implemented, Spearheaded, Optimized, Streamlined, Designed, Built, Launched

4. Include metrics like:
   - Percentages (increased by X%)
   - Dollar amounts (saved $X)
   - Time saved (reduced by X hours/days)
   - Team size (managed team of X)
   - User/customer numbers (served X users)

Return ONLY a valid JSON object in this exact format:
{
  "results": ["Bullet 1", "Bullet 2", "Bullet 3", "Bullet 4"],
  "responsibility": ["Bullet 1", "Bullet 2", "Bullet 3", "Bullet 4"],
  "balanced": ["Bullet 1", "Bullet 2", "Bullet 3", "Bullet 4"]
}

Do not include any other text, explanations, or markdown formatting.
`,

  generateCoverLetter: (data: {
    jobTitle: string;
    companyName: string;
    jobDescription?: string;
    hiringManagerName?: string;
    tone: string;
    cvSummary?: string;
    experience?: string;
    skills?: string[];
  }) => `
You are an expert cover letter writer. Create a compelling, personalized cover letter for the following job application.

Job Details:
- Position: ${data.jobTitle}
- Company: ${data.companyName}
${data.hiringManagerName ? `- Hiring Manager: ${data.hiringManagerName}` : ""}

${data.jobDescription ? `Job Description:\n${data.jobDescription}\n` : ""}

Candidate Background:
${data.cvSummary ? `Summary: ${data.cvSummary}` : ""}
${data.experience ? `Experience: ${data.experience}` : ""}
${data.skills ? `Skills: ${data.skills.join(", ")}` : ""}

Tone: ${data.tone}

Requirements:
1. Structure:
   - Opening: Compelling hook that shows enthusiasm and explains why you're writing
   - Body (2-3 paragraphs):
     * Connect your experience to the job requirements
     * Highlight 2-3 specific achievements relevant to the role
     * Show knowledge of the company and why you want to work there
   - Closing: Strong call to action, express enthusiasm

2. Style Guidelines:
   ${
     data.tone === "professional"
       ? "- Traditional business writing\n   - Formal but friendly\n   - Conservative language"
       : ""
   }
   ${
     data.tone === "enthusiastic"
       ? "- High energy and passion\n   - Show genuine excitement\n   - Warm and personable"
       : ""
   }
   ${
     data.tone === "creative"
       ? "- Unique and memorable\n   - Show personality\n   - Stand out from the crowd"
       : ""
   }
   ${
     data.tone === "formal"
       ? "- Very traditional\n   - Extremely professional\n   - Conservative approach"
       : ""
   }

3. Key Elements:
   - Make it personal and specific to THIS company and role
   - Use keywords from the job description naturally
   - Demonstrate knowledge of the company
   - Be confident but not arrogant
   - Show how you can solve their problems
   - Keep it to 300-350 words
   - Use proper business letter format

4. Avoid:
   - Generic phrases ("I'm a hard worker")
   - Repeating your CV word-for-word
   - Focusing on what you want instead of what you offer
   - Typos and grammatical errors
   - Being too humble or too boastful

Return ONLY the cover letter text. Start with the date and recipient's address. Use proper business letter formatting. Do not include any JSON, markdown, or explanations.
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
