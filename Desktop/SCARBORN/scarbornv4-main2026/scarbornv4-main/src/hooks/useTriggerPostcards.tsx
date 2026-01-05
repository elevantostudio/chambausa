import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { TriggerPostcard } from "@/components/ritual/TriggerPostcard";

interface TriggerPostcardData {
  id: string;
  main_phrase: string;
  sub_phrase: string | null;
  display_count: number | null;
}

export const useTriggerPostcards = () => {
  const [showPostcard, setShowPostcard] = useState(false);
  const [currentPostcard, setCurrentPostcard] = useState<TriggerPostcardData | null>(null);
  const [currentViewId, setCurrentViewId] = useState<string | null>(null);
  const [viewStartTime, setViewStartTime] = useState<number | null>(null);

  useEffect(() => {
    // Function to show a random postcard
    const showRandomPostcard = async () => {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch active postcards
        const { data: postcards, error } = await supabase
          .from('trigger_postcards')
          .select('id, main_phrase, sub_phrase, display_count')
          .eq('is_active', true);

        if (error || !postcards || postcards.length === 0) {
          return;
        }

        // Select a random postcard
        const randomIndex = Math.floor(Math.random() * postcards.length);
        const selectedPostcard = postcards[randomIndex];

        // Update display count and last_displayed_at
        const currentCount = selectedPostcard.display_count || 0;
        await supabase
          .from('trigger_postcards')
          .update({
            display_count: currentCount + 1,
            last_displayed_at: new Date().toISOString(),
          })
          .eq('id', selectedPostcard.id);

        // Create view record
        const { data: viewRecord, error: viewError } = await supabase
          .from('user_postcard_views')
          .insert({
            user_id: user.id,
            postcard_id: selectedPostcard.id,
            viewed_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (viewError) {
          console.error('Error creating view record:', viewError);
          return;
        }

        // Show the postcard
        setCurrentPostcard(selectedPostcard);
        setCurrentViewId(viewRecord.id);
        setViewStartTime(Date.now());
        setShowPostcard(true);
      } catch (error) {
        console.error('Error showing trigger postcard:', error);
      }
    };

    // Show postcard randomly between 30 seconds and 3 minutes after mount
    const initialDelay = Math.random() * (180000 - 30000) + 30000;
    const initialTimer = setTimeout(showRandomPostcard, initialDelay);

    // Then show postcards randomly every 2-5 minutes
    const interval = setInterval(() => {
      const randomDelay = Math.random() * (300000 - 120000) + 120000;
      setTimeout(showRandomPostcard, randomDelay);
    }, 300000); // Check every 5 minutes

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  const handleClosePostcard = async () => {
    if (currentViewId && viewStartTime) {
      const viewingDuration = Math.floor((Date.now() - viewStartTime) / 1000);
      
      await supabase
        .from('user_postcard_views')
        .update({
          dismissed_at: new Date().toISOString(),
          viewing_duration: viewingDuration,
        })
        .eq('id', currentViewId);
    }
    
    setShowPostcard(false);
    setCurrentViewId(null);
    setViewStartTime(null);
  };

  const PostcardOverlay = () => {
    if (!showPostcard || !currentPostcard) return null;

    return (
      <Dialog 
        open={showPostcard} 
        onOpenChange={(open) => {
          if (!open) handleClosePostcard();
        }}
      >
        <DialogContent 
          className="max-w-4xl border-0 bg-transparent shadow-none p-0"
          onEscapeKeyDown={(e) => e.preventDefault()}
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
        >
          <TriggerPostcard
            mainPhrase={currentPostcard.main_phrase}
            subPhrase={currentPostcard.sub_phrase || undefined}
            onClose={handleClosePostcard}
          />
        </DialogContent>
      </Dialog>
    );
  };

  return { PostcardOverlay };
};
