import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "./app/lib/auth";

// This function can be marked `async` if using `await` inside
export async function proxy(request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  // console.log(user);
  const user = session?.user;

  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: [
    // CHANGED: "/add-group", "/my-groups" ar "/groups/:path*" — ei tinta
    // route remove kora hoise, karon study-group feature ta ekhon
    // pizzahub menu e replace hoye geche. "/menu" public (login lagbe na).
    "/protected",
    "/dashboard/:path*",
    // Doc: Item Details (/menu/[id]) PRIVATE — logged-out hole Sign In e
    // redirect. ("/menu" browse public — ei matcher e asbe na, karon
    // ":id" ekta segment nibe, "/menu" er sathe match korbe na.)
    "/menu/:id",
  ],
};
