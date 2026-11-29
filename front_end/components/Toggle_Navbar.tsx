"use client";

import { IoMenuSharp } from "react-icons/io5";
import { IoMdClose } from "react-icons/io";
import NavLink from "./NavLink";

interface ToggleNavbarProps {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}

const Toggle_Navbar = ({ isOpen, setIsOpen }: ToggleNavbarProps) => {
  return (
    <section className="flex text-lg sm:hidden relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        className="cursor-pointer"
      >
        {isOpen ? <IoMdClose size={30} /> : <IoMenuSharp size={30} />}
      </button>

      {isOpen && (
        <div className="sidebar absolute top-10 -left-5 mx-4 my-2 w-52 z-50 rounded-xl dark:bg-secondary bg-white p-5 shadow-lg">
          <NavLink setIsOpen={setIsOpen} />
        </div>
      )}
    </section>
  );
};

export default Toggle_Navbar;
