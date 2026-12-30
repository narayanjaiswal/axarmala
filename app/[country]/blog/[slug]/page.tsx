import { storefrontAlternates } from '@/lib/storefront-alternates';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { posts } from '../posts';

type Props={params:Promise<{country:string;slug:string}>};
function article(slug:string){
  const post=posts.find(item=>item.slug===slug);
  if(!post) notFound();
  return post;
}
export async function generateMetadata({params}:Props){
  const {country,slug}=await params;
  const post=article(slug);
  const alternates=await storefrontAlternates(country, '/blog/' + encodeURIComponent(slug));
  return {alternates,title:post.title,description:post.intro,openGraph:{type:'article',title:post.title,description:post.intro}};
}
export default async function Article({params}:Props){
  const {country,slug}=await params;
  const post=article(slug);
  const base='/'+country;
  return <main className="mx-auto max-w-3xl px-5 py-12">
    <Link className="font-bold text-teal-800 hover:underline" href={base+'/blog'}>← All blog posts</Link>
    <article>
      <header className={'my-7 rounded-3xl p-7 md:p-10 '+post.colour}>
        <span aria-hidden className="text-6xl">{post.art}</span>
        <p className="mt-6 font-bold">{post.topic} · Ages 3–6 · {post.time} min</p>
        <h1 className="my-4 text-4xl font-extrabold text-navy md:text-5xl">{post.title}</h1>
        <p className="text-lg leading-relaxed">{post.intro}</p>
      </header>
      <p className="text-lg"><strong>What you’ll need</strong> · {post.kit}</p>
      <ol>{post.steps.map(([heading,body],index)=><li key={heading} className="my-8">
        <h2 className="mb-2 text-2xl font-bold text-navy">{index+1}. {heading}</h2>
        <p className="text-lg leading-8 text-slate-700">{body}</p>
      </li>)}</ol>
      <aside className="card p-6"><h2 className="mb-2 text-xl font-bold text-teal-800">Try another round</h2>{post.extra}</aside>
    </article>
    <div className="mt-8 flex flex-wrap gap-4"><Link href={base+'/blog'} className="btn-secondary">More activities</Link><Link href={base+'/shop?kind=BOOKS'} className="btn-secondary">Browse Activity Books</Link></div>
  </main>;
}
