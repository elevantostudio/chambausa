import { getAllMuseums } from '@/lib/supabaseClient';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function MuseumDirectoryPage() {
    // Get all museums
    const museums = await getAllMuseums();

    // Get metadata for all museums
    const museumIds = museums.map(m => m.id);
    const { data: metadataList } = await supabase
        .from('place_metadata')
        .select('*')
        .in('post_id', museumIds);

    // Create metadata map for quick lookup
    const metadataMap = new Map();
    metadataList?.forEach(m => {
        metadataMap.set(m.post_id, m);
    });

    // Attach metadata to museums
    const museumsWithMeta = museums.map(museum => ({
        ...museum,
        metadata: metadataMap.get(museum.id)
    }));

    return (
        <>
            {/* Header */}
            <section className="bg-black text-white py-12">
                <div className="max-w-7xl mx-auto px-4">
                    <nav className="text-sm text-gray-300 mb-6">
                        <Link href="/" className="hover:text-mexico-orange transition-colors">Inicio</Link>
                        <span className="mx-2">/</span>
                        <Link href="/museos" className="hover:text-mexico-orange transition-colors">Museos</Link>
                        <span className="mx-2">/</span>
                        <span className="text-white">Directorio Completo</span>
                    </nav>

                    <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
                        Directorio de Museos
                    </h1>
                    <p className="text-xl text-gray-300">
                        Vista completa de todos los museos con metadata
                    </p>
                    <p className="text-sm text-gray-400 mt-2">
                        Total: {museumsWithMeta.length} museos
                    </p>
                </div>
            </section>

            {/* Table Section */}
            <section className="bg-gray-50 py-12">
                <div className="max-w-[1600px] mx-auto px-4">
                    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-100 border-b-2 border-gray-200">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Museo</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">UUID</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Estado</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Tipos</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Ubicación</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Sitio Web</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Teléfono</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Costo</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Horarios</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {museumsWithMeta.map((museum: any) => {
                                        const stateCat = museum.categories?.find((c: any) => c.type === 'state');
                                        const museumTypes = museum.categories?.filter((c: any) => c.type === 'museum_type') || [];
                                        const stateSlug = stateCat?.slug || 'sin-estado';
                                        const museumUrl = `/${stateSlug}/${museum.slug}`;

                                        return (
                                            <tr key={museum.id} className="hover:bg-gray-50 transition-colors">
                                                {/* Museum Name */}
                                                <td className="px-4 py-3">
                                                    <Link
                                                        href={museumUrl}
                                                        className="text-gray-900 hover:text-mexico-orange font-medium underline"
                                                        target="_blank"
                                                    >
                                                        {museum.title}
                                                    </Link>
                                                </td>

                                                {/* UUID */}
                                                <td className="px-4 py-3">
                                                    <span className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                                                        {museum.id.slice(0, 8)}...
                                                    </span>
                                                </td>

                                                {/* State */}
                                                <td className="px-4 py-3">
                                                    <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-mexico-jade/10 text-mexico-jade">
                                                        {stateCat?.name || 'N/A'}
                                                    </span>
                                                </td>

                                                {/* Museum Types */}
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-col gap-1">
                                                        {museumTypes.slice(0, 2).map((type: any) => (
                                                            <span
                                                                key={type.slug}
                                                                className="inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-mexico-orange/10 text-mexico-orange"
                                                            >
                                                                {type.name}
                                                            </span>
                                                        ))}
                                                        {museumTypes.length > 2 && (
                                                            <span className="text-xs text-gray-500">+{museumTypes.length - 2} más</span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Address */}
                                                <td className="px-4 py-3 max-w-xs">
                                                    <div className="text-xs text-gray-700 line-clamp-2">
                                                        {museum.metadata?.address || <span className="text-gray-400 italic">Sin datos</span>}
                                                    </div>
                                                </td>

                                                {/* Website */}
                                                <td className="px-4 py-3">
                                                    {museum.metadata?.website ? (
                                                        <a
                                                            href={museum.metadata.website}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:text-blue-800 text-xs underline"
                                                        >
                                                            🔗 Visitar
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-400 italic text-xs">Sin datos</span>
                                                    )}
                                                </td>

                                                {/* Phone */}
                                                <td className="px-4 py-3">
                                                    <div className="text-xs text-gray-700">
                                                        {museum.metadata?.phone || <span className="text-gray-400 italic">Sin datos</span>}
                                                    </div>
                                                </td>

                                                {/* Price */}
                                                <td className="px-4 py-3 max-w-xs">
                                                    <div className="text-xs text-gray-700 line-clamp-2">
                                                        {museum.metadata?.price_notes || <span className="text-gray-400 italic">Sin datos</span>}
                                                    </div>
                                                </td>

                                                {/* Hours */}
                                                <td className="px-4 py-3 max-w-xs">
                                                    <div className="text-xs text-gray-700 line-clamp-2">
                                                        {museum.metadata?.hours_notes || <span className="text-gray-400 italic">Sin datos</span>}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-white p-4 rounded-lg shadow-sm">
                            <div className="text-2xl font-bold text-mexico-red">
                                {museumsWithMeta.length}
                            </div>
                            <div className="text-sm text-gray-600">Total Museos</div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm">
                            <div className="text-2xl font-bold text-mexico-jade">
                                {museumsWithMeta.filter(m => m.metadata?.address).length}
                            </div>
                            <div className="text-sm text-gray-600">Con Ubicación</div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm">
                            <div className="text-2xl font-bold text-mexico-orange">
                                {museumsWithMeta.filter(m => m.metadata?.website).length}
                            </div>
                            <div className="text-sm text-gray-600">Con Sitio Web</div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm">
                            <div className="text-2xl font-bold text-mexico-pink">
                                {museumsWithMeta.filter(m => m.metadata?.hours_notes).length}
                            </div>
                            <div className="text-sm text-gray-600">Con Horarios</div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
