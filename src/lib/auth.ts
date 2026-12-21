import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "./prisma";
import type { UserRole } from "@prisma/client";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        identifier: { label: "Email or Phone", type: "text" },
        password: { label: "Password", type: "password" },
        firebaseIdToken: { label: "Firebase ID Token", type: "text" },
        requestedRole: { label: "Requested Role", type: "text" },
      },
      async authorize(credentials) {
        // 1. Firebase Authentication flow (Google Sign-In / Firebase Email)
        if (credentials?.firebaseIdToken) {
          const { verifyFirebaseToken } = await import("./firebase-admin");
          const fbUser = await verifyFirebaseToken(
            String(credentials.firebaseIdToken)
          );
          if (!fbUser) return null;

          let user = await prisma.user.findUnique({
            where: { email: fbUser.email },
          });

          if (!user) {
            const role: UserRole =
              credentials.requestedRole === "BUSINESS_OWNER"
                ? "BUSINESS_OWNER"
                : "CUSTOMER";
            const randomHash = await bcrypt.hash(
              crypto.randomBytes(24).toString("hex"),
              10
            );
            user = await prisma.$transaction(async (tx) => {
              const created = await tx.user.create({
                data: {
                  name: fbUser.name,
                  email: fbUser.email,
                  passwordHash: randomHash,
                  role,
                  emailVerified: fbUser.emailVerified ? new Date() : null,
                  consentAcceptedAt: new Date(),
                },
              });
              if (role === "BUSINESS_OWNER") {
                await tx.businessOwner.create({
                  data: { userId: created.id },
                });
              }
              return created;
            });
          }

          if (!user.isActive) return null;

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          };
        }

        // 2. Standard Email/Phone + Password flow
        if (!credentials?.identifier || !credentials?.password) {
          return null;
        }
        const identifier = String(credentials.identifier).trim();
        const password = String(credentials.password);

        const user = await prisma.user.findFirst({
          where: {
            OR: [{ email: identifier.toLowerCase() }, { phone: identifier }],
          },
        });

        if (!user || !user.isActive) {
          return null;
        }

        if (!user.emailVerified && user.otpCode) {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id);
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },
});

export async function requireRole(allowedRoles: UserRole[]) {
  const session = await auth();
  if (!session?.user) {
    return { error: "Unauthorized", status: 401 as const, session: null };
  }
  if (!allowedRoles.includes(session.user.role)) {
    return { error: "Forbidden", status: 403 as const, session: null };
  }
  return { error: null, status: 200 as const, session };
}
