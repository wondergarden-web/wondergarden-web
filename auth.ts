import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, profile }) {
      if (profile?.id) token.githubId = String(profile.id);
      if (profile?.login) token.githubLogin = profile.login;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.githubId ?? token.sub ?? "");
        session.user.githubLogin = String(token.githubLogin ?? "");
      }
      return session;
    },
    async authorized({ auth }) {
      return Boolean(auth?.user);
    },
  },
});
