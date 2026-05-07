import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/Button';
import { colors, spacing, fontSize, radii } from '@/lib/theme';
import { API_URL } from '@/lib/api';

export default function SettingsScreen() {
  const { logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Ionicons name="person-circle-outline" size={28} color={colors.primary} />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.rowLabel}>Admin User</Text>
              <Text style={styles.rowValue}>Signed in</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Connection</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Ionicons name="globe-outline" size={24} color={colors.textSecondary} />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.rowLabel}>API Endpoint</Text>
              <Text style={styles.rowValueMono} numberOfLines={2}>
                {API_URL}
              </Text>
            </View>
          </View>
          <Text style={styles.helpText}>
            To change this, update <Text style={styles.code}>EXPO_PUBLIC_API_URL</Text>{' '}
            in your <Text style={styles.code}>.env</Text> file and restart the app
            with <Text style={styles.code}>npx expo start --clear</Text>.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Ionicons
              name="information-circle-outline"
              size={24}
              color={colors.textSecondary}
            />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.rowLabel}>ModestWear Admin</Text>
              <Text style={styles.rowValue}>v1.0.0 · Expo SDK 54</Text>
            </View>
          </View>
        </View>
      </View>

      <Button
        title="Sign Out"
        onPress={handleLogout}
        variant="danger"
        style={{ marginTop: spacing.lg }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  section: { marginBottom: spacing.lg },
  sectionTitle: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowLabel: { fontSize: fontSize.base, fontWeight: '600', color: colors.text },
  rowValue: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },
  rowValueMono: { fontSize: fontSize.xs, color: colors.text, marginTop: 2 },
  helpText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.md,
    lineHeight: 18,
  },
  code: { fontWeight: '600', color: colors.text },
});
