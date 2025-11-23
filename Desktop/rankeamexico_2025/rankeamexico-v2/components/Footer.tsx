'use client';

import { MapPin, Mail, Heart } from 'lucide-react';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-mexico-navy text-white pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-4 gap-8 mb-12">
                    {/* Brand */}
                    <div className="md:col-span-2">
                        <div className="flex items-center space-x-2 mb-4">
                            <MapPin className="h-8 w-8 text-mexico-jade" />
                            <span className="text-2xl font-display font-bold">RankeaMéxico</span>
                        </div>
                        <p className="text-white/70 mb-6 max-w-md">
                            Tu guía completa para descubrir México: lenguas indígenas, mapas interactivos y lugares auténticos.
                        </p>
                        <div className="flex items-center space-x-2 text-white/70">
                            <Mail className="h-5 w-5" />
                            <a href="mailto:hola@rankeamexico.com" className="hover:text-mexico-jade transition-colors">
                                hola@rankeamexico.com
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="font-semibold mb-4">Explorar</h3>
                        <ul className="space-y-2">
                            {['Lenguas Indígenas', 'Mapas', 'Guías Turísticas', 'Blog'].map((item) => (
                                <li key={item}>
                                    <a href="#" className="text-white/70 hover:text-mexico-jade transition-colors">
                                        {item}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h3 className="font-semibold mb-4">Legal</h3>
                        <ul className="space-y-2">
                            {['Privacidad', 'Términos', 'Contacto', 'Acerca de'].map((item) => (
                                <li key={item}>
                                    <a href="#" className="text-white/70 hover:text-mexico-jade transition-colors">
                                        {item}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center">
                    <p className="text-white/70 text-sm mb-4 md:mb-0">
                        © {currentYear} RankeaMéxico. Todos los derechos reservados.
                    </p>
                    <div className="flex items-center text-white/70 text-sm">
                        Hecho con <Heart className="h-4 w-4 mx-1 text-mexico-red fill-current" /> en México
                    </div>
                </div>
            </div>
        </footer>
    );
}
