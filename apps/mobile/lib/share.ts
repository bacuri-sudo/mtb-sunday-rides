import { Share } from 'react-native';
import { createURL } from 'expo-linking';

export async function shareTrail(slug: string, name: string): Promise<void> {
  const url = createURL(`/trail/${slug}`);
  await Share.share({
    title: name,
    message: `${name}\n${url}`,
    url,
  });
}
