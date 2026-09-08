import { Image, ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BodyM, Heading3, PillButton } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import { useI18n } from '@/components/I18nContext';
import { moreContent, type ContentBlock } from '@/lib/i18n/content';
import { colors as dsColors, fonts, radii, spacing } from '@/constants/Theme';

function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const { t } = useI18n();

  if (sent) {
    return (
      <View style={{ paddingVertical: spacing.lg, alignItems: 'center' }}>
        <BodyM style={{ color: dsColors.deep, textAlign: 'center' }}>{t('contactThankYou')}</BodyM>
      </View>
    );
  }

  return (
    <View style={{ gap: spacing.md }}>
      <TextInput
        style={{
          borderWidth: 1,
          borderColor: dsColors.ice,
          borderRadius: radii.md,
          padding: spacing.sm,
          fontFamily: fonts.mono,
          color: dsColors.deep,
        }}
        placeholder={t('name')}
        placeholderTextColor={dsColors.terrain}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={{
          borderWidth: 1,
          borderColor: dsColors.ice,
          borderRadius: radii.md,
          padding: spacing.sm,
          fontFamily: fonts.mono,
          color: dsColors.deep,
        }}
        placeholder={t('email')}
        placeholderTextColor={dsColors.terrain}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />
      <TextInput
        style={{
          borderWidth: 1,
          borderColor: dsColors.ice,
          borderRadius: radii.md,
          padding: spacing.sm,
          fontFamily: fonts.mono,
          color: dsColors.deep,
          minHeight: 100,
          textAlignVertical: 'top',
        }}
        placeholder={t('message')}
        placeholderTextColor={dsColors.terrain}
        value={message}
        onChangeText={setMessage}
        multiline
      />
      <PillButton variant="primary" style={{ width: '100%' }} onPress={() => setSent(true)}>
        {t('sendMessage')}
      </PillButton>
    </View>
  );
}

export default function MoreDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t, language } = useI18n();
  const page = moreContent[language][slug ?? ''] ?? undefined;
  const { width: windowWidth } = useWindowDimensions();
  const colorScheme = useColorScheme();
  const imageWidth = windowWidth * 0.8;

  return (
    <>
      <Stack.Screen
        options={{
          title: page?.title ?? t('moreTitle'),
          headerTitleStyle: { fontFamily: fonts.display },
        }}
      />
      <ScrollView
        style={{ backgroundColor: colorScheme === 'dark' ? dsColors.deep : dsColors.white }}
        contentContainerStyle={{ padding: spacing.lg }}
      >
        {page ? (
          <View style={{ gap: spacing.md }}>
            {page.blocks.map((block: ContentBlock, i) =>
              block.type === 'heading' ? (
                <Heading3 key={i} style={{ marginTop: block.marginTop ?? spacing.md }}>
                  {block.text}
                </Heading3>
              ) : block.type === 'profiles' ? (
                <View
                  key={i}
                  style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    gap: spacing.lg,
                    marginTop: spacing.md,
                  }}
                >
                  {block.items.map((item, j) => (
                    <View key={j} style={{ width: '47%', alignItems: 'center', gap: 4 }}>
                      <Image
                        source={{ uri: item.photo }}
                        style={{ width: 120, height: 120, borderRadius: radii.full }}
                        resizeMode="cover"
                      />
                      <BodyM style={{ textAlign: 'center', fontSize: 12 }}>{item.name}</BodyM>
                    </View>
                  ))}
                </View>
              ) : block.type === 'image' ? (
                <Image
                  key={i}
                  source={{ uri: block.source }}
                  style={{
                    width: imageWidth,
                    height: block.aspectRatio ? undefined : (block.height ?? 300),
                    aspectRatio: block.aspectRatio,
                    borderRadius: radii.md,
                    alignSelf: 'center',
                    backgroundColor: dsColors.ice,
                  }}
                />
              ) : block.type === 'bullets' ? (
                <View key={i} style={{ gap: spacing.xs }}>
                  {block.items.map((item, j) => (
                    <View key={j} style={{ flexDirection: 'row', gap: spacing.sm }}>
                      <BodyM>•</BodyM>
                      <BodyM style={{ flex: 1 }}>{item}</BodyM>
                    </View>
                  ))}
                </View>
              ) : block.type === 'form' ? (
                <ContactForm key={i} />
              ) : block.type === 'paragraph' && block.constrained ? (
                <BodyM
                  key={i}
                  style={{
                    width: imageWidth,
                    alignSelf: 'center',
                    textAlign: block.align === 'center' ? 'center' : 'left',
                  }}
                >
                  {block.text}
                </BodyM>
              ) : (
                <BodyM key={i} style={{ textAlign: block.align === 'center' ? 'center' : 'left' }}>
                  {block.text}
                </BodyM>
              )
            )}
          </View>
        ) : (
          <BodyM>{t('pageNotFound')}</BodyM>
        )}
      </ScrollView>
    </>
  );
}
