// components/landing/FAQ.tsx
"use client";

import { FREE_TIER_LIMITS, formatKes, PRODUCTS } from "@/lib/plans";
import { portfolioAddress } from "@/lib/portfolio-url";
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
      `Yes. The free plan includes 1 template, ${FREE_TIER_LIMITS.aiSuggestionsPerDay} AI suggestions a day, ${FREE_TIER_LIMITS.coverLettersPerWeek} cover letter a week, and PDF downloads with a watermark across the page. You can make and download a complete CV without paying anything.`,
  },
  {
    question: "What makes CVCraft different from other CV builders?",
    answer:
      `It's built for Kenya. You pay by M-Pesa, in shillings, and you can buy a single CV for KES ${formatKes(PRODUCTS.single_cv.amountKes)} instead of a subscription. Names with letters like ĩ and ũ print correctly in every template.`,
  },
  {
    question: "Are the templates really ATS-friendly?",
    answer:
      "Every template is saved as real text, not a picture, with standard section headings, and we test that all of it can be read back out of the PDF. Employers use many different systems, so we can't promise how any one of them will treat your CV. The premium ATS scanner gives you a score and specific suggestions.",
  },
  {
    question: "How does the AI content enhancement work?",
    answer:
      "It reads what you wrote and suggests 3 versions with stronger wording. Pick one, edit it, or keep your own. Check anything it suggests, especially numbers, before you send your CV.",
  },
  {
    question: "Will I be charged again automatically?",
    answer:
      "No. A payment covers 30 days or a year, then simply runs out unless you pay again, so there is nothing to cancel. If you change your mind within 7 days of paying for a subscription, email us for a full refund.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "M-Pesa. Enter your number, approve the prompt on your phone, and your plan starts as soon as Safaricom confirms the payment.",
  },
  {
    question: "Do I need design skills to use CVCraft?",
    answer:
      "No. Fill in your details, pick a template and a colour, and the layout is done for you. The AI helps with the wording too.",
  },
  {
    question: "Can I use CVCraft on my phone?",
    answer:
      "Yes. You can create, edit, and download your CV on your phone. A laptop makes the longer typing easier.",
  },
  {
    question: "How does the portfolio website work?",
    answer:
      `With Premium, you can turn a CV into a website with its own address, such as ${portfolioAddress("yourname")}. Choose a theme, see it before you publish, and take it down whenever you like. It works on phones and computers.`,
  },
  {
    question: "Is my data safe?",
    answer:
      "We never sell your data. We share it only with the companies that run parts of the service, such as Safaricom for payments, and our privacy policy lists all of them. You can delete your account and everything in it from Settings.",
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
