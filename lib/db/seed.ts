// lib/db/seed.ts
import { db } from './index';
import { templates } from './schema';

async function seed() {
  console.log('🌱 Seeding database...');

  // Seed templates
  const templateData = [
    // Free template
    {
      id: 'classic-professional',
      name: 'Classic Professional',
      description: 'A timeless, ATS-friendly template perfect for any industry',
      category: 'professional' as const,
      isPremium: false,
      previewImage: '/templates/classic-professional.png',
      config: {
        layout: 'single-column' as const,
        fontFamily: 'Inter',
        fontSize: 11,
        lineHeight: 1.5,
        sectionSpacing: 20,
      },
    },

    // Premium templates
    {
      id: 'executive-bold',
      name: 'Executive Bold',
      description: 'Stand out with a bold sidebar design for senior positions',
      category: 'professional' as const,
      isPremium: true,
      previewImage: '/templates/executive-bold.png',
      config: {
        layout: 'sidebar' as const,
        fontFamily: 'Inter',
        fontSize: 11,
        lineHeight: 1.5,
        sectionSpacing: 24,
      },
    },
    {
      id: 'creative-modern',
      name: 'Creative Modern',
      description: 'Perfect for designers and creative professionals',
      category: 'creative' as const,
      isPremium: true,
      previewImage: '/templates/creative-modern.png',
      config: {
        layout: 'two-column' as const,
        fontFamily: 'Poppins',
        fontSize: 10,
        lineHeight: 1.6,
        sectionSpacing: 18,
      },
    },
    {
      id: 'tech-developer',
      name: 'Tech Developer',
      description: 'Optimized for software engineers and tech roles',
      category: 'tech' as const,
      isPremium: true,
      previewImage: '/templates/tech-developer.png',
      config: {
        layout: 'two-column' as const,
        fontFamily: 'Roboto Mono',
        fontSize: 10,
        lineHeight: 1.5,
        sectionSpacing: 16,
      },
    },
    {
      id: 'minimalist-elegant',
      name: 'Minimalist Elegant',
      description: 'Clean and simple design that lets your experience shine',
      category: 'modern' as const,
      isPremium: true,
      previewImage: '/templates/minimalist-elegant.png',
      config: {
        layout: 'single-column' as const,
        fontFamily: 'Inter',
        fontSize: 11,
        lineHeight: 1.6,
        sectionSpacing: 24,
      },
    },
    {
      id: 'academic-researcher',
      name: 'Academic Researcher',
      description: 'Designed for academics, researchers, and PhDs',
      category: 'academic' as const,
      isPremium: true,
      previewImage: '/templates/academic-researcher.png',
      config: {
        layout: 'single-column' as const,
        fontFamily: 'Georgia',
        fontSize: 11,
        lineHeight: 1.6,
        sectionSpacing: 20,
      },
    },
  ];

  await db.insert(templates).values(templateData).onConflictDoNothing();

  console.log('✅ Database seeded successfully!');
  console.log(`   - Created ${templateData.length} templates`);
}

seed()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
