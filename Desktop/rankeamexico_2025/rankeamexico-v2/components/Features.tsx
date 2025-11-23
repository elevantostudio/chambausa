'use client';

import { motion } from 'framer-motion';
import { Book, Map, Compass, Download, Heart, TrendingUp } from 'lucide-react';

export default function Features() {
    const features = [
        {
            icon: Book,
            title: 'Lenguas Indígenas',
            description: 'Aprende palabras, frases y cultura de las lenguas originarias de México',
            color: 'from-mexico-red to-mexico-orange',
            stats: '10+ lenguas',
            highlights: ['Diccionarios interactivos', 'Audio de pronunciación', 'Frases útiles']
        },
        {
            icon: Map,
            title: 'Mapas Descargables',
            description: 'Mapas de los 32 estados en alta calidad, listos para imprimir',
            color: 'from-mexico-green to-mexico-jade',
            stats: '32 estados',
            highlights: ['PDFs listos', 'Mapas interactivos', 'Múltiples estilos']
        },
        {
            icon: Compass,
            title: 'Guías Locales',
            description: 'Descubre lugares únicos, restaurantes auténticos y secretos locales',
            color: 'from-mexico-orange to-mexico-red',
            stats: '500+ lugares',
            highlights: ['Reviews reales', 'Actualizadas 2025', 'Filtros avanzados']
        },
    ];

    return (
        <section id="lenguas" className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-4xl md:text-5xl font-display font-bold text-mexico-navy mb-4">
                        Todo México en un Solo Lugar
                    </h2>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Recursos únicos para explorar la riqueza cultural y geográfica de México
                    </p>
                </motion.div>

                {/* Features Grid */}
                <div className="grid md:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.2, duration: 0.6 }}
                            whileHover={{ y: -10 }}
                            className="group relative"
                        >
                            <div className="relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden">
                                {/* Gradient overlay on hover */}
                                <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />

                                {/* Icon */}
                                <div className={`inline-flex p-4 rounded-xl bg-gradient-to-br ${feature.color} mb-6`}>
                                    <feature.icon className="h-8 w-8 text-white" />
                                </div>

                                {/* Stats badge */}
                                <div className="inline-block px-3 py-1 bg-mexico-sand text-mexico-red text-sm font-semibold rounded-full mb-4">
                                    {feature.stats}
                                </div>

                                <h3 className="text-2xl font-display font-bold text-mexico-navy mb-3">
                                    {feature.title}
                                </h3>

                                <p className="text-gray-600 mb-6">
                                    {feature.description}
                                </p>

                                {/* Highlights - Fixed visibility */}
                                <ul className="space-y-2 mb-6">
                                    {feature.highlights.map((highlight, i) => (
                                        <li key={i} className="flex items-center text-sm text-mexico-navy font-medium">
                                            <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${feature.color} mr-2`} />
                                            {highlight}
                                        </li>
                                    ))}
                                </ul>

                                {/* CTA */}
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className={`w-full py-3 rounded-lg bg-gradient-to-r ${feature.color} text-white font-semibold shadow-md hover:shadow-xl transition-shadow`}
                                >
                                    Explorar
                                </motion.button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Why Choose Us */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6, duration: 0.6 }}
                    className="mt-20 bg-gradient-to-r from-mexico-navy to-mexico-red rounded-3xl p-12 text-white"
                >
                    <div className="grid md:grid-cols-3 gap-8 text-center">
                        <div>
                            <Download className="h-10 w-10 mx-auto mb-4 opacity-90" />
                            <h4 className="text-2xl font-bold mb-2">100% Gratis</h4>
                            <p className="opacity-90">Todos los mapas y diccionarios son descargables sin costo</p>
                        </div>
                        <div>
                            <Heart className="h-10 w-10 mx-auto mb-4 opacity-90" />
                            <h4 className="text-2xl font-bold mb-2">Hecho con Amor</h4>
                            <p className="opacity-90">Por mexicanos, para mexicanos y el mundo</p>
                        </div>
                        <div>
                            <TrendingUp className="h-10 w-10 mx-auto mb-4 opacity-90" />
                            <h4 className="text-2xl font-bold mb-2">Siempre Actualizado</h4>
                            <p className="opacity-90">Contenido nuevo cada semana en 2025</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
