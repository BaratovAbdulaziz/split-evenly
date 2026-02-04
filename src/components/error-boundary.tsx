'use client';

import { Component, ErrorInfo, ReactNode } from 'react';
import { errorHandler, ErrorCategory } from '@/lib/error-handler';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  componentName?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log to console with full details
    errorHandler.logError(
      ErrorCategory.STATE,
      'React Error Boundary Caught Error',
      error,
      {
        componentName: this.props.componentName || 'Unknown',
        additionalInfo: {
          componentStack: errorInfo.componentStack,
          errorBoundary: 'ErrorBoundary',
        },
      }
    );

    this.setState({ errorInfo });
  }

  handleReset = () => {
    errorHandler.logInfo('Error boundary reset', {
      componentName: this.props.componentName,
    });
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Card className="m-4 border-error">
          <CardHeader>
            <CardTitle className="text-error">Something went wrong</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              An error occurred in {this.props.componentName || 'this component'}.
            </p>
            
            {import.meta.env.NODE_ENV === 'development' && this.state.error && (
              <details className="rounded bg-gray-100 p-4 dark:bg-gray-800">
                <summary className="cursor-pointer font-mono text-sm">
                  Error Details
                </summary>
                <pre className="mt-2 overflow-auto text-xs">
                  {this.state.error.toString()}
                  {'\n\n'}
                  {this.state.error.stack}
                </pre>
              </details>
            )}
            
            <Button onClick={this.handleReset} variant="outline">
              Try Again
            </Button>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}