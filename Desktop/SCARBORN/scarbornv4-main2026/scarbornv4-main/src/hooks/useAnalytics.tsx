import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

interface AnalyticsEvent {
  eventName: string;
  category?: string;
  value?: string;
  properties?: Record<string, any>;
}

class AnalyticsTracker {
  private sessionId: string;
  private sessionStartTime: number;
  private currentPageStartTime: number = Date.now();
  private pageViewCount: number = 0;
  private sessionEndListener: (() => void) | null = null;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.sessionStartTime = Date.now();
    this.initSession();
    this.setupSessionEndTracking();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getDeviceType(): string {
    const width = window.innerWidth;
    if (width < 768) return 'mobile';
    if (width < 1024) return 'tablet';
    return 'desktop';
  }

  private getBrowser(): string {
    const ua = navigator.userAgent;
    if (ua.includes('Chrome')) return 'Chrome';
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('Safari')) return 'Safari';
    if (ua.includes('Edge')) return 'Edge';
    return 'Unknown';
  }

  private async initSession() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('analytics_sessions')
        .insert({
          session_id: this.sessionId,
          user_id: user?.id || null,
          device_type: this.getDeviceType(),
          browser: this.getBrowser(),
          referrer: document.referrer || null,
          landing_page: window.location.pathname,
          is_active: true,
        });

      if (error) {
        console.error('Error initializing analytics session:', error);
      }
    } catch (error) {
      console.error('Error in initSession:', error);
    }
  }

  async trackPageView(pagePath: string, pageTitle?: string) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const previousPageTime = this.currentPageStartTime;
      this.currentPageStartTime = Date.now();
      const timeOnPage = Math.floor((this.currentPageStartTime - previousPageTime) / 1000);

      // Update session page count
      this.pageViewCount++;

      // Check if this is a unique page view for this session
      const { data: existingViews } = await supabase
        .from('analytics_page_views')
        .select('id')
        .eq('session_id', this.sessionId)
        .eq('page_path', pagePath)
        .limit(1);

      const isUnique = !existingViews || existingViews.length === 0;

      // Insert page view
      await supabase
        .from('analytics_page_views')
        .insert({
          session_id: this.sessionId,
          user_id: user?.id || null,
          page_path: pagePath,
          page_title: pageTitle || document.title,
          time_on_page_seconds: timeOnPage > 0 ? timeOnPage : null,
          referrer: document.referrer || null,
          is_unique: isUnique,
        });

      // Update session
      await supabase
        .from('analytics_sessions')
        .update({
          page_count: this.pageViewCount,
          exit_page: pagePath,
        })
        .eq('session_id', this.sessionId);

    } catch (error) {
      console.error('Error tracking page view:', error);
    }
  }

  async trackEvent(event: AnalyticsEvent) {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      await supabase
        .from('analytics_events')
        .insert({
          session_id: this.sessionId,
          user_id: user?.id || null,
          event_name: event.eventName,
          event_category: event.category || null,
          event_value: event.value || null,
          properties: event.properties || null,
        });

    } catch (error) {
      console.error('Error tracking event:', error);
    }
  }

  private setupSessionEndTracking() {
    // Track when user leaves
    const handleBeforeUnload = () => {
      this.endSession();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    // Also track visibility changes (tab switch, minimize, etc.)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        // User switched tabs or minimized - pause tracking
      } else {
        // User came back - update session
      }
    });

    this.sessionEndListener = handleBeforeUnload;
  }

  async endSession() {
    try {
      const duration = Math.floor((Date.now() - this.sessionStartTime) / 1000);

      await supabase
        .from('analytics_sessions')
        .update({
          ended_at: new Date().toISOString(),
          duration_seconds: duration,
          is_active: false,
        })
        .eq('session_id', this.sessionId);

    } catch (error) {
      console.error('Error ending session:', error);
    }
  }

  getSessionId(): string {
    return this.sessionId;
  }
}

// Singleton instance
let analyticsInstance: AnalyticsTracker | null = null;

export function getAnalytics(): AnalyticsTracker {
  if (!analyticsInstance) {
    analyticsInstance = new AnalyticsTracker();
  }
  return analyticsInstance;
}

// React Hook for automatic page view tracking
export function useAnalytics() {
  const location = useLocation();
  const analyticsRef = useRef<AnalyticsTracker | null>(null);

  useEffect(() => {
    if (!analyticsRef.current) {
      analyticsRef.current = getAnalytics();
    }

    const analytics = analyticsRef.current;

    // Track page view on route change
    analytics.trackPageView(location.pathname, document.title);

    // Cleanup on unmount
    return () => {
      // Page view tracking happens automatically on next page load
    };
  }, [location.pathname]);

  return {
    trackEvent: (event: AnalyticsEvent) => {
      if (analyticsRef.current) {
        analyticsRef.current.trackEvent(event);
      }
    },
    getSessionId: () => analyticsRef.current?.getSessionId() || '',
  };
}

