import { getAllMuseums } from '@/lib/supabaseClient';
import Link from 'next/link';
import { getCategoryColor } from '@/lib/categoryColors';

export default async function MuseumsPage() {
    const posts = await getAllMuseums();

    return (
        <>
            {/* Hero Section */}
            <section className="relative bg-black text-white py-20">
                <div className="max-w-7xl mx-auto px-4">
                    <nav className="text-sm text-gray-300 mb-8">
                        <Link href="/" className="hover:text-mexico-orange transition-colors">Inicio</Link>
                        <span className="mx-2">/</span>
                        <span className="capitalize text-white">Museos</span>
                    </nav>

                    <div className="mb-4">
                        <span className="inline-block px-4 py-2 rounded-full text-sm font-medium uppercase tracking-wider backdrop-blur-sm border bg-mexico-orange/20 border-mexico-orange/40 text-mexico-orange">
                            🏛️ Colección
                        </span>
                    </div>

                    <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 leading-tight">
                        Museos de México
                    </h1>
                    <p className="text-xl text-gray-300 max-w-2xl mb-4">
                        Descubre la riqueza cultural, histórica y artística de México a través de sus museos.
                    </p>
                    <Link
                        href="/museos/directorio"
                        className="inline-block px-6 py-3 bg-mexico-orange text-white font-semibold rounded-lg hover:bg-mexico-orange/90 transition-colors"
                    >
                        📊 Ver Directorio Completo
                    </Link>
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

                                // Filter out 'Lugares Turísticos' and 'Museos'
                                const topicCategories = post.categories?.filter((cat: any) =>
                                    (cat.type === 'topic' || cat.type === 'museum_type') &&
                                    cat.name !== 'Lugares Turísticos' &&
                                    cat.name !== 'Lugares turísticos' &&
                                    cat.name !== 'Museos' &&
                                    cat.name !== 'MUSEOS'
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
                            <p className="text-gray-500 text-lg">Cargando museos...</p>
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}
