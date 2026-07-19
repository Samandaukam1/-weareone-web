import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { AppText } from '@/components/common/AppText';
import { Chip } from '@/components/common/Chip';
import { Button } from '@/components/buttons/Button';
import { TextField } from '@/components/forms/TextField';
import { SelectRow } from '@/components/forms/SelectRow';
import { CountrySelectList } from '@/components/forms/CountrySelectList';
import { ScreenHeader } from '@/components/navigation/ScreenHeader';
import { SheetModal } from '@/components/feedback/SheetModal';
import { useToast } from '@/components/feedback/Toast';
import { spacing } from '@/constants/theme';
import { uz } from '@/constants/strings';
import { countryName } from '@/data/countries';
import { useRouter } from 'expo-router';

type Category = 'people' | 'communities' | 'groups' | 'listings';
const CATEGORIES: Category[] = ['people', 'communities', 'groups', 'listings'];

export default function SearchFiltersScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const [country, setCountry] = useState<string>();
  const [countryPicker, setCountryPicker] = useState(false);
  const [city, setCity] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [availableNow, setAvailableNow] = useState(false);
  const [category, setCategory] = useState<Category>('people');

  const clear = () => {
    setCountry(undefined);
    setCity('');
    setVerifiedOnly(false);
    setAvailableNow(false);
    setCategory('people');
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={uz.search.filters} />
      <Screen scroll keyboard safeBottom>
        <View style={styles.form}>
          <SelectRow
            label={uz.search.filterCountry}
            value={country ? countryName(country) : uz.common.select}
            icon="globe-outline"
            onPress={() => setCountryPicker(true)}
          />
          <TextField label={uz.search.filterCity} value={city} onChangeText={setCity} />
          <SelectRow
            label={uz.search.filterVerified}
            switchValue={verifiedOnly}
            onSwitchChange={setVerifiedOnly}
          />
          <SelectRow
            label={uz.search.filterAvailable}
            switchValue={availableNow}
            onSwitchChange={setAvailableNow}
          />
          <AppText variant="label" color="textSecondary" style={styles.label}>{uz.search.filterCategory}</AppText>
          <View style={styles.chips}>
            {CATEGORIES.map((item) => (
              <Chip key={item} label={uz.search.tabs[item]} selected={category === item} onPress={() => setCategory(item)} />
            ))}
          </View>
          <Button
            label={uz.search.apply}
            onPress={() => {
              showToast(uz.search.filtersApplied);
              router.back();
            }}
            style={styles.apply}
          />
          <Button label={uz.search.clearFilters} onPress={clear} variant="ghost" />
        </View>
      </Screen>
      <SheetModal visible={countryPicker} onClose={() => setCountryPicker(false)} title={uz.search.countryPicker}>
        <View style={styles.countryList}>
          <CountrySelectList
            selectedCode={country}
            onSelect={(selected) => {
              setCountry(selected.code);
              setCountryPicker(false);
            }}
          />
        </View>
      </SheetModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { paddingTop: spacing.md },
  label: { marginTop: spacing.lg, marginBottom: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  apply: { marginTop: spacing.xl },
  countryList: { height: 520 },
});
