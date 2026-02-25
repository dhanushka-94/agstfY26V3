import { Redirect } from 'expo-router';

export default function RootIndex() {
  // Always start app on the contacts list screen.
  return <Redirect href="/contacts" />;
}

