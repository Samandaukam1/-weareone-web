import React from 'react';
import { Redirect } from 'expo-router';

/** Messages now lives as a main tab; old links keep working via redirect. */
export default function MessagesRedirect() {
  return <Redirect href="/(tabs)/messages" />;
}
