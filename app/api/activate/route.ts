import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '@/lib/db';
import { validInvite } from '@/lib/guest-account';
import { createSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const invalid = () => NextResponse.json({error:'This link is invalid, expired or already used.'},{status:400});
  const data = z.object({id:z.string().max(100),expires:z.coerce.number().int(),proof:z.string().length(64),
    password:z.string().min(12).max(100)}).safeParse(await req.json().catch(()=>null));
  if(!data.success) return invalid();
  const {id,expires,proof,password} = data.data;
  const user = await db.user.findUnique({where:{id}});
  if(!user || user.isAdmin || !validInvite(id,user.passwordHash,expires,proof)) return invalid();
  const updated = await db.user.updateMany({where:{id,isAdmin:false,passwordHash:user.passwordHash},
    data:{passwordHash:await bcrypt.hash(password,12)}});
  if(!updated.count) return invalid();
  await createSession(id);
  return NextResponse.json({ok:true});
}
