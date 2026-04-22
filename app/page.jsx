import { redirect } from 'next/navigation';
import { getAllSlugs } from '@/lib/getBlogPost';

export default function Home() {
  const slugs = getAllSlugs();
  if (slugs.length > 0) {
    redirect(`/blogs/${slugs[0]}`);
  }
  return <p style={{ color: '#fff', padding: 40 }}>No blog posts found.</p>;
}
