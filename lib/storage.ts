import {createClient} from '@supabase/supabase-js';
export function storage(bucket=process.env.SUPABASE_STORAGE_BUCKET||'digital-products'){const url=process.env.SUPABASE_URL;const key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!key)throw new Error('Supabase storage is not configured');return createClient(url,key,{auth:{persistSession:false}}).storage.from(bucket)}
export function safeStoragePath(value:string){return value.replace(/[^a-zA-Z0-9./_-]/g,'_').replace(/^\/+/, '').slice(0,220)}
