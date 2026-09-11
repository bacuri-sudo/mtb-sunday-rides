import { memo, useEffect, useState } from 'react';
import { LayoutChangeEvent, Text, View } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Line as SvgLine,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

import { fetchGpxTrack, haversineKm, type GpxPoint } from '@/lib/gpx';
import { formatDistanceKm } from '@/lib/format';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { colors as dsColors, fonts, radii, spacing } from '@/constants/Theme';

const CHART_HEIGHT = 132;
const MARGIN = { top: 8, right: 4, bottom: 20, left: 36 };
const MAX_SVG_POINTS = 120;

type Props = {
  gpxUrl: string;
};

function ElevationProfileComponent({ gpxUrl }: Props) {
  const colorScheme = useColorScheme();
  const dark = colorScheme === 'dark';
  const { t } = useI18n();
  const [points, setPoints] = useState<GpxPoint[] | null>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchGpxTrack(gpxUrl, true)
      .then(pts => {
        if (!cancelled && pts.some(p => p.ele != null)) {
          setPoints(pts);
        }
      })
      .catch(() => {
        // Leave the profile hidden if the track fails to load
      });
    return () => {
      cancelled = true;
    };
  }, [gpxUrl]);

  if (!points || points.filter(p => p.ele != null).length < 2) {
    return null;
  }

  const cardBg = dark ? dsColors.olive : dsColors.ice;
  const labelColor = dark ? dsColors.white70 : dsColors.terrain;

  return (
    <View
      style={{
        backgroundColor: cardBg,
        borderRadius: radii.xl,
        padding: spacing.lg,
        gap: spacing.sm,
      }}
    >
      <Text
        style={{
          fontFamily: fonts.mono,
          fontSize: 10,
          lineHeight: 14,
          letterSpacing: 1.2,
          textTransform: 'uppercase',
          color: labelColor,
        }}
      >
        {t('elevationProfile')}
      </Text>
      <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && <ProfileChart points={points} width={width} height={CHART_HEIGHT} />}
      </View>
    </View>
  );
}

function buildChart(points: GpxPoint[], width: number, height: number) {
  const innerW = width - MARGIN.left - MARGIN.right;
  const innerH = height - MARGIN.top - MARGIN.bottom;
  const n = points.length;

  // Cumulative distance (km) along the track + effective elevation per point.
  // Points without an <ele> inherit the nearest known elevation so the
  // profile never drops to 0 spuriously.
  const distances: number[] = new Array(n).fill(0);
  const eles: number[] = new Array(n).fill(0);
  let carryEle = points.find(p => p.ele != null)?.ele;
  let eMin = Infinity;
  let eMax = -Infinity;
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      distances[i] = distances[i - 1] + haversineKm(points[i - 1], points[i]);
    }
    if (points[i].ele != null) {
      carryEle = points[i].ele;
    }
    if (carryEle != null) {
      eles[i] = carryEle;
      if (carryEle < eMin) eMin = carryEle;
      if (carryEle > eMax) eMax = carryEle;
    }
  }
  const total = distances[n - 1] || 1;

  const pad = Math.max((eMax - eMin) * 0.08, 5);
  const yMax = eMax + pad;
  const yMin = Math.max(eMin - pad, 0);
  const yRange = yMax - yMin || 1;

  const x = (d: number) => MARGIN.left + (d / total) * innerW;
  const y = (e: number) => MARGIN.top + (1 - (e - yMin) / yRange) * innerH;

  // Downsample to a bounded number of points for a compact path string while
  // keeping the profile shape recognizable. Always keep the final point.
  const indices: number[] = [];
  const stride = Math.max(1, Math.ceil(n / MAX_SVG_POINTS));
  for (let i = 0; i < n; i += stride) {
    indices.push(i);
  }
  if (indices[indices.length - 1] !== n - 1) {
    indices.push(n - 1);
  }

  const line = indices
    .map((i, j) => `${j === 0 ? 'M' : 'L'}${x(distances[i]).toFixed(2)} ${y(eles[i]).toFixed(2)}`)
    .join(' ');
  const bottom = MARGIN.top + innerH;
  const area = `${line} L${x(distances[n - 1]).toFixed(2)} ${bottom.toFixed(2)} L${x(
    distances[0]
  ).toFixed(2)} ${bottom.toFixed(2)} Z`;

  const mid = (yMax + yMin) / 2;
  const gridlines = [
    { y: y(yMax), label: Math.round(eMax) },
    { y: y(mid), label: Math.round(mid) },
    { y: y(yMin), label: Math.round(eMin) },
  ];

  const distLabel = formatDistanceKm(total);

  return { line, area, gridlines, bottom, xStart: x(0), xEnd: x(total), distLabel };
}

function ProfileChart({
  points,
  width,
  height,
}: {
  points: GpxPoint[];
  width: number;
  height: number;
}) {
  const colorScheme = useColorScheme();
  const dark = colorScheme === 'dark';

  const { line, area, gridlines, bottom, xStart, xEnd, distLabel } = buildChart(
    points,
    width,
    height
  );
  const labelColor = dark ? dsColors.white70 : dsColors.terrain;
  const axisColor = dark ? dsColors.white : dsColors.deep;
  const gridColor = dark ? 'rgba(255,255,255,0.16)' : 'rgba(22,27,19,0.14)';

  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id="profileFill" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={dsColors.brand} stopOpacity={0.4} />
          <Stop offset="1" stopColor={dsColors.brand} stopOpacity={0.02} />
        </LinearGradient>
        <LinearGradient id="profileStroke" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FF46A9" />
          <Stop offset="1" stopColor="#538FFF" />
        </LinearGradient>
      </Defs>

      {gridlines.map((g, i) => (
        <SvgLine
          key={i}
          x1={MARGIN.left}
          x2={width - MARGIN.right}
          y1={g.y}
          y2={g.y}
          stroke={gridColor}
          strokeWidth={1}
        />
      ))}

      <Path d={area} fill="url(#profileFill)" />
      <Path
        d={line}
        fill="none"
        stroke="url(#profileStroke)"
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {gridlines.map((g, i) => (
        <SvgText
          key={i}
          x={MARGIN.left - 6}
          y={g.y + 3}
          textAnchor="end"
          fill={labelColor}
          fontFamily={fonts.mono}
          fontSize={9}
        >
          {g.label}m
        </SvgText>
      ))}

      <SvgLine x1={xStart} x2={xEnd} y1={bottom} y2={bottom} stroke={gridColor} strokeWidth={1} />

      <SvgText
        x={xStart - 2}
        y={bottom + 14}
        textAnchor="start"
        fill={labelColor}
        fontFamily={fonts.mono}
        fontSize={9}
      >
        0
      </SvgText>
      <SvgText
        x={xEnd}
        y={bottom + 14}
        textAnchor="end"
        fill={axisColor}
        fontFamily={fonts.mono}
        fontSize={10}
      >
        {distLabel}
      </SvgText>
    </Svg>
  );
}

export const ElevationProfile = memo(ElevationProfileComponent);
