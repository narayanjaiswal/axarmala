'use server';
import {updateCart} from './cart';
export async function addBook(key:string){await updateCart(key,true)}
