import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import Input from '@/components/Input';
import Button from '@/components/Button';
import { colors, spacing, fontSize, radii } from '@/lib/theme';
import { API_URL } from '@/lib/api';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      // Navigation handled by AuthGuard
    } catch (err) {
      const error = err as { message?: string };
      Alert.alert('Login Failed', error.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="storefront" size={40} color={colors.primary} />
          </View>
        </View>

        <Text style={styles.title}>Admin Login</Text>
        <Text style={styles.subtitle}>Sign in to manage your store</Text>

        <View style={styles.form}>
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="admin@store.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
          />

          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
          />

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={submitting}
            style={{ marginTop: spacing.sm }}
          />
        </View>

        <View style={styles.serverInfo}>
          <Text style={styles.serverInfoLabel}>Connected to:</Text>
          <Text style={styles.serverInfoValue} numberOfLines={2}>
            {API_URL}
          </Text>
        </View>

        <View style={styles.hint}>
          <Text style={styles.hintTitle}>💡 Default credentials</Text>
          <Text style={styles.hintText}>
            admin@store.com / admin123 (change in your backend .env file)
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  iconContainer: { alignItems: 'center', marginBottom: spacing.lg },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  form: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  serverInfo: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: '#f1f5f9',
    borderRadius: radii.md,
  },
  serverInfoLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  serverInfoValue: {
    fontSize: fontSize.xs,
    color: colors.text,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginTop: 2,
  },
  hint: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.warningLight,
    borderRadius: radii.md,
  },
  hintTitle: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.warningText,
  },
  hintText: {
    fontSize: fontSize.xs,
    color: colors.warningText,
    marginTop: 2,
  },
});
