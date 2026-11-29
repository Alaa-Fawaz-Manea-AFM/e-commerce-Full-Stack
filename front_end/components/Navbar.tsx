"use client";

import { useEffect, useRef, useState } from "react";
import { Bg_Navbar, Btn_Cart, NavLink, Toggle_Navbar } from ".";
import Link from "next/link";
import BtnDark from "./Btn_Dark";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <div ref={navbarRef}>
      <Bg_Navbar>
        <div className="flex items-center gap-2">
          <Toggle_Navbar isOpen={isOpen} setIsOpen={setIsOpen} />

          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="text-2xl max-xxs:text-2xl font-semibold hover:underline"
          >
            E-Commerce
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <section className="flex items-center gap-2 max-sm:hidden">
            <NavLink setIsOpen={setIsOpen} />
          </section>

          <section className="flex items-center gap-2">
            <BtnDark />
            <Btn_Cart />
          </section>
        </div>
      </Bg_Navbar>
    </div>
  );
};

export default Navbar;
