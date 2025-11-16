/**
 * Performance monitoring utilities
 * Track and report Web Vitals and custom metrics
 */

export interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp: number;
}

/**
 * Web Vitals thresholds
 */
const THRESHOLDS = {
  FCP: { good: 1800, poor: 3000 },
  LCP: { good: 2500, poor: 4000 },
  FID: { good: 100, poor: 300 },
  CLS: { good: 0.1, poor: 0.25 },
  TTFB: { good: 800, poor: 1800 },
  INP: { good: 200, poor: 500 },
};

/**
 * Get rating based on value and thresholds
 */
function getRating(
  value: number,
  thresholds: { good: number; poor: number }
): 'good' | 'needs-improvement' | 'poor' {
  if (value <= thresholds.good) return 'good';
  if (value <= thresholds.poor) return 'needs-improvement';
  return 'poor';
}

/**
 * Report Web Vitals to analytics
 */
export function reportWebVitals(metric: PerformanceMetric) {
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Performance] ${metric.name}:`, {
      value: `${metric.value.toFixed(2)}ms`,
      rating: metric.rating,
    });
  }

  // Send to analytics service (e.g., Google Analytics, Vercel Analytics)
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', metric.name, {
      value: Math.round(metric.value),
      metric_rating: metric.rating,
      metric_delta: metric.value,
    });
  }
}

/**
 * Measure and report Core Web Vitals
 */
export function measureWebVitals() {
  if (typeof window === 'undefined') return;

  // Measure FCP (First Contentful Paint)
  const fcpObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const fcp = entry.startTime;
      reportWebVitals({
        name: 'FCP',
        value: fcp,
        rating: getRating(fcp, THRESHOLDS.FCP),
        timestamp: Date.now(),
      });
    }
  });
  fcpObserver.observe({ entryTypes: ['paint'] });

  // Measure LCP (Largest Contentful Paint)
  const lcpObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const lastEntry = entries[entries.length - 1] as any;
    const lcp = lastEntry.renderTime || lastEntry.loadTime;
    reportWebVitals({
      name: 'LCP',
      value: lcp,
      rating: getRating(lcp, THRESHOLDS.LCP),
      timestamp: Date.now(),
    });
  });
  lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

  // Measure CLS (Cumulative Layout Shift)
  let clsValue = 0;
  const clsObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as any[]) {
      if (!entry.hadRecentInput) {
        clsValue += entry.value;
      }
    }
    reportWebVitals({
      name: 'CLS',
      value: clsValue,
      rating: getRating(clsValue, THRESHOLDS.CLS),
      timestamp: Date.now(),
    });
  });
  clsObserver.observe({ entryTypes: ['layout-shift'] });

  // Measure TTFB (Time to First Byte)
  const navigationEntry = performance.getEntriesByType('navigation')[0] as any;
  if (navigationEntry) {
    const ttfb = navigationEntry.responseStart;
    reportWebVitals({
      name: 'TTFB',
      value: ttfb,
      rating: getRating(ttfb, THRESHOLDS.TTFB),
      timestamp: Date.now(),
    });
  }
}

/**
 * Measure custom performance metrics
 */
export class PerformanceTracker {
  private marks: Map<string, number> = new Map();

  /**
   * Start measuring a custom metric
   */
  start(name: string) {
    this.marks.set(name, performance.now());
  }

  /**
   * End measuring and report the metric
   */
  end(name: string) {
    const startTime = this.marks.get(name);
    if (!startTime) {
      console.warn(`No start mark found for: ${name}`);
      return;
    }

    const duration = performance.now() - startTime;
    this.marks.delete(name);

    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${name}: ${duration.toFixed(2)}ms`);
    }

    return duration;
  }

  /**
   * Measure async operation
   */
  async measure<T>(name: string, fn: () => Promise<T>): Promise<T> {
    this.start(name);
    try {
      const result = await fn();
      this.end(name);
      return result;
    } catch (error) {
      this.end(name);
      throw error;
    }
  }
}

/**
 * Global performance tracker instance
 */
export const perfTracker = new PerformanceTracker();

/**
 * Measure component render time
 */
export function measureRender(componentName: string) {
  const startTime = performance.now();

  return () => {
    const renderTime = performance.now() - startTime;
    if (process.env.NODE_ENV === 'development' && renderTime > 16) {
      console.warn(
        `[Performance] ${componentName} took ${renderTime.toFixed(2)}ms to render (>16ms)`
      );
    }
  };
}

/**
 * Check if page is loaded from cache
 */
export function isPageCached(): boolean {
  if (typeof window === 'undefined') return false;

  const navigationEntry = performance.getEntriesByType('navigation')[0] as any;
  return navigationEntry?.transferSize === 0;
}

/**
 * Get page load metrics
 */
export function getPageLoadMetrics() {
  if (typeof window === 'undefined') return null;

  const navigationEntry = performance.getEntriesByType('navigation')[0] as any;
  if (!navigationEntry) return null;

  return {
    dns: navigationEntry.domainLookupEnd - navigationEntry.domainLookupStart,
    tcp: navigationEntry.connectEnd - navigationEntry.connectStart,
    ttfb: navigationEntry.responseStart - navigationEntry.requestStart,
    download: navigationEntry.responseEnd - navigationEntry.responseStart,
    domInteractive: navigationEntry.domInteractive - navigationEntry.fetchStart,
    domComplete: navigationEntry.domComplete - navigationEntry.fetchStart,
    loadComplete: navigationEntry.loadEventEnd - navigationEntry.fetchStart,
    cached: navigationEntry.transferSize === 0,
  };
}

/**
 * Log performance summary
 */
export function logPerformanceSummary() {
  if (typeof window === 'undefined' || process.env.NODE_ENV !== 'development') {
    return;
  }

  const metrics = getPageLoadMetrics();
  if (!metrics) return;

  console.group('📊 Performance Summary');
  console.log('DNS Lookup:', `${metrics.dns.toFixed(2)}ms`);
  console.log('TCP Connection:', `${metrics.tcp.toFixed(2)}ms`);
  console.log('TTFB:', `${metrics.ttfb.toFixed(2)}ms`);
  console.log('Download:', `${metrics.download.toFixed(2)}ms`);
  console.log('DOM Interactive:', `${metrics.domInteractive.toFixed(2)}ms`);
  console.log('DOM Complete:', `${metrics.domComplete.toFixed(2)}ms`);
  console.log('Load Complete:', `${metrics.loadComplete.toFixed(2)}ms`);
  console.log('Cached:', metrics.cached ? '✅ Yes' : '❌ No');
  console.groupEnd();
}

/**
 * Initialize performance monitoring
 */
export function initPerformanceMonitoring() {
  if (typeof window === 'undefined') return;

  // Measure Web Vitals
  measureWebVitals();

  // Log summary on load
  window.addEventListener('load', () => {
    setTimeout(logPerformanceSummary, 0);
  });
}

// TypeScript declaration for gtag
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}
