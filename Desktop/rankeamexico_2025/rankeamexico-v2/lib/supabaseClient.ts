import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper to get a post by slug, checking both current and old slugs
export async function getPostBySlug(slug: string) {
  const { data, error } = await supabase
    .from('posts')
    .select(`
      *,
      categories (
        name,
        slug,
        type
      ),
      place_metadata (
        address,
        phone,
        website,
        hours_monday,
        hours_tuesday,
        hours_wednesday,
        hours_thursday,
        hours_friday,
        hours_saturday,
        hours_sunday,
        hours_notes,
        price_adult,
        price_child,
        price_student,
        price_senior,
        price_notes
      )
    `)
    .or(`slug.eq.${slug},old_slug.eq.${slug}`)
    .single();

  if (error) return null;
  return data;
}

// Helper to get category by slug
export async function getCategoryBySlug(slug: string) {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error) return null;
  return data;
}

// Helper to get posts by state slug
export async function getPostsByState(stateSlug: string) {
  // 1. First get the IDs of posts that belong to this state
  const { data: statePosts, error: stateError } = await supabase
    .from('posts')
    .select('id, categories!inner(slug)')
    .eq('categories.slug', stateSlug);

  if (stateError || !statePosts || statePosts.length === 0) return [];

  const postIds = statePosts.map(p => p.id);

  // 2. Then fetch the full post data for these IDs, including ALL categories
  const { data, error } = await supabase
    .from('posts')
    .select(`
      *,
      categories (
        name,
        slug,
        type
      )
    `)
    .in('id', postIds)
    .order('published_at', { ascending: false });

  if (error) return [];
  return data;
}

// Helper to get all museums (posts with museum_type category)
export async function getAllMuseums() {
  // Get posts that have at least one museum_type category
  const { data: posts, error } = await supabase
    .from('posts')
    .select(`
      *,
      categories!inner (
        type
      )
    `)
    .eq('categories.type', 'museum_type');

  if (error || !posts) return [];

  const postIds = posts.map(p => p.id);

  // Fetch full data for these posts
  const { data, error: fullError } = await supabase
    .from('posts')
    .select(`
      *,
      categories (
        name,
        slug,
        type
      )
    `)
    .in('id', postIds)
    .order('published_at', { ascending: false });

  if (fullError) return [];
  return data;
}
