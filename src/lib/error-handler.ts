export enum ErrorCategory {
  NETWORK = 'NETWORK_ERROR',
  VALIDATION = 'VALIDATION_ERROR',
  AUTH = 'AUTH_ERROR',
  STATE = 'STATE_ERROR',
  PARSING = 'PARSING_ERROR',
  BUSINESS_LOGIC = 'BUSINESS_LOGIC_ERROR',
  UNKNOWN = 'UNKNOWN_ERROR',
}

interface ErrorContext {
  userId?: string;
  componentName?: string;
  action?: string;
  requestData?: any;
  responseData?: any;
  additionalInfo?: Record<string, any>;
  provider?: string;
}

class AppErrorHandler {
  private isDevelopment = import.meta.env.NODE_ENV === 'development';

  logError(
    category: ErrorCategory,
    message: string,
    error: Error,
    context?: ErrorContext
  ): void {
    const timestamp = new Date().toISOString();
    
    // Always log to console in development
    if (this.isDevelopment) {
      console.group(`❌ [${category}] ${message}`);
      console.error('Timestamp:', timestamp);
      console.error('Message:', message);
      console.error('Error:', error.message);
      
      if (context?.componentName) {
        console.error('Component:', context.componentName);
      }
      
      if (context?.userId) {
        console.error('User ID:', context.userId);
      }
      
      if (context?.action) {
        console.error('Action:', context.action);
      }
      
      if (context?.requestData) {
        console.error('Request Data:', this.sanitize(context.requestData));
      }
      
      if (context?.responseData) {
        console.error('Response Data:', this.sanitize(context.responseData));
      }
      
      if (context?.additionalInfo) {
        console.error('Additional Info:', context.additionalInfo);
      }
      
      console.error('Stack Trace:', error.stack);
      console.groupEnd();
    }
    
    // Send to Sentry in production
    if (!this.isDevelopment && typeof window !== 'undefined') {
      // Sentry.captureException(error, {
      //   tags: { category },
      //   contexts: { custom: context },
      // });
    }
  }

  logWarning(message: string, context?: ErrorContext): void {
    const timestamp = new Date().toISOString();
    
    console.group(`⚠️ [WARNING] ${message}`);
    console.warn('Timestamp:', timestamp);
    console.warn('Message:', message);
    
    if (context) {
      console.warn('Context:', context);
    }
    
    console.groupEnd();
  }

  logInfo(message: string, data?: any): void {
    if (this.isDevelopment) {
      console.group(`ℹ️ [INFO] ${message}`);
      console.info('Timestamp:', new Date().toISOString());
      console.info('Message:', message);
      
      if (data) {
        console.info('Data:', data);
      }
      
      console.groupEnd();
    }
  }

  logDebug(message: string, data?: any): void {
    if (this.isDevelopment) {
      console.debug(`🔍 [DEBUG] ${message}`, data || '');
    }
  }

  logApiRequest(method: string, url: string, data?: any): void {
    if (this.isDevelopment) {
      console.group(`📤 [API REQUEST] ${method} ${url}`);
      console.info('Timestamp:', new Date().toISOString());
      console.info('Method:', method);
      console.info('URL:', url);
      
      if (data) {
        console.info('Request Body:', this.sanitize(data));
      }
      
      console.groupEnd();
    }
  }

  logApiResponse(method: string, url: string, status: number, data?: any): void {
    if (this.isDevelopment) {
      const emoji = status >= 200 && status < 300 ? '✅' : '❌';
      console.group(`📥 ${emoji} [API RESPONSE] ${method} ${url} - ${status}`);
      console.info('Timestamp:', new Date().toISOString());
      console.info('Status:', status);
      console.info('URL:', url);
      
      if (data) {
        console.info('Response Body:', this.sanitize(data));
      }
      
      console.groupEnd();
    }
  }

  logStateChange(storeName: string, action: string, oldState: any, newState: any): void {
    if (this.isDevelopment) {
      console.group(`🔄 [STATE CHANGE] ${storeName} - ${action}`);
      console.info('Timestamp:', new Date().toISOString());
      console.info('Store:', storeName);
      console.info('Action:', action);
      console.info('Old State:', oldState);
      console.info('New State:', newState);
      console.groupEnd();
    }
  }

  logUserAction(action: string, target?: string, data?: any): void {
    if (this.isDevelopment) {
      console.group(`👆 [USER ACTION] ${action}`);
      console.info('Timestamp:', new Date().toISOString());
      console.info('Action:', action);
      
      if (target) {
        console.info('Target:', target);
      }
      
      if (data) {
        console.info('Data:', data);
      }
      
      console.groupEnd();
    }
  }

  logPerformance(metric: string, duration: number): void {
    if (this.isDevelopment) {
      console.group(`⚡ [PERFORMANCE] ${metric}`);
      console.info('Metric:', metric);
      console.info('Duration:', `${duration.toFixed(2)}ms`);
      console.groupEnd();
    }
  }

  private sanitize(data: any): any {
    // Remove sensitive fields
    const sensitiveKeys = ['password', 'token', 'apiKey', 'secret'];
    
    if (typeof data === 'object' && data !== null) {
      const sanitized = { ...data };
      
      for (const key of sensitiveKeys) {
        if (key in sanitized) {
          sanitized[key] = '[REDACTED]';
        }
      }
      
      return sanitized;
    }
    
    return data;
  }
}

export const errorHandler = new AppErrorHandler();