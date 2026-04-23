import React from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { AccountScreen } from '../../src/components/account/AccountScreen';
import { SectionCard } from '../../src/components/account/SectionCard';
import { Fonts } from '../../src/constants/typography';

export default function EditProfileScreen() {
  return (
    <AccountScreen title="Edit Profile" subtitle="Update the account header details shown in your Bazaar profile.">
      <SectionCard title="Profile info">
        <TextInput placeholder="Full name" placeholderTextColor="#91A0AA" style={styles.input} />
        <TextInput placeholder="Member subtitle" placeholderTextColor="#91A0AA" style={styles.input} />
        <TextInput placeholder="Bio" placeholderTextColor="#91A0AA" style={[styles.input, styles.area]} multiline />
      </SectionCard>
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: '#F4F7F8',
    paddingHorizontal: 14,
    color: '#15232D',
    fontFamily: Fonts.regular,
    marginTop: 10,
  },
  area: { minHeight: 110, paddingTop: 14, textAlignVertical: 'top' },
});
