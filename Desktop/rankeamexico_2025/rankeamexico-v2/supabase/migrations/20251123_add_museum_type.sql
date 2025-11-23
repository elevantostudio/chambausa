-- Migration: Allow 'museum_type' in categories table
-- Run this in your Supabase SQL Editor

ALTER TABLE public.categories 
DROP CONSTRAINT categories_type_check;

ALTER TABLE public.categories 
ADD CONSTRAINT categories_type_check 
CHECK (type IN ('state', 'topic', 'museum_type'));
