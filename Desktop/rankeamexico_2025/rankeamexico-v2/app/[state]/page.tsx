import { getCategoryBySlug, getPostsByState } from '@/lib/supabaseClient';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCategoryColor } from '@/lib/categoryColors';

export default async function StatePage({ params }: { params: { state: string } }) {
    const { state } = await params;

    // 1. Validate Category (State, Topic, or Museum Type)
    const category = await getCategoryBySlug(state);
    if (!category || (category.type !== 'state' && category.type !== 'topic' && category.type !== 'museum_type')) {
        notFound();
    }

    // 2. Get Posts for this Category
    const posts = await getPostsByState(state);

    return (
        <>
            {/* Hero Section */}
            <section className="relative bg-black text-white py-20">
                <div className="max-w-7xl mx-auto px-4">
                    <nav className="text-sm text-gray-300 mb-8">
                        <Link href="/" className="hover:text-mexico-orange transition-colors">Inicio</Link>
                        <span className="mx-2">/</span>
                        {category.type === 'museum_type' && (
                            <>
                                <Link href="/museos" className="hover:text-mexico-orange transition-colors">Museos</Link>
                                <span className="mx-2">/</span>
                            </>
                        )}
                        <span className="capitalize text-white">{category.name}</span>
                    </nav>

                    <div className="mb-4">
                        <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium uppercase tracking-wider backdrop-blur-sm border ${category.type === 'state'
                            ? 'bg-mexico-jade/20 border-mexico-jade/40 text-mexico-jade'
                            : category.type === 'museum_type'
                                ? 'bg-mexico-orange/20 border-mexico-orange/40 text-mexico-orange'
                                : 'bg-mexico-pink/20 border-mexico-pink/40 text-mexico-pink'
                            }`}>
                            {category.type === 'state' ? '📍 Estado' : category.type === 'museum_type' ? '🏛️ Categoría' : '🏷️ Tema'}
                        </span>
                    </div>

                    <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 leading-tight">
                        {category.type === 'museum_type' ? category.name : `Explora ${category.name}`}
                    </h1>
                    <p className="text-xl text-gray-300 max-w-2xl">
                        {category.type === 'museum_type'
                            ? `Explora los mejores ${category.name.toLowerCase()} en México.`
                            : `Descubre los mejores artículos sobre ${category.name} en México.`}
                    </p>
                </div>
            </section>

            {/* Posts Grid */}
            <section className="bg-gray-50 py-16">
                <div className="max-w-7xl mx-auto px-4">
                    {posts.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {posts.map((post: any) => {
                                // Find the state for this post to build the canonical URL
                                const postState = post.categories?.find((cat: any) => cat.type === 'state');
                                const stateSlug = postState?.slug || 'sin-estado';

                                // Filter out the current category and 'Lugares Turísticos'
                                const topicCategories = post.categories?.filter((cat: any) =>
                                    cat.slug !== state && // Don't show the current category badge
                                    (cat.type === 'topic' || cat.type === 'museum_type') &&
                                    cat.name !== 'Lugares Turísticos' &&
                                    cat.name !== 'Lugares turísticos'
                                ) || [];

                                // Determine URL
                                const isBlog = post.categories?.some((cat: any) => cat.slug === 'blog');
                                const postUrl = isBlog ? `/blog/${post.slug}` : `/${stateSlug}/${post.slug}`;

                                return (
                                    <Link
                                        key={post.slug}
                                        href={postUrl}
                                        className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col h-full"
                                    >
                                        {/* Image Placeholder */}
                                        <div className="h-48 bg-gray-200 flex items-center justify-center overflow-hidden relative">
                                            <span className="text-4xl opacity-20">🖼️</span>
                                        </div>

                                        <div className="p-6 flex flex-col flex-grow">
                                            {/* Categories */}
                                            <div className="flex flex-wrap gap-2 mb-3">
                                                {topicCategories.slice(0, 2).map((cat: any) => (
                                                    <span
                                                        key={cat.slug}
                                                        className={`${getCategoryColor(cat.name)} px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider`}
                                                    >
                                                        {cat.name}
                                                    </span>
                                                ))}
                                            </div>

                                            <h2 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-mexico-red transition-colors line-clamp-2">
                                                {post.title}
                                            </h2>

                                            <div className="mt-auto pt-4 flex items-center justify-end text-sm border-t border-gray-100">
                                                <span className="group-hover:translate-x-1 transition-transform duration-300 text-mexico-orange font-medium">
                                                    Leer más →
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">Próximamente más contenido sobre {category.name}.</p>
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}
