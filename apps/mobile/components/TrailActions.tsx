import { useEffect, useRef, useState } from 'react';
import { Alert, View } from 'react-native';
import { Check, Copy, MapPin } from 'lucide-react-native';

import { copyTrailLink } from '@/lib/clipboard';
import { downloadAndShareGpx } from '@/lib/gpx';
import { googleMapsDirectionsUrl } from '@/lib/maps';
import { openUrl } from '@/lib/openUrl';
import type { Trail } from '@/lib/sanity/types';
import { IconButton, PillButton } from '@/components/Themed';
import { useI18n } from '@/components/I18nContext';
import { colors as dsColors, spacing } from '@/constants/Theme';

import GpxIcon from '@/assets/icons/gpx.svg';

type Props = Pick<Trail, 'meetingPoint' | 'gpxUrl' | 'gpxFilename'> & { slug: string };

export function TrailActions({ meetingPoint, gpxUrl, gpxFilename, slug }: Props) {
  const [gpxLoading, setGpxLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { t } = useI18n();

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  async function handleMaps() {
    try {
      await openUrl(googleMapsDirectionsUrl(meetingPoint));
    } catch {
      Alert.alert(t('error'), t('couldNotOpenGoogleMaps'));
    }
  }

  async function handleCopy() {
    try {
      await copyTrailLink(slug);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      Alert.alert(t('error'), t('couldNotCopyLink'));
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
    <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
      <NavigateButton label={t('navigateToTrailhead')} onPress={handleMaps} />
      <IconButton
        variant="secondary"
        accessibilityLabel={copied ? t('linkCopied') : t('copyLink')}
        onPress={handleCopy}
      >
        {copied ? <Check size={20} strokeWidth={2.25} /> : <Copy size={20} strokeWidth={2.25} />}
      </IconButton>
      <IconButton
        variant="secondary"
        accessibilityLabel={t('downloadGpx')}
        onPress={handleGpx}
        disabled={!gpxUrl}
        loading={gpxLoading}
      >
        <GpxIcon width={22} height={22} />
      </IconButton>
    </View>
  );
}

function NavigateButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PillButton
      size="sm"
      variant="primary"
      onPress={onPress}
      icon={<MapPin size={14} color={dsColors.deep} strokeWidth={2.5} />}
      style={{ flex: 1 }}
    >
      {label}
    </PillButton>
  );
}
