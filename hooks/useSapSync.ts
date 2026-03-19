import { useState } from 'react';
import { SapSyncRequest, SapSyncResponse } from '@/types/legacy-erp-sap';
import { logger } from '@/lib/logger';

export function useSapSync() {
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<SapSyncResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const syncData = async (email: string): Promise<SapSyncResponse | null> => {
    setIsLoading(true);
    setError(null);
    setResponse(null);

    try {
      logger.info('Starting SAP sync', { email });

      const apiUrl = '/api/legacy/sap-sync';
      const requestBody: SapSyncRequest = { email_address: email };

      logger.debug('Calling API proxy', { url: apiUrl, body: requestBody });

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const data: SapSyncResponse = await res.json();
      logger.info('SAP sync completed successfully', { status: data.status });

      setResponse(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      logger.error('SAP sync failed', { error: errorMessage });
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const clearResponse = () => {
    setResponse(null);
    setError(null);
  };

  return {
    isLoading,
    response,
    error,
    syncData,
    clearResponse
  };
}
