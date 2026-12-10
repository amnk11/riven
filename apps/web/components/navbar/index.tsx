"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@repo/auth/client";

import {
  Navbar,
  NavBody,
  NavItems,
  NavbarLogo,
  NavbarButton,
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
} from "../ui/resizable-navbar";

const navItems = [
  {
    name: "Templates",
    link: "/templates",
  },
  {
    name: "Integrations",
    link: "/integrations",
  },
  {
    name: "Compare",
    link: "/compare",
  },
  {
    name: "Features",
    link: "/features",
  },
];

export default function LandingNavbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const isLoggedIn = !!session?.user;

  return (
    <Navbar className="fixed top-6">
      {/* Desktop */}
      <NavBody>
        <NavbarLogo />

        <NavItems items={navItems} />

        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <NavbarButton href="/dashboard" variant="dark">
              Go to Dashboard &rarr;
            </NavbarButton>
          ) : (
            <>
              <NavbarButton href="/login" variant="secondary">
                Sign In
              </NavbarButton>

              <NavbarButton href="/signup" variant="dark">
                Start Free
              </NavbarButton>
            </>
          )}
        </div>
      </NavBody>

      {/* Mobile */}
      <MobileNav>
        <MobileNavHeader>
          <NavbarLogo />

          <MobileNavToggle isOpen={isOpen} onClick={() => setIsOpen(!isOpen)} />
        </MobileNavHeader>

        <MobileNavMenu isOpen={isOpen} onClose={() => setIsOpen(false)}>
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.link}
              onClick={() => setIsOpen(false)}
              className="text-[#9A9D96] hover:text-[#F1EFEA] transition-colors py-2 text-sm"
            >
              {item.name}
            </Link>
          ))}

          <div className="mt-4 flex w-full flex-col gap-2">
            {isLoggedIn ? (
              <NavbarButton href="/dashboard" variant="dark">
                Go to Dashboard &rarr;
              </NavbarButton>
            ) : (
              <>
                <NavbarButton href="/login" variant="secondary">
                  Sign In
                </NavbarButton>

                <NavbarButton href="/signup" variant="dark">
                  Start Free
                </NavbarButton>
              </>
            )}
          </div>
        </MobileNavMenu>
      </MobileNav>
    </Navbar>
  );
}

