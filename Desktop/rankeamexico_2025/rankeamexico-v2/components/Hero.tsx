'use client';

import { motion } from 'framer-motion';
import { MapPin, Book, Map, Compass } from 'lucide-react';

export default function Hero() {
    const floatingWords = [
        { word: 'Bätsi', meaning: 'Agua (Otomí)', delay: 0 },
        { word: 'Wixárika', meaning: 'Huichol', delay: 0.2 },
        { word: 'Yaa', meaning: 'Hola (Maya)', delay: 0.4 },
        { word: 'Nantli', meaning: 'Madre (Náhuatl)', delay: 0.6 },
    ];

    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black">
            {/* Animated background pattern */}
            <div className="absolute inset-0 opacity-20">
                <div className="absolute top-20 left-10 w-72 h-72 bg-mexico-jade rounded-full blur-3xl animate-pulse-slow" />
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-mexico-red rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
                <div className="text-center">
                    {/* Floating indigenous words */}
                    <div className="mb-8 flex justify-center gap-4 flex-wrap">
                        {floatingWords.map((item, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: item.delay, duration: 0.6 }}
                                className="inline-block"
                            >
                                <div className="bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/30 shadow-lg">
                                    <span className="text-white font-semibold drop-shadow-md">{item.word}</span>
                                    <span className="text-white/90 text-sm ml-2 drop-shadow">· {item.meaning}</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Main heading */}
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8, duration: 0.8 }}
                        className="text-5xl md:text-7xl font-display font-bold text-white mb-6"
                    >
                        Descubre el
                        <span className="block text-white drop-shadow-2xl">
                            México Auténtico
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1, duration: 0.8 }}
                        className="text-xl md:text-2xl text-white/90 mb-12 max-w-3xl mx-auto drop-shadow"
                    >
                        Explora lenguas indígenas, mapas interactivos y guías locales.
                        Todo lo que necesitas para conocer México a fondo.
                    </motion.p>

                    {/* CTA Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.2, duration: 0.8 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center"
                    >
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="px-8 py-4 bg-white text-mexico-red font-semibold rounded-full shadow-xl hover:shadow-2xl transition-shadow"
                        >
                            Explorar Lenguas
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="px-8 py-4 bg-white/10 backdrop-blur-md text-white font-semibold rounded-full border-2 border-white/30 hover:bg-white/20 transition-colors"
                        >
                            Descargar Mapas
                        </motion.button>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.4, duration: 0.8 }}
                        className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8"
                    >
                        {[
                            { icon: Book, value: '10+', label: 'Lenguas Indígenas' },
                            { icon: Map, value: '32', label: 'Mapas Estatales' },
                            { icon: Compass, value: '100+', label: 'Guías Locales' },
                            { icon: MapPin, value: '500+', label: 'Lugares Únicos' },
                        ].map((stat, index) => (
                            <motion.div
                                key={index}
                                whileHover={{ y: -5 }}
                                className="text-center"
                            >
                                <stat.icon className="h-8 w-8 mx-auto mb-3 text-mexico-jade" />
                                <div className="text-4xl font-bold text-white mb-1 drop-shadow">{stat.value}</div>
                                <div className="text-white/80 text-sm drop-shadow">{stat.label}</div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* Scroll indicator */}
            <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
            >
                <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
                    <div className="w-1 h-3 bg-white/50 rounded-full mt-2" />
                </div>
            </motion.div>
        </section>
    );
}
