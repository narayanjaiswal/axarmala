import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { db } from '@/lib/db';
const cookieName = 'axarmala_session';
function key(){const secret=process.env.SESSION_SECRET;if(!secret || secret.length<32)throw new Error('SESSION_SECRET must be at least 32 characters');return new TextEncoder().encode(secret)}
export async function createSession(id:string){(await cookies()).delete('worksheet_session');const token=await new SignJWT({sub:id}).setProtectedHeader({alg:'HS256'}).setIssuedAt().setExpirationTime('14d').sign(key());(await cookies()).set(cookieName,token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:60*60*24*14});}
export async function getUser(){try{const token=(await cookies()).get(cookieName)?.value;if(!token)return null;const {payload}=await jwtVerify(token,key());if(!payload.sub)return null;return await db.user.findUnique({where:{id:payload.sub},select:{id:true,email:true,name:true,isAdmin:true}})}catch{return null}}
export async function requireAdmin(){const user=await getUser();if(!user?.isAdmin)throw new Error('UNAUTHORIZED');return user}
export async function clearSession(){const jar=await cookies();jar.delete(cookieName);jar.delete('worksheet_session');jar.delete('worksheet_challenge')}
