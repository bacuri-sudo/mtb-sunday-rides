import { useState } from 'react';
import { Alert, useWindowDimensions, View } from 'react-native';

import { downloadAndShareGpx } from '@/lib/gpx';
import { openUrl } from '@/lib/openUrl';
import { useI18n } from '@/components/I18nContext';
import { PillButton } from '@/components/Themed';
import { colors as dsColors, spacing } from '@/constants/Theme';

import WikilocIcon from '@/assets/icons/wikiloc.svg';
import GpxIcon from '@/assets/icons/gpx.svg';

type Props = {
  wikilocUrl: string | null | undefined;
  gpxUrl: string | null | undefined;
  gpxFilename?: string | null | undefined;
};

export function TrailMapActions({ wikilocUrl, gpxUrl, gpxFilename }: Props) {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const [gpxLoading, setGpxLoading] = useState(false);
  const stacked = width < 768;

  async function handleWikiloc() {
    if (!wikilocUrl) return;
    try {
      await openUrl(wikilocUrl);
    } catch {
      Alert.alert(t('error'), t('couldNotOpenWikiloc'));
    }
  }

  async function handleGpx() {
    if (!gpxUrl) {
      Alert.alert(t('gpxUnavailable'), t('noGpxFile'));
      return;
    }
    setGpxLoading(true);
    try {
      await downloadAndShareGpx(gpxUrl, gpxFilename);
    } catch {
      Alert.alert(t('error'), t('couldNotDownloadGpx'));
    } finally {
      setGpxLoading(false);
    }
  }

  return (
    <View style={{ flexDirection: stacked ? 'column' : 'row', gap: spacing.sm }}>
      <PillButton
        variant="secondary"
        style={{ flex: 1, width: stacked ? '100%' : undefined }}
        icon={<WikilocIcon width={18} height={18} color={dsColors.yellow} />}
        onPress={handleWikiloc}
        disabled={!wikilocUrl}
      >
        {t('openOnWikiloc')}
      </PillButton>
      <PillButton
        variant="secondary"
        style={{ flex: 1 }}
        icon={<GpxIcon width={18} height={18} color={dsColors.yellow} />}
        onPress={handleGpx}
        disabled={!gpxUrl}
        loading={gpxLoading}
      >
        {t('downloadGpx')}
      </PillButton>
    </View>
  );
}
