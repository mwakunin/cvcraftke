// components/landing/Footer.tsx
import Link from "next/link";
import { Icons } from "@/components/ui/icons";
import { SECTIONS } from "./sections";

const SOCIAL = [
  { name: "X", href: "https://twitter.com/cvcraftke", icon: Icons.twitter },
  {
    name: "Facebook",
    href: "https://facebook.com/cvcraftke",
    icon: Icons.facebook,
  },
  {
    name: "Instagram",
    href: "https://instagram.com/cvcraftke",
    icon: Icons.instagram,
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com/company/cvcraftke",
    icon: Icons.linkedin,
  },
];

export function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <Icons.logo className="h-6 w-6" />
              <span className="font-bold text-lg">CVCraft</span>
            </Link>
            <p className="text-sm text-muted-foreground mb-4">
              AI-powered CV builder for Kenyan job seekers. Create professional CVs in minutes.
            </p>
            <div className="flex gap-4">
              {SOCIAL.map(({ name, href, icon: Icon }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`CVCraft on ${name}`}
                  className="text-muted-foreground hover:text-primary"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="font-semibold mb-4">Product</h3>
            <ul className="space-y-3 text-sm">
              {SECTIONS.map(({ name, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-muted-foreground hover:text-primary"
                  >
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold mb-4">Company</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="mailto:support@cvcraft.co.ke"
                  className="text-muted-foreground hover:text-primary"
                >
                  Contact Support
                </a>
              </li>
              <li>
                <Link href="/register" className="text-muted-foreground hover:text-primary">
                  Get Started
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-muted-foreground hover:text-primary">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/privacy" className="text-muted-foreground hover:text-primary">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-muted-foreground hover:text-primary">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/refund" className="text-muted-foreground hover:text-primary">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} CVCraft Kenya. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground">
            Made with <span className="text-red-500">❤</span> in Nairobi, Kenya
          </p>
        </div>
      </div>
    </footer>
  );
}
