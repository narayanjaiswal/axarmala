import { storefrontAlternates } from '@/lib/storefront-alternates';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { posts } from './posts';

const pageMetadata = {title:'Axarmala Blog | Learning activities for ages 3–6',description:'Try short animal games, alphabet hunts and counting activities with everyday things at home.'};

export async function generateMetadata({params}:{params:Promise<{country:string}>}) {
  return { ...pageMetadata, alternates: await storefrontAlternates((await params).country, '/blog') };
}

export default async function Blog({params}:{params:Promise<{country:string}>}) {
  const {country}=await params;
  return <main className="section">
    <header className="mx-auto mb-10 max-w-2xl text-center">
      <p className="mb-3 font-extrabold uppercase tracking-widest text-teal-800">Axarmala Blog</p>
      <h1 className="text-5xl font-extrabold text-navy md:text-6xl">Learning through play</h1>
      <p className="mt-4 text-lg text-slate-600">Have five minutes? Pick a game to play at home with your 3–6-year-old.</p>
    </header>
    <div className="grid gap-6 md:grid-cols-3">
      {posts.map(post=><Link key={post.slug} href={'/'+country+'/blog/'+post.slug} className="card group flex flex-col overflow-hidden hover:shadow-md">
        <div aria-hidden className={'flex h-44 items-center justify-center text-8xl '+post.colour}>{post.art}</div>
        <div className="flex flex-1 flex-col p-6">
          <p className="text-sm font-bold text-teal-800">{post.topic} · {post.time} min activity</p>
          <h2 className="my-3 text-3xl font-bold leading-tight text-navy group-hover:underline">{post.title}</h2>
          <p className="mb-6 leading-relaxed text-slate-600">{post.intro}</p>
          <span className="mt-auto flex items-center gap-2 font-bold text-navy">Read article <ArrowRight size={18}/></span>
        </div>
      </Link>)}
    </div>
  </main>;
}
