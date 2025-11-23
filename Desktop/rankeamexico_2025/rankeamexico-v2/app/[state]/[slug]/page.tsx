import { getPostBySlug, getCategoryBySlug } from '@/lib/supabaseClient';
import { cleanWordPressContent } from '@/lib/htmlUtils';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import PlaceInfo from '@/components/PlaceInfo';
import { getCategoryColor } from '@/lib/categoryColors';

export default async function StatePost({ params }: { params: { state: string; slug: string } }) {
    const { state, slug } = await params;

    // Validate state
    const stateCategory = await getCategoryBySlug(state);
    if (!stateCategory || stateCategory.type !== 'state') {
        notFound();
    }

    // Fetch post
    const post = await getPostBySlug(slug);
    if (!post) {
        notFound();
    }

    const cleanContent = cleanWordPressContent(post.content);

    // Topic categories (excluding state)
    const topicCategories = post.categories?.filter((cat: any) => cat.type === 'topic' || cat.type === 'museum_type') || [];

    // Place metadata (first entry if exists)
    const placeMetadata = post.place_metadata?.[0];

    return (
        <>
            {/* Hero Section */}
            <section className="relative bg-black text-white py-20">
                <div className="max-w-7xl mx-auto px-4">
                    {/* Breadcrumb */}
                    <nav className="text-sm text-gray-300 mb-8">
                        <Link href="/" className="hover:text-mexico-orange transition-colors">Inicio</Link>
                        <span className="mx-2">/</span>
                        <Link href={`/${state}`} className="hover:text-mexico-orange transition-colors capitalize">
                            {stateCategory.name}
                        </Link>
                    </nav>

                    {/* State Badge */}
                    <div className="mb-4">
                        <span className="inline-block px-4 py-2 rounded-full text-sm font-medium uppercase tracking-wider bg-mexico-jade/20 backdrop-blur-sm border border-mexico-jade/40 text-mexico-jade">
                            📍 {stateCategory.name}
                        </span>
                    </div>

                    {/* Title */}
                    <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 leading-tight">
                        {post.title}
                    </h1>

                    {/* Topic Category Bubbles */}
                    {topicCategories.length > 0 && (
                        <div className="flex flex-wrap gap-2">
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

            {/* Content Section with Sidebar */}
            <section className="bg-gray-50 py-16">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Article */}
                        <article className="lg:col-span-2">
                            <div className="article-content" dangerouslySetInnerHTML={{ __html: cleanContent }} />
                        </article>

                        {/* Sidebar with Place Info */}
                        {placeMetadata && (
                            <aside className="lg:col-span-1">
                                <PlaceInfo metadata={placeMetadata} />
                            </aside>
                        )}
                    </div>
                </div>
            </section>
        </>
    );
}
