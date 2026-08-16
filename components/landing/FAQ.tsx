// components/landing/FAQ.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Is CVCraft really free?",
    answer:
      "Yes! Our free plan includes 1 professional template, basic AI suggestions (3 per day), and PDF downloads with a small watermark. You can create and download a complete CV without paying anything.",
  },
  {
    question: "What makes CVCraft different from other CV builders?",
    answer:
      "CVCraft is built specifically for the Kenyan job market with features like M-Pesa payments, Kenya-specific templates, and templates optimized for local companies. Our AI understands the local context and generates content that resonates with Kenyan employers.",
  },
  {
    question: "Are the templates really ATS-friendly?",
    answer:
      "Absolutely! All our templates are tested against major Applicant Tracking Systems (ATS) used by Kenyan companies. We avoid graphics, tables, and formatting that could confuse ATS parsers. Our premium ATS scanner gives you a score and specific recommendations.",
  },
  {
    question: "How does the AI content enhancement work?",
    answer:
      "Our AI analyzes your input and generates 3 professional variations using achievement-focused language, action verbs, and quantifiable results. You can choose the version you like best or edit it further. It's like having a professional CV writer on demand!",
  },
  {
    question: "Can I cancel my subscription anytime?",
    answer:
      "Yes, you can cancel anytime with no questions asked. If you cancel within 7 days, you'll get a full refund. After that, you'll retain access until the end of your billing period.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept M-Pesa (mobile money) and card payments via Pesapal (Visa, Mastercard). M-Pesa is instant, while card payments may take a few minutes to process.",
  },
  {
    question: "Do I need design skills to use CVCraft?",
    answer:
      "Not at all! Our templates are pre-designed by professionals. Just fill in your information, choose your colors, and you're done. The AI helps with the writing, so you don't need to be a wordsmith either.",
  },
  {
    question: "Can I use CVCraft on my phone?",
    answer:
      "Yes! CVCraft works perfectly on mobile devices. You can create, edit, and download your CV from your smartphone. However, for the best experience, we recommend using a laptop or desktop for initial creation.",
  },
  {
    question: "How does the portfolio website work?",
    answer:
      "When you upgrade to premium, you can generate a beautiful portfolio website from your CV in one click. You'll get a unique URL (yourname.cvcraftsite.com) that you can share with employers. It's mobile-responsive and looks professional.",
  },
  {
    question: "Is my data safe?",
    answer:
      "Yes! We take security seriously. All data is encrypted, we never share your information with third parties, and you can delete your account and data anytime. We comply with Kenya's Data Protection Act.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="py-20 sm:py-32">
      <div className="container max-w-4xl">
        <div className="text-center space-y-4 mb-16">
          <Badge variant="secondary" className="w-fit mx-auto">
            FAQ
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Frequently Asked <span className="text-primary">Questions</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Everything you need to know about CVCraft
          </p>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="border rounded-lg px-6"
            >
              <AccordionTrigger className="text-left hover:no-underline">
                <span className="font-semibold">{faq.question}</span>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <p className="text-center text-muted-foreground mt-12">
          Still have questions?{" "}
          <a href="mailto:hello@cvcraft.co.ke" className="text-primary hover:underline">
            Contact our support team
          </a>
        </p>
      </div>
    </section>
  );
}
