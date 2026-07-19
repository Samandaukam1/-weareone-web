import React from 'react';
import { EmptyState } from './EmptyState';
import { uz } from '@/constants/strings';

interface ErrorStateProps {
  title?: string;
  body?: string;
  onRetry?: () => void;
}

export function ErrorState({ title, body, onRetry }: ErrorStateProps) {
  return (
    <EmptyState
      icon="cloud-offline-outline"
      title={title ?? uz.common.error}
      body={body ?? uz.common.errorBody}
      actionLabel={onRetry ? uz.common.retry : undefined}
      onAction={onRetry}
    />
  );
}
