import { getPostBySlug } from '@/lib/supabaseClient';
import { cleanWordPressContent } from '@/lib/htmlUtils';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCategoryColor } from '@/lib/categoryColors';

export default async function BlogPost({ params }: { params: { slug: string } }) {
    const { slug } = await params;
    const post = await getPostBySlug(slug);

    if (!post) {
        notFound();
    }

    const cleanContent = cleanWordPressContent(post.content);

    // Topic categories (excluding any state category)
    const topicCategories = post.categories?.filter((cat: any) => cat.type === 'topic') || [];

    return (
        <>
            {/* Hero Section */}
            <section className="relative bg-black text-white py-20">
                <div className="max-w-4xl mx-auto px-4">
                    {/* Breadcrumb */}
                    <nav className="text-sm text-gray-300 mb-8">
                        <Link href="/" className="hover:text-mexico-orange transition-colors">Inicio</Link>
                        <span className="mx-2">/</span>
                        <span className="text-white">Blog</span>
                    </nav>

                    {/* Title */}
                    <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 leading-tight">
                        {post.title}
                    </h1>

                    {/* Meta Info */}
                    <div className="flex flex-wrap items-center gap-4 text-sm mb-4">
                        <time dateTime={post.published_at} className="text-gray-300">
                            {new Date(post.published_at).toLocaleDateString('es-MX', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            })}
                        </time>
                    </div>

                    {/* Category Bubbles */}
                    {topicCategories.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                            {topicCategories.map((cat: any) => (
                                <span
                                    key={cat.slug}
                                    className={`${getCategoryColor(cat.name)} px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider`}
                                >
                                    {cat.name}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Content Section */}
            <section className="bg-gray-50 py-16">
                <article className="max-w-4xl mx-auto px-4">
                    <div className="article-content" dangerouslySetInnerHTML={{ __html: cleanContent }} />
                </article>
            </section>
        </>
    );
}
