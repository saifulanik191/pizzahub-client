import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "./app/lib/auth";

// This function can be marked `async` if using `await` inside
export async function proxy(request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const user = session?.user;

    if (!user) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
  } catch (error) {
    // DB/auth temporary failure e "Internal Server Error" page na dekhiye
    // session cookie thakle client-side dashboard ke handle korte dei.
    // Server API gulo still JWT verify kore protect kore.
    console.error("Proxy auth check failed:", error);

    const hasSessionCookie = request.cookies
      .getAll()
      .some((cookie) => cookie.name.includes("better-auth.session_token"));

    if (hasSessionCookie) {
      return NextResponse.next();
    }

    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    // Doc: Item Details (/menu/[id]) PRIVATE — logged-out hole Sign In e
    // redirect. ("/menu" browse public — ei matcher e asbe na, karon
    // ":id" ekta segment nibe, "/menu" er sathe match korbe na.)
    "/menu/:id",
  ],
};
