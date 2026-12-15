import Stripe from 'stripe';
export function stripe(){if(!process.env.STRIPE_SECRET_KEY)throw new Error('STRIPE_SECRET_KEY missing');return new Stripe(process.env.STRIPE_SECRET_KEY,{apiVersion:'2025-05-28.basil'});}
