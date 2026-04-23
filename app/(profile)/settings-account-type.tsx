import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';
import { PrimaryButton } from '../../src/components/sell/PrimaryButton';
import { Fonts } from '../../src/constants/typography';
import { useApp } from '../../src/context/AppContext';
import type { MarketplaceAccountType } from '../../src/services/api';

const OPTIONS: Array<{
  type: MarketplaceAccountType;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  {
    type: 'personal',
    title: 'Personal account',
    subtitle: 'Best for normal users and casual person-to-person selling with your own name.',
    icon: 'person-outline',
  },
  {
    type: 'shop_owner',
    title: 'Shop owner account',
    subtitle: 'Best for stores and sellers who want a dedicated shop identity, location, and public shop details.',
    icon: 'storefront-outline',
  },
];

export default function SettingsAccountTypeScreen() {
  const { user, updateProfile, showNotification } = useApp();
  const [selectedType, setSelectedType] = useState<MarketplaceAccountType>(user?.accountType ?? 'personal');
  const [saving, setSaving] = useState(false);

  const hasChanges = useMemo(() => selectedType !== (user?.accountType ?? 'personal'), [selectedType, user?.accountType]);

  const handleSave = async () => {
    if (!hasChanges || saving) return;
    setSaving(true);
    const response = await updateProfile({ accountType: selectedType });
    setSaving(false);

    if (!response.success) {
      showNotification(response.message, 'error');
      return;
    }

    showNotification(
      selectedType === 'shop_owner'
        ? 'Your account now shows shop owner settings and shop details.'
        : 'Your account now uses the personal user setup.',
      'success',
    );
  };

  return (
    <AccountScreen
      title="Account Type"
      subtitle="Keep shop owners separate from normal personal accounts. You can switch this later without losing your existing profile details."
    >
      <SectionCard title="Choose how your account appears">
        <View style={styles.optionsWrap}>
          {OPTIONS.map((option) => {
            const active = option.type === selectedType;
            return (
              <TouchableOpacity
                key={option.type}
                activeOpacity={0.92}
                style={[styles.optionCard, active ? styles.optionCardActive : undefined]}
                onPress={() => setSelectedType(option.type)}
              >
                <View style={[styles.iconWrap, active ? styles.iconWrapActive : undefined]}>
                  <Ionicons name={option.icon} size={22} color={active ? '#FFFFFF' : '#15232D'} />
                </View>
                <View style={styles.optionCopy}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
                </View>
                <View style={[styles.radio, active ? styles.radioActive : undefined]}>
                  {active ? <View style={styles.radioDot} /> : null}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </SectionCard>

      <SectionCard title="What changes">
        <View style={styles.noteWrap}>
          <Text style={styles.noteTitle}>
            {selectedType === 'shop_owner' ? 'Shop owner mode' : 'Personal mode'}
          </Text>
          <Text style={styles.noteCopy}>
            {selectedType === 'shop_owner'
              ? 'Your account can show a shop name, public shop area, and dedicated shop location settings across listings and seller pages.'
              : 'Your account stays centered on your personal profile. Shop-specific settings are hidden unless you switch to shop owner later.'}
          </Text>
        </View>
      </SectionCard>

      <PrimaryButton
        label={saving ? 'Saving...' : hasChanges ? 'Save account type' : 'Saved'}
        onPress={handleSave}
        disabled={saving || !hasChanges}
      />
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  optionsWrap: {
    gap: 12,
  },
  optionCard: {
    borderWidth: 1,
    borderColor: '#E5ECEF',
    borderRadius: 22,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#F9FBFC',
  },
  optionCardActive: {
    borderColor: '#0E8E84',
    backgroundColor: '#E8F7F4',
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF4F6',
  },
  iconWrapActive: {
    backgroundColor: '#0E8E84',
  },
  optionCopy: {
    flex: 1,
    gap: 4,
  },
  optionTitle: {
    fontSize: 16,
    lineHeight: 21,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  optionSubtitle: {
    fontSize: 13,
    lineHeight: 18,
    color: '#667782',
    fontFamily: Fonts.regular,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#C9D6DB',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  radioActive: {
    borderColor: '#0E8E84',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0E8E84',
  },
  noteWrap: {
    gap: 8,
  },
  noteTitle: {
    fontSize: 16,
    lineHeight: 21,
    color: '#15232D',
    fontFamily: Fonts.bold,
  },
  noteCopy: {
    fontSize: 14,
    lineHeight: 20,
    color: '#667782',
    fontFamily: Fonts.regular,
  },
});
