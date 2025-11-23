/**
 * Clean WordPress HTML content by removing Gutenberg blocks and comments
 */
export function cleanWordPressContent(html: string): string {
    if (!html) return '';

    let cleaned = html;

    // Remove WordPress Gutenberg block comments (both opening and closing)
    cleaned = cleaned.replace(/<!--\s*\/?wp:[^>]*-->/g, '');

    // Remove HTML comments
    cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '');

    // Convert &nbsp; to regular spaces
    cleaned = cleaned.replace(/&nbsp;/g, ' ');

    // Remove empty paragraphs
    cleaned = cleaned.replace(/<p[^>]*>\s*<\/p>/g, '');

    // Remove multiple consecutive line breaks
    cleaned = cleaned.replace(/(<br\s*\/?>){3,}/g, '<br><br>');

    // Clean up excessive whitespace
    cleaned = cleaned.replace(/\s{2,}/g, ' ');

    return cleaned.trim();
}
