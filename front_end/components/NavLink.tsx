"use client";

import { useUserContext } from "@/context/MyState";
import { FaPowerOff } from "react-icons/fa";
import { ROLE_ADMIN } from "@/constant/api";
import { Avatar } from "@/public/assets";
import Image from "next/image";
import Link from "next/link";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { logOutAction } from "@/actions/auth";

interface NavLinkProps {
  setIsOpen: (value: boolean) => void;
}

const NavLink = ({ setIsOpen }: NavLinkProps) => {
  const { user, setUser } = useUserContext();
  const router = useRouter();

  const closeMenu = () => {
    setIsOpen(false);
  };

  const handleSignOut = async () => {
    try {
      const result = await logOutAction();

      if (result.success) {
        setUser(null);
        closeMenu();
        router.refresh();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("Sign Out Failed");
    }
  };

  return (
    <>
      <Link
        href="/products"
        onClick={closeMenu}
        className="font-medium hover:underline"
      >
        Products
      </Link>

      {user ? (
        <div className="flex gap-2 items-start flex-col sm:flex-row sm:items-center">
          <div className="flex flex-col sm:flex-row">
            <Link
              href="/order"
              onClick={closeMenu}
              className="font-medium hover:underline max-sm:block sm:mr-2"
            >
              Orders
            </Link>

            {user?.role === ROLE_ADMIN && (
              <>
                <Link
                  href="/admin"
                  onClick={closeMenu}
                  className="font-medium hover:underline"
                >
                  Admin
                </Link>

                <Link
                  href="/admin/category"
                  onClick={closeMenu}
                  className="font-medium hover:underline max-sm:block sm:ml-2"
                >
                  Category
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="font-medium hover:underline cursor-pointer"
          >
            <FaPowerOff size={25} color="red" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <span className="max-w-36 min-w-0 truncate whitespace-nowrap">
              Hi, {user?.name}
            </span>

            <div className="w-7 h-7 min-w-7 shrink-0 flex items-center justify-center font-semibold bg-custom-green rounded-full">
              {user?.name?.slice(0, 1).toUpperCase()}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex gap-2 items-start flex-col sm:flex-row sm:items-center">
          <Link
            href="/log-in"
            onClick={closeMenu}
            className="font-medium hover:underline"
          >
            LogIn
          </Link>

          <Link
            href="/sign-up"
            onClick={closeMenu}
            className="font-medium hover:underline"
          >
            SignUp
          </Link>

          <div className="flex items-center gap-2">
            Hi, Guest
            <Image
              width={32}
              height={32}
              src={Avatar}
              alt="avatar"
              className="object-cover"
              unoptimized
            />
          </div>
        </div>
      )}
    </>
  );
};

export default NavLink;
