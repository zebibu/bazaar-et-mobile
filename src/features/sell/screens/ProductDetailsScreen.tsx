import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../../../constants/typography';
import { InputField } from '../../../components/sell/InputField';
import { TextArea } from '../../../components/sell/TextArea';
import { CategoryListItem } from '../../../components/sell/CategoryListItem';
import { ErrorText } from '../../../components/sell/ErrorText';
import type { SellCategory, SellCondition } from '../types';

const CONDITIONS: Array<{ value: SellCondition; label: string }> = [
  { value: 'NEW', label: 'New' },
  { value: 'LIKE_NEW', label: 'Like new' },
  { value: 'USED', label: 'Used' },
  { value: 'FOR_PARTS', label: 'For parts' },
];

export function ProductDetailsScreen({
  title,
  description,
  categoryName,
  brand,
  condition,
  categories,
  categorySearch,
  onTitleChange,
  onDescriptionChange,
  onBrandChange,
  onCategorySearchChange,
  onSelectCategory,
  onConditionChange,
  errors,
}: {
  title: string;
  description: string;
  categoryName: string;
  brand: string;
  condition: SellCondition;
  categories: SellCategory[];
  categorySearch: string;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onBrandChange: (value: string) => void;
  onCategorySearchChange: (value: string) => void;
  onSelectCategory: (category: SellCategory) => void;
  onConditionChange: (value: SellCondition) => void;
  errors: Record<string, string>;
}) {
  const [categoryOpen, setCategoryOpen] = useState(false);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Product details</Text>
      <Text style={styles.copy}>Keep it short, honest, and clear so buyers can decide quickly.</Text>

      <InputField
        label="Title"
        value={title}
        onChangeText={onTitleChange}
        placeholder="e.g. iPhone 13 Pro 256GB"
        required
      />
      <ErrorText text={errors.title} />

      <TextArea
        label="Description"
        value={description}
        onChangeText={onDescriptionChange}
        placeholder="Condition, accessories, defects, and anything the buyer should know."
        required
        maxLength={500}
      />
      <ErrorText text={errors.description} />

      <TouchableOpacity style={styles.categoryField} activeOpacity={0.88} onPress={() => setCategoryOpen((prev) => !prev)}>
        <View style={styles.categoryCopy}>
          <Text style={styles.categoryLabel}>Category*</Text>
          <Text style={[styles.categoryValue, !categoryName && styles.categoryPlaceholder]}>
            {categoryName || 'Choose a category'}
          </Text>
        </View>
        <Ionicons name={categoryOpen ? 'chevron-up' : 'chevron-down'} size={22} color="#7D8C95" />
      </TouchableOpacity>
      <ErrorText text={errors.categoryId} />

      {categoryOpen ? (
        <View style={styles.categoryPicker}>
          <View style={styles.categorySearchWrap}>
            <View style={styles.categorySearchBar}>
              <Ionicons name="search-outline" size={18} color="#8FA0AB" />
              <TextInput
                value={categorySearch}
                onChangeText={onCategorySearchChange}
                placeholder="Search phones, laptops, books..."
                placeholderTextColor="#8FA0AB"
                style={styles.categorySearchInput}
              />
            </View>
          </View>
          <ScrollView style={styles.categoryResults} nestedScrollEnabled showsVerticalScrollIndicator={false}>
            {categories.map((item) => (
              <CategoryListItem
                key={item.id}
                title={item.name}
                subtitle={item.subtitle}
                selected={categoryName === item.name}
                onPress={() => {
                  onSelectCategory(item);
                  setCategoryOpen(false);
                }}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <InputField
        label="Brand"
        value={brand}
        onChangeText={onBrandChange}
        placeholder="Optional"
      />

      <View style={styles.conditionsWrap}>
        <Text style={styles.categoryLabel}>Condition*</Text>
        <View style={styles.conditionList}>
          {CONDITIONS.map((item) => (
            <CategoryListItem
              key={item.value}
              title={item.label}
              selected={condition === item.value}
              onPress={() => onConditionChange(item.value)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  title: {
    fontSize: 22,
    color: '#18262F',
    fontFamily: Fonts.bold,
  },
  copy: {
    fontSize: 14,
    lineHeight: 21,
    color: '#6E7F89',
    fontFamily: Fonts.regular,
  },
  categoryField: {
    minHeight: 72,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  categoryCopy: {
    flex: 1,
  },
  categoryLabel: {
    fontSize: 13,
    color: '#62737E',
    fontFamily: Fonts.medium,
  },
  categoryValue: {
    marginTop: 8,
    fontSize: 17,
    color: '#1B2933',
    fontFamily: Fonts.regular,
  },
  categoryPlaceholder: {
    color: '#8FA0AB',
  },
  categoryPicker: {
    marginTop: -2,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    padding: 14,
    gap: 12,
  },
  categorySearchWrap: {
    gap: 10,
  },
  categorySearchBar: {
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F4F7F8',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  categorySearchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1B2933',
    fontFamily: Fonts.regular,
    paddingVertical: 0,
  },
  categoryResults: {
    maxHeight: 280,
  },
  conditionsWrap: {
    gap: 10,
  },
  conditionList: {
    gap: 10,
  },
});
