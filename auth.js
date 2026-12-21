import NextAuth from "next-auth"
import dbConnect from "./dbConfig/dbConnect";
import userService from "./services/user.service";
import authConfig from "./auth.config";
const userInstance = new userService(); 

export const { handlers, signIn, signOut, auth } = NextAuth(
{
    callbacks:
    {
        async signIn({user, account})
        {
            if(account?.provider === 'google')
            {
                await dbConnect();
                try
                {
                    const { name, email, id } = user;

                    const isUserFound = await userInstance
                    .findByEmail(email);

                    if(!isUserFound)
                        await userInstance.googleAuth(name, email, id);

                    return true
                }
                catch(error)
                {
                    throw new Error(error.message)
                }
            }
            else if(account?.provider === 'credentials')
                return true

            return false
        },
        async jwt({token, user, trigger, session: updateData})
        {
            if (user)
            {
                await dbConnect();
                const isUserFound = await userInstance.findByEmail(user.email);

                if (isUserFound)
                {
                    token.id = isUserFound._id.toString();
                    token.role = isUserFound.role;
                }
                else
                    token.role = 'visitor';
            }

            if (trigger === "update" && updateData?.impersonateId && token.role === 'admin')
            {
                await dbConnect();
                const { User } = await import("./models/user.model");
                const target = await User.findById(updateData.impersonateId).select('name email role');
                if (target)
                {
                    token.impersonatedBy = token.id;
                    token.impersonatedByName = token.name;
                    token.id = target._id.toString();
                    token.role = target.role;
                    token.name = target.name;
                    token.email = target.email;
                }
            }

            if (trigger === "update" && updateData?.exitImpersonate && token.impersonatedBy)
            {
                await dbConnect();
                const { User } = await import("./models/user.model");
                const admin = await User.findById(token.impersonatedBy).select('name email role');
                if (admin)
                {
                    token.id = token.impersonatedBy;
                    token.role = admin.role;
                    token.name = admin.name;
                    token.email = admin.email;
                }
                token.impersonatedBy = undefined;
                token.impersonatedByName = undefined;
            }

            if (trigger === "update" && !updateData?.impersonateId && !updateData?.exitImpersonate && token.email)
            {
                await dbConnect();
                const dbUser = await userInstance.findByEmail(token.email);
                if (dbUser)
                {
                    token.id = dbUser._id.toString();
                    token.role = dbUser.role;
                }
            }
            return token
        },
        async session({token, session})
        {
            if(token?.id)
            {
                session.user.id = token.id
                session.user.role = token.role
                if (token.impersonatedBy)
                {
                    session.user.impersonatedBy = token.impersonatedBy;
                    session.user.impersonatedByName = token.impersonatedByName;
                }
            }
            return session
        },
    },
    session: 
    {
        strategy: 'jwt'
    },
    pages:
    {
        signIn: '/login',
        error: '/error'
    },
    ...authConfig,
})