import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

interface CustomJwtPayload {
  userId: string;
  role: string;
}

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("accessToken")?.value;
  const { pathname } = request.nextUrl;

  const isCart = pathname === "/cart";

  const isOrder = pathname === "/order" || pathname.startsWith("/order/");

  const isAdmin = pathname.startsWith("/admin");

  if (!token) {
    if (isCart) {
      return NextResponse.redirect(new URL("/products", request.url));
    }

    return NextResponse.redirect(new URL("/log-in", request.url));
  }

  if (isCart) {
    return NextResponse.next();
  }

  if (isOrder) {
    return NextResponse.next();
  }

  if (isAdmin) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET_KEY);

      const { payload } = await jwtVerify(token, secret);

      const decoded = payload as unknown as CustomJwtPayload;

      if (decoded.role !== process.env.NEXT_PUBLIC_ROLE_ADMIN) {
        return NextResponse.redirect(new URL("/", request.url));
      }

      return NextResponse.next();
    } catch {
      return NextResponse.redirect(new URL("/log-in", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/cart", "/order", "/order/:path*", "/admin/:path*"],
};
