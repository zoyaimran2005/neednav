import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Google from "next-auth/providers/google";
class NotVerified extends CredentialsSignin { code = "not_verified"; }

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/signin" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const email = String(credentials.email).toLowerCase();
        await connectDB();
        const user = await User.findOne({ email });
        if (!user || !user.passwordHash) return null;               // no such user, or Google-only
        const ok = await bcrypt.compare(String(credentials.password), user.passwordHash);
        if (!ok) return null;                                        // wrong password
        if (!user.emailVerified) throw new NotVerified();             // block unverified
        return { id: user._id.toString(), name: user.name, email: user.email, image: user.image };
      },
    }),
    Google,
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        await connectDB();
        const existing = await User.findOne({ email: user.email.toLowerCase() });
        if (!existing) {
          await User.create({
            name: user.name,
            email: user.email,
            image: user.image,
            provider: "google",
            emailVerified: new Date(), // Google already verified it
          });
        } else if (!existing.emailVerified) {
          // Signed up with a password earlier but never verified, so we can't be sure
          // who chose that password. Remove it, or a stranger could use it to get in.
          existing.passwordHash = undefined;
          existing.verifyToken = undefined;
          existing.verifyTokenExpiry = undefined;
          existing.emailVerified = new Date();
          await existing.save();
        }
      }
      return true; // allow the sign-in
    },
    async jwt({ token, user }) {
      if (user) {
        // first sign-in: store the MongoDB _id in the token
        await connectDB();
        const dbUser = await User.findOne({ email: token.email });
        token.id = dbUser?._id.toString();
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      return session;
    },
  },
});