'use client';

import { MapPin, Phone, Globe, Clock, DollarSign } from 'lucide-react';

interface PlaceMetadata {
    address?: string;
    phone?: string;
    website?: string;
    hours_monday?: string;
    hours_tuesday?: string;
    hours_wednesday?: string;
    hours_thursday?: string;
    hours_friday?: string;
    hours_saturday?: string;
    hours_sunday?: string;
    hours_notes?: string;
    price_adult?: number;
    price_child?: number;
    price_student?: number;
    price_senior?: number;
    price_notes?: string;
}

export default function PlaceInfo({ metadata }: { metadata: PlaceMetadata }) {
    // Format hours display
    const getHoursDisplay = () => {
        const days = [
            { label: 'Lun', value: metadata.hours_monday },
            { label: 'Mar', value: metadata.hours_tuesday },
            { label: 'Mié', value: metadata.hours_wednesday },
            { label: 'Jue', value: metadata.hours_thursday },
            { label: 'Vie', value: metadata.hours_friday },
            { label: 'Sáb', value: metadata.hours_saturday },
            { label: 'Dom', value: metadata.hours_sunday },
        ];

        // Group consecutive days with same hours
        const grouped: { days: string; hours: string }[] = [];
        let currentGroup: { days: string[]; hours: string } | null = null;

        days.forEach(({ label, value }) => {
            if (value) {
                if (currentGroup && currentGroup.hours === value) {
                    currentGroup.days.push(label);
                } else {
                    if (currentGroup) {
                        grouped.push({
                            days: currentGroup.days.length > 1
                                ? `${currentGroup.days[0]}-${currentGroup.days[currentGroup.days.length - 1]}`
                                : currentGroup.days[0],
                            hours: currentGroup.hours
                        });
                    }
                    currentGroup = { days: [label], hours: value };
                }
            }
        });

        if (currentGroup) {
            // Use a local variable to satisfy TypeScript null check
            const group = currentGroup;
            grouped.push({
                days: group.days.length > 1
                    ? `${group.days[0]}-${group.days[group.days.length - 1]}`
                    : group.days[0],
                hours: group.hours
            });
        }

        return grouped;
    };

    // Format price display
    const getPriceDisplay = () => {
        if (metadata.price_notes?.toLowerCase().includes('libre') ||
            metadata.price_notes?.toLowerCase().includes('gratis')) {
            return 'Entrada libre';
        }

        if (metadata.price_adult) {
            return `$${metadata.price_adult.toFixed(2)} MXN`;
        }

        return null;
    };

    const hours = getHoursDisplay();
    const priceDisplay = getPriceDisplay();

    return (
        <aside className="lg:sticky lg:top-24">
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-3 border-b border-gray-200">
                    Información del Lugar
                </h3>

                <div className="space-y-4">
                    {/* Address */}
                    {metadata.address && (
                        <div className="flex items-start gap-3">
                            <MapPin className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-bold text-gray-900">Dirección</p>
                                <p className="text-sm text-gray-600 mt-0.5">{metadata.address}</p>
                            </div>
                        </div>
                    )}

                    {/* Phone */}
                    {metadata.phone && (
                        <div className="flex items-start gap-3">
                            <Phone className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-bold text-gray-900">Teléfono</p>
                                <a
                                    href={`tel:${metadata.phone}`}
                                    className="text-sm text-mexico-orange hover:underline mt-0.5 block"
                                >
                                    {metadata.phone}
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Website */}
                    {metadata.website && (
                        <div className="flex items-start gap-3">
                            <Globe className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-bold text-gray-900">Sitio web</p>
                                <a
                                    href={metadata.website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-mexico-orange hover:underline mt-0.5 block break-all"
                                >
                                    {metadata.website.replace(/^https?:\/\//, '')}
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Hours */}
                    {hours.length > 0 && (
                        <div className="flex items-start gap-3">
                            <Clock className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-bold text-gray-900 mb-1">Horarios</p>
                                {hours.map((schedule, index) => (
                                    <div key={index} className="flex justify-between text-sm text-gray-600 mb-0.5">
                                        <span className="font-bold">{schedule.days}:</span>
                                        <span>{schedule.hours}</span>
                                    </div>
                                ))}
                                {metadata.hours_notes && (
                                    <p className="text-xs text-gray-500 mt-2 italic">{metadata.hours_notes}</p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Price */}
                    {(priceDisplay || metadata.price_notes) && (
                        <div className="flex items-start gap-3">
                            <DollarSign className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-bold text-gray-900">Precio</p>
                                {priceDisplay && (
                                    <p className="text-sm text-gray-600 mt-0.5">{priceDisplay}</p>
                                )}
                                {metadata.price_notes && (
                                    <p className="text-xs text-gray-500 mt-1 italic">{metadata.price_notes}</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
}
