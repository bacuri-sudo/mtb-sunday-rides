import { createURL } from 'expo-linking';
import * as Clipboard from 'expo-clipboard';

export async function copyTrailLink(slug: string): Promise<void> {
  const url = createURL(`/trail/${slug}`);
  const saved = await Clipboard.setStringAsync(url);
  if (!saved) {
    throw new Error('Clipboard write rejected');
  }
}
