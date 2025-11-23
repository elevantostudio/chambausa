// Utility to map category names to Tailwind color classes with transparency
export const getCategoryColor = (categoryName: string): string => {
    const name = categoryName.toLowerCase();
    // Museums & Culture
    if (name.includes('museo') || name.includes('cultura') || name.includes('historia')) {
        return 'bg-purple-500/20 text-purple-700 border border-purple-300/50';
    }
    // Nature & Parks
    if (name.includes('parque') || name.includes('natural') || name.includes('ecoturismo')) {
        return 'bg-green-500/20 text-green-700 border border-green-300/50';
    }
    // Food & Gastronomy
    if (name.includes('gastronomía') || name.includes('comida') || name.includes('restaurante')) {
        return 'bg-orange-500/20 text-orange-700 border border-orange-300/50';
    }
    // Tourism & Places
    if (name.includes('turístico') || name.includes('lugares') || name.includes('pueblo')) {
        return 'bg-blue-500/20 text-blue-700 border border-blue-300/50';
    }
    // Maps & Geography
    if (name.includes('mapa')) {
        return 'bg-teal-500/20 text-teal-700 border border-teal-300/50';
    }
    // Default fallback
    return 'bg-gray-500/20 text-gray-700 border border-gray-300/50';
};
